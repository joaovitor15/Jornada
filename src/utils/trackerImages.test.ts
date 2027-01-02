import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BB_ITEM_IMAGE_BY_ID, getBbItemImageSrc } from './trackerImages';

test('all mapped Boom Beach item images exist on disk and are non-empty', () => {
  const entries = Object.entries(BB_ITEM_IMAGE_BY_ID);
  assert.equal(entries.length, 28);

  for (const [idStr, publicUrl] of entries) {
    const id = Number(idStr);
    assert.equal(getBbItemImageSrc(id), publicUrl);
    const filePath = path.join(process.cwd(), 'public', publicUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(filePath), `Missing image asset for item ${id}: ${filePath}`);
    const stat = fs.statSync(filePath);
    assert.ok(stat.size > 0, `Empty image asset for item ${id}: ${filePath}`);
  }

  assert.equal(getBbItemImageSrc(9999999), null);
});
