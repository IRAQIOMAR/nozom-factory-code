import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const get = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const path = fileURLToPath(new URL('./dist/worker.js', import.meta.url));
const files = new Map([['/web.js', ['web.js','text/javascript; charset=utf-8']], ['/web.css', ['web.css','text/css; charset=utf-8']], ['/', ['index.html','text/html; charset=utf-8']]]);
const seen = new Set();
const old = '__FACTORY_BUILD_ID__';
const staged = get('worker-template.mjs').split('\n').map((line) => {
  const match = /^  \/\/ editable asset: (.+)$/.exec(line);
  if (!match) return line;
  const key = match[1], info = files.get(key);
  if (!info || seen.has(key)) throw Error(`Unrecognized or repeated editable asset: ${key}`);
  seen.add(key);
  return `  ${JSON.stringify([key, [get(info[0]), info[1]]])},`;
}).join('\n');
if (seen.size !== files.size || !staged.includes(old)) throw Error('Missing asset markers or build placeholder');
const id = createHash('sha256').update(staged).digest('hex').slice(0, 16);
const source = staged.replaceAll(old, id);
mkdirSync(dirname(path), { recursive: true });
writeFileSync(path, source);
console.log(`Built dist/worker.js (${Buffer.byteLength(source)} bytes), version ${id}`);
