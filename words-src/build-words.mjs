// Builds app/src/words/en.json for TikTalk 2 from TikTalk's word list plus avoid/*.txt
// (lines like:  Word => a | b | c ). Islamic and Arab Heritage are left out on purpose.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = 'C:/Users/YEHIA/dev/Ziago clone/projects';
const SRC = `${ROOT}/ziago-co/app/src/words/en.json`;
const OUT = fileURLToPath(new URL('../src/words/en.json', import.meta.url));
const DIR = fileURLToPath(new URL('./avoid', import.meta.url));
const SKIP = new Set(['islamic', 'arab-heritage']);
const partial = process.argv.includes('--partial');
const bank = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const entries = new Map(); const errors = [];
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.txt'))) {
  fs.readFileSync(path.join(DIR, f), 'utf8').split(/\r?\n/).forEach((line, i) => {
    if (!line.trim() || line.startsWith('#')) return;
    const [w, rest] = line.split(' => ');
    const a = (rest ?? '').split('|').map((x) => x.trim());
    const at = `${f}:${i + 1}`;
    if (!rest) return errors.push(`${at} no "=>"`);
    if (entries.has(w)) errors.push(`${at} duplicate entry ${w}`);
    if (a.length !== 3 || a.some((x) => !x)) errors.push(`${at} ${w}: needs exactly 3, got ${a.length}`);
    if (a.some((x) => x.length > 20)) errors.push(`${at} ${w}: too long`);
    if (new Set(a.map((x) => x.toLowerCase())).size !== a.length) errors.push(`${at} ${w}: repeated avoid word`);
    const toks = w.toLowerCase().replace(/\(.*?\)/g, '').split(/[^a-z0-9'\u00c0-\u024f]+/).filter((t) => t.length > 2);
    for (const x of a) if (x.toLowerCase() === w.toLowerCase() || toks.includes(x.toLowerCase())) errors.push(`${at} ${w}: "${x}" is part of the word already`);
    entries.set(w, { a, at });
  });
}
const categories = []; const avoid = {}; const used = new Set(); const missing = [];
for (const c of bank.categories) {
  if (SKIP.has(c.id)) continue;
  const words = [];
  for (const w of c.words) {
    const key = entries.has(w) ? w : w.replace(/\s*\([^)]*\)\s*$/, '');
    const e = entries.get(key);
    if (!e) { missing.push(`${c.id}: ${w}`); continue; }
    if (avoid[w]) continue; // same word in two categories (e.g. Kebab): keep the first
    avoid[w] = e.a; used.add(key); words.push(w);
  }
  if (words.length) categories.push({ ...c, words });
}
const unknown = [...entries.keys()].filter((w) => !used.has(w));
for (const w of unknown) errors.push(`${entries.get(w).at} ${w}: not a word in TikTalk's list`);
console.log('entries', entries.size, '| words in bank', categories.reduce((n, c) => n + c.words.length, 0), '| missing', missing.length, '| errors', errors.length);
if (errors.length) console.log(errors.join('\n'));
if (missing.length) console.log('MISSING:\n' + missing.join('\n'));
if (errors.length || (missing.length && !partial)) { console.log('not written'); process.exit(1); }
fs.writeFileSync(OUT, JSON.stringify({ lang: bank.lang, dir: bank.dir, categories, avoid }, null, 2).replace(/\n/g, '\r\n'));
console.log('written:', categories.map((c) => `${c.id} ${c.words.length}`).join(', '));
