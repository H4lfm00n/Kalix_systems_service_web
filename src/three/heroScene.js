import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// Real-scale 3D hero scenes (metres). Assets: Poly Haven, CC0. Ported from the approved prototype.
// startHeroScene(root) wires the canvas and overlays inside `root` (the hero section) and returns { show, dispose }.
// It throws if WebGL is unavailable; the caller keeps the poster image in that case.
export function startHeroScene(root, opts = {}) {
let disposed = false, rafId = 0;


// All dimensions are in metres. Assets: Poly Haven (CC0).
const ASSETS = '/3d/';
const CYCLE = 9;
const CAM_SCALE = 1.45; // camera distance multiplier applied to every framing
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const QA = !!opts.qa, QA_SCENE = opts.scene || 0;
root.style.setProperty('--cycle', CYCLE + 's');

const canvas = root.querySelector('#stage');
const hero = canvas.parentElement;
const fade = root.querySelector('#fade');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 6000);

// ---------- physically based sky, sun and image-based light ----------
const SUN_ELEV = 38, SUN_AZ = 218;
const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - SUN_ELEV), THREE.MathUtils.degToRad(SUN_AZ));
const sky = new Sky(); sky.scale.setScalar(4000); scene.add(sky);
Object.assign(sky.material.uniforms, {});
sky.material.uniforms.turbidity.value = 3.2;
sky.material.uniforms.rayleigh.value = 1.1;
sky.material.uniforms.mieCoefficient.value = .0035;
sky.material.uniforms.mieDirectionalG.value = .82;
sky.material.uniforms.sunPosition.value.copy(sunDir);
scene.fog = new THREE.Fog('#d3dbe1', 140, 1400);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environmentIntensity = .85;
// binaries are shipped base64-wrapped in .json (the artifact host only serves web types)
const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
const envReady = new RGBELoader().loadAsync(ASSETS + 'env/sky_1k.hdr').then(t => { t.mapping = THREE.EquirectangularReflectionMapping; scene.environment = pmrem.fromEquirectangular(t).texture; t.dispose(); }).catch(e => console.warn('env', e));

const sun = new THREE.DirectionalLight('#fff2df', 3.4);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.00015; sun.shadow.normalBias = 0.035;
scene.add(sun, sun.target);
scene.add(new THREE.HemisphereLight('#dbe6f0', '#8a8474', .35));
function aimSun(c, ext){
  sun.target.position.copy(c); sun.position.copy(c).addScaledVector(sunDir, 120);
  const s = sun.shadow.camera; s.left = -ext; s.right = ext; s.top = ext; s.bottom = -ext; s.near = 10; s.far = 260; s.updateProjectionMatrix();
}

// ---------- materials ----------
const TL = new THREE.TextureLoader(); const texCache = {};
function tx(file, srgb){
  if (!texCache[file]){ const t = TL.load(ASSETS + 'tex/' + file + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (srgb) t.colorSpace = THREE.SRGBColorSpace; texCache[file] = t; }
  return texCache[file];
}
function pbr(name, tile, o = {}){ const arm = tx(name + '_arm'); const m = new THREE.MeshStandardMaterial({ map: tx(name + '_diff', true), normalMap: tx(name + '_nor'), roughnessMap: arm, metalnessMap: arm, aoMap: arm, roughness: 1, metalness: 1, ...o }); m.userData.tile = tile; return m; }
const std = (color, roughness = .6, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
const M = {
  grass: pbr('aerial_grass_rock', 9, { color: '#b9d39c' }), asphalt: pbr('asphalt_02', 6), paving: pbr('concrete_pavement', 2.4),
  floorWorn: pbr('concrete_floor_worn_001', 4), concrete: pbr('concrete_wall_006', 3), smooth: pbr('smooth_concrete_floor', 4),
  corrugated: pbr('corrugated_iron_02', 2.4), brick: pbr('brick_wall_10', 2.4), plaster: pbr('white_plaster_02', 3),
  laminate: pbr('laminate_floor_02', 2.6), oak: pbr('laminate_floor_02', 1.4), site: pbr('concrete_floor_worn_001', 6, { color: '#cdbda6' }),
  steel: std('#5a636d', .45, .7), steelLight: std('#a3abb2', .38, .8), alu: std('#c4c9ce', .3, 1), chrome: std('#e0e4e7', .14, 1),
  rackBlue: std('#2a5c98', .42, .45), rackOrange: std('#dc6018', .42, .35), yellow: std('#e2ac1d', .38, .2), crane: std('#e8b01c', .42, .3),
  machine: std('#dfe2e5', .3, .2), machineDark: std('#2f3439', .5, .4), rubber: std('#141414', .88), black: std('#1d1d1d', .45, .1),
  white: std('#f1f0ec', .32), wood: std('#b38b5e', .72), plywood: std('#c9a36b', .78), rebar: std('#6d4936', .65, .55),
  glassDark: new THREE.MeshPhysicalMaterial({ color: '#2a3740', roughness: .04, metalness: .85, envMapIntensity: 1.5 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#dbe7eb', roughness: .03, metalness: 0, transparent: true, opacity: .2, envMapIntensity: 1.6, depthWrite: false }),
  screen: std('#0d1317', .18, .1, { emissive: '#4b7d9c', emissiveIntensity: .45 }),
  cut: std('#262624', .85), line: std('#e3be1a', .55), lineWhite: std('#f0f0ec', .6),
  lampGreen: std('#20b25a', .3, 0, { emissive: '#22c25f', emissiveIntensity: 2.2 }), lampAmber: std('#6b5214', .4), lampRed: std('#4b1414', .4),
  accent: std('#EE4B08', .35, 0, { emissive: '#ff5a10', emissiveIntensity: 3 }),
  net: new THREE.MeshStandardMaterial({ color: '#1d3328', roughness: 1, transparent: true, opacity: .72, side: THREE.DoubleSide, depthWrite: false }),
  mesh: new THREE.MeshStandardMaterial({ color: '#b9bec2', roughness: .5, metalness: .6, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false }),
  fabric: std('#59606a', .95), fabric2: std('#3a4a5e', .95), rug: std('#8c8d87', 1), books: std('#ffffff', .8),
  shop: std('#f3e4c8', .6, 0, { emissive: '#ffd9a6', emissiveIntensity: .45 }), lamp: std('#f4f1e8', .3, 0, { emissive: '#fff0d4', emissiveIntensity: .25 }),
  red: std('#b3261e', .35, .1, { emissive: '#ff2a1a', emissiveIntensity: .6 }), headlight: std('#fffbf0', .2, 0, { emissive: '#ffffff', emissiveIntensity: .6 }),
  cardboard: std('#b98f5f', .9),
};

// ---------- geometry helpers (ground plane added after helpers are defined) ----------
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = v(0, 1, 0), XAX = v(1, 0, 0);
function mat4(x, y, z, ry = 0, s = 1){ return new THREE.Matrix4().compose(v(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), v(s, s, s)); }
function shadowy(o){ o.traverse(c => { if (c.isMesh){ c.castShadow = true; c.receiveShadow = true; } }); return o; }
function uvBox(w, h, d, tile){ // box with real-world UVs, origin at the base
  const g = new THREE.BoxGeometry(w, h, d); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++){ const f = Math.floor(i / 4); const x = p.getX(i) + w / 2, y = p.getY(i) + h / 2, z = p.getZ(i) + d / 2; let a, b; if (f < 2){ a = z; b = y; } else if (f < 4){ a = x; b = z; } else { a = x; b = y; } uv.setXY(i, a / tile, b / tile); }
  g.translate(0, h / 2, 0); return g;
}
function box(w, h, d, mat, x = 0, y = 0, z = 0, ry = 0){ const m = new THREE.Mesh(uvBox(w, h, d, mat.userData.tile || 1), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; return m; }
function rbox(w, h, d, mat, r = .03){ const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)); g.translate(0, h / 2, 0); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
function cyl(rt, rb, h, mat, seg = 20){ const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(0, h / 2, 0); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
function at(o, x, y, z, ry = 0){ o.position.set(x, y, z); o.rotation.y = ry; return o; }
function plane(w, d, mat, x = 0, y = 0, z = 0){ const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv, t = mat.userData.tile || 1; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / t, uv.getY(i) * d / t); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.receiveShadow = true; return m; }
function bar(a, b, w, h, mat){ const d = b.clone().sub(a); const g = new THREE.BoxGeometry(d.length(), h, w); const m = new THREE.Mesh(g, mat); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(XAX, d.normalize()); m.castShadow = m.receiveShadow = true; return m; }
function iBeam(h, mat, b = .3, dpt = .3, tf = .02, tw = .012){ // H-section column, origin at base
  const s = new THREE.Shape(); const B = b / 2, D = dpt / 2, W = tw / 2;
  s.moveTo(-B, -D); s.lineTo(B, -D); s.lineTo(B, -D + tf); s.lineTo(W, -D + tf); s.lineTo(W, D - tf); s.lineTo(B, D - tf); s.lineTo(B, D); s.lineTo(-B, D); s.lineTo(-B, D - tf); s.lineTo(-W, D - tf); s.lineTo(-W, -D + tf); s.lineTo(-B, -D + tf); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
function iboxes(items, mat, colors){ // [x, y(base), z, w, h, d, ry]
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, .5, 0);
  const im = new THREE.InstancedMesh(g, mat, items.length);
  items.forEach(([x, y, z, w, h, d, ry = 0], i) => { _q.setFromEuler(_e.set(0, ry, 0)); im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q, _s.set(w, h, d))); if (colors) im.setColorAt(i, colors[i]); });
  im.castShadow = im.receiveShadow = true; return im;
}
function struts(list, r, mat){ // cylinders between point pairs (lattice members, tubes)
  const g = new THREE.CylinderGeometry(1, 1, 1, 6); const im = new THREE.InstancedMesh(g, mat, list.length);
  list.forEach(([a, b], i) => { const d = b.clone().sub(a); _q.setFromUnitVectors(UP, d.clone().normalize()); im.setMatrixAt(i, _m.compose(a.clone().add(b).multiplyScalar(.5), _q, _s.set(r, d.length(), r))); });
  im.castShadow = im.receiveShadow = true; return im;
}
function bake(group){ // merge static meshes by material to keep draw calls low
  group.updateMatrixWorld(true); const by = new Map();
  group.traverse(c => { if (!c.isMesh || c.isInstancedMesh) return; let g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); g.applyMatrix4(c.matrixWorld); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!by.has(c.material)) by.set(c.material, []); by.get(c.material).push(g); });
  const out = new THREE.Group(); for (const [mat, gs] of by){ const m = new THREE.Mesh(mergeGeometries(gs, false), mat); m.castShadow = m.receiveShadow = true; out.add(m); }
  group.traverse(c => { if (c.isInstancedMesh){ const ic = c.clone(); c.matrixWorld.decompose(ic.position, ic.quaternion, ic.scale); out.add(ic); } });
  return out;
}

scene.add(plane(3000, 3000, M.grass, 0, -.02, 0));

// ---------- glTF assets ----------
const GL = new GLTFLoader(); const modelCache = {};
function model(name){ if (!modelCache[name]) modelCache[name] = GL.loadAsync(ASSETS + 'models/' + name + '.glb').then(g => { g.scene.traverse(c => { if (c.isMesh){ c.castShadow = true; c.receiveShadow = true; } }); return g.scene; }); return modelCache[name]; }
async function place(parent, name, x, y, z, ry = 0, s = 1){ const o = (await model(name)).clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); parent.add(o); return o; }
async function instModel(parent, name, mats){ if (!mats.length) return; const src = await model(name); src.updateMatrixWorld(true); src.traverse(c => { if (!c.isMesh) return; const im = new THREE.InstancedMesh(c.geometry, c.material, mats.length); mats.forEach((mm, i) => im.setMatrixAt(i, _m.multiplyMatrices(mm, c.matrixWorld))); im.castShadow = im.receiveShadow = true; parent.add(im); }); }

// ---------- people (architectural-visualisation scale figures, 1.62–1.85 m) ----------
const SKIN = ['#e2b896', '#c68c69', '#8c5a3c', '#5b3a26', '#efcfb3'];
const pick = a => a[Math.floor(Math.random() * a.length)];
function person(kind = 'casual'){
  const g = new THREE.Group();
  const skin = std(pick(SKIN), .6);
  const top = std(kind === 'worker' ? '#3c4754' : pick(['#2f3e52', '#e7e4dc', '#7d8b7a', '#b29d79', '#45494f', '#7c4b42', '#d9d3c6', '#1f2a36']), .92);
  const legs = std(kind === 'worker' ? '#2b333e' : pick(['#23262b', '#3a3e45', '#5a5047', '#1e2939', '#7b7f86']), .92);
  const cap = (r, l, m) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 12), m); return c; };
  const hips = [];
  for (const x of [-.095, .095]){ const h = new THREE.Group(); h.position.set(x, .92, 0); const l = cap(.07, .74, legs); l.position.y = -.44; h.add(l); const sh = new THREE.Mesh(new THREE.BoxGeometry(.1, .07, .27), std('#1a1a1a', .55)); sh.position.set(0, -.885, .045); h.add(sh); g.add(h); hips.push(h); }
  const torso = cap(.165, .36, top); torso.position.y = 1.24; torso.scale.z = .64; g.add(torso);
  for (const x of [-.235, .235]){ const a = cap(.052, .5, top); a.position.set(x, 1.17, 0); a.rotation.z = x > 0 ? .06 : -.06; g.add(a); const hd = new THREE.Mesh(new THREE.SphereGeometry(.048, 12, 8), skin); hd.position.set(x * 1.04, .87, 0); g.add(hd); }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.052, .058, .09, 10), skin); neck.position.y = 1.54; g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.112, 20, 14), skin); head.scale.set(.88, 1.06, .95); head.position.y = 1.68; g.add(head);
  if (kind === 'worker'){
    const vest = cap(.172, .3, std('#d2e23a', .55, 0, { emissive: '#3f460a', emissiveIntensity: .25 })); vest.position.y = 1.25; vest.scale.set(1.04, .92, .7); g.add(vest);
    const hm = std(Math.random() < .6 ? '#f3f3ef' : '#e8691e', .32);
    const hat = new THREE.Mesh(new THREE.SphereGeometry(.128, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), hm); hat.position.y = 1.72; g.add(hat);
    const br = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .012, 20), hm); br.position.y = 1.72; g.add(br);
  } else {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(.118, 20, 10, 0, Math.PI * 2, 0, Math.PI * .56), std(pick(['#1b1815', '#3a291e', '#6a4b31', '#8f877e']), .8)); hair.position.set(0, 1.7, -.012); hair.rotation.x = -.25; g.add(hair);
  }
  g.scale.setScalar(.94 + Math.random() * .12);
  shadowy(g);
  g.userData.walk = t => { hips[0].rotation.x = Math.sin(t) * .38; hips[1].rotation.x = -Math.sin(t) * .38; };
  return g;
}

// ---------- reusable props ----------
function taskChair(){
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++){ const a = i * Math.PI * 2 / 5; const l = new THREE.Mesh(new THREE.BoxGeometry(.31, .03, .045).translate(.155, 0, 0), M.black); l.rotation.y = a; l.position.y = .07; g.add(l); const c = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), M.black); c.position.set(Math.cos(a) * .3, .03, -Math.sin(a) * .3); g.add(c); }
  g.add(at(cyl(.024, .024, .36, M.chrome, 10), 0, .07, 0));
  g.add(at(rbox(.5, .08, .48, M.fabric, .03), 0, .42, 0));
  const b = rbox(.46, .55, .06, M.fabric, .03); b.position.set(0, .56, -.24); b.rotation.x = -.08; g.add(b);
  [-.25, .25].forEach(x => g.add(at(box(.04, .2, .26, M.black), x, .5, 0)));
  return shadowy(g);
}
function monitor(){ const g = new THREE.Group(); g.add(box(.24, .015, .18, M.black)); g.add(at(box(.04, .36, .03, M.black), 0, .015, -.05)); const s = box(.62, .37, .025, M.black, 0, .2, -.03); g.add(s); const f = new THREE.Mesh(new THREE.PlaneGeometry(.58, .33), M.screen); f.position.set(0, .385, -.016); g.add(f); return g; }
function desk(w = 1.6, d = .8){ const g = new THREE.Group(); g.add(box(w, .03, d, M.oak, 0, .72, 0)); [[-w / 2 + .05, 0], [w / 2 - .05, 0]].forEach(([x]) => { g.add(box(.05, .72, .05, M.white, x, 0, d / 2 - .06)); g.add(box(.05, .72, .05, M.white, x, 0, -d / 2 + .06)); g.add(box(.05, .05, d - .1, M.white, x, .66, 0)); }); return g; }
function palletGeo(){ const g = new THREE.Group(); [-.34, 0, .34].forEach(z => { g.add(box(1.2, .022, .1, M.wood, 0, 0, z)); [-.55, 0, .55].forEach(x => g.add(box(.1, .078, .14, M.wood, x, .022, z))); }); for (let i = 0; i < 5; i++) g.add(box(1.2, .022, .1, M.wood, 0, .1, -.34 + i * .17)); return bake(g).children[0].geometry; }
let PALLET; function palletMesh(mats){ PALLET = PALLET || palletGeo(); const im = new THREE.InstancedMesh(PALLET, M.wood, mats.length); mats.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = im.receiveShadow = true; return im; }
function loadMats(base, nx = 3, nz = 2, ny = 2){ // cardboard_box_01 is 0.39 x 0.34 x 0.52 m
  const out = []; for (let iy = 0; iy < ny; iy++) for (let ix = 0; ix < nx; ix++) for (let iz = 0; iz < nz; iz++){ const m = new THREE.Matrix4().compose(v(-.4 + ix * .4, .145 + iy * .345, -.27 + iz * .53), _q.setFromEuler(_e.set(0, (Math.random() - .5) * .04, 0)), v(1, 1, 1)); out.push(base.clone().multiply(m)); } return out;
}
function car(color){
  const paint = new THREE.MeshPhysicalMaterial({ color, metalness: .55, roughness: .28, clearcoat: 1, clearcoatRoughness: .06 });
  const g = new THREE.Group();
  g.add(at(rbox(4.5, .72, 1.8, paint, .22), 0, .28, 0));
  const s = new THREE.Shape(); s.moveTo(-1.45, 0); s.lineTo(1.05, 0); s.lineTo(.55, .5); s.lineTo(-.95, .52); s.lineTo(-1.55, .02); s.closePath();
  const cab = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.56, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 3 }).translate(0, 0, -.78), M.glassDark); cab.position.y = .98; cab.castShadow = true; g.add(cab);
  g.add(at(box(1.5, .05, 1.5, paint), -.2, 1.48, 0));
  for (const [x, z] of [[1.42, .8], [-1.42, .8], [1.42, -.8], [-1.42, -.8]]){ const w = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .22, 28), M.rubber); w.rotation.x = Math.PI / 2; w.position.set(x, .33, z); w.castShadow = true; g.add(w); const r = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .225, 20), M.alu); r.rotation.x = Math.PI / 2; r.position.set(x, .33, z); g.add(r); }
  [-.62, .62].forEach(z => { g.add(at(box(.04, .08, .32, M.headlight), 2.24, .72, z)); g.add(at(box(.04, .08, .34, M.red), -2.24, .76, z)); });
  return g;
}
function streetLamp(){ const g = new THREE.Group(); g.add(cyl(.07, .1, 6, M.steel, 14)); g.add(at(bar(v(0, 5.9, 0), v(1.2, 6.05, 0), .06, .06, M.steel), 0, 0, 0)); const h = rbox(.6, .1, .24, M.steel, .04); h.position.set(1.35, 5.95, 0); g.add(h); const l = new THREE.Mesh(new THREE.PlaneGeometry(.5, .18), M.lamp); l.rotation.x = Math.PI / 2; l.position.set(1.35, 5.94, 0); g.add(l); return shadowy(g); }
function beacon(parent, x, y, z){ const b = new THREE.Group(); b.position.set(x, y, z); b.add(new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 14), M.accent)); const ring = new THREE.Mesh(new THREE.RingGeometry(.2, .26, 48), new THREE.MeshBasicMaterial({ color: '#EE4B08', transparent: true, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; b.add(ring); b.userData.ring = ring; parent.add(b); return b; }

// =====================================================================
// S-01 Manufacturing: steel portal-frame production hall in section
// =====================================================================
async function buildFactory(S){
  const g = S.group, F = .2;
  g.add(plane(84, 52, M.asphalt, 0, .01, 3));
  g.add(box(30.4, F, 13.4, M.floorWorn, 0, 0, 0));
  const st = new THREE.Group();
  // envelope: concrete plinth + profiled steel cladding (front and roof cut away to show the floor)
  st.add(box(30.4, 1.2, .25, M.concrete, 0, F, -6.6)); st.add(box(30.4, 6.6, .08, M.corrugated, 0, F + 1.2, -6.64));
  st.add(box(.25, 1.2, 13.4, M.concrete, -15.1, F, 0)); st.add(box(.08, 6.6, 13.4, M.corrugated, -15.14, F + 1.2, 0));
  st.add(box(30.4, 1.2, .25, M.concrete, 0, F, 6.6)); st.add(box(.25, 1.2, 13.4, M.concrete, 15.1, F, 0));
  const xs = [-15, -9, -3, 3, 9, 15];
  xs.forEach(x => { [-6.45, 6.45].forEach(z => st.add(at(iBeam(7.8, M.steel), x, F, z)));
    st.add(bar(v(x, F + 7.95, -6.45), v(x, F + 8.6, 0), .2, .45, M.steel)); st.add(bar(v(x, F + 8.6, 0), v(x, F + 7.95, 6.45), .2, .45, M.steel)); });
  [-6, -4, -2, 0, 2, 4, 6].forEach(z => { const y = F + 8.15 + (6.45 - Math.abs(z)) / 6.45 * .65; st.add(bar(v(-15.1, y, z), v(15.1, y, z), .1, .18, M.steelLight)); });
  [-5.9, 5.9].forEach(z => st.add(bar(v(-15, F + 6.7, z), v(15, F + 6.7, z), .3, .45, M.steel)));
  const roof = box(30.4, .06, 4.9, M.corrugated); roof.rotation.x = Math.atan2(.65, 6.45); roof.position.set(0, F + 8.25, -4.2); st.add(roof);
  // floor markings
  const lines = [];
  for (const z of [.9, 4.1]) lines.push([0, F, z, 29.4, .004, .1]);
  for (let x = -14; x <= 14; x += 3.5) lines.push([x, F, 5.6, .1, .004, 1.6]);
  st.add(iboxes(lines, M.line));
  g.add(bake(st));

  // CNC machining centres along the back wall
  const towers = [];
  [-11.5, -7, -2.5, 2].forEach((x, i) => {
    const m = new THREE.Group();
    m.add(rbox(3, .25, 2, M.machineDark, .03));
    m.add(at(rbox(3, 2.05, 2, M.machine, .06), 0, .25, 0));
    m.add(box(1.6, 1.25, .03, M.machineDark, -.35, .65, 1.0));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .62), M.glassDark); win.position.set(-.35, 1.32, 1.02); m.add(win);
    m.add(box(.06, .5, .05, M.chrome, .35, 1.0, 1.05));
    m.add(box(.08, .08, .6, M.machineDark, 1.3, 1.7, .9));
    const pnl = rbox(.46, .62, .12, M.machineDark, .03); pnl.position.set(1.62, 1.25, 1.2); m.add(pnl);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.34, .24), M.screen); scr.position.set(1.62, 1.58, 1.262); m.add(scr);
    m.add(at(rbox(.55, .55, 1.4, M.machineDark, .03), -1.82, 0, 0));
    m.add(at(cyl(.02, .02, .4, M.steelLight, 8), 1.25, 2.3, -.7));
    const lg = cyl(.055, .055, .1, i === 1 ? M.lampAmber : M.lampGreen, 16); lg.position.set(1.25, 2.7, -.7); m.add(lg);
    m.add(at(cyl(.055, .055, .1, i === 1 ? M.accent : M.lampAmber, 16), 1.25, 2.8, -.7));
    m.add(at(cyl(.055, .055, .1, M.lampRed, 16), 1.25, 2.9, -.7));
    at(m, x, F, -4.55); shadowy(m); g.add(m);
    towers.push(v(x + 1.25, F + 3.05, -4.55 - .7));
  });
  S.beacon = beacon(g, towers[1].x, towers[1].y + .15, towers[1].z);
  await place(g, 'tool_cart', -9.25, F, -4.9, Math.PI / 2);
  await place(g, 'tool_cart', -4.75, F, -4.9, Math.PI / 2);

  // roller conveyor with moving cartons
  const cv = new THREE.Group();
  [-.36, .36].forEach(z => cv.add(bar(v(-12.6, F + .82, z), v(4.6, F + .82, z), .06, .12, M.steelLight)));
  for (let x = -12; x <= 4; x += 2) [-.33, .33].forEach(z => cv.add(box(.06, .76, .06, M.steelLight, x, F, z)));
  const rollers = []; for (let x = -12.5; x <= 4.5; x += .14) rollers.push([v(x, F + .84, -.33), v(x, F + .84, .33)]);
  cv.add(struts(rollers.map(([a, b]) => [a, b]), .032, M.chrome));
  cv.position.z = -1.6; g.add(bake(cv));
  const cartons = []; for (let i = 0; i < 8; i++){ const c = await place(g, 'cardboard_box_01', 0, F + .87, -1.6, Math.PI / 2); cartons.push(c); }

  // selective pallet racking, 3 bays x 3 beam levels, two runs
  const rk = new THREE.Group(); const loadM = []; const palM = [];
  for (const zc of [-5, -2.1]){
    const x0 = 6.4, bw = 2.7, dp = 1.1, H = 5.2;
    for (let b = 0; b <= 3; b++){ const x = x0 + b * bw; [-dp / 2, dp / 2].forEach(z => rk.add(box(.09, H, .07, M.rackBlue, x, F, zc + z))); for (let k = 0; k < 5; k++) rk.add(box(.035, .035, dp, M.rackBlue, x, F + .3 + k * 1.15, zc)); }
    for (let l = 0; l < 4; l++){ const y = F + (l === 0 ? 0 : l * 1.65 - .15);
      for (let b = 0; b < 3; b++){ const xc = x0 + b * bw + bw / 2;
        if (l > 0) [-dp / 2, dp / 2].forEach(z => rk.add(box(bw - .09, .12, .05, M.rackOrange, xc, y - .12, zc + z)));
        for (const off of [-.66, .66]){ if (Math.random() < .12) continue; const base = mat4(xc + off, y, zc, Math.PI / 2); palM.push(base); loadMats(base, 3, 2, l === 3 ? 1 : 2).forEach(m => loadM.push(m)); } } }
  }
  g.add(bake(rk)); g.add(palletMesh(palM)); await instModel(g, 'cardboard_box_01', loadM);

  // overhead travelling crane on the runway beams
  const oc = await place(g, 'overhead_crane', -4, F + 6.95, 0, Math.PI / 2);
  // forklift with a loaded pallet, drives the main aisle
  const fk = new THREE.Group();
  fk.add(at(rbox(1.9, .95, 1.1, M.yellow, .12), -.15, .22, 0));
  fk.add(at(rbox(.5, .95, 1.08, M.machineDark, .1), -1.1, .22, 0));
  fk.add(at(rbox(.45, .12, .45, M.black, .04), -.45, 1.17, 0)); fk.add(at(rbox(.42, .45, .08, M.black, .03), -.68, 1.25, 0));
  for (const [x, z] of [[-.95, .48], [-.95, -.48], [.48, .48], [.48, -.48]]) fk.add(box(.06, 1.0, .06, M.machineDark, x, 1.17, z));
  fk.add(box(1.5, .05, 1.02, M.machineDark, -.24, 2.15, 0));
  [-.3, .3].forEach(z => fk.add(box(.08, 2.3, .12, M.machineDark, .85, .12, z)));
  fk.add(box(.08, .06, .74, M.machineDark, .85, 2.36, 0));
  const carr = new THREE.Group(); carr.position.set(.95, .14, 0); fk.add(carr);
  [-.25, .25].forEach(z => carr.add(box(1.1, .045, .12, M.machineDark, .55, 0, z))); carr.add(box(.06, 1.0, .9, M.machineDark, 0, 0, 0));
  const wheels = [];
  for (const [x, z, r] of [[.5, .5, .32], [.5, -.5, .32], [-.95, .5, .26], [-.95, -.5, .26]]){ const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .2, 24), M.rubber); w.rotation.x = Math.PI / 2; w.position.set(x, r, z); fk.add(w); wheels.push(w); }
  shadowy(fk); g.add(fk);
  const fkPal = palletMesh([mat4(1.5, .2, 0, Math.PI / 2)]); fk.add(fkPal); await instModel(fk, 'cardboard_box_01', loadMats(mat4(1.5, .2, 0, Math.PI / 2), 3, 2, 2));

  // equipment, consumables
  await place(g, 'industrial_storage_cart', 4.6, F, -5.6);
  await place(g, 'hand_truck', 5.8, F, -6.1, .4);
  await place(g, 'portable_generator', 13.6, F, 5.6, -.6);
  for (const [x, z] of [[-14.3, 5.7], [-13.6, 5.9], [-14.2, 5.0]]) await place(g, 'barrel_03', x, F, z, Math.random() * 6);
  for (let i = 0; i < 4; i++) await place(g, 'plastic_crate_03', 5.4, F + i * .27, -.9, .1);
  // people
  const w1 = at(person('worker'), -11.2, F, -3.1, Math.PI); g.add(w1);
  g.add(at(person('worker'), -2.8, F, -3.15, Math.PI + .3));
  g.add(at(person('worker'), 5.1, F, -1.6, -Math.PI / 2));
  g.add(at(person('worker'), 9.6, F, -3.5, .4));
  const walker = at(person('worker'), 0, F, 5.3, Math.PI / 2); g.add(walker);
  // site: trees, cars
  for (const [n, x, z, s, r] of [['tree_small_02', -12, -12, 1.35, 1], ['island_tree_02', 5, -13, 1.5, 2], ['tree_small_02', 27, -9, 1.25, 4], ['island_tree_02', -22, 6, 1.4, 0], ['tree_small_02', -21, -9, 1.2, 3], ['island_tree_02', 30, 8, 1.3, 5]]) await place(g, n, x, 0, z, r, s);
  await place(g, 'shrub_02', -18, 0, 12, 0, .8); await place(g, 'shrub_02', -8, 0, -10.5, 2, .7);
  [['#d9dcdf', 21.5, -2], ['#22324a', 21.5, .8], ['#7d2a24', 21.5, 3.6]].forEach(([c, x, z]) => g.add(at(shadowy(car(c)), x, .01, z, Math.PI / 2)));
  const lines2 = []; for (let i = 0; i < 5; i++) lines2.push([21.5, .012, -3.4 + i * 2.8, 5, .003, .1]); g.add(iboxes(lines2, M.lineWhite));

  S.tick = (t, dt) => {
    cartons.forEach((c, i) => { const u = ((t * .22 + i / cartons.length) % 1); c.position.x = -12.3 + u * 16.6; });
    const u = (Math.sin(t * .16) + 1) / 2; const nx = -10 + u * 19; const vx = nx - fk.position.x; fk.position.set(nx, F, 2.5); wheels.forEach(w => w.rotation.y -= vx / .3);
    carr.position.y = .14 + (Math.sin(t * .5) > .6 ? .2 : 0) * 0;
    oc.position.x = -4 + Math.sin(t * .09) * 5;
    const wu = (Math.sin(t * .2) + 1) / 2; walker.position.x = -12 + wu * 22; walker.rotation.y = Math.cos(t * .2) > 0 ? Math.PI / 2 : -Math.PI / 2; walker.userData.walk(t * 5.5);
  };
}

// =====================================================================
// S-02 Professional services: practice floor plate, walls cut at 1.4 m
// =====================================================================
async function buildPractice(S){
  const g = S.group, F = .15, CUT = 1.4;
  g.add(plane(56, 40, M.paving, 0, .01, 2));
  const st = new THREE.Group();
  st.add(box(22.6, F, 14.6, M.smooth, 0, 0, 0));
  st.add(box(22, .01, 6, M.laminate, 0, F, -4)); st.add(box(11, .01, 6, M.laminate, 5.5, F, 4));
  st.add(box(3.4, .012, 2.6, M.rug, -4.6, F, 5.2));
  const wall = (x1, z1, x2, z2, mat = M.plaster) => { const L = Math.hypot(x2 - x1, z2 - z1), a = -Math.atan2(z2 - z1, x2 - x1); st.add(box(L, CUT, .15, mat, (x1 + x2) / 2, F, (z1 + z2) / 2, a)); st.add(box(L, .012, .15, M.cut, (x1 + x2) / 2, F + CUT, (z1 + z2) / 2, a)); };
  wall(-11.25, -7.25, 11.25, -7.25); wall(-11.25, -7.25, -11.25, 7.25); wall(11.25, -7.25, 11.25, 7.25);
  wall(-11.25, 7.25, -6.6, 7.25); wall(-4.4, 7.25, 11.25, 7.25, M.glass);
  wall(-11.25, -1, -9.2, -1); wall(-8.2, -1, -5, -1); wall(3, -1, 3.8, -1); wall(4.8, -1, 11.25, -1);
  wall(-5, -7.25, -5, -1); wall(3, -7.25, 3, -1); wall(-5, -1, 3, -1, M.glass);
  [-5, -3, -1, 1, 3].forEach(x => st.add(box(.05, CUT, .07, M.alu, x, F, -1)));
  // law library: oak shelving with books along the partner's office wall
  st.add(box(5.2, 2.0, .35, M.oak, -8.2, F, -6.98));
  g.add(bake(st));
  const books = [], cols = []; const pal = ['#5b2c25', '#22324a', '#2f4a3a', '#8a7353', '#d7d0c0', '#3a3a3a', '#6e3b2f', '#1f3d5c'];
  for (let s = 0; s < 5; s++) for (let x = -10.7; x < -5.7;){ const w = .025 + Math.random() * .035, h = .22 + Math.random() * .1; books.push([x + w / 2, F + .08 + s * .38, -6.86, w, h, .22, 0]); cols.push(new THREE.Color(pick(pal))); x += w + .004; }
  g.add(iboxes(books, M.books, cols));
  // partner office
  await place(g, 'metal_office_desk', -8.1, F, -4.9, 0);
  g.add(at(taskChair(), -8.1, F, -5.8, 0)); g.add(at(monitor(), -8.4, F + .79, -5.1));
  await place(g, 'modern_arm_chair_01', -8.9, F, -3.2, Math.PI);
  await place(g, 'modern_arm_chair_01', -7.3, F, -3.2, Math.PI);
  await place(g, 'potted_plant_02', -10.6, F, -1.6);
  // meeting room
  const mt = new THREE.Group(); mt.add(box(4.2, .04, 1.2, M.oak, 0, .72, 0)); [-1.4, 1.4].forEach(x => mt.add(box(.12, .72, .7, M.machineDark, x, 0, 0))); g.add(at(shadowy(mt), -1, F, -4));
  for (const [x, z, r] of [[-2.6, -4.85, 0], [-1, -4.85, 0], [.6, -4.85, 0], [-2.6, -3.15, Math.PI], [-1, -3.15, Math.PI], [.6, -3.15, Math.PI], [-3.6, -4, Math.PI / 2], [1.6, -4, -Math.PI / 2]]) g.add(at(taskChair(), x, F, z, r));
  g.add(at(rbox(2.2, .6, .45, M.oak, .02), -1, F, -6.85)); const tv = box(1.65, .95, .05, M.black, -1, F + .95, -6.95); g.add(tv);
  await place(g, 'potted_plant_02', 2.4, F, -6.6);
  // consulting room
  const rt = new THREE.Group(); rt.add(cyl(.6, .6, .03, M.oak, 40)); rt.children[0].position.y = .72; rt.add(cyl(.05, .25, .72, M.machineDark, 20)); g.add(at(shadowy(rt), 6.2, F, -4));
  g.add(at(taskChair(), 6.2, F, -3.1, Math.PI)); g.add(at(taskChair(), 5.3, F, -4.5, Math.PI / 2 + .5)); g.add(at(taskChair(), 7.1, F, -4.5, -Math.PI / 2 - .5));
  await place(g, 'metal_office_desk', 9.4, F, -6.3, 0); await place(g, 'potted_plant_02', 10.6, F, -1.6);
  // reception and waiting
  const rc = new THREE.Group(); rc.add(box(3.4, 1.06, .38, M.white, 0, 0, .3)); rc.add(box(3.6, .04, .5, M.oak, 0, 1.06, .32)); rc.add(box(3.4, .03, .7, M.oak, 0, .72, -.2)); rc.add(at(monitor(), -.6, .75, -.25)); rc.add(at(monitor(), .7, .75, -.25)); g.add(at(shadowy(rc), -7.6, F, 2.4));
  g.add(at(taskChair(), -8.2, F, 1.4, 0)); g.add(at(taskChair(), -6.9, F, 1.4, 0));
  await place(g, 'sofa_02', -4.6, F, 6.4, Math.PI);
  await place(g, 'modern_arm_chair_01', -6.4, F, 5.2, Math.PI / 2);
  await place(g, 'modern_arm_chair_01', -2.8, F, 5.2, -Math.PI / 2);
  await place(g, 'modern_coffee_table_01', -4.6, F, 5.1, Math.PI / 2);
  await place(g, 'side_table_01', -6.4, F, 6.4);
  await place(g, 'potted_plant_02', -10.6, F, 6.6); await place(g, 'potted_plant_02', -2.2, F, 6.7);
  // open-plan team area
  for (const xc of [2.6, 7.6]) for (const dx of [-.82, .82]) for (const [dz, r] of [[3.4, Math.PI], [4.25, 0]]){ g.add(at(shadowy(desk()), xc + dx, F, dz, 0)); g.add(at(monitor(), xc + dx, F + .75, dz + (r ? .22 : -.22), r)); g.add(at(taskChair(), xc + dx, F, dz + (r ? -.75 : .75), r ? 0 : Math.PI)); }
  await place(g, 'potted_plant_02', 10.6, F, 1.6); await place(g, 'potted_plant_02', 5.1, F, 6.6);
  S.beacon = beacon(g, -8.2, F + 1.55, 2.15);
  // people
  g.add(at(person(), -7.6, F, 1.75, 0));
  g.add(at(person(), -8.1, F, 3.25, Math.PI)); g.add(at(person(), -7.2, F, 3.35, Math.PI - .3));
  g.add(at(person(), -4.6, F, 4.3, Math.PI));
  g.add(at(person(), 4.2, F, 5.4, Math.PI)); g.add(at(person(), 9.2, F, 2.2, .6));
  g.add(at(person(), -3.3, F, -3.2, 1.2)); g.add(at(person(), 1.2, F, -2.6, -2.2));
  const walker = at(person(), 0, F, 0, Math.PI / 2); g.add(walker);
  // landscape
  for (const [n, x, z, s, r] of [['island_tree_02', -15, 11, 1.5, 0], ['tree_small_02', -3, 12.5, 1.35, 2], ['tree_small_02', 9, 12, 1.3, 1], ['island_tree_02', 17, 3, 1.4, 3], ['tree_small_02', -17, -4, 1.3, 4]]) await place(g, n, x, 0, z, r, s);
  for (const [x, z, r] of [[-12, 9, 0], [4, 9.4, 1], [14, -8, 2]]) await place(g, 'shrub_02', x, 0, z, r, .75);
  S.tick = t => { const u = (Math.sin(t * .22) + 1) / 2; walker.position.x = -9 + u * 19; walker.rotation.y = Math.cos(t * .22) > 0 ? Math.PI / 2 : -Math.PI / 2; walker.userData.walk(t * 5.5); };
}

// =====================================================================
// S-03 Real estate: mixed-use street with two residential blocks
// =====================================================================
function residential({ w, d, floors, mat, balconies, lobby }){
  const g = new THREE.Group(), st = new THREE.Group(); const GF = 4.2, FH = 3.1; const H = GF + (floors - 1) * FH;
  st.add(box(w, H, d, mat)); st.add(box(w + .1, .55, d + .1, M.concrete, 0, H, 0)); st.add(box(w + .14, .06, d + .14, M.alu, 0, H + .55, 0));
  st.add(box(w + .06, .6, d + .06, M.machineDark, 0, GF - .7, 0));
  const panes = [], frames = [], sills = [], shop = [];
  const fz = d / 2, fx = w / 2;
  const n = Math.floor(w / 3), off = (w - n * 3) / 2 + 1.5;
  for (let c = 0; c < n; c++){ const x = -w / 2 + off + c * 3;
    // ground floor: shopfront or lobby glazing
    panes.push([x, .3, fz + .02, 2.6, 3.0, .03]); shop.push([x, .3, fz - .25, 2.5, 2.9, .02]); frames.push([x - 1.33, .3, fz + .03, .06, 3.0, .08], [x, 3.27, fz + .03, 2.72, .06, .08]);
    for (let f = 1; f < floors; f++){ const y = GF + (f - 1) * FH; const door = balconies && c % 2 === 0 && f < floors;
      if (door){ panes.push([x, y + .05, fz + .02, 1.5, 2.3, .03]); frames.push([x, y + 2.35, fz + .03, 1.62, .06, .08], [x - .78, y + .05, fz + .03, .06, 2.3, .08], [x + .78, y + .05, fz + .03, .06, 2.3, .08]);
        st.add(box(2.8, .2, 1.5, M.concrete, x, y - .2, fz + .75)); st.add(box(2.8, 1.05, .02, M.glass, x, y, fz + 1.49)); st.add(box(2.84, .05, .06, M.alu, x, y + 1.05, fz + 1.49)); [-1.4, 1.4].forEach(dx => st.add(box(.02, 1.05, 1.5, M.glass, x + dx, y, fz + .75)));
      } else { panes.push([x, y + .9, fz + .02, 1.5, 1.6, .03]); frames.push([x, y + 2.5, fz + .03, 1.62, .06, .08], [x - .78, y + .9, fz + .03, .06, 1.6, .08], [x + .78, y + .9, fz + .03, .06, 1.6, .08], [x, y + 1.6, fz + .03, 1.5, .04, .06]); sills.push([x, y + .84, fz + .06, 1.75, .06, .14]); }
    }
  }
  const m = Math.floor(d / 3), offz = (d - m * 3) / 2 + 1.5;
  for (let c = 0; c < m; c++){ const z = -d / 2 + offz + c * 3; for (let f = 1; f < floors; f++){ const y = GF + (f - 1) * FH; panes.push([fx + .02, y + .9, z, .03, 1.6, 1.5]); frames.push([fx + .03, y + 2.5, z, .08, .06, 1.62], [fx + .03, y + .9, z - .78, .08, 1.6, .06], [fx + .03, y + .9, z + .78, .08, 1.6, .06]); sills.push([fx + .06, y + .84, z, .14, .06, 1.75]); } }
  st.add(iboxes(panes, M.glassDark)); st.add(iboxes(frames, M.machineDark)); st.add(iboxes(sills, M.concrete)); st.add(iboxes(shop, M.shop));
  for (let i = 0; i < 3; i++) st.add(box(1.6, 1.1, 1.2, M.steelLight, -w / 4 + i * 2.4, H, -d / 4));
  g.add(bake(st)); g.userData.H = H; return g;
}
async function buildStreet(S){
  const g = S.group;
  g.add(plane(140, 9, M.asphalt, 0, .02, 12));
  const st = new THREE.Group();
  st.add(box(140, .15, 4, M.paving, 0, 0, 5.8)); st.add(box(140, .15, 4, M.paving, 0, 0, 18.5));
  st.add(box(140, .16, .3, M.concrete, 0, 0, 7.6)); st.add(box(140, .16, .3, M.concrete, 0, 0, 16.5));
  const marks = []; for (let x = -68; x < 68; x += 6) marks.push([x, .021, 12, 3, .004, .14]); st.add(iboxes(marks, M.lineWhite));
  const bays = []; for (let x = -20; x <= 20; x += 5.5) bays.push([x, .021, 9.1, .1, .004, 2.2]); st.add(iboxes(bays, M.lineWhite));
  for (const x of [-21, -11, -1, 9, 19]) st.add(box(1.3, .02, 1.3, M.machineDark, x, .15, 5.2));
  st.add(box(60, .02, 26, M.paving, 0, .01, -8));
  g.add(bake(st));
  const A = residential({ w: 24, d: 12, floors: 6, mat: M.brick, balconies: true }); at(A, -6, 0, -2); g.add(A);
  const B = residential({ w: 13, d: 12, floors: 5, mat: M.plaster, balconies: false }); at(B, 14.6, 0, -2); g.add(B);
  // street trees, landscape
  for (const [x, s, r] of [[-21, 1.5, 0], [-11, 1.45, 2], [-1, 1.55, 4], [9, 1.5, 1], [19, 1.45, 3]]) await place(g, 'tree_small_02', x, .15, 5.2, r, s);
  for (const [x, z, s, r] of [[-26, -3, 1.6, 0], [-30, 6, 1.5, 2], [28, -6, 1.5, 1], [-27, 21.5, 1.4, 3], [6, 22, 1.4, 4]]) await place(g, 'island_tree_02', x, 0, z, r, s);
  for (const x of [-16, -6, 4]) await place(g, 'shrub_02', x, .15, 4.25, 0, .5);
  for (const x of [-14, -3, 9, 21]) g.add(at(streetLamp(), x, .15, 7.2, Math.PI / 2));
  const parked = [['#d9dcdf', -17.25], ['#20324a', -11.75], ['#6e2521', -.75], ['#2a2c2e', 4.75], ['#a7b0b6', 15.75]];
  parked.forEach(([c, x]) => g.add(at(shadowy(car(c)), x, .02, 9.15, 0)));
  const moving = shadowy(car('#efeeea')); g.add(moving);
  const moving2 = shadowy(car('#3c4a3e')); g.add(moving2);
  const walkers = []; for (const [z, x0, dir] of [[5.6, -20, 1], [6.3, 12, -1], [18.6, -5, 1], [18, 20, -1]]){ const p = person(); g.add(p); walkers.push({ p, z, x0, dir }); }
  g.add(at(person(), -6.8, .15, 4.7, .3)); g.add(at(person(), -6.2, .15, 4.6, -2.6));
  S.beacon = beacon(g, -6 - 12 + (24 - 8 * 3) / 2 + 1.5 + 2 * 3 * 2, 4.2 + 2 * 3.1 + 1.2, -2 + 6 + 1.6);
  S.tick = (t) => {
    moving.position.set(((t * 6.5) % 140) - 70, .02, 13.9); moving.rotation.y = 0;
    moving2.position.set(70 - ((t * 5.2 + 60) % 140), .02, 11.1); moving2.rotation.y = Math.PI;
    walkers.forEach(w => { w.p.position.set(w.x0 + w.dir * ((t * 1.3) % 30) , .15, w.z); w.p.rotation.y = w.dir > 0 ? Math.PI / 2 : -Math.PI / 2; w.p.userData.walk(t * 5.5); });
  };
}

// =====================================================================
// S-04 Architecture & engineering: in-situ concrete frame under construction
// =====================================================================
function towerCrane(h = 34, jib = 42, cj = 12){
  const g = new THREE.Group(), Y = M.crane, s = 1.6, seg = 2;
  const L = []; const c4 = [[-s / 2, -s / 2], [s / 2, -s / 2], [s / 2, s / 2], [-s / 2, s / 2]];
  for (let y = 0; y < h; y += seg) for (let c = 0; c < 4; c++){ const [x1, z1] = c4[c], [x2, z2] = c4[(c + 1) % 4]; L.push([v(x1, y, z1), v(x1, y + seg, z1)], [v(x1, y, z1), v(x2, y, z2)], [v(x1, y, z1), v(x2, y + seg, z2)]); }
  g.add(struts(L, .05, Y)); g.add(box(5, 1.3, 5, M.concrete, 0, -1.2, 0));
  const sl = new THREE.Group(); sl.position.y = h; g.add(sl);
  sl.add(box(2.2, .6, 2.2, M.machineDark, 0, 0, 0));
  const cab = rbox(1.5, 2.0, 1.6, M.white, .08); cab.position.set(.6, -1.4, 1.65); sl.add(cab); const cw = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), M.glassDark); cw.position.set(.6, -.5, 2.46); sl.add(cw);
  const J = [];
  for (let x = 1; x < jib; x += 2){ const a = v(x, .6, -.6), b = v(x, .6, .6), c = v(x, 2.0, 0), a2 = v(x + 2, .6, -.6), b2 = v(x + 2, .6, .6), c2 = v(x + 2, 2.0, 0); J.push([a, a2], [b, b2], [c, c2], [a, b], [a, c], [b, c], [a, c2], [b, c2]); }
  for (let x = -1; x > -cj; x -= 2){ const a = v(x, .6, -.7), b = v(x, .6, .7), a2 = v(x - 2, .6, -.7), b2 = v(x - 2, .6, .7); J.push([a, a2], [b, b2], [a, b], [a, b2]); }
  const apex = v(0, 7.5, 0); for (const p of [v(-.8, .6, -.8), v(.8, .6, -.8), v(.8, .6, .8), v(-.8, .6, .8)]) J.push([p, apex]);
  sl.add(struts(J, .045, Y));
  sl.add(struts([[apex, v(jib * .62, 2, 0)], [apex, v(jib * .3, 2, 0)], [apex, v(-cj + 1, .7, -.6)], [apex, v(-cj + 1, .7, .6)]], .03, M.steel));
  for (let i = 0; i < 4; i++) sl.add(box(1.0, 2.2, 2.0, M.concrete, -cj + 1.2 + i * 1.05, -1.5, 0));
  sl.add(box(cj - 1, .05, 1.4, M.mesh, -cj / 2, .6, 0));
  const trolley = new THREE.Group(); sl.add(trolley); trolley.add(box(1.4, .4, 1.4, M.machineDark, 0, .2, 0));
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 1, 6).translate(0, -.5, 0), M.black); trolley.add(cable);
  const hook = new THREE.Group(); trolley.add(hook); hook.add(box(.5, .7, .4, M.crane, 0, -.7, 0));
  const ld = new THREE.Group(); hook.add(ld); ld.add(struts([[v(0, -.7, 0), v(-1.8, -2.4, 0)], [v(0, -.7, 0), v(1.8, -2.4, 0)]], .015, M.black));
  const rebars = []; for (let i = 0; i < 12; i++) rebars.push([v(-2.6, -2.45 - (i % 3) * .05, -.15 + Math.floor(i / 3) * .08), v(2.6, -2.45 - (i % 3) * .05, -.15 + Math.floor(i / 3) * .08)]); ld.add(struts(rebars, .016, M.rebar));
  shadowy(g); return { g, sl, trolley, cable, hook };
}
async function buildSite(S){
  const g = S.group;
  g.add(plane(76, 58, M.site, 0, .015, 2));
  g.add(plane(10, 30, M.asphalt, 24, .02, 26));
  const st = new THREE.Group();
  const xs = [-12, -6, 0, 6, 12], zs = [-8, 0, 8], FH = 3.4, LV = 5;
  st.add(box(25.2, .3, 17.2, M.concrete, 0, 0, 0));
  for (let l = 0; l < LV; l++){ const y = .3 + l * FH;
    xs.forEach(x => zs.forEach(z => st.add(box(.45, FH - .25, .45, M.concrete, x, y, z))));
    if (l < LV - 1) st.add(box(25.2, .25, 17.2, M.concrete, 0, y + FH - .25, 0));
  }
  // curtain wall on the two completed lower floors
  for (let l = 0; l < 2; l++){ const y = .3 + l * FH; st.add(box(24, FH - .35, .05, M.glassDark, 0, y + .05, 8.3)); for (let x = -12; x <= 12; x += 1.5) st.add(box(.06, FH - .35, .1, M.alu, x, y + .05, 8.32)); st.add(box(24.2, .08, .12, M.alu, 0, y + FH - .32, 8.32)); }
  // top level: formwork deck on shoring props with rebar mat; starter bars on columns
  const top = .3 + (LV - 1) * FH, deckY = top + FH - .25;
  st.add(box(14, .02, 17, M.plywood, -5, deckY, 0)); st.add(box(14, .22, 17, M.plywood, -5, deckY - .22, 0));
  const props = []; for (let x = -11.5; x <= 1.5; x += 1.3) for (let z = -7.8; z <= 7.8; z += 1.3) props.push([v(x, top, z), v(x, deckY - .22, z)]); st.add(struts(props, .03, M.steelLight));
  const mesh = []; for (let x = -11.8; x <= 1.8; x += .3) mesh.push([v(x, deckY + .06, -8.3), v(x, deckY + .06, 8.3)]); for (let z = -8.2; z <= 8.2; z += .3) mesh.push([v(-11.9, deckY + .08, z), v(1.9, deckY + .08, z)]); st.add(struts(mesh, .008, M.rebar));
  const starters = []; xs.filter(x => x > 2).forEach(x => zs.forEach(z => { for (const [dx, dz] of [[-.15, -.15], [.15, -.15], [.15, .15], [-.15, .15]]) starters.push([v(x + dx, top + FH - .25, z + dz), v(x + dx, top + FH + .7, z + dz)]); })); st.add(struts(starters, .014, M.rebar));
  // edge protection on the upper slabs
  const rails = [], posts = [];
  for (let l = 2; l < LV; l++){ const y = .3 + l * FH; for (let x = -12.4; x <= 12.4; x += 2.07) posts.push([x, y, 8.45, .05, 1.1, .05]); rails.push([v(-12.5, y + 1.0, 8.45), v(12.5, y + 1.0, 8.45)], [v(-12.5, y + .5, 8.45), v(12.5, y + .5, 8.45)]); }
  st.add(iboxes(posts, M.yellow)); st.add(struts(rails, .025, M.yellow));
  st.add(box(.02, FH * 2, 17, M.net, 12.7, .3 + 2 * FH, 0));
  // scaffold on the west elevation
  const sc = []; const boards = [];
  for (let z = -8; z <= 8; z += 2) for (const x of [-12.9, -14.1]) sc.push([v(x, 0, z), v(x, 15, z)]);
  for (let y = 2; y <= 15; y += 2){ sc.push([v(-12.9, y, -8), v(-12.9, y, 8)], [v(-14.1, y, -8), v(-14.1, y, 8)]); for (let z = -8; z <= 8; z += 2) sc.push([v(-12.9, y, z), v(-14.1, y, z)]); boards.push([-13.5, y + .03, 0, 1.15, .04, 16]); }
  st.add(struts(sc, .024, M.steelLight)); st.add(iboxes(boards, M.wood));
  // hoarding
  const hoard = []; for (let x = -36; x <= 18; x += 3.5) hoard.push([x, 0, 26, 3.4, 2.4, .05]); st.add(iboxes(hoard, M.white));
  g.add(bake(st));
  const crane = towerCrane(); at(crane.g, 17, 0, -4); g.add(crane.g);
  // site cabins (20 ft units, stacked) and materials
  const cab = new THREE.Group(); for (let i = 0; i < 2; i++){ cab.add(box(6.06, 2.59, 2.44, M.corrugated, 0, i * 2.6, 0)); for (const x of [-1.6, .8]) cab.add(box(1.2, .9, .04, M.glassDark, x, 1.1 + i * 2.6, 1.23)); cab.add(box(.9, 2.0, .04, M.machineDark, 2.3, .1 + i * 2.6, 1.23)); } g.add(at(shadowy(cab), -24, 0, 14, 0));
  for (let i = 0; i < 4; i++) await place(g, 'concrete_road_barrier', 16 + i * 1.6, 0, 18.5, 0);
  const palM = [mat4(-20, 0, 4, 0), mat4(-18.6, 0, 4, 0), mat4(-20, 0, 5.2, 0)]; g.add(palletMesh(palM));
  const bags = []; palM.forEach(p => { for (let k = 0; k < 4; k++) for (const [dx, dz, r] of [[-.25, 0, 0], [.25, 0, 0]]) bags.push(p.clone().multiply(mat4(dx, .144 + k * .17, dz, r + (k % 2) * Math.PI / 2))); }); await instModel(g, 'cement_bag', bags);
  for (const [x, z, r] of [[-22, 7, .2], [-21.2, 7.4, 1.4], [-22.6, 8.2, 0]]) await place(g, 'wooden_crate_02', x, 0, z, r);
  await place(g, 'portable_generator', -17, 0, 9, .5); await place(g, 'barrel_03', -16, 0, 10); await place(g, 'hand_truck', -18.2, 0, 9.4, 1);
  const rb = []; for (let i = 0; i < 30; i++) rb.push([v(6, .25 + (i % 3) * .04, 12 + Math.floor(i / 3) * .05), v(18, .25 + (i % 3) * .04, 12 + Math.floor(i / 3) * .05)]); g.add(struts(rb, .016, M.rebar)); g.add(box(.15, .15, 1.2, M.wood, 7, 0, 12.3)); g.add(box(.15, .15, 1.2, M.wood, 17, 0, 12.3));
  // workers
  for (const [x, z, r] of [[-8, -3, .4], [-3.5, 2, 2.2], [-10, 5, 1]]) g.add(at(person('worker'), x, deckY + .02, z, r));
  for (const [x, z, r] of [[-19, 6.5, .6], [10, 11, -1.4], [21, 16, 2.8], [-14.2, 0, 1.6]]) g.add(at(person('worker'), x, 0, z, r));
  for (const [n, x, z, s, r] of [['island_tree_02', -34, 30, 1.5, 0], ['tree_small_02', 32, 30, 1.4, 1], ['tree_small_02', -36, -14, 1.3, 2], ['island_tree_02', 34, -18, 1.5, 3]]) await place(g, n, x, 0, z, r, s);
  S.beacon = beacon(g, 0, .3 + 2 * FH + 1.7, 8.32);
  S.tick = t => { crane.sl.rotation.y = Math.PI * 1.05 + Math.sin(t * .07) * .45; const u = (Math.sin(t * .13) + 1) / 2; crane.trolley.position.x = 10 + u * 26; const drop = 14 + Math.sin(t * .1) * 6; crane.cable.scale.y = drop; crane.hook.position.y = -drop; };
}

// ---------- scene registry ----------
const SCENES = [
  { build: buildFactory, cam: [24, 17, 28], target: [-1, 2.2, -1], ext: 34 },
  { build: buildPractice, cam: [14.5, 21, 21], target: [-.5, 0, -.3], ext: 26 },
  { build: buildStreet, cam: [33, 15, 50], target: [1, 9, 0], ext: 48 },
  { build: buildSite, cam: [46, 29, 54], target: [0, 13, 0], ext: 52 },
].map(s => ({ ...s, group: null, ready: false, loading: null }));

function ensure(i){ const S = SCENES[i]; if (!S.loading){ S.group = new THREE.Group(); S.group.visible = false; scene.add(S.group); S.loading = envReady.then(() => S.build(S)).then(() => { S.ready = true; renderStill(i); }).catch(e => { console.error('scene', i, e); }); } return S.loading; }

// ---------- post-processing ----------
let composer = null, gtao = null;
function makeComposer(){
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
  try { gtao = new GTAOPass(scene, camera, size.x, size.y); gtao.blendIntensity = .8; gtao.updateGtaoMaterial({ radius: .9, distanceExponent: 1.6, thickness: 2.5, scale: 1 }); composer.addPass(gtao); } catch (e){ gtao = null; }
  composer.addPass(new OutputPass());
}
const isWide = () => innerWidth > 900;
function resize(){
  const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false);
  camera.aspect = w / h; if (isWide()) camera.setViewOffset(w, h, -w * .16, 0, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix();
  if (!composer) makeComposer(); else composer.setSize(w, h);
}
resize(); window.addEventListener('resize', resize);
function draw(){ composer.render(); }

// card stills: rendered once per scene, then the live frame is redrawn in the same task so nothing flashes
function renderStill(i){
  const S = SCENES[i], img = document.getElementById('still-' + i); if (!img) return;
  const vis = SCENES.map(s => s.group && s.group.visible);
  SCENES.forEach(s => s.group && (s.group.visible = s === S)); if (S.tick) S.tick(6, 0);
  camera.clearViewOffset(); camera.updateProjectionMatrix();
  const [tx, ty, tz] = S.target, [px, py, pz] = S.cam, K = CAM_SCALE * 1.05; camera.position.set(tx + (px - tx) * K, ty + (py - ty) * K, tz + (pz - tz) * K); camera.lookAt(tx, ty, tz); aimSun(v(tx, 0, tz), S.ext);
  draw(); try { img.src = canvas.toDataURL('image/jpeg', .88); } catch (e){}
  SCENES.forEach((s, k) => s.group && (s.group.visible = vis[k]));
  resize(); applyCamera(0); draw();
}

// ---------- hero sequence ----------
const tabs = [...root.querySelectorAll('.tab')], cards = [...root.querySelectorAll('.ui')], liveTag = root.querySelector('#liveTag');
const NAMES = ['MANUFACTURING', 'PROFESSIONAL SERVICES', 'REAL ESTATE', 'ARCHITECTURE & ENGINEERING'];
let cur = -1, shownAt = 0, time = 0, switching = false, mx = 0, my = 0;
function applyCamera(dt){
  const S = SCENES[cur]; if (!S) return; const [px, py, pz] = S.cam, [tx, ty, tz] = S.target;
  const life = time - shownAt;
  const ang = (reduce ? 0 : Math.sin(time * .05) * .06 + life * .006) + mx * .05;
  const push = reduce ? 1 : 1 - Math.min(life, CYCLE * 1.5) * .006;
  const k = push * CAM_SCALE, dx = (px - tx) * k, dz = (pz - tz) * k, c = Math.cos(ang), s = Math.sin(ang);
  camera.position.set(tx + dx * c - dz * s, ty + (py - ty) * k - my * 1.2, tz + dx * s + dz * c); camera.lookAt(tx, ty, tz);
}
async function show(i){
  if (switching || i === cur) return; switching = true;
  tabs.forEach((t, k) => { t.classList.toggle('on', k === i); t.setAttribute('aria-pressed', k === i); const b = t.querySelector('i'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; });
  cards.forEach((c, k) => c.classList.toggle('on', k === i));
  liveTag.dataset.state = (SCENES[i].ready ? 'LIVE RENDER' : 'LOADING') + ' · S-0' + (i + 1) + ' ' + NAMES[i];
  if (cur >= 0 && !QA){ fade.classList.add('on'); await new Promise(r => setTimeout(r, 520)); }
  await ensure(i);
  SCENES.forEach((s, k) => s.group && (s.group.visible = k === i));
  cur = i; shownAt = time; const S = SCENES[i]; aimSun(v(S.target[0], 0, S.target[2]), S.ext);
  liveTag.dataset.state = 'LIVE RENDER · S-0' + (i + 1) + ' ' + NAMES[i];
  if (disposed) return;
  applyCamera(0); draw(); fade.classList.remove('on'); switching = false; root.classList.add('is-live'); if (opts.onScene) opts.onScene(i);
  ensure((i + 1) % SCENES.length);
  if (QA) setTimeout(() => { document.title = 'ready'; }, 2500);
}
const tabHandlers = tabs.map((t, i) => { const h = () => show(i); t.addEventListener('click', h); return h; });
const onPointer = e => { const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; }; hero.addEventListener('pointermove', onPointer);
let visible = true; const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }); io.observe(hero);

const leaderPath = root.querySelector('#leaderPath'), leaderEnd = root.querySelector('#leaderEnd'), dock = root.querySelector('#uidock'), bv = new THREE.Vector3();
function updateLeader(){
  const S = SCENES[cur]; if (!isWide() || !S || !S.beacon || switching){ leaderPath.setAttribute('d', ''); leaderEnd.setAttribute('cx', -10); return; }
  S.beacon.getWorldPosition(bv); bv.project(camera); const r = hero.getBoundingClientRect();
  const bx = (bv.x * .5 + .5) * r.width, by = (-bv.y * .5 + .5) * r.height; const card = dock.querySelector('.ui.on'); if (!card) return;
  const cr = card.getBoundingClientRect(), cx = cr.left - r.left, cy = cr.top - r.top + 34, mxp = bx + Math.max(24, (cx - bx) * .45);
  leaderPath.setAttribute('d', `M${bx.toFixed(1)},${by.toFixed(1)} L${mxp.toFixed(1)},${by.toFixed(1)} L${mxp.toFixed(1)},${cy.toFixed(1)} L${cx.toFixed(1)},${cy.toFixed(1)}`); leaderEnd.setAttribute('cx', cx); leaderEnd.setAttribute('cy', cy);
}
const clock = new THREE.Clock();
function loop(){
  if (disposed) return; rafId = requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), .05);
  if (!visible || document.hidden || cur < 0 || (QA && document.title === 'ready')) return;
  time += dt;
  if (!reduce && !QA && !switching && time - shownAt > CYCLE) show((cur + 1) % SCENES.length);
  const S = SCENES[cur]; if (S.tick && !reduce) S.tick(time, dt);
  if (S.beacon){ const p = (time * .8) % 1; S.beacon.userData.ring.scale.setScalar(1 + p * 2.4); S.beacon.userData.ring.material.opacity = 1 - p; }
  applyCamera(dt); draw(); updateLeader();
}
show(QA ? QA_SCENE : 0); loop();

return {
  show,
  dispose() {
    disposed = true; cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize); hero.removeEventListener('pointermove', onPointer); io.disconnect();
    tabs.forEach((t, i) => t.removeEventListener('click', tabHandlers[i]));
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    if (composer) composer.dispose();
    renderer.dispose(); renderer.forceContextLoss();
  },
};
}
