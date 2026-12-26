// Kullanım: node tools/sayfa.mjs (hepsi) ya da node tools/sayfa.mjs D05 D06
// Tasarımların puanını yeniden hesaplar, geçenleri secenekler.html dosyasında yan yana gösterir.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (...p) => JSON.parse(readFileSync(join(root, ...p), 'utf8'));
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const project = read('project.json');
const passed = [];
const wanted = process.argv.slice(2);
const dirs = readdirSync(join(root, 'rounds')).filter((d) => /^D\d+-/.test(d) && (!wanted.length || wanted.includes(d.split('-')[0])));
for (const dir of dirs) {
  const id = dir.split('-')[0];
  if (!existsSync(join(root, 'rounds', dir, 'verdict.json'))) { console.log(dir, 'puanlanmamış, atlandı'); continue; }
  const v = read('rounds', dir, 'verdict.json');
  if (v.scores.length !== 10 || v.scores.some((n) => !Number.isInteger(n) || n < 0 || n > 10)) throw new Error(`${dir}: puanlar bozuk`);
  const total = Math.max(v.scores.reduce((a, b) => a + b, 0), v.floor || 0, v.scores.some((n) => n >= 8) ? 35 : 0);
  const ok = total <= project.limit && v.fit !== false && project.screens.every((s) => existsSync(join(root, 'rounds', dir, `${s.id}.png`)));
  console.log(dir, total, ok ? 'geçti' : 'ELENDİ', v.must_fix.length ? `\n  - ${v.must_fix.join('\n  - ')}` : '');
  if (ok) passed.push({ id, dir, total, ...read('rounds', dir, 'design.json') });
}
// Yeni tur üstte, tur içinde düşük puan önce
passed.sort((a, b) => b.group.localeCompare(a.group, 'tr') || a.total - b.total);
const img = (d, s) => `rounds/${d.dir}/${s.id}.png`;
writeFileSync(join(root, 'secenekler.html'), `<!DOCTYPE html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(project.title)}: tasarım seçenekleri</title>
<style>*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font:16px/1.5 system-ui,sans-serif;background:#e4e4e4;color:#1c1c1c;display:grid;grid-template-columns:220px minmax(0,1fr)}
nav{position:sticky;top:0;height:100vh;padding:24px 20px;background:#d6d6d6}nav a{display:flex;justify-content:space-between;padding:10px 0;color:inherit}nav p{margin:0 0 12px;font-weight:600}
section{padding:32px 32px 48px;border-bottom:1px solid #bbb}h2{margin:0;font-size:26px}section>p{max-width:70ch;margin:8px 0}
.s{display:flex;gap:24px;align-items:flex-start;margin-top:20px}figure{margin:0;flex:1 1 0}figure:last-child{flex-grow:2.3}figcaption{margin-bottom:8px}figcaption a{color:#1d3fae;font-weight:600}
button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}img{display:block;width:100%}:focus-visible{outline:3px solid #1d3fae;outline-offset:3px}
dialog{width:min(96vw,1440px);max-height:94vh;padding:0;border:0;overflow:auto}dialog img{width:auto;max-width:100%;margin:auto}dialog button{position:sticky;top:0;padding:12px;background:#1c1c1c;color:#fff;font:inherit;cursor:pointer}
@media(max-width:900px){body{display:block}nav{position:static;height:auto}section{padding:24px 16px}.s{flex-direction:column}figure{width:100%}}</style>
<nav><p>Seçenekler</p>${passed.map((d) => `<a href="#${d.id}"><span>${esc(d.name)}</span><span>${d.total}</span></a>`).join('')}</nav>
<main>${passed.map((d) => `<section id="${d.id}"><h2>${esc(d.name)}</h2><p>${esc(d.group)}</p><p>${esc(d.text)}</p><p>Sıradanlık puanı ${d.total} / 100, düşük olan daha iyi. Klasör: rounds/${d.dir}</p><div class="s">${project.screens.map((s) => `<figure><figcaption>${esc(s.label)}<br><a href="rounds/${d.dir}/${s.id}.html" target="_blank">Canlı hâlini dene</a></figcaption><button aria-label="Resmi büyüt"><img alt="${esc(`${d.name}: ${s.label}`)}" src="${img(d, s)}"></button></figure>`).join('')}</div></section>`).join('')}</main>
<dialog><button>Kapat</button><img alt=""></dialog>
<script>const d=document.querySelector('dialog');document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{const i=b.firstChild;d.lastChild.src=i.src;d.lastChild.alt=i.alt;d.showModal();d.scrollTop=0});d.onclick=e=>{if(e.target!==d.lastChild)d.close()}</script></html>`);
console.log(`${passed.length} tasarım -> tasarim/secenekler.html`);
