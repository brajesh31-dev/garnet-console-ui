import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access, readdir } from 'node:fs/promises';
import { dirname, join, normalize } from 'node:path';

async function docs(folder) {
  const items = await readdir(folder, { withFileTypes: true });
  return items.filter(e => e.isFile() && e.name.endsWith('.md')).map(e => join(folder, e.name));
}

function anchor(title) {
  return title.toLowerCase().trim().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-');
}

test('documentation links resolve and README section anchors are current', async () => {
  const paths = [...await docs('.'), ...await docs('docs')];
  const readme = await readFile('README.md', 'utf8');
  const anchors = new Set([...readme.matchAll(/^#{1,6} +(.+)$/gm)].map(match => anchor(match[1])));
  let ordinary = 0;
  for (const path of paths) {
    const body = await readFile(path, 'utf8');
    for (const match of body.matchAll(/\]\(([^\s)]+)\)/g)) {
      const link = match[1];
      if (/^[a-z]+:/i.test(link)) continue;
      const [target, fragment] = link.split('#');
      if (path === 'README.md' && !target && fragment) {
        assert.ok(anchors.has(fragment) || anchors.has(fragment.replace(/^-/, '')), link);
      }
      if (target) {
        await assert.doesNotReject(access(normalize(join(dirname(path), target))), `${path}: ${link}`);
        ordinary++;
      }
    }
  }
  assert.ok(ordinary >= 75, 'Keep the docs cross-linked');
});
