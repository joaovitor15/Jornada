import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LEADERS_CATALOG } from '../data/leadersCatalog';
import { BB_LEADER_IMAGE_BY_SLUG, getBbLeaderImageSrc } from './leaderImages';

test('every Boom Beach leader in catalog maps to an existing non-empty image file with no duplicates', () => {
  const entries = Object.entries(BB_LEADER_IMAGE_BY_SLUG);
  assert.equal(entries.length, 36);
  assert.equal(LEADERS_CATALOG.length, 36);

  const normais = LEADERS_CATALOG.filter((l) => l.raridade === 'normal');
  const elite = LEADERS_CATALOG.filter((l) => l.raridade === 'elite');
  assert.equal(normais.length, 28); // 23 sargentos + 5 tenentes normais
  assert.equal(elite.length, 8); // 8 tenentes de elite (banners rotativos)

  const seenSlugs = new Set<string>();
  for (const lider of LEADERS_CATALOG) {
    const slug = lider.id.split(':')[1];
    assert.ok(!seenSlugs.has(slug), `Duplicate leader slug found: ${slug}`);
    seenSlugs.add(slug);

    const publicUrl = getBbLeaderImageSrc(lider.id);
    assert.ok(publicUrl, `Missing image mapping for leader ${lider.id} (${lider.nome})`);
    const filePath = path.join(process.cwd(), 'public', publicUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(filePath), `Missing image asset for leader ${lider.id}: ${filePath}`);
    const stat = fs.statSync(filePath);
    assert.ok(stat.size > 0, `Empty image asset for leader ${lider.id}: ${filePath}`);
  }

  assert.equal(getBbLeaderImageSrc('tenente_normal:inexistente'), null);
});
