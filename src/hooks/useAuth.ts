import { useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface UseAuthReturn {
  user: User | null;
  loading: boolean;
  authError: string | null;
}

const CONNECTION_ERROR_MESSAGE = 'Não foi possível conectar à nuvem';

interface AutoLoginResponse {
  access_token?: unknown;
  refresh_token?: unknown;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(
    isSupabaseConfigured ? null : CONNECTION_ERROR_MESSAGE,
  );
  const attemptingRef = useRef<boolean>(false);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      setAuthError(CONNECTION_ERROR_MESSAGE);
      return;
    }

    const client = supabase;
    let active = true;

    const executarLoginAutomatico = async () => {
      if (attemptingRef.current) {
        return;
      }
      attemptingRef.current = true;

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (active) {
          setAuthError(CONNECTION_ERROR_MESSAGE);
          setLoading(false);
        }
        attemptingRef.current = false;
        return;
      }

      try {
        const response = await fetch('/api/auth/auto-login', {
          method: 'POST',
          headers: {
            'X-Requested-With': 'fetch',
          },
        });

        if (!response.ok) {
          if (active) {
            setUser(null);
            setAuthError(CONNECTION_ERROR_MESSAGE);
            setLoading(false);
          }
          return;
        }

        const payload = (await response.json()) as AutoLoginResponse;
        if (
          typeof payload.access_token !== 'string' ||
          typeof payload.refresh_token !== 'string' ||
          !payload.access_token ||
          !payload.refresh_token
        ) {
          if (active) {
            setUser(null);
            setAuthError(CONNECTION_ERROR_MESSAGE);
            setLoading(false);
          }
          return;
        }

        const { data, error } = await client.auth.setSession({
          access_token: payload.access_token,
          refresh_token: payload.refresh_token,
        });

        if (!active) {
          return;
        }

        if (error || !data.session?.user) {
          setUser(null);
          setAuthError(CONNECTION_ERROR_MESSAGE);
          setLoading(false);
          return;
        }

        setUser(data.session.user);
        setAuthError(null);
        setLoading(false);
      } catch {
        if (active) {
          setUser(null);
          setAuthError(CONNECTION_ERROR_MESSAGE);
          setLoading(false);
        }
      } finally {
        attemptingRef.current = false;
      }
    };

    const inicializarSessao = async () => {
      try {
        const { data, error } = await client.auth.getSession();

        if (!active) {
          return;
        }

        if (!error && data.session?.user) {
          setUser(data.session.user);
          setAuthError(null);
          setLoading(false);
          return;
        }

        await executarLoginAutomatico();
      } catch {
        if (active) {
          setUser(null);
          setAuthError(CONNECTION_ERROR_MESSAGE);
          setLoading(false);
        }
      }
    };

    void inicializarSessao();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) {
        return;
      }
      if (session?.user) {
        setUser(session.user);
        setAuthError(null);
        setLoading(false);
      } else {
        setUser(null);
      }
    });

    const handleOnline = () => {
      if (!active) {
        return;
      }
      void client.auth.getSession().then(({ data }) => {
        if (!active) {
          return;
        }
        if (!data.session?.user) {
          setLoading(true);
          void executarLoginAutomatico();
        }
      });
    };

    window.addEventListener('online', handleOnline);

    return () => {
      active = false;
      subscription.unsubscribe();
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  return {
    user,
    loading,
    authError,
  };
}
