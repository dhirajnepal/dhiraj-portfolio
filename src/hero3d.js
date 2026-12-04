// Home page 3D scene. Build: npx esbuild src/hero3d.js --bundle --minify --format=iife --outfile=hero3d.min.js
import {
  Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial,
  BoxGeometry, PlaneGeometry, TorusGeometry, IcosahedronGeometry, OctahedronGeometry, CylinderGeometry,
  EdgesGeometry, LineSegments, LineBasicMaterial, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial,
  CanvasTexture, Sprite, SpriteMaterial, AmbientLight, DirectionalLight, PointLight, AdditiveBlending, SRGBColorSpace,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const stage = document.querySelector('#stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MINT = 0x8fd3b4, ORANGE = 0xf2a276, VIOLET = 0xb3a4e0;

const renderer = new WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.domElement.setAttribute('aria-hidden', 'true');
stage.appendChild(renderer.domElement);

const scene = new Scene();
const camera = new PerspectiveCamera(34, 1, 0.1, 100);
const world = new Group();
scene.add(world, new AmbientLight(0xffffff, 0.9));
const sun = new DirectionalLight(0xffffff, 2.2); sun.position.set(3, 5, 6);
const warm = new PointLight(ORANGE, 30); warm.position.set(-4, 1, 2);
const cool = new PointLight(MINT, 30); cool.position.set(4, -1, 1);
scene.add(sun, warm, cool);

const std = (color, extra) => new MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.45, ...extra });
const canvasTexture = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
};

// Laptop with a code screen
const laptop = new Group();
const body = std(0x9fb4ad, { metalness: 0.7, roughness: 0.3 });
laptop.add(new Mesh(new RoundedBoxGeometry(3.2, 0.14, 2.15, 4, 0.06), body));
const keyGeo = new BoxGeometry(0.19, 0.035, 0.17), keyMat = std(0x132523);
for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) {
  const key = new Mesh(keyGeo, keyMat); key.position.set(-1.32 + c * 0.24, 0.08, -0.72 + r * 0.22); laptop.add(key);
}
const pad = new Mesh(new BoxGeometry(0.9, 0.01, 0.5), std(0x83999a)); pad.position.set(0, 0.075, 0.69); laptop.add(pad);

const screenTexture = canvasTexture(1024, 640, (g, w, h) => {
  g.fillStyle = '#0a1716'; g.fillRect(0, 0, w, h);
  ['#e39d7b', '#c9d7ac', '#8fd3b4'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(44 + i * 34, 40, 10, 0, 7); g.fill(); });
  g.font = '500 38px monospace';
  [['const dhiraj = {', '#f2a276'], ["  role: 'BIT student',", '#eaf3ee'], ["  city: 'Kathmandu',", '#eaf3ee'],
    ["  builds: ['web', 'design'],", '#8fd3b4'], ["  helps: 'IT support',", '#8fd3b4'], ['  learning: true,', '#b3a4e0'], ['};', '#f2a276']]
    .forEach(([text, col], i) => { g.fillStyle = col; g.fillText(text, 54, 140 + i * 68); });
});
const lid = new Group(); lid.position.set(0, 0.07, -1.05); lid.rotation.x = -0.18;
const shell = new Mesh(new RoundedBoxGeometry(3.2, 2.1, 0.09, 4, 0.04), body); shell.position.y = 1.05;
const screen = new Mesh(new PlaneGeometry(3.0, 1.875), new MeshBasicMaterial({ map: screenTexture, toneMapped: false }));
screen.position.set(0, 1.06, 0.047);
lid.add(shell, screen); laptop.add(lid);
laptop.position.y = -0.9;
world.add(laptop);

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
float(chip, -2.05, 1.05, 0.2, 0.5);

const windowCard = (label, accent) => new Mesh(new PlaneGeometry(1.05, 0.7), new MeshBasicMaterial({
  transparent: true, side: 2, toneMapped: false,
  map: canvasTexture(420, 280, (g, w, h) => {
    g.fillStyle = 'rgba(234,243,238,.96)'; g.beginPath(); g.roundRect(0, 0, w, h, 28); g.fill();
    g.fillStyle = accent; g.fillRect(34, 40, 110, 22);
    g.fillStyle = '#172c2b'; g.font = '600 62px serif'; g.fillText(label, 34, 150);
    g.fillStyle = '#b9c9c1'; g.fillRect(34, 190, 350, 18); g.fillRect(34, 226, 250, 18);
  }),
}));
float(windowCard('</> Web', '#f2a276'), 2.0, 1.2, -0.2, 0);
float(windowCard('Design', '#b3a4e0'), -2.1, -0.35, 0.9, 0);

const pencil = new Group();
pencil.add(new Mesh(new CylinderGeometry(0.11, 0.11, 0.9, 6), std(ORANGE)));
const tip = new Mesh(new CylinderGeometry(0.11, 0, 0.25, 6), std(0xeaf3ee)); tip.position.y = -0.575; pencil.add(tip);
pencil.rotation.z = 0.7;
float(pencil, 2.15, -0.2, 0.7, 0.6);

float(new Mesh(new IcosahedronGeometry(0.24), std(VIOLET, { flatShading: true })), 0.9, 2.15, -0.8, 0.8);
float(new Mesh(new OctahedronGeometry(0.2), std(ORANGE, { flatShading: true })), -0.95, 2.1, -0.4, 1);
const wire = new LineSegments(new EdgesGeometry(new IcosahedronGeometry(2.75, 1)),
  new LineBasicMaterial({ color: 0x1d3f36, depthTest: false, depthWrite: false }));
wire.renderOrder = -1; // always behind the objects
world.add(wire);

const rings = [[2.75, MINT, 1.35], [3.05, ORANGE, 1.9]].map(([r, color, tilt]) => {
  const ring = new Mesh(new TorusGeometry(r, 0.008, 8, 160), new MeshBasicMaterial({ color, transparent: true, opacity: 0.5 }));
  ring.rotation.x = tilt; world.add(ring); return ring;
});

const glow = new Sprite(new SpriteMaterial({
  blending: AdditiveBlending, depthWrite: false,
  map: canvasTexture(256, 256, (g) => {
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(90,200,160,.38)'); grad.addColorStop(1, 'rgba(90,200,160,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  }),
}));
glow.scale.set(8, 8, 1); glow.position.z = -2; scene.add(glow);

const dots = [];
for (let i = 0; i < 320; i++) dots.push((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 12, -Math.random() * 7 + 1);
const starGeo = new BufferGeometry(); starGeo.setAttribute('position', new Float32BufferAttribute(dots, 3));
const stars = new Points(starGeo, new PointsMaterial({ color: 0xcfe9dd, size: 0.025, transparent: true, opacity: 0.7 }));
scene.add(stars);

// Interaction: mouse parallax, drag to rotate, scroll to turn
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
  camera.position.set(0, 1.1, Math.max(10.2, 9.6 / camera.aspect));
  camera.lookAt(0, 0.25, 0);
  camera.updateProjectionMatrix();
  render(0);
}

function render(ms) {
  const t = ms / 1000, turn = Math.min(scrollY / innerHeight, 1.5);
  const targetY = -0.32 + drag + (reduced ? 0 : Math.sin(t * 0.35) * 0.18 + px * 0.5 + turn * 1.1);
  world.rotation.y += (targetY - world.rotation.y) * (ms ? 0.07 : 1);
  world.rotation.x += ((reduced ? 0 : py * 0.2) - world.rotation.x) * (ms ? 0.07 : 1);
  floaters.forEach(({ obj, y, spin, phase }) => {
    obj.position.y = y + Math.sin(t * 1.2 + phase) * 0.14;
    if (spin) obj.rotation.y = t * spin; else obj.rotation.y = Math.sin(t * 0.7 + phase) * 0.35 - world.rotation.y * 0.7;
  });
  rings[0].rotation.z = t * 0.15; rings[1].rotation.z = -t * 0.1;
  wire.rotation.y = t * 0.06; stars.rotation.z = t * 0.008;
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
