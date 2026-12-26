// Kullanım: node tools/shot.mjs rounds/D01-ad [başka klasörler]
// Her ekranı tam ölçüsünde çeker, denetler, sheet.png üretir. Ek paket gerektirmez.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const project = JSON.parse(readFileSync(join(root, 'project.json'), 'utf8'));
const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((path) => path && existsSync(path));
if (!chrome) throw new Error('Chrome bulunamadı. Yolunu CHROME_PATH ortam değişkenine yaz.');
const profile = mkdtempSync(join(tmpdir(), 'shot-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, no) => {
  let s = '';
  proc.stderr.on('data', (d) => { s += d; const m = /ws:\/\/\S+/.exec(s); if (m) ok(m[0]); });
  setTimeout(() => no(new Error('Chrome açılmadı')), 15000);
});
const ws = new WebSocket(wsUrl);
await new Promise((r) => (ws.onopen = r));
let seq = 0; const waits = new Map(); let events = [];
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { const w = waits.get(m.id); waits.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); }
  else events.push(m);
};
const call = (method, params = {}, sessionId) => new Promise((ok, no) => {
  const id = ++seq; waits.set(id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId }));
});
async function openPage(url, width, height, scale) {
  const { targetId } = await call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true });
  const c = (m, p) => call(m, p, sessionId);
  await c('Page.enable'); await c('Runtime.enable'); await c('Network.enable'); await c('Log.enable');
  await c('Network.setBlockedURLs', { urls: ['http://*', 'https://*'] });
  await c('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
  events = [];
  await c('Page.navigate', { url });
  const evaluate = async (expression) => {
    const r = await c('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text); return r.result.value;
  };
  for (let i = 0; i < 100 && !(await evaluate('document.readyState==="complete" && location.href!=="about:blank"')); i++) await new Promise((r) => setTimeout(r, 50));
  await evaluate('document.fonts.ready.then(()=>1)');
  await new Promise((r) => setTimeout(r, 1500)); // giriş hareketleri bitsin
  return { c, evaluate, close: () => call('Target.closeTarget', { targetId }) };
}
const audit = (min) => `(() => {
  const out = [], W = innerWidth, add = (s) => out.length < 40 && out.push(s);
  if (document.documentElement.scrollWidth > W) add('YATAY TAŞMA ' + document.documentElement.scrollWidth + ' > ' + W);
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0,0,1,1); cv.fillStyle = c; cv.fillRect(0,0,1,1); const d = cv.getImageData(0,0,1,1).data; return [d[0],d[1],d[2],d[3]/255]; };
  const lum = ([r,g,b]) => { const f = (v) => ((v/=255) <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4); return .2126*f(r)+.7152*f(g)+.0722*f(b); };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const t = walk.currentNode.textContent.trim(); if (!t) continue;
    const el = walk.currentNode.parentElement, cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || ['SCRIPT','STYLE','TITLE'].includes(el.tagName)) continue;
    const range = document.createRange(); range.selectNodeContents(walk.currentNode); const r = range.getBoundingClientRect();
    if (!r.width) continue;
    const name = '"' + t.slice(0, 30) + '"', size = parseFloat(cs.fontSize);
    if (size < ${min}) add('KÜÇÜK YAZI ' + size + 'px ' + name);
    if (r.left < -1 || r.right > W + 1) add('EKRAN DIŞI ' + name);
    let bg = [255,255,255,1], picture = false, layers = [];
    for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') { picture = true; break; } const b = rgb(s.backgroundColor); if (b[3] > 0) { layers.push(b); if (b[3] === 1) break; } }
    if (picture || el.closest('svg')) continue;
    for (const l of layers.reverse()) bg = bg.map((v, i) => i < 3 ? l[i]*l[3] + v*(1-l[3]) : 1);
    const fg = rgb(cs.color), mix = fg.map((v,i) => i<3 ? v*fg[3]+bg[i]*(1-fg[3]) : 1);
    const a = lum(mix), b = lum(bg), ratio = (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    if (ratio < (size >= 24 ? 3 : 4.5)) add('KONTRAST ' + ratio.toFixed(2) + ' ' + name);
  }
  for (const e of document.querySelectorAll('button,a,input,[role=button]')) { const r = e.getBoundingClientRect(); if (r.width && r.height < 24) add('KÜÇÜK HEDEF ' + Math.round(r.height) + 'px "' + (e.textContent||e.name||'').trim().slice(0,30) + '"'); }
  for (const f of document.fonts) if (f.status === 'error') add('YAZI TİPİ YÜKLENMEDİ ' + f.family);
  for (const i of document.images) if (!i.naturalWidth) add('RESİM YÜKLENMEDİ ' + i.src.slice(-60));
  return out; })()`;
try {
  for (const arg of process.argv.slice(2)) {
    const dir = resolve(arg); const shots = [];
    console.log(`\n== ${arg}`);
    for (const s of project.screens) {
      const file = join(dir, `${s.id}.html`);
      if (!existsSync(file)) { console.log(`${s.id}: DOSYA YOK`); continue; }
      const auto = s.height === 'auto', h = auto ? (s.width < 600 ? 844 : 900) : s.height;
      const page = await openPage(pathToFileURL(file).href, s.width, h, s.scale);
      let full = h;
      if (auto) full = await page.evaluate('Math.ceil(document.documentElement.getBoundingClientRect().height)');
      else { const real = await page.evaluate('document.documentElement.scrollHeight'); if (real > h) console.log(`${s.id}: DİKEY TAŞMA ${real} > ${h}`); }
      const issues = await page.evaluate(audit(project.min_text));
      const bad = events.filter((e) => e.method === 'Runtime.exceptionThrown' || (e.method === 'Network.requestWillBeSent' && /^https?:/.test(e.params.request.url)));
      const { data } = await page.c('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: s.width, height: Math.max(full, 1), scale: 1 } });
      writeFileSync(join(dir, `${s.id}.png`), Buffer.from(data, 'base64'));
      shots.push({ ...s, full, data });
      console.log(`${s.id}: ${s.width}x${full}, ${issues.length ? '\n  ' + issues.join('\n  ') : 'denetim temiz'}`);
      for (const e of bad) console.log('  UZAK DOSYA / HATA', e.params.request?.url ?? e.params.exceptionDetails?.text);
      await page.close();
    }
    const H = 1000, gap = 40;
    const cells = shots.map((s) => { const z = Math.min(1, s.width < 600 ? H / s.full : 900 / s.width); return { ...s, w: Math.round(s.width * z), h: Math.round(s.full * z) }; });
    const html = `<body style="margin:0;background:#8a8a8a;display:flex;gap:${gap}px;padding:${gap}px;align-items:flex-start;width:max-content">${cells.map((c) => `<img src="data:image/png;base64,${c.data}" width="${c.w}" height="${c.h}">`).join('')}</body>`;
    const tmp = join(profile, 'sheet.html'); writeFileSync(tmp, html);
    const w = cells.reduce((a, c) => a + c.w + gap, gap), h = Math.max(...cells.map((c) => c.h)) + 2 * gap;
    const page = await openPage(pathToFileURL(tmp).href, w, h, 1);
    const { data } = await page.c('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(dir, 'sheet.png'), Buffer.from(data, 'base64')); await page.close();
  }
} finally {
  await call('Browser.close').catch(() => {}); ws.close();
  await new Promise((r) => (proc.exitCode !== null ? r() : proc.once('exit', r)));
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
}
