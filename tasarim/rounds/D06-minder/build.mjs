// node build.mjs → davet.html, planlarim.html, tanitim.html
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { ciz, cerceve } from './minder.mjs';
// Yalnızca WebP yazmak için; deponun kurulu sharp paketini kullanır.
const sharp = createRequire(new URL('../../../node_modules/.pnpm/node_modules/x.js', import.meta.url))('sharp');

const yay = (d, k, m) => { const w = Math.sqrt(k / m), z = d / (2 * Math.sqrt(k * m)), wd = w * Math.sqrt(1 - z * z), at = (t) => 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
  let e = 0; for (let t = 0; t < 2; t += .01) if (Math.abs(1 - at(t)) > .005) e = t + .01;
  return `linear(${Array.from({ length: 25 }, (_, i) => (i === 24 ? 1 : +at(e * i / 24).toFixed(3))).join(',')})`; };
const MURDUM = '#3A1330';
// Düz mavi = boş yer. Senin minderin tek açık renkli, mavi yollu olandır; ötekiler evin kumaşları.
const ev = {
  visne: { bez: 'visne' }, hardal: { bez: 'hardal' }, murdum: { bez: 'murdum' }, zeytin: { bez: 'zeytin' },
  cubuk: { bez: 'hardal', desen: 'cubuk', dr: ['#A8324A', '#F4E3C8'] },
  suyolu: { bez: 'murdum', desen: 'suyolu', dr: ['#DD9A22', '#4A1B39'] },
  benek: { bez: 'visne', desen: 'benek', dr: ['#F4E3C8'] },
  sen: { bez: 'keten', desen: 'sen', dr: ['#4553D8'], biyeRenk: '#2C37A8' },
};
// Resimler sonda topluca WebP olur; şablonda yalnızca adı durur.
const resimler = new Map();
const ekle = (kareler, kalite) => { const key = JSON.stringify([kareler, kalite]); if (!resimler.has(key)) resimler.set(key, { ad: `@@${resimler.size}@@`, kareler, kalite }); return resimler.get(key).ad; };
const minder = ({ kalite = 80, ...o }) => { const c = cerceve(o.egim || 0); return `<image x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" href="${ekle([o], kalite)}"/>`; };
/** Çökme kareleri tek şeritte alt alta; yay hangi karenin görüneceğini seçer. ortu: oturanın kumaşı ortadan yayılır. */
const KARE = 15, SON = 1.25;
const kareler = ({ kalite = 78, ...o }, ortu) => { const c = cerceve(0), l = Array.from({ length: KARE }, (_, i) => { const d = i / (KARE - 1) * SON; return { ...o, d, ortu: { ...ortu, r: d < .12 ? 0 : d > .8 ? 2 : (d - .12) / .68 * 1.5 } }; });
  return `<svg x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" style="overflow:hidden"><image class="serit" data-h="${c.h}" width="${c.w}" height="${c.h * KARE}" preserveAspectRatio="none" href="${ekle(l, kalite)}"/></svg>`; };
const css = `
${[400, 700].map((w) => `@font-face{font-family:Sansita;font-weight:${w};font-display:block;src:url(sansita-latin-ext-${w}-normal.woff2) format('woff2');unicode-range:U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+20A0-20AB}
@font-face{font-family:Sansita;font-weight:${w};font-display:block;src:url(sansita-latin-${w}-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2212}`).join('\n')}
:root{--zemin:#F8CF98;--yer:#EFB473;--alan:#FFF4E2;--metin:${MURDUM};--sonuk:#6A3036;--eylem:#4553D8;--eylem-ustu:#fff;--cizgi:#9A5A3C;--koyu:#4C1D3D;
--snappy:${yay(18, 320, .6)};--smooth:${yay(22, 180, 1)}}
*{box-sizing:border-box}html,body{margin:0}body{font:400 17px/1.45 Sansita,sans-serif;color:var(--metin);background:var(--zemin);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;letter-spacing:.005em}
h1,h2,h3,p,ul,ol{margin:0;padding:0;font-weight:400}ul,ol{list-style:none}h1,h2,h3,b{font-weight:700}p{text-wrap:pretty}h1,h2,h3{line-height:1.05;letter-spacing:-.01em;text-wrap:balance}
button,input{font:inherit;color:inherit;margin:0;border:0;padding:0;background:none;-webkit-appearance:none;appearance:none}button{cursor:pointer}a{color:inherit}svg{display:block;overflow:visible}
.logo{display:inline-flex;align-items:center;gap:.4em;font-weight:700;line-height:1;text-decoration:none;letter-spacing:-.005em}
:focus-visible{outline:3px solid ${MURDUM};outline-offset:4px;border-radius:12px}
.ds{position:relative;display:inline-flex;align-items:center;justify-content:center;font-weight:700;text-decoration:none;white-space:nowrap;-webkit-tap-highlight-color:transparent;transition:transform .38s var(--snappy)}
.ds>svg{position:absolute;inset:2px;width:calc(100% - 4px);height:calc(100% - 4px)}.ds>span{position:relative}.ds:active{transform:scale(.96)}
.mavi{color:#fff}.mavi>span{background:#4553D8}
.gir{animation:gir .56s var(--smooth) both;animation-delay:min(calc(var(--i)*45ms),620ms);transform-box:fill-box;transform-origin:50% 90%}
@keyframes gir{from{opacity:0;transform:translateY(-26px) scale(.9)}35%{opacity:1}}
@media (prefers-reduced-motion:reduce){*,*::before{animation:none!important;transition:none!important}}`;

// Dikilmiş kılıf biçimi: köşeler dışarı çekik, kenarlar içe hafif kavisli
function kilif(w, h, c = 4, r = 15) {
  return `M${r} 0Q${w / 2} ${2 * c} ${w - r} 0Q${w} 0 ${w} ${r}Q${w - c} ${h / 2} ${w} ${h - r}Q${w} ${h} ${w - r} ${h}Q${w / 2} ${h - 2 * c} ${r} ${h}Q0 ${h} 0 ${h - r}Q${c} ${h / 2} 0 ${r}Q0 0 ${r} 0Z`;
}
function kilifSvg(w, h, tur) {
  const p = kilif(w, h, Math.min(3, w * .011), Math.min(18, h * .3)), base = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">`;
  if (tur === 'mavi') return `${base}<path d="${p}" fill="#4553D8" stroke="#2C37A8" stroke-width="5" vector-effect="non-scaling-stroke"/><path d="M12 ${h - 3}Q${w / 2} ${h - 9} ${w - 12} ${h - 3}Q${w / 2} ${h - 19} 12 ${h - 3}Z" fill="#191B6B" opacity=".2"/><path d="${p}" fill="none" stroke="#A9B4FF" stroke-opacity=".55" stroke-width="1.100" vector-effect="non-scaling-stroke"/></svg>`;
  if (tur === 'keten') return `${base}<path d="${p}" fill="#FFF4E2" stroke="#7C1D38" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
  return `${base}<path d="${p}" fill="#FFF4E2" stroke="#9A5A3C" stroke-width="1.500" vector-effect="non-scaling-stroke"/></svg>`;
}
const ds = (t, w, h, tur, ek = '', tag = 'button') => `<${tag} class="ds ${tur}" style="width:${w}px;height:${h}px" ${ek}>${kilifSvg(w, h, tur)}<span>${t}</span></${tag}>`;
const isaretYol = 'M1.300 8.200C.7 4.400 3.200 2.300 6.800 3C10.400 3.700 10.800 9.200 14 9.200C17.200 9.200 17.600 3.700 21.200 3C24.800 2.300 27.300 4.400 26.700 8.200C26.200 12 26.300 16.500 27 20.800C27.500 23.900 25.900 25.500 23 25.300C17 24.800 11 24.800 5 25.300C2.100 25.500 .5 23.900 1 20.800C1.700 16.500 1.800 12 1.300 8.200Z';
const isaret = (s, renk = '#4553D8') => `<svg width="${s}" height="${s}" viewBox="0 0 28 28" aria-hidden="true"><path d="${isaretYol}" fill="${renk}"/></svg>`;
const logo = (px, s, o = {}) => `<${o.tag || 'a href="#"'} class="logo" style="font-size:${px}px">${isaret(s, o.renk)}<span>Minglevipe</span></${(o.tag || 'a').split(' ')[0]}>`;
const sayfa = (ad, stil, govde, js = '') => `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${ad}</title><style>${css}${stil}</style></head>
<body>${govde}${js ? `<script>${js}</script>` : ''}</body></html>`;

// Sohbet halkası: minderler odanın ortasını boş bırakan bir halkada, yüzleri içeri dönük
function halka({ n, a, b, on, arka, res, sira, etkin }) {
  const yer = []; const adim = 720, pts = [];
  for (let i = 0; i <= adim; i++) { const f = Math.PI / 2 + i / adim * 2 * Math.PI, e = .84; const c = Math.cos(f), s = Math.sin(f);
    const x = a * Math.sign(c) * Math.abs(c) ** e, y = b * Math.sign(s) * Math.abs(s) ** e, o = arka + (on - arka) * (y + b) / (2 * b); pts.push([x, y, o, f]); }
  const len = [0]; for (let i = 1; i <= adim; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], (pts[i][1] - pts[i - 1][1]) * 1.18) / pts[i][2]);
  for (let k = 0; k < n; k++) { const t = len[adim] * k / n; const i = len.findIndex((v) => v >= t); yer.push([...pts[i], k]); }
  return yer.sort((p, q) => p[1] - q[1]).map(([x, y, o, , k], z) => {
    let yaw = Math.atan2(-y / Math.sin(38 * Math.PI / 180), x) * 180 / Math.PI + 90; yaw = ((yaw + 45) % 90 + 90) % 90 - 45; if (Math.abs(yaw) > 32) yaw *= .8;
    const s = sira[k], bos = s === 'bos', opt = { res: res * o, seed: k * 1.37 + 2, yaw, ...(bos ? { bez: 'mavi' } : { d: 1.12, ...ev[s] }) };
    const ic = bos && etkin[k] ? kareler(opt, ev[etkin[k]]) : minder(opt);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${o.toFixed(3)})"><g class="gir yer${bos ? ' bos' : ''}" data-k="${k}" style="--i:${z}">${ic}</g></g>`;
  }).join('');
}
// Üst üste minderler: her biri bir oy
const yigin = (list, s, res, i0 = 0) => list.map((ad, i) => { const ust = i === list.length - 1; return `<g transform="translate(${(((i * 37) % 7) - 3) * 1.1 * s} ${-i * 35 * s}) scale(${s})"><g class="gir" style="--i:${i0 + i}">${minder({ res, seed: i * 2.1 + i0 + 1, yaw: ((i * 53) % 17) - 8, d: ust ? .12 : .62, golge: i === 0 ? 'tam' : 'dar', dugme: ust, ...ev[ad] })}</g></g>`; }).join('');

const yayJs = `
const az=matchMedia('(prefers-reduced-motion:reduce)').matches;
function cok(g,geri){ // bouncy 11/160/0,9
 const im=g.querySelector('.serit'),son=${KARE - 1},goster=v=>im.setAttribute('y',-Math.max(0,Math.min(son,Math.round(v*son)))*im.dataset.h);
 const hedef=.86;if(az){goster(geri?0:hedef);return}
 const t0=performance.now(),z=11/(2*Math.sqrt(160*.9)),w=Math.sqrt(160/.9),wd=w*Math.sqrt(1-z*z),id=(g._id=(g._id||0)+1);
 (function f(n){const t=Math.max(0,(n-t0)/1000);const p=1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t));if(g._id!==id)return;goster((geri?1-p:p)*hedef);if(t<1.1)requestAnimationFrame(f)})(t0)}
function sarsil(g,svg){if(az)return;const m=g.getBoundingClientRect(),cx=m.x+m.width/2,cy=m.y+m.height/2;
 svg.querySelectorAll('.yer').forEach(o=>{if(o===g)return;const r=o.getBoundingClientRect(),d=Math.hypot(r.x+r.width/2-cx,r.y+r.height/2-cy)/m.width;if(d>2.3)return;
 o.animate([{transform:'none'},{transform:'translateY('+(-26/(d+.4))+'px)'},{transform:'none'}],{duration:380,delay:60+d*50,easing:'cubic-bezier(.3,.7,.4,1)'})})}
function sayi(el,v){if(el.textContent===String(v))return;el.textContent=v;if(!az)el.animate([{transform:'translateY(-55%)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:getComputedStyle(document.documentElement).getPropertyValue('--smooth')})}`;

/* ---------- davet ---------- */
const dizi = ['bos', 'cubuk', 'visne', 'zeytin', 'suyolu', 'hardal', 'zeytin', 'benek', 'murdum', 'cubuk', 'zeytin', 'visne', 'bos', 'bos'];
const davet = sayfa('Halı saha maçı, Minglevipe', `
main{width:100%;max-width:480px;margin:0 auto;position:relative}
.duvar{padding:18px 22px 0;height:276px}
h1{font-size:46px;margin-top:20px}
.ne{font-size:25px;font-weight:700;line-height:1.2;margin-top:8px}.kim{margin-top:6px;color:var(--sonuk)}
html{overflow-x:clip}.oda,.cevap{box-shadow:100vw 0 var(--yer),-100vw 0 var(--yer)}
.oda{position:relative;background:var(--yer);height:236px}
.oda>svg{position:absolute;left:50%;top:0}
@media (max-width:389px){.oda>svg{transform:scale(.92);transform-origin:0 50%}h1{font-size:42px}}
.ortada{position:absolute;left:0;right:0;top:44px;text-align:center}.ortada h2{font-size:32px}.ortada p{line-height:1.3;margin-top:3px}
.ortada i,.say{font-style:normal;display:inline-block}
.cevap{background:var(--yer);padding:8px 20px 30px}.mavi{font-size:21px}.cevap .satir{display:flex;gap:10px;margin-top:10px}
.ad{position:relative;height:54px}.ad svg{position:absolute;inset:0;width:100%;height:100%}
.ad label{position:absolute;left:18px;top:0;line-height:54px;color:var(--sonuk)}.ad input{position:absolute;inset:0;width:100%;height:54px;padding:0 18px 0 74px;font-size:19px;font-weight:700}
.not{margin-top:10px;color:var(--sonuk);min-height:25px}.not.uyari{color:#8A1030;font-weight:700}
.tamam{outline:none!important;display:none;min-height:163px}.tamam h2{font-size:30px;margin-bottom:6px}.tamam .ds{margin-top:18px}
.verildi form{display:none}.verildi .tamam{display:block}
.alt{padding:34px 22px 34px}.acik{font-size:20px;line-height:1.45;text-wrap:pretty}
.adres{margin-top:28px}.adres h3{font-size:22px;margin-bottom:3px}
.tak{display:inline-flex;align-items:center;gap:12px;min-height:48px;margin-top:20px;font-weight:700;font-size:19px;color:#2C37A8;text-decoration:none}
.sik{display:flex;align-items:center;width:max-content;min-height:44px;margin-top:14px;font-size:15px;color:var(--sonuk);text-underline-offset:4px}`, `
<main><header class="duvar">${logo(21, 28)}
<h1>Halı saha maçı</h1><p class="ne">9 Ocak Cumartesi, 20:00<br>Kadıköy</p><p class="kim">Mert Can Yıldırımoğlu düzenliyor</p></header>
<section class="oda" aria-label="Yerler"><svg id="oda" width="1" height="236" viewBox="0 0 1 236" aria-hidden="true"><g transform="translate(0 106)">${halka({ n: 14, a: 152, b: 97, on: .385, arka: .30, res: 3, sira: dizi, etkin: { 0: 'sen' } })}</g></svg>
<div class="ortada" aria-live="polite"><h2><i id="kalan">3</i> yer kaldı</h2><p>14 kişilik<br><span class="say" id="gelen">11</span> kişi geliyor, <span class="say" id="belki">2</span> belki</p></div></section>
<section class="cevap" id="cevap"><form novalidate><div class="ad">${kilifSvg(350, 54, 'alan')}<label for="ad">Adın</label><input id="ad" autocomplete="given-name" maxlength="40"></div>
<div class="satir">${ds('Geliyorum', 164, 62, 'mavi', 'type="submit" data-c="g"')}${ds('Belki', 80, 62, 'keten', 'type="button" data-c="b"')}${ds('Gelemem', 86, 62, 'keten', 'type="button" data-c="h"')}</div>
<p class="not" id="not" role="status">Üye olman gerekmez.</p></form>
<div class="tamam" id="tamam" tabindex="-1"><h2 id="sonuc"></h2><p id="sonuc2"></p>${ds('Cevabını değiştir', 190, 52, 'keten', 'type="button" id="geri"')}</div></section>
<section class="alt"><p class="acik">Bu sefer erken gelin, ısınmadan girince Efe’nin dizi gidiyor. Krampon yoksa halı saha ayakkabısı da olur.</p>
<div class="adres"><h3>Açık adres</h3><p id="adres">“Geliyorum” diyenlere görünür.</p></div>
<a class="tak" href="#"><svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true"><path d="${kilif(26, 24, 1, 6)}" transform="translate(1 3)" fill="#4553D8"/><path d="M8.500 1.500V7M19.500 1.500V7" stroke="#2C37A8" stroke-width="3" stroke-linecap="round"/><path d="M14 11V21M9 16H19" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></svg>Takvime ekle</a>
<a class="sik" href="#">Etkinliği şikâyet et</a></section></main>`, `${yayJs}
const $=i=>document.getElementById(i),svg=$('oda'),yerim=svg.querySelector('[data-k="0"]'),form=document.querySelector('form');let c=null;
form.querySelectorAll('.ds').forEach(b=>{b.style.width='';b.style.flex=b.offsetWidth?({g:1.75,b:.88,h:1.17})[b.dataset.c]:1});
function cevapla(t){const ad=$('ad').value.trim();if(!ad){$('not').textContent='Önce adını yaz.';$('not').className='not uyari';$('ad').focus();return}
 c=t;$('not').textContent='Üye olman gerekmez.';$('not').className='not';
 if(t==='g'){cok(yerim);sarsil(yerim,svg);sayi($('kalan'),2);sayi($('gelen'),12);$('adres').textContent='Geldiğin için sana görünür.'}
 if(t==='b')sayi($('belki'),3);
 $('sonuc').textContent=ad+(t==='g'?', geliyorsun.':t==='b'?', belki dedin.':', gelemiyorsun.');
 $('sonuc2').textContent=t==='g'?'Yerin ayrıldı. 9 Ocak Cumartesi, 20:00.':t==='b'?'Karar verince cevabını değiştir.':'Fikrin değişirse cevabını değiştir.';
 $('cevap').classList.add('verildi');$('tamam').focus({preventScroll:true})}
form.onsubmit=e=>{e.preventDefault();cevapla('g')};form.querySelectorAll('[type=button]').forEach(b=>b.onclick=()=>cevapla(b.dataset.c));
$('geri').onclick=()=>{if(c==='g')cok(yerim,true);sayi($('kalan'),3);sayi($('gelen'),11);sayi($('belki'),2);$('adres').textContent='“Geliyorum” diyenlere görünür.';$('cevap').classList.remove('verildi')};`);

/* ---------- planlarım ---------- */
// Gelenler duvar dibinde; senin minderin öne çekilmiş ve büyük, boş yerler sağda ayrı durur.
const duvarDibi = () => ['visne', 'hardal', 'suyolu', 'zeytin', 'benek', 'cubuk', 'murdum', 'visne', 'zeytin', 'hardal'].map((ad, i) => [ad, (i - 4.5) * 35, 0, .205, { d: 1.15 }])
  .concat([['sen', -133, 67, .43, { d: 1.12, yaw: -6 }]], [0, 1, 2].map((i) => ['bos', 58 + i * 50, 63, .275, {}]))
  .map(([ad, x, y, sc, ek], i) => `<g transform="translate(${x} ${y}) scale(${sc})"><g class="gir" style="--i:${i}">${minder({ res: sc * 3, seed: i + 1, yaw: ((i * 29) % 13) - 6, ...ev[ad], ...ek })}</g></g>`).join('');
const oy4 = ['visne', 'hardal', 'zeytin', 'hardal'], oy7 = ['hardal', 'visne', 'zeytin', 'cubuk', 'visne', 'hardal', 'benek'], oy2 = ['zeytin', 'cubuk'];
const sek = (d, ad, secili, ek = '') => `<a href="#" ${secili ? 'aria-current="page"' : ''}><svg width="30" height="28" viewBox="0 0 30 28" aria-hidden="true">${d}</svg>${ad}</a>`;
const mP = (w, h, x, y, f) => `<path d="${kilif(w, h, .8, Math.min(w, h) * .28)}" transform="translate(${x} ${y})" fill="${f}"/>`;
const ik = {
  plan: (f) => mP(24, 8, 3, 2, f) + mP(26, 8, 2, 10.500, f) + mP(26, 8, 2, 19, f),
  ol: (f) => mP(26, 24, 2, 2, f) + '<path d="M15 9V19M10 14H20" stroke="#FFF4E2" stroke-width="2.800" stroke-linecap="round"/>',
  ark: (f) => `<circle cx="9.500" cy="8" r="4.800" fill="${f}"/><circle cx="21" cy="9.500" r="4" fill="${f}"/>` + mP(15, 9, 2, 16.500, f) + mP(10, 8, 18.500, 17.500, f),
  pro: (f) => `<circle cx="15" cy="8" r="5.600" fill="${f}"/>` + mP(24, 10, 3, 16, f),
};
const plan = sayfa('Planlarım, Minglevipe', `
body{height:844px;overflow:hidden}main{width:390px;height:844px;position:relative;margin:0 auto;background:var(--zemin);overflow:hidden}
.dc{height:47px;padding:15px 30px 0 34px;display:flex;justify-content:space-between;font-weight:700;font-size:16px;line-height:20px}.dc svg{margin-top:3px}
.ust{display:flex;justify-content:space-between;align-items:center;height:46px;padding:0 12px 0 20px}.ust p{display:flex;align-items:center;gap:9px;font-weight:700;font-size:20px}
.zil{position:relative;width:48px;height:48px;display:grid;place-items:center}.zil b{position:absolute;left:27px;top:2px;min-width:20px;height:20px;border-radius:9px 9px 9px 7px;background:#A8324A;color:#fff;font-size:13px;line-height:20px;text-align:center}
.bir{padding:4px 20px 0;height:92px}.bir h1{font-size:35px}.bir p{font-size:18px;font-weight:700;margin-top:4px}
.seki{position:relative;height:122px;background:linear-gradient(var(--zemin) 0 10px,var(--yer) 10px)}.seki svg{position:absolute;left:50%;top:0}.seki p{position:absolute;left:112px;top:52px;line-height:1.25}.seki b{display:block;font-size:19px}
.oy{background:linear-gradient(var(--koyu) 0 206px,#5E2A4B 206px);color:#FFF4E2;height:278px;padding:18px 20px 0;position:relative}.oy h2{font-size:27px}.oy>p{margin-top:3px;color:#F8D9B4;line-height:1.35}.mavi{font-size:20px}.oy .ds{position:absolute;right:20px;top:20px;font-size:20px}
.oy ol{position:absolute;left:12px;right:12px;bottom:12px;display:grid;grid-template-columns:repeat(3,1fr)}.oy li{text-align:center;line-height:1.2}.oy li svg{margin:0 auto 9px}.oy li b{display:block;font-size:18px}.oy li span{font-size:15px;color:#F8D9B4}
.liste{padding:4px 20px 0;position:relative}.liste li{display:flex;align-items:center;justify-content:space-between;height:81px;position:relative}
.liste h3{font-size:20px}.liste p{font-size:15.500px;line-height:1.3;margin-top:3px}.liste .du{font-weight:700;color:var(--metin)}.liste .so{color:var(--sonuk)}
.liste svg{flex:none}
nav{position:absolute;left:0;right:0;bottom:0;height:88px;background:#FFF4E2;display:grid;grid-template-columns:repeat(4,1fr);padding:7px 6px 34px}
nav a{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:13px;line-height:16px;text-decoration:none;color:var(--metin)}nav a[aria-current]{font-weight:700}nav a[aria-current] svg{background:var(--yer);box-shadow:0 0 0 4px var(--yer);border-radius:5px}nav svg{width:26px;height:24px}`, `
<main><div class="dc"><span>9:41</span><svg width="66" height="14" viewBox="0 0 66 14" fill="${MURDUM}" aria-hidden="true"><rect x="0" y="9" width="3" height="4" rx="1"/><rect x="4.700" y="6.500" width="3" height="6.500" rx="1"/><rect x="9.400" y="4" width="3" height="9" rx="1"/><rect x="14.100" y="1" width="3" height="12" rx="1"/><path d="M29 13l2.600-3.100a3.700 3.700 0 0 0-5.200 0ZM24.200 7.500l1.500 1.700a5 5 0 0 1 6.600 0l1.500-1.700a7.200 7.200 0 0 0-9.600 0ZM21.700 4.600l1.500 1.700a8.700 8.700 0 0 1 11.600 0l1.500-1.700a11 11 0 0 0-14.600 0Z"/><rect x="41.600" y="1.600" width="20" height="10.800" rx="3.200" fill="none" stroke="${MURDUM}" stroke-width="1.200"/><rect x="43.500" y="3.500" width="16.200" height="7" rx="1.700"/><path d="M63 5v4c1-.3 1.700-1.100 1.700-2S64 5.300 63 5Z"/></svg></div>
<header class="ust"><p>${isaret(26)}Planlarım</p><a class="zil" href="#" aria-label="Bildirimler, 3 okunmamış"><svg width="27" height="29" viewBox="0 0 27 29" aria-hidden="true"><path d="M13.500 2.500C8.600 2.500 6.300 6 6 10.500C5.700 15.500 4.600 17.600 2.600 19.600C1.300 21 2 22.800 3.900 22.600C10.300 21.800 16.700 21.800 23.100 22.600C25 22.800 25.700 21 24.400 19.600C22.400 17.600 21.300 15.500 21 10.500C20.700 6 18.400 2.500 13.500 2.500Z" fill="${MURDUM}"/><path d="M10 25.300C12 26.900 15 26.900 17 25.300" stroke="${MURDUM}" stroke-width="2.800" stroke-linecap="round" fill="none"/></svg><b>3</b></a></header>
<section class="bir"><h1>Halı saha maçı</h1><p>9 Ocak Cumartesi 20:00, Kadıköy</p></section>
<div class="seki"><svg width="1" height="122" viewBox="0 0 1 122" aria-hidden="true"><g transform="translate(0 24)">${duvarDibi()}</g></svg><p><b>Geliyorsun</b>11/14 geliyor</p></div>
<section class="oy"><h2>Sinema gecesi</h2><p>Oyun bekleniyor.<br>10 Ocak’ta bitiyor.</p>${ds('Oy ver', 124, 58, 'mavi')}
<ol>${[['15 Ocak', 'Cuma', oy4], ['16 Ocak', 'Cumartesi', oy7], ['17 Ocak', 'Pazar', oy2]].map(([g, a, l], i) => `<li><svg width="90" height="122" viewBox="-45 -108 90 122" aria-hidden="true">${yigin(l, .30, .9, i * 3)}</svg><b>${l.length} oy</b><span>${g} ${a}</span></li>`).join('')}</ol></section>
<ul class="liste"><li><div><h3>Efe’nin doğum günü, sürpriz</h3><p class="so">23 Ocak Cumartesi 19:30, Moda</p><p class="du">Yedek listede, sıran 2</p></div><svg width="78" height="66" viewBox="-39 -50 78 66" aria-hidden="true"><g transform="translate(-15 0) scale(.27)">${minder({ res: .85, ...ev.hardal, egim: 66, yaw: 5, seed: 3 })}</g><g transform="translate(13 6) scale(.27)">${minder({ res: .85, ...ev.sen, egim: 66, yaw: -4, seed: 5 })}</g></svg></li>
<li><div><h3>Piknik, Selin düzenliyor</h3><p class="so">7 Şubat Pazar 13:00, Caddebostan</p><p class="du">Cevap bekliyor</p></div><svg width="78" height="60" viewBox="-39 -42 78 60" aria-hidden="true"><g transform="scale(.37)">${minder({ res: 1.1, yaw: -7, seed: 8 })}</g></svg></li></ul>
<nav aria-label="Alt menü">${sek(ik.plan(MURDUM), 'Planlarım', 1)}${sek(ik.ol(MURDUM), 'Oluştur')}${sek(ik.ark(MURDUM), 'Arkadaşlar')}${sek(ik.pro(MURDUM), 'Profil')}</nav></main>`);

/* ---------- tanıtım ---------- */
const tan = sayfa('Minglevipe', `
body{font-size:20px;min-width:1100px}main{width:1440px;margin:0 auto;overflow:hidden;position:relative}
.ust{display:flex;justify-content:space-between;align-items:center;padding:30px 72px 0}.gy{display:inline-flex;align-items:center;min-height:48px;font-weight:700;font-size:21px;text-underline-offset:6px;text-decoration-thickness:2px}
.giris{padding:34px 72px 0;height:330px;display:grid;grid-template-columns:860px 1fr;column-gap:60px;align-items:start}
.giris h1{font-size:76px;line-height:1}.giris div p{font-size:23px;line-height:1.4;margin:8px 0 24px}.giris .ds,.son .ds{font-size:25px}
.oda{position:relative;height:640px;background:var(--yer)}.oda>svg{position:absolute;left:720px;top:0}.oda .bos{cursor:pointer}
.ortada{position:absolute;left:420px;width:600px;top:142px;text-align:center;pointer-events:none}.ortada h2{font-size:46px}.ortada p{font-size:23px;line-height:1.35;margin-top:6px}.ortada .k{font-size:34px;font-weight:700;margin-top:14px}.ortada i{font-style:normal;display:inline-block}
section h2{font-size:54px;line-height:1.05}
.cev{padding:100px 72px 90px;display:grid;grid-template-columns:480px 1fr;column-gap:130px;background:var(--zemin)}.cev p{margin-top:16px;line-height:1.45;font-size:21px;max-width:30em}
.ornek{margin-top:38px;width:400px}.al{position:relative;height:60px;display:flex;align-items:center;padding-left:22px;font-size:21px}.al svg{position:absolute;inset:0;width:100%;height:100%}.al span{position:relative}.al b{margin-left:14px}.ornek .sa{display:flex;gap:12px;margin-top:12px}
.iki{display:grid;grid-template-columns:1fr 1fr;margin-top:26px;gap:30px}.iki figure{margin:0}.iki svg{margin:0 auto}.iki figcaption{text-align:center;font-size:20px;line-height:1.35;margin-top:26px}.iki b{display:block;font-size:23px}
.oyl{background:var(--koyu);color:#FFF4E2;height:720px;position:relative}.oyl .m{position:absolute;left:72px;top:110px;width:420px}.oyl p{color:#F8D9B4;margin-top:20px;font-size:21px}.oyl .y{position:absolute;left:0;right:0;bottom:0;height:200px;background:#5E2A4B}
.oyl .o{margin-top:34px;color:#FFF4E2}.oyl .o b{font-size:26px;display:block}
.oyl ol{position:absolute;left:560px;right:60px;bottom:44px;display:grid;grid-template-columns:repeat(3,1fr)}.oyl li{text-align:center;line-height:1.25}.oyl li svg{margin:0 auto 18px}.oyl li b{display:block;font-size:34px}.oyl li span{font-size:21px;color:#F8D9B4}
.yed{position:relative;height:640px}.yed .y{position:absolute;left:0;right:0;bottom:0;height:200px;background:var(--yer)}.yed .m{position:absolute;left:72px;top:96px;width:760px}.yed .m p{font-size:21px;margin-top:16px;max-width:27em;text-wrap:balance}.yed>svg{position:absolute;left:0;top:0}
.yed .e{position:absolute;top:556px;text-align:center;width:240px;line-height:1.3}.yed .e b{font-size:24px;display:block}
.son{background:var(--yer);padding:70px 72px 0}.son .c{display:flex;justify-content:space-between;align-items:center;padding-bottom:84px}
footer{display:flex;justify-content:space-between;align-items:center;padding:24px 0 34px;border-top:2px solid var(--cizgi);font-size:18px}footer nav a{display:inline-flex;align-items:center;min-height:44px;margin-left:36px;text-underline-offset:4px}`, `
<main><header class="ust">${logo(28, 38)}<a class="gy" href="#">Giriş yap</a></header>
<div class="giris"><h1>Linki gönder,<br>gelen herkes yerini alsın.</h1><div><p>Minglevipe, “bir ara buluşalım” cümlesini günü, yeri ve katılımcısı belli bir plana çevirir.</p>${ds('Etkinlik oluştur', 270, 74, 'mavi', 'href="#"', 'a')}</div></div>
<section class="oda" aria-label="Örnek etkinlik"><svg id="oda" width="1" height="640" viewBox="0 0 1 640"><g transform="translate(0 292)">${halka({ n: 14, a: 520, b: 252, on: 1.24, arka: .88, res: 1.6, sira: dizi, etkin: { 0: 'hardal', 13: 'murdum', 12: 'benek' } })}</g></svg>
<div class="ortada" aria-live="polite"><h2>Halı saha maçı</h2><p>9 Ocak Cumartesi 20:00, Kadıköy</p><p class="k"><i id="kalan">3</i> <span id="ek">yer kaldı</span></p><p style="margin-top:0"><i id="gelen">11</i> kişi geliyor, 2 belki</p></div></section>
<section class="cev"><div><h2>Cevap vermek için üye olmak gerekmez</h2><p>Davet edilen linke dokunur, adını yazar, “Geliyorum” der. Uygulama indirmez.</p>
<div class="ornek" aria-hidden="true"><div class="al">${kilifSvg(400, 60, 'alan')}<span>Adın<b>Deniz</b></span></div><div class="sa">${ds('Geliyorum', 174, 66, 'mavi', '', 'div')}${ds('Belki', 86, 66, 'keten', '', 'div')}${ds('Gelemem', 116, 66, 'keten', '', 'div')}</div></div></div>
<div><h2>Açık adresi yalnızca gelenler görür</h2><div class="iki"><figure><svg width="300" height="236" viewBox="-150 -178 300 236" aria-hidden="true"><g transform="scale(1.32)">${minder({ res: 2.1, yaw: 9, seed: 4 })}</g></svg><figcaption><b>Linki açan</b>Kadıköy</figcaption></figure>
<figure><svg width="300" height="236" viewBox="-150 -178 300 236" aria-hidden="true"><g transform="scale(1.32)">${minder({ res: 2.1, yaw: 9, seed: 4, d: 1.12, ...ev.sen })}</g></svg><figcaption><b>“Geliyorum” diyen</b>Kadıköy ve açık adres</figcaption></figure></div></div></section>
<section class="oyl"><div class="y"></div><div class="m"><h2>Gün belli değilse grup oylar</h2><p>Birkaç gün önerirsin, herkes uyanlara oy verir. Süre dolunca oylama kendiliğinden kapanır, en çok oy alan gün kesinleşir.</p><p class="o"><b>Sinema gecesi</b>Oylama 10 Ocak’ta bitiyor.</p></div>
<ol>${[['15 Ocak', 'Cuma', oy4], ['16 Ocak', 'Cumartesi', oy7], ['17 Ocak', 'Pazar', oy2]].map(([g, a, l], i) => `<li><svg width="260" height="440" viewBox="-130 -395 260 440" aria-hidden="true">${yigin(l, 1.16, 1.8, i * 3)}</svg><b>${l.length} oy</b><span>${g} ${a}</span></li>`).join('')}</ol></section>
<section class="yed"><div class="y"></div><div class="m"><h2>Yer kalmadıysa yedek listeye girersin</h2><p>Biri vazgeçince sıradaki yedek kendiliğinden “geliyor” olur ve haber alır.</p></div>
<svg width="1440" height="640" viewBox="0 0 1440 640" aria-hidden="true">${['suyolu', 'hardal', 'cubuk', 'visne'].map((ad, i) => `<g transform="translate(${170 + i * 205} 480) scale(1.02)">${minder({ res: 1.6, ...ev[ad], d: 1.1, seed: i + 11, yaw: [6, -5, 8, -7][i] })}</g>`).join('')}
<g transform="translate(1040 470) scale(1.02)">${minder({ res: 1.6, ...ev.murdum, egim: 66, yaw: 4, seed: 3 })}</g><g transform="translate(1265 470) scale(1.02)">${minder({ res: 1.6, ...ev.sen, egim: 66, yaw: -5, seed: 6 })}</g></svg>
<p class="e" style="left:920px"><b>1</b>Sıradaki yedek</p><p class="e" style="left:1145px"><b>2</b>Elif, Efe’nin<br>doğum günü için</p></section>
<section class="son"><div class="c"><h2>Günü seç, linki gruba at.</h2>${ds('Etkinlik oluştur', 300, 80, 'mavi', 'href="#"', 'a')}</div>
<footer>${logo(23, 30)}<nav><a href="#">Gizlilik</a><a href="#">Koşullar</a></nav></footer></section></main>`, `${yayJs}
const svg=document.getElementById('oda'),K=document.getElementById('kalan'),G=document.getElementById('gelen');
svg.querySelectorAll('.bos').forEach(g=>{g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-pressed','false');g.setAttribute('aria-label','Boş yer');
 const t=()=>{const o=g.getAttribute('aria-pressed')==='true';g.setAttribute('aria-pressed',String(!o));cok(g,o);if(!o)sarsil(g,svg);const n=svg.querySelectorAll('.bos[aria-pressed=true]').length;sayi(K,n===3?'Yer':3-n);document.getElementById('ek').textContent=n===3?'kalmadı':'yer kaldı';sayi(G,11+n)};
 g.onclick=t;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}}});`);

for (const r of resimler.values()) {
  const c = r.kareler.map(ciz), { width, height } = c[0];
  r.b64 = (await sharp(Buffer.concat(c.map((k) => k.data)), { raw: { width, height: height * c.length, channels: 4 } }).webp({ quality: r.kalite, alphaQuality: 90, effort: 6 }).toBuffer()).toString('base64');
}
const bul = Object.fromEntries([...resimler.values()].map((r) => [r.ad, r.b64]));
for (const [f, h] of [['davet', davet], ['planlarim', plan], ['tanitim', tan]]) { const t = h.replace(/@@\d+@@/g, (m) => 'data:image/webp;base64,' + bul[m]); writeFileSync(new URL(`./${f}.html`, import.meta.url), t); console.log(f, Math.round(t.length / 1024) + ' KB'); }
