// Next.js static export on Windows can retain path separators inside RSC
// segment filenames. Normalize only generated route-local segment payloads;
// preserve originals, and leave correctly flattened exports unchanged.
import { existsSync, lstatSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

function regular(path) {
  if (!lstatSync(path).isFile()) throw new Error(`Not a regular export file: ${path}`);
  return readFileSync(path);
}

export function normalizeStaticExportSegments(outDir) {
  const root = resolve(outDir);
  if (!lstatSync(root).isDirectory()) throw new Error(`Not an export directory: ${root}`);
  const planned = new Map();
  let existing = 0;
  function segments(route, dir, parts) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const src = join(dir, entry.name);
      const names = [...parts, entry.name];
      if (entry.isDirectory()) segments(route, src, names);
      else if (entry.isSymbolicLink()) throw new Error(`Unexpected RSC export link: ${src}`);
      else if (entry.isFile() && entry.name.endsWith('.txt')) {
        const dst = join(route, names.join('.'));
        const raw = regular(src);
        if (planned.has(dst)) {
          if (!planned.get(dst).equals(raw)) throw new Error(`Conflicting segment alias: ${dst}`);
        } else if (existsSync(dst)) {
          if (!regular(dst).equals(raw)) throw new Error(`Conflicting segment alias: ${dst}`);
          existing++;
        } else {
          // Also reject a dangling symlink rather than writing through it.
          try { lstatSync(dst); throw new Error(`Occupied segment alias: ${dst}`); }
          catch (error) { if (error.code !== 'ENOENT') throw error; }
          planned.set(dst, raw);
        }
      }
    }
  }
  function routes(dir) {
    const entries = readdirSync(dir, { withFileTypes: true });
    const files = new Set(entries.filter(e => e.isFile()).map(e => e.name));
    const generated = ['index.html', '__next._tree.txt', '__next._full.txt'].every(n => files.has(n));
    for (const entry of entries) {
      if (entry.name.startsWith('__next.')) {
        if (generated && entry.isDirectory()) segments(dir, join(dir, entry.name), [entry.name]);
        else if (generated && entry.isSymbolicLink()) throw new Error(`Unexpected RSC export link: ${entry.name}`);
      } else if (entry.isDirectory() && entry.name !== '_next') {
        routes(join(dir, entry.name));
      }
    }
  }
  routes(root);
  // Check every collision before any write. Never overwrite accepted output.
  for (const [dst, raw] of planned) {
    writeFileSync(dst, raw, { flag: 'wx' });
    if (!regular(dst).equals(raw)) throw new Error(`Segment alias byte mismatch: ${dst}`);
  }
  return { aliasesCreated: planned.size, aliasesAlreadyPresent: existing };
}
