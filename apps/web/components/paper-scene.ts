import { hangingStrips, spring, STRIP_WIDTH, type HangingStrip } from '@minglevipe/tokens';
import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  FrontSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';

// Tanıtımdaki üç boyutlu koçanlar. Sahnenin birimi pikseldir: z = 0 düzlemi sayfayla çakışır,
// koçanlar SVG'deki yırtık kenara tam oturur.

const ALL = 14;
const ROWS = 24;
const FOV = 28;
/** Rulonun toplam dönüşü (radyan) */
const ROLLED = 13;
const GRAVITY = 1500;

export type SceneOptions = {
  section: HTMLElement;
  canvas: HTMLCanvasElement;
  /** Açılışta kopmadan kalan koçan */
  keep: number;
  onChange: (free: number) => void;
};

type Strip = {
  shape: HangingStrip;
  group: Group;
  front: Mesh<BufferGeometry, MeshBasicMaterial>;
  back: Mesh<BufferGeometry, MeshBasicMaterial>;
  shadow: Mesh<BufferGeometry, MeshBasicMaterial>;
  phase: number;
  /** Kâğıdın toplam bükümü ve burulması; hızlarıyla birlikte birer yay */
  bend: number;
  bendSpeed: number;
  twist: number;
  twistSpeed: number;
  /** Rulodan açılmaya başlayacağı an, sn */
  opensAt: number;
  /** Kopacağı an; Infinity ise asılı kalır */
  tearsAt: number;
  gone: boolean;
};

function geometry(): BufferGeometry {
  const g = new BufferGeometry();
  const vertices = (ROWS + 1) * 2;
  g.setAttribute('position', new BufferAttribute(new Float32Array(vertices * 3), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(vertices * 3).fill(1), 3));
  const uv = new Float32Array(vertices * 2);
  const index: number[] = [];
  for (let row = 0; row <= ROWS; row++) {
    uv.set([0, 1 - row / ROWS, 1, 1 - row / ROWS], row * 4);
    const a = row * 2;
    if (row < ROWS) index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}

/** Sahneyi kurar, kapatma işlevini döndürür. WebGL yoksa hata fırlatır; sayfa SVG ile kalır. */
export async function startPaperScene(options: SceneOptions): Promise<() => void> {
  const { section, canvas, keep, onChange } = options;
  await document.fonts.load('800 40px "Sofia XC"', 'ığşİ');

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 10, 20000);
  const texture = new CanvasTexture(document.createElement('canvas'));
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  const backColor = new Color();

  let scale = 1;
  let length = 0;
  let height = 0;
  let top = 0;

  const strips: Strip[] = hangingStrips(ALL, 1).map((shape, i) => {
    const paper = geometry();
    const material = { vertexColors: true, transparent: true, toneMapped: false };
    const strip: Strip = {
      shape,
      group: new Group(),
      front: new Mesh(paper, new MeshBasicMaterial({ ...material, map: texture, side: FrontSide })),
      back: new Mesh(paper, new MeshBasicMaterial({ ...material, side: BackSide })),
      shadow: new Mesh(
        geometry(),
        new MeshBasicMaterial({ color: 0x120a1e, transparent: true, depthWrite: false }),
      ),
      phase: i * 1.7,
      bend: ROLLED,
      bendSpeed: 0,
      twist: 0,
      twistSpeed: 0,
      opensAt: 0,
      tearsAt: Infinity,
      gone: false,
    };
    strip.shadow.renderOrder = -1;
    for (const mesh of [strip.front, strip.back, strip.shadow]) mesh.frustumCulled = false;
    strip.group.add(strip.front, strip.back);
    scene.add(strip.group, strip.shadow);
    return strip;
  });

  /** Koçanın yazısı SVG'dekiyle aynı yerdedir. */
  function paint(wide: boolean) {
    const css = getComputedStyle(document.documentElement);
    const primary = css.getPropertyValue('--primary').trim();
    const unit = Math.min(8, scale * renderer.getPixelRatio());
    const image = texture.image as HTMLCanvasElement;
    image.width = Math.round(STRIP_WIDTH * unit);
    image.height = Math.round(length * unit);
    const ink = image.getContext('2d')!;
    ink.fillStyle = primary;
    ink.fillRect(0, 0, image.width, image.height);
    ink.fillStyle = css.getPropertyValue('--on-primary').trim();
    const write = (text: string, size: number, weight: number, x: number, y: number) => {
      ink.setTransform(0, unit, -unit, 0, x * unit, y * unit);
      ink.font = `${weight} ${size}px "Sofia XC"`;
      ink.fillText(text, 0, 0);
    };
    if (wide) {
      write('Halı saha maçı', 13, 800, STRIP_WIDTH / 2 + 0.5, 10);
      write('9 Ocak Cumartesi 20:00, Kadıköy', 6.6, 600, STRIP_WIDTH / 2 - 8, 10);
    } else {
      write('9 Ocak Cumartesi 20:00', 18, 800, STRIP_WIDTH / 2 - 6, 18);
    }
    texture.dispose();
    texture.needsUpdate = true;
    backColor.set(primary).lerp(new Color('#ffffff'), 0.7);
    for (const strip of strips) strip.back.material.color.copy(backColor);
  }

  function layout() {
    const comb = [...section.querySelectorAll<SVGElement>('.comb')].find(
      (svg) => svg.getBoundingClientRect().width > 0,
    );
    if (!comb) return;
    const area = section.getBoundingClientRect();
    const edge = comb.getBoundingClientRect();
    scale = edge.width / 390;
    length = Number(comb.dataset.length);
    top = edge.top - area.top;
    height = area.height;
    renderer.setSize(area.width, height, false);
    camera.aspect = area.width / height;
    const distance = height / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.position.set(area.width / 2, -height / 2, distance);
    camera.updateProjectionMatrix();
    paint(length < 120);
  }

  /** Kâğıdı yukarıdan aşağı, her sırada biraz daha bükerek dizer. */
  function shapeStrip(strip: Strip) {
    const width = STRIP_WIDTH * scale;
    const step = (length * scale) / ROWS;
    const position = strip.front.geometry.getAttribute('position') as BufferAttribute;
    const color = strip.front.geometry.getAttribute('color') as BufferAttribute;
    const shade = strip.shadow.geometry.getAttribute('position') as BufferAttribute;
    const { lean, cut } = strip.shape;
    strip.group.updateMatrix();
    let y = 0;
    let z = 0;
    for (let row = 0; row <= ROWS; row++) {
      const s = row / ROWS;
      const angle = strip.bend * s;
      const turn = strip.twist * s;
      const side = (width / 2) * Math.cos(turn);
      const depth = (width / 2) * Math.sin(turn);
      const x = width / 2 + lean * scale * s;
      const right = y + cut * scale * s;
      position.setXYZ(row * 2, x - side, y, z - depth);
      position.setXYZ(row * 2 + 1, x + side, right, z + depth);
      // Işık yukarıdan gelir. Düz duran kâğıt, sayfadaki maviyle aynı renktedir.
      const light = Math.max(
        0.55,
        Math.min(1.2, 1 - 0.34 * Math.sin(angle) - 0.3 * Math.sin(turn)),
      );
      color.setXYZ(row * 2, light, light, light);
      color.setXYZ(row * 2 + 1, light, light, light);
      y -= Math.cos(angle) * step;
      z += Math.sin(angle) * step;
    }
    // Duvara düşen gölge: kâğıt duvardan uzaklaştıkça kayar.
    for (let i = 0; i < position.count; i++) {
      const m = strip.group.matrix.elements;
      const [px, py, pz] = [position.getX(i), position.getY(i), position.getZ(i)];
      const wx = m[0]! * px + m[4]! * py + m[8]! * pz + m[12]!;
      const wy = m[1]! * px + m[5]! * py + m[9]! * pz + m[13]!;
      const wz = Math.max(0, m[2]! * px + m[6]! * py + m[10]! * pz + m[14]!);
      shade.setXYZ(i, wx + wz * 0.16, wy - wz * 0.22, -2);
    }
    position.needsUpdate = color.needsUpdate = shade.needsUpdate = true;
  }

  const pointer = { x: -1e4, y: -1e4, dx: 0, dy: 0 };
  const hangs = (strip: Strip) => !strip.gone && strip.tearsAt === Infinity;
  const under = (strip: Strip) => {
    const x = pointer.x - strip.shape.x * scale;
    const y = pointer.y - top;
    return x > 0 && x < STRIP_WIDTH * scale && y > 0 && y < length * scale;
  };

  let clock = 0;
  /** Açılış bitince tıklanabilir */
  let ready = false;

  function play() {
    clock = 0;
    ready = false;
    strips.forEach((strip, i) => {
      strip.gone = false;
      strip.group.position.set(strip.shape.x * scale, -top, 0);
      strip.group.rotation.set(0, 0, 0);
      strip.twist = strip.twistSpeed = strip.bendSpeed = 0;
      // Kalacak koçanlar SVG'de zaten açıktı; yeniden sarılmaz.
      strip.bend = i < keep ? 0 : ROLLED;
      strip.opensAt = strip.shape.slot * 0.025;
      strip.tearsAt = i < keep ? Infinity : 0.95 + ((i * 5) % (ALL - keep)) * 0.07;
    });
  }

  /** Son koçan da koparsa ilan yenilenir. */
  function regrow() {
    strips.slice(0, keep).forEach((strip, i) => {
      strip.gone = false;
      strip.group.position.set(strip.shape.x * scale, -top, 0);
      strip.group.rotation.set(0, 0, 0);
      strip.bend = ROLLED;
      strip.twist = strip.twistSpeed = strip.bendSpeed = 0;
      strip.opensAt = clock + i * 0.09;
      strip.tearsAt = Infinity;
    });
    onChange(keep);
  }

  function advance(strip: Strip, dt: number) {
    const age = clock - strip.tearsAt;
    const { group } = strip;
    if (age < 0) {
      if (clock < strip.opensAt) return;
      // Hafif esinti; işaretçi altındaki koçan okuyana doğru kalkar.
      const hover = ready && under(strip) ? 0.55 : 0;
      const bendTo = 0.1 + 0.09 * Math.sin(clock * 1.1 + strip.phase) + hover;
      const twistTo = 0.1 * Math.sin(clock * 0.8 + strip.phase * 2);
      // Kâğıt ağırdır: yay, düğmelerinkinden yavaş salınır.
      const { stiffness, damping, mass } = spring.bouncy;
      strip.bendSpeed +=
        ((bendTo - strip.bend) * stiffness - strip.bendSpeed * damping) * (dt / mass / 1.6);
      strip.twistSpeed +=
        ((twistTo - strip.twist) * stiffness * 0.4 - strip.twistSpeed * damping * 0.4) * dt;
    } else {
      // Koptu: düşer, sağa sola süzülür, kendi çevresinde döner.
      const way = strip.shape.slot % 2 ? 1 : -1;
      const fall = Math.max(0, age - 0.05);
      group.position.y = -top + 14 * Math.min(1, age * 12) - GRAVITY * 0.5 * fall * fall * 0.62;
      group.position.x =
        strip.shape.x * scale +
        way * 60 * Math.sin(fall * 3.1 + strip.phase * 0.2) * Math.min(1, fall * 2);
      group.position.z = 190 * Math.min(1, fall * 1.6);
      group.rotation.set(
        way * fall * 2.3 + 0.5 * Math.min(1, fall * 3),
        fall * 3.4 * way,
        way * 0.5 * Math.sin(fall * 2.4),
      );
      strip.bendSpeed +=
        ((1.5 * Math.sin(fall * 5 + strip.phase) - strip.bend) * 40 - strip.bendSpeed * 6) * dt;
      strip.twistSpeed += ((0.6 * way - strip.twist) * 30 - strip.twistSpeed * 6) * dt;
      if (group.position.y < -height - length * scale * 0.4) strip.gone = true;
    }
    strip.bend += strip.bendSpeed * dt;
    strip.twist += strip.twistSpeed * dt;
    // Alt sınıra yaklaşırken solar; bölümün kenarında kesilmez.
    const left = (group.position.y + height) / (height * 0.45);
    const seen = age < 0 ? 1 : Math.max(0, Math.min(1, left));
    strip.front.material.opacity = strip.back.material.opacity = seen;
    strip.shadow.material.opacity = 0.16 * seen;
  }

  let frame = 0;
  let last = 0;
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    clock += dt;
    if (!ready && clock > 1.9) ready = true;
    let hovered = false;
    for (const strip of strips) {
      if (ready && hangs(strip) && under(strip)) {
        hovered = true;
        strip.twistSpeed += pointer.dx * 0.05;
      }
      // Yay küçük adımla hesaplanır; yavaş ekranda da patlamaz.
      if (!strip.gone) for (let i = 0; i < 2; i++) advance(strip, dt / 2);
      strip.group.visible = strip.shadow.visible = !strip.gone;
      if (!strip.gone) shapeStrip(strip);
    }
    pointer.dx = 0;
    section.style.cursor = hovered ? 'pointer' : '';
    renderer.render(scene, camera);
  }

  function move(event: PointerEvent) {
    const area = section.getBoundingClientRect();
    const x = event.clientX - area.left;
    if (pointer.x > -1e3) pointer.dx = Math.max(-40, Math.min(40, x - pointer.x));
    pointer.x = x;
    pointer.y = event.clientY - area.top;
  }
  function leave() {
    pointer.x = pointer.y = -1e4;
    pointer.dx = 0;
  }
  let timer = 0;
  function click(event: MouseEvent) {
    const area = section.getBoundingClientRect();
    pointer.x = event.clientX - area.left;
    pointer.y = event.clientY - area.top;
    const strip = ready ? strips.find((s) => hangs(s) && under(s)) : undefined;
    if (!strip) return;
    strip.tearsAt = clock;
    const free = strips.filter(hangs).length;
    onChange(free);
    if (free === 0) timer = window.setTimeout(regrow, 2600);
  }

  layout();
  play();
  strips.forEach(shapeStrip);

  const resize = new ResizeObserver(() => {
    layout();
    for (const strip of strips) {
      if (hangs(strip)) strip.group.position.set(strip.shape.x * scale, -top, 0);
    }
  });
  resize.observe(section);
  // Ekranda değilken çizmez; açılış da bölüm görününce başlar.
  const watch = new IntersectionObserver(
    ([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry?.isIntersecting) frame = requestAnimationFrame(tick);
    },
    { threshold: 0.12 },
  );
  watch.observe(section);
  const theme = window.matchMedia('(prefers-color-scheme: dark)');
  theme.addEventListener('change', layout);
  section.addEventListener('pointermove', move);
  section.addEventListener('pointerleave', leave);
  section.addEventListener('click', click);

  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    resize.disconnect();
    watch.disconnect();
    theme.removeEventListener('change', layout);
    section.removeEventListener('pointermove', move);
    section.removeEventListener('pointerleave', leave);
    section.removeEventListener('click', click);
    section.style.cursor = '';
    for (const strip of strips) {
      for (const mesh of [strip.front, strip.back, strip.shadow]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    }
    texture.dispose();
    renderer.dispose();
  };
}
