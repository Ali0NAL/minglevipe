// Minder üreticisi: üç boyutlu bir minder modelini (yüzey, fitil biye, düğme, çöküntü)
// ışıklandırıp saydam resme çevirir. build.mjs bu resimleri WebP yapıp sayfalara gömer.
// Aynı yüzey denklemi uygulamada WebGL ağına (mesh) doğrudan taşınır.
const hyp = Math.hypot, { abs, min, max, sin, cos, exp, PI } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));

export const kumas = {
  mavi:   { bez: '#4553D8', golge: '#191B6B', isik: '#A9B4FF', biye: '#2C37A8' },
  visne:  { bez: '#A8324A', golge: '#3F0A24', isik: '#F0909A', biye: '#7C1D38' },
  hardal: { bez: '#DD9A22', golge: '#7A3408', isik: '#FFDF8E', biye: '#B06E10' },
  murdum: { bez: '#6A2F52', golge: '#260A22', isik: '#C98AAE', biye: '#4A1B39' },
  zeytin: { bez: '#8B8048', golge: '#3A2A14', isik: '#DCD0A0', biye: '#645A2C' },
  keten:  { bez: '#F4E3C8', golge: '#8A4A2A', isik: '#FFFFFF', biye: '#A8324A' },
};

// yüzey: s,t ∈ [-1,1] → [x,y,z]; d: çökme 0..1
function surface(o) {
  const { d, seed, yon } = o;
  const rnd = (i) => { const v = sin(seed * 91.7 + i * 47.3) * 43758.5; return v - Math.floor(v); };
  const kiv = Array.from({ length: 5 }, (_, i) => yon + (i * 2 * PI) / 5 + (rnd(i) - .5) * .7);
  const kg = kiv.map((_, i) => .6 + .6 * rnd(i + 9));
  const H = .62, zs = .27 - .07 * d;
  return (s, t, top) => {
    const m = max(abs(s), abs(t)), th = Math.atan2(t, s), n = 5.2;
    const R = 1 / (abs(cos(th)) ** n + abs(sin(th)) ** n) ** (1 / n);
    const spread = 1 + .045 * d * (1 - .5 * abs(cos(2 * th)));
    const ear = 1 - .035 * cos(4 * th) - .012;
    const k = m ** 5, q = (1 - k) * .97 + k * R * ear * m / (hyp(s, t) || 1); // içeride kare, kenarda yuvarlak köşe
    const x = s * q * spread, y = t * q * spread;
    const e = max(0, (1 - abs(s) ** 2.5) * (1 - abs(t) ** 2.5));
    const w = e ** .46;
    const edge = 1 - m; // kenara uzaklık
    if (!top) return [x * (1 - .06 * w), y * (1 - .06 * w), max(0, zs * (1 - min(1, w * 1.35)))];
    let z = zs + H * w * (1 - .40 * d);
    // dikiş büzgüleri
    const run = abs(s) > abs(t) ? t : s;
    const ph = seed + (abs(s) > abs(t) ? 1.7 : 0) * (s + t > 0 ? 1 : 2);
    z += .006 * sin(run * 19 + ph * 5 + 2 * sin(run * 5 + ph)) * exp(-(((edge - .10) / .085) ** 2)) * (1 - .3 * d);
    // düğme
    const rr = hyp(x, y);
    z -= (.15 - .07 * d) * exp(-rr / .10) + .05 * exp(-((rr / .34) ** 2));
    z -= .012 * (1 - d) * (.5 + .5 * cos(4 * th + PI)) * exp(-(((rr - .24) / .13) ** 2));
    // oturma çöküntüsü: iki loblu kase
    if (d > 0) {
      const cx = x * cos(yon) + y * sin(yon), cy = -x * sin(yon) + y * cos(yon);
      const bowl = exp(-(((cx + .05) / .50) ** 2) - ((abs(cy) - .17) / .36) ** 2 * (abs(cy) > .17 ? 1 : .25));
      z -= .27 * d * bowl;
      z -= .10 * d * exp(-((cy / .34) ** 2)) * min(1, w * 1.4); // orta hat sarkar, arka kenar çöker
      z += .035 * d * exp(-(((hyp(cx, cy) - .74) / .13) ** 2)) * w;
      kiv.forEach((a, i) => { // kırışıklar
        const u = x * cos(a) + y * sin(a), v = -x * sin(a) + y * cos(a) + .10 * u * u * (i % 2 ? 1 : -1);
        const along = clamp((u - .30) / .16) * clamp((1.0 - u) / .3);
        z += d * kg[i] * along * (-.052 * exp(-((v / .032) ** 2)) + .030 * exp(-(((v - .085) / .05) ** 2)) + .018 * exp(-(((v + .08) / .05) ** 2)));
      });
    }
    return [x, y, z];
  };
}

// desenler: işaretli uzaklık (>0 desenin içi), yüzey koordinatında
const circ = (x, y, cx, cy, r) => r - hyp(x - cx, y - cy);
const BEN = [[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]];
export const desen = {
  sen: [ // senin minderin: keten üstüne tek geniş mavi yol
    { renk: 0, f: (x) => .20 - abs(x) }, { renk: 0, f: (x) => .035 - abs(abs(x) - .32) },
  ],
  cubuk: [
    { renk: 0, f: (x) => max(...[-.62, 0, .62].map((c) => .085 - abs(x - c))) },
    { renk: 1, f: (x) => max(...[-.62, 0, .62].flatMap((c) => [c - .15, c + .15]).map((c) => .02 - abs(x - c))) },
  ],
  suyolu: [ // kilim bordürü: iki kenarda su yolu
    { renk: 0, f: (x, y) => .165 - abs(abs(x) - .60) },
    { renk: 1, f: (x, y) => { const t = (y + 2.1) / .28, u = abs(t - Math.floor(t) - .5) * 2; return (.045 - abs(abs(x) - .60 - (u - .5) * .17)) * .8; } },
  ],
  benek: [ // çintemani: hilalli üç benek
    { renk: 0, f: (x, y) => { let v = -9; for (const [cx, cy] of BEN) for (const [a, b] of [[0, -.17], [-.18, .13], [.18, .13]]) v = max(v, min(circ(x, y, cx + a, cy + b, .135), -circ(x, y, cx + a + .03, cy + b - .035, .075))); return v; } },
  ],
};

const LIGHT = (() => { const v = [-.52, .30, .80], l = hyp(...v); return v.map((a) => a / l); })();
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const yum = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const GOLGE = [74, 20, 32];
/** Resmin minder birimi cinsinden çerçevesi: merkez, minderin yere değdiği orta nokta. */
export const cerceve = (egim) => (egim ? { x: -120, y: -208, w: 248, h: 278 } : { x: -122, y: -112, w: 252, h: 196 });

function blur(src, w, h, r) {
  const pass = (a, n, st, count, cs) => { const out = new Float32Array(a.length);
    for (let c = 0; c < count; c++) { let sum = 0; const b = c * cs; for (let i = -r; i <= r; i++) sum += a[b + clamp(i, 0, n - 1) * st];
      for (let i = 0; i < n; i++) { out[b + i * st] = sum / (2 * r + 1); sum += a[b + min(n - 1, i + r + 1) * st] - a[b + max(0, i - r) * st]; } } return out; };
  if (r < 1) return src; let a = src; for (let k = 0; k < 3; k++) a = pass(pass(a, w, 1, h, w), h, w, w, 1); return a;
}

/** Tek minderi ışıklandırır; düz RGBA döner. res: birim başına piksel.
 *  ortu: {bez, desen, dr, r} verilirse oturanın kumaşı ortadan dışa r yarıçapına kadar serilir. */
export function ciz(opt) {
  const o = { d: 0, yaw: 0, elev: 38, yon: PI / 2, seed: 1, bez: 'mavi', desen: null, dr: [], egim: 0, golge: 'tam', dugme: true, res: 1.2, ...opt };
  const S = surface(o), U = 88, el = o.elev * PI / 180, cy = cos(o.yaw * PI / 180), sy = sin(o.yaw * PI / 180), SS = 3, N = 150;
  const eg = o.egim * PI / 180, ce = cos(eg), se = sin(eg), K = cerceve(o.egim), w = Math.round(K.w * o.res), h = Math.round(K.h * o.res), W = w * SS, H = h * SS, G = o.res * SS;
  const world = ([x, y, z]) => { const X = x * cy - y * sy; let Y = x * sy + y * cy, Z = z; if (eg) { const y1 = Y + 1, z1 = Z; Y = y1 * ce - z1 * se - .3; Z = y1 * se + z1 * ce; } return [X, Y, Z]; };
  const proj = ([X, Y, Z]) => [(X * U - K.x) * G, (-(Y * sin(el) + Z * cos(el)) * U - K.y) * G, Y * cos(el) - Z * sin(el)];
  const zb = new Float32Array(W * H).fill(1e9), col = new Float32Array(W * H * 3), g0 = new Float32Array(w * h);
  const paint = (bz, ds, dr, u, v) => { let c = rgb(kumas[bz].bez); if (ds && u < 5) for (const p of desen[ds]) { const a = clamp(p.f(u, v) * U * G * .8 + .5); if (a > 0) { const q = rgb(dr[p.renk]); c = c.map((x, i) => x + (q[i] - x) * a); } } return c; };
  const isikla = (c, bz, val) => { const gl = kum(bz).g, is = kum(bz).i; const a = 1 - exp(-1.35 * yum(1.02, .08, val) * 1.25), b = .36 * yum(.83, .985, val); return c.map((x, i) => { const q = x + ((gl[i] + x * .34) / 2 - x) * a; return q + (is[i] - q) * b; }); };
  const cache = {}, kum = (b) => cache[b] || (cache[b] = { g: rgb(kumas[b].golge), i: rgb(kumas[b].isik) });
  const tri = (a, b, c, boya) => { // [x,y,z,val,u,v]
    const A = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (abs(A) < 1e-9) return;
    const x0 = max(0, Math.ceil(min(a[0], b[0], c[0]))), x1 = min(W - 1, max(a[0], b[0], c[0])), y0 = max(0, Math.ceil(min(a[1], b[1], c[1]))), y1 = min(H - 1, max(a[1], b[1], c[1]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const p = ((b[0] - x) * (c[1] - y) - (c[0] - x) * (b[1] - y)) / A, q = ((c[0] - x) * (a[1] - y) - (a[0] - x) * (c[1] - y)) / A, r = 1 - p - q; if (p < -1e-5 || q < -1e-5 || r < -1e-5) continue;
      const z = p * a[2] + q * b[2] + r * c[2], i = y * W + x; if (z >= zb[i]) continue; zb[i] = z;
      const k = boya(p * a[3] + q * b[3] + r * c[3], p * a[4] + q * b[4] + r * c[4], p * a[5] + q * b[5] + r * c[5]); col[i * 3] = k[0]; col[i * 3 + 1] = k[1]; col[i * 3 + 2] = k[2];
    } };
  const lam = (n) => { const l = hyp(...n) || 1; return .30 + .70 * clamp(((n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / l + .25) / 1.25); };
  const ort = o.ortu, bezBoya = (val, u, v) => {
    let c = isikla(paint(o.bez, o.desen, o.dr, u, v), o.bez, val);
    if (ort && ort.r > 0) { const m = u > 5 ? (ort.r > 1.45 ? 1 : 0) : clamp((ort.r - hyp(u, v)) * U * G * .5 + .5); if (m > 0) { const q = isikla(paint(ort.bez, ort.desen, ort.dr, u, v), ort.bez, val); c = c.map((x, i) => x + (q[i] - x) * m); } }
    return c; };
  const son = ort && ort.r > 1.45 ? ort : o, biye = son.biyeRenk || kumas[son.bez].biye, bi = rgb(biye), bez2 = son.bez;
  const n1 = N + 1;
  for (const top of [false, true]) {
    const V = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const g = (q) => { const v = q / N * 2 - 1; return sin(v * PI / 2) * .7 + v * .3; }, s = g(i), t = g(j), e = .010;
      const p = S(s, t, top), wp = world(p), cl = (v) => clamp(v, -.985, .985), sc = cl(s), tc = cl(t);
      const a = world(S(sc + e, tc, top)), b = world(S(sc - e, tc, top)), c = world(S(sc, tc + e, top)), f = world(S(sc, tc - e, top));
      const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - f[0], c[1] - f[1], c[2] - f[2]], sg = top ? 1 : -1;
      let val = lam([(u[1] * v[2] - u[2] * v[1]) * sg, (u[2] * v[0] - u[0] * v[2]) * sg, (u[0] * v[1] - u[1] * v[0]) * sg]);
      if (top) { const hh = .07, z0 = S(sc, tc, true)[2], q = (S(cl(s + hh), tc, true)[2] + S(cl(s - hh), tc, true)[2] + S(sc, cl(t + hh), true)[2] + S(sc, cl(t - hh), true)[2]) / 4;
        val -= clamp((q - z0) * 5.5, -.05, .30) + .13 * exp(-(1 - max(abs(s), abs(t))) / .035) + .20 * o.d * exp(-((p[0] / .46) ** 2) - (p[1] / .46) ** 2);
      } else val = val * .60 + .02 - .16 * clamp(1 - wp[2] / .22);
      if (eg) val += .17;
      V.push([...proj(wp), val, top ? p[0] : 9, top ? p[1] : 9]);
      if (o.golge && top) { const pr = proj(eg ? [wp[0] + wp[2] * .13, wp[1] - .08, 0] : [wp[0] + wp[2] * .30, wp[1] - wp[2] * .14, 0]), x = Math.round(pr[0] / SS), y = Math.round(pr[1] / SS), r = Math.ceil(2 * o.res);
        for (let b1 = -r; b1 <= r; b1++) for (let a1 = -r; a1 <= r; a1++) if (x + a1 >= 0 && x + a1 < w && y + b1 >= 0 && y + b1 < h) g0[(y + b1) * w + x + a1] = 1; }
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * n1 + i; tri(V[a], V[a + 1], V[a + n1 + 1], bezBoya); tri(V[a], V[a + n1 + 1], V[a + n1], bezBoya); }
  }
  // biye: dikişi çepeçevre dolanan gerçek bir fitil; minderin arkasında kalan yeri gövde kendisi örter
  const M = 480, R = .027, C = 14, L = []; const kn = (i) => { const e = Math.floor(((i + M) % M) / (M / 4)), v = (((i + M) % M) / (M / 4) - e) * 2 - 1, q = [[v, -1], [1, v], [-v, 1], [-1, -v]][e]; const p = S(q[0], q[1], false), l = hyp(p[0], p[1]); return world([p[0] * (1 + .012 / l), p[1] * (1 + .012 / l), p[2]]); };
  for (let i = 0; i < M; i++) { const c = kn(i), a = kn(i - 2), b = kn(i + 2); let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = hyp(...t); t = t.map((q) => q / l);
    const up = eg ? [0, -se, ce] : [0, 0, 1], s = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]], n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]];
    for (let j = 0; j < C; j++) { const f = j / C * 2 * PI, d = [0, 1, 2].map((k) => s[k] * cos(f) + n[k] * sin(f)); L.push([...proj([c[0] + d[0] * R, c[1] + d[1] * R, c[2] + d[2] * R]), lam(d) + .06, 0, 0]); } }
  const biyeBoya = (val) => isikla(bi, bez2, val);
  for (let i = 0; i < M; i++) for (let j = 0; j < C; j++) { const a = i * C + j, b = i * C + (j + 1) % C, c = ((i + 1) % M) * C + j, d = ((i + 1) % M) * C + (j + 1) % C; tri(L[a], L[c], L[d], biyeBoya); tri(L[a], L[d], L[b], biyeBoya); }
  if (o.dugme) { const c = S(.001, .001, true), B = [], Q = 24, db = rgb(son.dugmeRenk || biye); for (let j = 0; j <= 10; j++) for (let i = 0; i < Q; i++) { const f = i / Q * 2 * PI, t = j / 10 * PI / 2, d = [sin(t) * cos(f), sin(t) * sin(f), cos(t)], p0 = world([c[0] + d[0] * .082, c[1] + d[1] * .082, c[2] + .012 + d[2] * .05]), p1 = world([c[0], c[1], c[2]]), nn = [p0[0] - p1[0], p0[1] - p1[1], p0[2] - p1[2]]; B.push([...proj(p0), lam(nn) + .05, 0, 0]); }
    for (let j = 0; j < 10; j++) for (let i = 0; i < Q; i++) { const a = j * Q + i, b = j * Q + (i + 1) % Q; tri(B[a], B[a + Q], B[b + Q], (v) => isikla(db, bez2, v)); tri(B[a], B[b + Q], B[b], (v) => isikla(db, bez2, v)); } }
  // yer gölgesi: dokunduğu yerde koyu, uzaklaştıkça yumuşak
  const yak = o.golge ? blur(g0, w, h, Math.round(1.6 * o.res)) : g0, uz = o.golge === 'tam' ? blur(g0, w, h, Math.round(5 * o.res)) : null;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, n = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const q = (y * SS + j) * W + x * SS + i; if (zb[q] < 1e8) { r += col[q * 3]; g += col[q * 3 + 1]; b += col[q * 3 + 2]; n++; } }
    const a = n / SS / SS, i = y * w + x, kn2 = min(1, x / 6, y / 6, (w - 1 - x) / 6, (h - 1 - y) / 6), sg = o.golge ? kn2 * (uz ? .14 * yak[i] + .24 * uz[i] : .34 * yak[i]) : 0, A = a + sg * (1 - a); if (A <= 0) continue;
    const f = (c, k) => Math.round((c / max(n, 1) * a + GOLGE[k] * sg * (1 - a)) / A); out[i * 4] = f(r, 0); out[i * 4 + 1] = f(g, 1); out[i * 4 + 2] = f(b, 2); out[i * 4 + 3] = Math.round(A * 255);
  }
  return { data: out, width: w, height: h };
}
