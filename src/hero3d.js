// Home page 3D scene. Build: npx esbuild src/hero3d.js --bundle --minify --format=iife --outfile=hero3d.min.js
import {
  Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial,
  BoxGeometry, PlaneGeometry, TorusGeometry, IcosahedronGeometry, OctahedronGeometry, CylinderGeometry,
  CanvasTexture, AmbientLight, DirectionalLight, SRGBColorSpace, PMREMGenerator, ACESFilmicToneMapping,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const stage = document.querySelector('#stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MINT = 0x5fae8c, ORANGE = 0xe8905f, VIOLET = 0x9a88d4;

const renderer = new WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.domElement.setAttribute('aria-hidden', 'true');
stage.appendChild(renderer.domElement);

const scene = new Scene();
const camera = new PerspectiveCamera(34, 1, 0.1, 100);
const world = new Group();
renderer.toneMapping = ACESFilmicToneMapping;
scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; // soft studio reflections
scene.environmentIntensity = 0.75;
const sun = new DirectionalLight(0xffffff, 1.4); sun.position.set(3, 5, 6);
scene.add(world, new AmbientLight(0xffffff, 0.35), sun);

const std = (color, extra) => new MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.45, ...extra });
const canvasTexture = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
};

// Laptop: aluminium unibody, real key layout, live code editor on screen
const laptop = new Group();
const alu = std(0xc9ced1, { metalness: 0.92, roughness: 0.3 });
const dark = std(0x16191b, { metalness: 0.2, roughness: 0.55 });
const box = (w, h, d, r, mat, x = 0, y = 0, z = 0, parent = laptop) => {
  const mesh = new Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat);
  mesh.position.set(x, y, z); parent.add(mesh); return mesh;
};
const flat = (w, h, map, extra) => new Mesh(new PlaneGeometry(w, h),
  new MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false, ...extra }));

box(3.6, 0.13, 2.42, 0.06, alu);
box(3.16, 0.012, 1.22, 0.006, std(0x8d9498, { metalness: 0.8, roughness: 0.45 }), 0, 0.066, -0.37); // keyboard well

const rows = [
  { d: 0.12, keys: ['esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'del'] },
  { keys: ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', ['⌫', 1.6]] },
  { keys: [['tab', 1.6], 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'] },
  { keys: [['caps', 1.85], 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", ['enter', 1.85]] },
  { keys: [['shift', 2.4], 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', ['shift', 2.4]] },
  { keys: ['fn', 'ctrl', 'alt', ['cmd', 1.25], ['', 5.4], ['cmd', 1.25], 'alt', '←', '↕', '→'] },
];
const KW = 3.08, KD = 1.16, legends = document.createElement('canvas');
legends.width = 1540; legends.height = 580;
const lg = legends.getContext('2d');
lg.fillStyle = '#e6ecea'; lg.textAlign = 'center'; lg.textBaseline = 'middle'; lg.font = '500 30px sans-serif';
const keyMat = std(0x1b1f21, { metalness: 0.15, roughness: 0.5 }), keyGeos = {};
let z = -0.95;
rows.forEach(({ d = 0.19, keys }) => {
  const list = keys.map((k) => (Array.isArray(k) ? k : [k, 1]));
  const unit = KW / list.reduce((sum, k) => sum + k[1], 0);
  let x = -KW / 2;
  list.forEach(([label, units]) => {
    const w = units * unit - 0.028, id = `${w.toFixed(3)}x${d}`;
    keyGeos[id] ||= new RoundedBoxGeometry(w, 0.035, d - 0.025, 2, 0.014);
    const key = new Mesh(keyGeos[id], keyMat); key.position.set(x + (units * unit) / 2, 0.088, z + d / 2); laptop.add(key);
    lg.fillText(label, (x + (units * unit) / 2 + KW / 2) * 500, (z + d / 2 + 0.95) * 500);
    x += units * unit;
  });
  z += d;
});
const legendMap = new CanvasTexture(legends); legendMap.colorSpace = SRGBColorSpace; legendMap.anisotropy = 8;
const legendPlane = flat(KW, KD, legendMap); legendPlane.rotation.x = -Math.PI / 2; legendPlane.position.set(0, 0.107, -0.37); laptop.add(legendPlane);

box(1.34, 0.008, 0.78, 0.004, std(0xaeb5b8, { metalness: 0.85, roughness: 0.35 }), 0, 0.067, 0.72); // trackpad
box(0.55, 0.045, 0.03, 0.012, std(0x8d9498, { metalness: 0.8 }), 0, 0.045, 1.2); // opening notch
for (const side of [-1, 1]) for (let i = 0; i < 3; i++) box(0.012, 0.04, 0.13, 0.005, dark, side * 1.8, 0, -0.75 + i * 0.22);
const hinge = new Mesh(new CylinderGeometry(0.055, 0.055, 2.7, 24), dark); hinge.rotation.z = Math.PI / 2; hinge.position.set(0, 0.07, -1.18); laptop.add(hinge);

// Screen content, typed out line by line
const display = document.createElement('canvas'); display.width = 1440; display.height = 900;
const screenMap = new CanvasTexture(display); screenMap.colorSpace = SRGBColorSpace; screenMap.anisotropy = 8;
const code = [
  [['const ', '#c792ea'], ['dhiraj', '#82aaff'], [' = {', '#d6deeb']],
  [['  role: ', '#d6deeb'], ["'BIT student'", '#ecc48d'], [',', '#d6deeb']],
  [['  city: ', '#d6deeb'], ["'Kathmandu'", '#ecc48d'], [',', '#d6deeb']],
  [['  builds: [', '#d6deeb'], ["'web'", '#ecc48d'], [', ', '#d6deeb'], ["'design'", '#ecc48d'], ['],', '#d6deeb']],
  [['  helps: ', '#d6deeb'], ["'IT support'", '#ecc48d'], [',', '#d6deeb']],
  [['  learning: ', '#d6deeb'], ['true', '#ff9d76'], [',', '#d6deeb']],
  [['};', '#d6deeb']],
  [['', '#d6deeb']],
  [['dhiraj', '#82aaff'], ['.', '#d6deeb'], ['build', '#7fdbca'], ['(', '#d6deeb'], ["'something useful'", '#ecc48d'], [');', '#d6deeb']],
];
const total = code.reduce((n, line) => n + line.reduce((m, [t]) => m + t.length, 0), 0);
let typed = -1;
function drawScreen(chars) {
  if (chars === typed) return;
  typed = chars;
  const g = display.getContext('2d');
  const fill = (color, x, y, w, h, r = 0) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  fill('#0f1f1d', 0, 0, 1440, 900);
  fill('#182d2a', 0, 0, 1440, 62);
  ['#ff6f61', '#f5bf4f', '#61c554'].forEach((c, i) => fill(c, 28 + i * 36, 21, 20, 20, 10));
  g.font = '500 24px monospace'; g.fillStyle = '#9fb8b0'; g.fillText('dhiraj-portfolio — index.js', 520, 40);
  fill('#132522', 0, 62, 270, 838);
  ['index.html', 'about.html', 'index.js', 'styles.css', 'hero3d.js'].forEach((f, i) => {
    if (f === 'index.js') fill('#24423c', 12, 103 + i * 56, 246, 44, 8);
    g.fillStyle = f === 'index.js' ? '#ffffff' : '#8aa59d'; g.fillText(f, 36, 133 + i * 56);
  });
  g.font = '500 33px monospace';
  let left = chars;
  code.forEach((line, row) => {
    const y = 140 + row * 66;
    g.fillStyle = '#4c6b63'; g.fillText(String(row + 1), 300, y);
    let x = 356;
    line.forEach(([text, color]) => {
      const part = text.slice(0, Math.max(0, left)); left -= text.length;
      g.fillStyle = color; g.fillText(part, x, y); x += g.measureText(part).width;
      if (left <= 0 && left + text.length > 0) fill('#8fd3b4', x + 2, y - 30, 14, 38);
    });
  });
  fill('#f7f6f1', 1040, 100, 372, 600, 18); // live preview of this site
  g.fillStyle = '#172c2b'; g.font = '600 28px serif'; g.fillText('DN.', 1068, 150);
  g.font = '500 58px serif'; g.fillText('Learning by', 1068, 262); g.fillText('building.', 1068, 326);
  fill('#cbd8d2', 1068, 366, 300, 14, 7); fill('#cbd8d2', 1068, 396, 240, 14, 7);
  fill('#172c2b', 1068, 442, 168, 52, 26);
  fill('#cbe5d5', 1068, 528, 146, 140, 16); fill('#f7dfcf', 1230, 528, 146, 140, 16);
  fill('#234d46', 270, 840, 1170, 60); g.fillStyle = '#e8f4ee'; g.font = '500 24px monospace'; g.fillText('● live preview ready', 300, 878);
  screenMap.needsUpdate = true;
}
drawScreen(reduced ? total : 0);

const lid = new Group(); lid.position.set(0, 0.09, -1.17); laptop.add(lid);
box(3.6, 2.34, 0.075, 0.035, alu, 0, 1.18, 0, lid);
box(3.52, 2.26, 0.02, 0.008, std(0x0b0d0e, { metalness: 0.4, roughness: 0.15 }), 0, 1.18, 0.037, lid); // bezel glass
const screen = new Mesh(new PlaneGeometry(3.38, 2.11), new MeshBasicMaterial({ map: screenMap, toneMapped: false }));
screen.position.set(0, 1.19, 0.049); lid.add(screen);
const cam = new Mesh(new CylinderGeometry(0.016, 0.016, 0.004, 16), std(0x2c4a55)); cam.rotation.x = Math.PI / 2; cam.position.set(0, 2.275, 0.05); lid.add(cam);
const mark = flat(0.8, 0.8, canvasTexture(256, 256, (g) => { g.fillStyle = '#4a5558'; g.font = '600 130px serif'; g.textAlign = 'center'; g.fillText('DN.', 128, 172); }));
mark.rotation.y = Math.PI; mark.position.set(0, 1.18, -0.039); lid.add(mark);
const OPEN = -0.24, SHUT = Math.PI / 2;
lid.rotation.x = reduced ? OPEN : SHUT;

laptop.position.y = -0.85;
world.add(laptop);
const shadow = flat(5.8, 4.2, canvasTexture(256, 256, (g) => {
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 126);
  grad.addColorStop(0, 'rgba(23,44,43,.34)'); grad.addColorStop(1, 'rgba(23,44,43,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
}));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.06; world.add(shadow);

// Floating objects, one per kind of work
const floaters = [];
const float = (obj, x, y, z, spin = 0.4) => {
  obj.position.set(x, y, z); world.add(obj);
  floaters.push({ obj, y, spin, phase: floaters.length * 1.7 });
};
const chip = new Group(); // IT support
chip.add(new Mesh(new RoundedBoxGeometry(0.62, 0.62, 0.14, 3, 0.04), std(MINT)));
const pinGeo = new BoxGeometry(0.05, 0.16, 0.05), pinMat = std(0xdfe9e4);
for (let i = -2; i <= 2; i++) for (const side of [-1, 1]) {
  const a = new Mesh(pinGeo, pinMat); a.position.set(i * 0.11, side * 0.38, 0);
  const b = new Mesh(pinGeo, pinMat); b.position.set(side * 0.38, i * 0.11, 0); b.rotation.z = Math.PI / 2;
  chip.add(a, b);
}
float(chip, -2.35, 1.35, 0.1, 0.5);

const windowCard = (label, accent) => new Mesh(new PlaneGeometry(1.05, 0.7), new MeshBasicMaterial({
  transparent: true, side: 2, toneMapped: false,
  map: canvasTexture(420, 280, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.strokeStyle = '#cdd8d0'; g.lineWidth = 6; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 28); g.fill(); g.stroke();
    g.fillStyle = accent; g.fillRect(34, 40, 110, 22);
    g.fillStyle = '#172c2b'; g.font = '600 62px serif'; g.fillText(label, 34, 150);
    g.fillStyle = '#b9c9c1'; g.fillRect(34, 190, 350, 18); g.fillRect(34, 226, 250, 18);
  }),
}));
float(windowCard('</> Web', '#f2a276'), 2.3, 1.55, -0.3, 0);
float(windowCard('Design', '#b3a4e0'), -2.35, -0.05, 1.0, 0);

const pencil = new Group();
pencil.add(new Mesh(new CylinderGeometry(0.11, 0.11, 0.9, 6), std(ORANGE)));
const tip = new Mesh(new CylinderGeometry(0.11, 0, 0.25, 6), std(0xeaf3ee)); tip.position.y = -0.575; pencil.add(tip);
pencil.rotation.z = 0.7;
float(pencil, 2.6, -0.4, 1.0, 0.6);

float(new Mesh(new IcosahedronGeometry(0.24), std(VIOLET, { flatShading: true })), 0.9, 2.45, -0.8, 0.8);
float(new Mesh(new OctahedronGeometry(0.2), std(ORANGE, { flatShading: true })), -0.95, 2.4, -0.4, 1);
const rings = [[2.7, MINT, 1.45], [2.85, ORANGE, 1.75]].map(([r, color, tilt]) => {
  const ring = new Mesh(new TorusGeometry(r, 0.008, 8, 160), new MeshBasicMaterial({ color, transparent: true, opacity: 0.5 }));
  ring.rotation.x = tilt; world.add(ring); return ring;
});

// Interaction: mouse parallax, drag to rotate, scroll to turn
let born = null;
let px = 0, py = 0, drag = 0, lastX = null, visible = true, running = false;
addEventListener('pointermove', (e) => {
  px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5;
  if (lastX !== null) { drag += (e.clientX - lastX) * 0.008; lastX = e.clientX; if (reduced) render(0); }
}, { passive: true });
stage.addEventListener('pointerdown', (e) => { lastX = e.clientX; });
['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { lastX = null; }));

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.position.set(0, 2.5, Math.max(10.4, 10.2 / camera.aspect));
  camera.lookAt(0, 0.3, 0);
  camera.updateProjectionMatrix();
  render(0);
}

function render(ms) {
  const t = ms / 1000, turn = Math.min(scrollY / innerHeight, 1.5);
  const targetY = -0.38 + drag + (reduced ? 0 : Math.sin(t * 0.35) * 0.18 + px * 0.5 + turn * 1.1);
  world.rotation.y += (targetY - world.rotation.y) * (ms ? 0.07 : 1);
  world.rotation.x += ((reduced ? 0 : py * 0.2) - world.rotation.x) * (ms ? 0.07 : 1);
  floaters.forEach(({ obj, y, spin, phase }) => {
    obj.position.y = y + Math.sin(t * 1.2 + phase) * 0.14;
    if (spin) obj.rotation.y = t * spin; else obj.rotation.y = Math.sin(t * 0.7 + phase) * 0.35 - world.rotation.y * 0.7;
  });
  rings[0].rotation.z = t * 0.15; rings[1].rotation.z = -t * 0.1;
  if (!reduced) {
    born ??= ms || null;
    const age = born ? (ms - born) / 1000 : 0;
    const open = 1 - (1 - Math.min(age / 1.5, 1)) ** 3; // lid opens on arrival
    lid.rotation.x = SHUT + (OPEN - SHUT) * open;
    drawScreen(Math.min(total, Math.max(0, Math.floor((age - 1.1) * 28))));
  }
  renderer.render(scene, camera);
}

function loop(ms) {
  if (!visible) { running = false; return; }
  render(ms); requestAnimationFrame(loop);
}
const start = () => { if (!running && !reduced) { running = true; requestAnimationFrame(loop); } };

new ResizeObserver(resize).observe(stage);
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); }).observe(stage);
renderer.domElement.addEventListener('webglcontextlost', () => { visible = false; stage.classList.remove('three-ready'); });
resize();
stage.classList.add('three-ready');
start();
