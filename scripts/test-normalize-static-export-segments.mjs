import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, symlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { test } from 'node:test';
import { normalizeStaticExportSegments as normalize } from './normalize-static-export-segments.mjs';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'sq-rsc-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function put(path, raw = path) {
    const p = join(root, path);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, raw);
    return p;
  }
  function route(path) {
    for (const name of ['index.html', '__next._tree.txt', '__next._full.txt']) put(`${path}/${name}`);
  }
  return { root, put, route };
}

const observed = ['about','quantum','research','systems','systems/adaa','systems/pds','research/future-research','systems/future-bond','systems/equity-alpha'];

test('all nine observed Windows route shapes and exact bytes', t => {
  const { root, put, route } = fixture(t);
  for (const path of observed) {
    route(path);
    put(`${path}/__next.${path}/__PAGE__.txt`, Buffer.from([0, 13, 10, 255]));
  }
  assert.equal(normalize(root).aliasesCreated, 9);
  for (const path of observed) {
    const src = join(root, `${path}/__next.${path}/__PAGE__.txt`);
    const dst = join(root, `${path}/__next.${path.replaceAll('/', '.') }.__PAGE__.txt`);
    assert.deepEqual(readFileSync(dst), readFileSync(src));
  }
  assert.deepEqual(normalize(root), {aliasesCreated:0, aliasesAlreadyPresent:9});
});

test('flat Linux build unchanged', t => {
  const { root, put, route } = fixture(t);
  route('systems/adaa');
  const p = put('systems/adaa/__next.systems.adaa.__PAGE__.txt', 'existing');
  assert.deepEqual(normalize(root), {aliasesCreated:0, aliasesAlreadyPresent:0});
  assert.equal(readFileSync(p, 'utf8'), 'existing');
});

test('future strategy and dynamic route shapes', t => {
  const { root, put, route } = fixture(t);
  route('systems/future/dashboard');
  put('systems/future/dashboard/__next.systems/future/dashboard/__PAGE__.txt', 'future');
  route('quantum/slug');
  put('quantum/slug/__next.quantum/$d$slug/__PAGE__.txt', 'dynamic');
  assert.equal(normalize(root).aliasesCreated, 2);
  assert.equal(readFileSync(join(root,'systems/future/dashboard/__next.systems.future.dashboard.__PAGE__.txt'),'utf8'),'future');
  assert.equal(readFileSync(join(root,'quantum/slug/__next.quantum.$d$slug.__PAGE__.txt'),'utf8'),'dynamic');
});

test('unrelated public assets are not touched', t => {
  const { root, put, route } = fixture(t);
  put('assets/__next.fake/__PAGE__.txt');
  route('systems/future-bond');
  put('systems/future-bond/__next.systems/future-bond/other.json');
  assert.equal(normalize(root).aliasesCreated,0);
  assert.equal(existsSync(join(root,'assets/__next.fake.__PAGE__.txt')),false);
});

test('conflict prevents any new aliases and preserves prior bytes', t => {
  const { root, put, route } = fixture(t);
  route('a'); route('z');
  put('a/__next.a/__PAGE__.txt', 'a');
  put('z/__next.z/__PAGE__.txt', 'new');
  const existing = put('z/__next.z.__PAGE__.txt','old');
  assert.throws(() => normalize(root), /Conflicting segment alias/);
  assert.equal(readFileSync(existing,'utf8'),'old');
  assert.equal(existsSync(join(root,'a/__next.a.__PAGE__.txt')),false);
});

test('two different nested names cannot silently collide', t => {
  const { root, put, route } = fixture(t);
  route('systems');
  put('systems/__next.systems/a.b/__PAGE__.txt','a');
  put('systems/__next.systems/a/b/__PAGE__.txt','b');
  assert.throws(() => normalize(root), /Conflicting segment alias/);
  assert.equal(existsSync(join(root,'systems/__next.systems.a.b.__PAGE__.txt')),false);
});

test('linked generated segment rejected', {skip:process.platform==='win32'}, t => {
  const { root, put, route } = fixture(t);
  route('systems');
  const src=put('outside.txt');
  mkdirSync(join(root,'systems/__next.systems'));
  symlinkSync(src,join(root,'systems/__next.systems/__PAGE__.txt'));
  assert.throws(() => normalize(root), /Unexpected RSC export link/);
});
