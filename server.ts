import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function isValidSupabaseUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') {
      return true;
    }
    return (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
}

function isSameOriginRequest(req: express.Request): boolean {
  const origin = req.get('origin');
  if (!origin) {
    return true;
  }

  const forwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || req.get('host');
  if (!host) {
    return false;
  }

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const DEFAULT_GSHEETS_URL =
  'https://script.google.com/macros/s/AKfycbyqel2ZyibAr6fpba1h7XMp4rr8FB6TQKgP2a44SlN1_0sRaVZXey7c2cVFpr4frjNRLQ/exec';

function getAllowedQuotesUrl(): string | null {
  const raw = (
    process.env.GOOGLE_SHEETS_QUOTES_URL || DEFAULT_GSHEETS_URL
  ).trim();
  try {
    const parsed = new URL(raw);
    if (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'script.google.com' &&
      parsed.pathname.startsWith('/macros/s/')
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

interface NormalizedQuote {
  ticker: string;
  price: number;
  updatedAt: string;
}

const QUOTES_CACHE_TTL_MS = 60_000;
let quotesCache: { data: NormalizedQuote[]; fetchedAt: number } | null = null;
let inFlightQuotesFetch: Promise<
  | { ok: true; quotes: NormalizedQuote[] }
  | { ok: false; status: number; error: string }
> | null = null;
let quotesSyncInProgress = false;

function normalizeQuotesPayload(raw: unknown): NormalizedQuote[] | null {
  if (!Array.isArray(raw)) return null;
  const out: NormalizedQuote[] = [];
  for (const row of raw) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const ticker = typeof r.TICKER === 'string' ? r.TICKER.trim().toUpperCase() : '';
    if (!ticker || ticker.length > 32) continue;
    const rawPrice = r.ULTIMA_COTACAO;
    const numericPrice =
      typeof rawPrice === 'number'
        ? rawPrice
        : typeof rawPrice === 'string'
          ? Number(rawPrice.replace(',', '.').trim())
          : NaN;
    if (!Number.isFinite(numericPrice) || numericPrice < 0) continue;
    const rawDate =
      typeof r.DATA_ATUALIZACAO === 'string' ? r.DATA_ATUALIZACAO : '';
    const parsedDate = rawDate ? new Date(rawDate) : new Date();
    const updatedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();
    out.push({ ticker, price: numericPrice, updatedAt });
  }
  return out;
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.post('/api/auth/auto-login', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');

    if (req.get('x-requested-with') !== 'fetch' || !isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }

    const supabaseUrl = (
      process.env.VITE_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      ''
    ).trim();
    const supabaseAnonKey = (
      process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      ''
    ).trim();
    const appEmail = (process.env.APP_EMAIL || '').trim();
    const appPassword = process.env.APP_PASSWORD || '';

    if (
      !isValidSupabaseUrl(supabaseUrl) ||
      !supabaseAnonKey ||
      !appEmail ||
      !appPassword
    ) {
      res.status(503).json({ error: 'Não foi possível conectar à nuvem' });
      return;
    }

    try {
      const supabase = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      });

      const { data, error } = await supabase.auth.signInWithPassword({
        email: appEmail,
        password: appPassword,
      });

      if (error || !data.session) {
        res.status(401).json({ error: 'Não foi possível conectar à nuvem' });
        return;
      }

      res.json({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });
    } catch {
      res.status(502).json({ error: 'Não foi possível conectar à nuvem' });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true });
  });

  app.get('/api/cotacoes', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }

    const force = req.query.force === '1';
    if (
      !force &&
      quotesCache &&
      Date.now() - quotesCache.fetchedAt < QUOTES_CACHE_TTL_MS
    ) {
      res.json({ quotes: quotesCache.data, cached: true });
      return;
    }

    const targetUrl = getAllowedQuotesUrl();
    if (!targetUrl) {
      if (quotesCache) {
        res.json({ quotes: quotesCache.data, cached: true, stale: true });
        return;
      }
      res.status(503).json({ error: 'URL da planilha Google não configurada.' });
      return;
    }

    if (!inFlightQuotesFetch) {
      inFlightQuotesFetch = (async () => {
        try {
          const response = await fetch(targetUrl, {
            method: 'GET',
            redirect: 'follow',
            signal: AbortSignal.timeout(25_000),
          });
          const text = await response.text();
          if (text.trim().startsWith('<')) {
            return {
              ok: false as const,
              status: 502,
              error:
                'A planilha negou acesso. Verifique se a implantação do Apps Script está como "Qualquer pessoa".',
            };
          }
          const parsed: unknown = JSON.parse(text);
          const normalized = normalizeQuotesPayload(parsed);
          if (!normalized) {
            return {
              ok: false as const,
              status: 502,
              error: 'Formato inesperado retornado pela planilha Google.',
            };
          }
          quotesCache = { data: normalized, fetchedAt: Date.now() };
          return { ok: true as const, quotes: normalized };
        } catch (err) {
          const isTimeout =
            err instanceof Error &&
            (err.name === 'TimeoutError' || err.name === 'AbortError');
          return {
            ok: false as const,
            status: isTimeout ? 504 : 502,
            error: isTimeout
              ? 'A planilha demorou mais que o esperado para responder.'
              : 'Não foi possível buscar cotações da planilha agora.',
          };
        } finally {
          inFlightQuotesFetch = null;
        }
      })();
    }

    const result = await inFlightQuotesFetch;
    if (result.ok) {
      res.json({ quotes: result.quotes, cached: false });
      return;
    }

    if (quotesCache) {
      res.json({ quotes: quotesCache.data, cached: true, stale: true });
      return;
    }

    res.status(result.status).json({ error: result.error });
  });

  app.post('/api/cotacoes', express.json({ limit: '16kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.get('x-requested-with') !== 'fetch' || !isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const action = body.action;
    if (action !== 'sync' && action !== 'add' && action !== 'delete') {
      res.status(400).json({ error: 'Ação inválida.' });
      return;
    }

    if (action === 'sync' && quotesSyncInProgress) {
      res.status(409).json({
        error: 'Já existe uma sincronização da planilha em andamento.',
      });
      return;
    }

    let cleanTicker: string | undefined;
    if (action === 'add' || action === 'delete') {
      const rawTicker =
        typeof body.ticker === 'string' ? body.ticker.trim().toUpperCase() : '';
      if (!/^[A-Z0-9.:-]{1,24}$/.test(rawTicker)) {
        res.status(400).json({ error: 'Ticker inválido.' });
        return;
      }
      cleanTicker = rawTicker;
    }

    const targetUrl = getAllowedQuotesUrl();
    if (!targetUrl) {
      res.status(503).json({ error: 'URL da planilha Google não configurada.' });
      return;
    }

    if (action === 'sync') {
      quotesSyncInProgress = true;
    }

    try {
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(
          cleanTicker ? { action, ticker: cleanTicker } : { action },
        ),
        redirect: 'follow',
        signal: AbortSignal.timeout(action === 'sync' ? 60_000 : 30_000),
      });
      const text = await response.text();
      if (text.trim().startsWith('<')) {
        res.status(502).json({
          error:
            'A planilha negou acesso. Verifique se a implantação do Apps Script está como "Qualquer pessoa".',
        });
        return;
      }
      const parsed: unknown = JSON.parse(text);
      const normalized = normalizeQuotesPayload(parsed);
      if (normalized) {
        quotesCache = { data: normalized, fetchedAt: Date.now() };
        res.json({ ok: true, quotes: normalized });
        return;
      }

      if (parsed && typeof parsed === 'object') {
        const obj = parsed as Record<string, unknown>;
        if (typeof obj.error === 'string') {
          res.status(502).json({ error: obj.error });
          return;
        }
      }
      quotesCache = null;
      res.json({ ok: true });
    } catch (err) {
      const isTimeout =
        err instanceof Error &&
        (err.name === 'TimeoutError' || err.name === 'AbortError');
      res.status(isTimeout ? 504 : 502).json({
        error: isTimeout
          ? 'A planilha demorou mais que o esperado para recalcular. Clique em Atualizar em alguns segundos.'
          : 'Não foi possível comunicar com a planilha Google agora.',
      });
    } finally {
      if (action === 'sync') {
        quotesSyncInProgress = false;
      }
    }
  });

  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (!req.path.startsWith('/api/')) {
        next(err);
        return;
      }
      const isJsonSyntaxError =
        err instanceof SyntaxError &&
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        err.status === 400;
      if (res.headersSent) {
        next(err);
        return;
      }
      res.setHeader('Cache-Control', 'no-store');
      res.status(isJsonSyntaxError ? 400 : 500).json({
        error: isJsonSyntaxError
          ? 'Formato de requisição inválido.'
          : 'Erro interno no servidor.',
      });
    },
  );

  const httpServer = http.createServer(app);

  if (!IS_PROD) {
    const allowedDevHosts = ['.run.app'];
    const rawAppUrl = (process.env.APP_URL || '').trim();
    if (rawAppUrl) {
      try {
        const appHostname = new URL(rawAppUrl).hostname;
        if (appHostname && !allowedDevHosts.includes(appHostname)) {
          allowedDevHosts.push(appHostname);
        }
      } catch {
        // Ignore invalid APP_URL
      }
    }

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: allowedDevHosts,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build não encontrado.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void createApp();
