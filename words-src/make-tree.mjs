// Writes word-tree.html: every category as a folder, every word with its 3 forbidden words.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const bank = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../src/words/en.json', import.meta.url)), 'utf8'));
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const total = bank.categories.reduce((n, c) => n + c.words.length, 0);
const cats = bank.categories.map((c) => `<details><summary><span>${c.emoji} ${esc(c.name)}</span><em>${c.words.length}</em></summary>
<ul>${c.words.map((w) => `<li data-q="${esc((w + ' ' + bank.avoid[w].join(' ')).toLowerCase())}"><b dir="auto">${esc(w)}</b><span>${bank.avoid[w].map((a) => `<i>${esc(a)}</i>`).join('')}</span></li>`).join('')}</ul></details>`).join('\n');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TikTalk 2 word tree</title>
<style>
:root{color-scheme:dark}body{margin:0;font:16px/1.4 system-ui,sans-serif;background:#0b1224;color:#e6edf7}
main{max-width:760px;margin:0 auto;padding:1rem 1rem 4rem}h1{font-size:1.3rem;margin:.5rem 0}p{color:#94a3b8;margin:.2rem 0 1rem}
input{width:100%;box-sizing:border-box;padding:.7rem .9rem;border-radius:10px;border:1px solid #243049;background:#111b33;color:inherit;font:inherit;margin-bottom:.8rem}
details{border:1px solid #243049;border-radius:10px;margin:.5rem 0;background:#0f1830}summary{cursor:pointer;padding:.7rem .9rem;display:flex;justify-content:space-between;gap:1rem;font-weight:600}
summary em{font-style:normal;color:#94a3b8;font-weight:400}ul{list-style:none;margin:0;padding:0 .9rem .6rem}
li{display:flex;flex-wrap:wrap;align-items:baseline;gap:.2rem .8rem;padding:.45rem 0;border-top:1px solid #1b2742}li b{min-width:11rem}
li span{display:flex;flex-wrap:wrap;gap:.3rem}i{font-style:normal;font-size:.9rem;padding:.05rem .55rem;border-radius:999px;border:1px solid #2b3b5e;color:#9fb0cc}
.hide{display:none}
</style></head><body><main>
<h1>TikTalk 2 word tree</h1><p>${total} words in ${bank.categories.length} categories. Each word is followed by the 3 words the describer can't say. Click a folder to open it, or search.</p>
<input id="q" type="search" placeholder="Search a word or a forbidden word" autocomplete="off">
<div id="tree">
${cats}
</div></main>
<script>
const q=document.getElementById('q');
q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();
for(const d of document.querySelectorAll('#tree details')){let n=0;
for(const li of d.querySelectorAll('li')){const ok=!v||li.dataset.q.includes(v);li.classList.toggle('hide',!ok);if(ok)n++;}
d.classList.toggle('hide',!n);d.open=!!v&&n>0;}});
</script></body></html>`;
fs.writeFileSync(fileURLToPath(new URL('../../word-tree.html', import.meta.url)), html);
console.log('written', total, 'words');
