/* 万物吞噬 · Everything Eater 3D —— 全力优化版
 * 技术：ES Module + three r158 + UnrealBloom 后处理
 * 视觉：菲涅尔黑洞核心、吸积盘 shader、焦散海底、水下光柱、几何体合并、InstancedMesh 粒子池
 * 玩法：移动/吞噬/连击/冲刺/螺旋/星球技能 + HP 受伤无敌帧击退 + 关卡 + 图鉴持久化 + 里程碑
 * 手感：屏幕震动、冲刺 FOV 拉伸、得分飘字、受伤红屏、生成弹出、吞咽挤压、环境音
 */
import * as THREE from 'three';
import { EffectComposer } from './vendor/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/examples/jsm/postprocessing/OutputPass.js';
import { mergeGeometries } from './vendor/examples/jsm/utils/BufferGeometryUtils.js';

// ================= 常量 =================
const START_SIZE = 2.1;
const MAX_SIZE = 60;
const WORLD_SIZE = 200;
const MAX_HP = 100;
const MAX_ENERGY = 100;
const COMBO_WINDOW = 2.2;

const DASH_COST = 25, SPIRAL_COST = 40, PLANET_COST = 60;
const DASH_CD = 0.9, SPIRAL_CD = 7, PLANET_CD = 13;

const KEY_BEST = 'eater3d_best_v2';
const KEY_BOOK = 'eater3d_bestiary_v2';

const LEVELS = [
  { max: 8, name: '01 微观之海' },
  { max: 16, name: '02 浮游王国' },
  { max: 28, name: '03 深蓝秘境' },
  { max: 44, name: '04 巨物之渊' },
  { max: 1e9, name: '05 万物归墟' }
];
const MILESTONES = [5, 10, 18, 28, 40, 52];

// ================= 状态 =================
let score = 0;
let best = 0;
let holeSize = START_SIZE;
let eatenCount = 0;
let playing = false;
let paused = false;
let dead = false;
let soundOn = true;

let combo = 0, comboTimer = 0;
let hp = MAX_HP, energy = MAX_ENERGY;
let invuln = 0, knockX = 0, knockZ = 0;

let dashCd = 0, spiralCd = 0, planetCd = 0;
let dashing = false, dashTime = 0;
const dashDir = new THREE.Vector3(0, 0, -1);
let lastMoveX = 0, lastMoveZ = -1;

let elapsed = 0;
let shake = 0;
let gulp = 0;
let lookX = 0, lookY = 0, blinkTimer = 2.5, blinkPhase = 0;
let currentLevelName = '';
const unlocked = {};

// ================= DOM =================
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const sizeLabel = $('sizeLabel');
const levelNameEl = $('levelName');
const progressFill = $('progressFill');
const heartFill = $('heartFill'), appleFill = $('appleFill'), boltFill = $('boltFill');
const heartNum = $('heartNum'), appleNum = $('appleNum'), boltNum = $('boltNum');
const timerEl = $('timer'), starCount = $('starCount'), comboEl = $('combo'), milestoneEl = $('milestone');
const popupsEl = $('popups'), hurtEl = $('hurtFlash');
const overlay = $('overlay'), startBtn = $('startBtn');
const pauseOverlay = $('pauseOverlay'), pauseBtn = $('pauseBtn'), resumeBtn = $('resumeBtn'), quitBtn = $('quitBtn');
const soundBtn = $('soundBtn');
const winOverlay = $('winOverlay'), winStats = $('winStats'), winRestart = $('winRestart');
const deadOverlay = $('deadOverlay'), deadStats = $('deadStats'), deadRestart = $('deadRestart');
const dashBtn = $('dashBtn'), skill1Btn = $('skill1Btn'), skill2Btn = $('skill2Btn');
const bookBtn = $('bookBtn'), bookOverlay = $('bookOverlay'), bookGrid = $('bookGrid'), bookClose = $('bookClose');

// ================= 渲染基础 =================
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x071626, 42, 265);

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 900);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.52, 0.46, 0.66);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ================= 天空 / 光照 =================
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    topColor: { value: new THREE.Color(0x030c1a) },
    midColor: { value: new THREE.Color(0x0a2a4a) },
    bottomColor: { value: new THREE.Color(0x0e4a66) }
  },
  vertexShader: `
    varying vec3 vWorldPosition;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPosition = wp.xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform vec3 topColor; uniform vec3 midColor; uniform vec3 bottomColor;
    varying vec3 vWorldPosition;
    void main() {
      float h = normalize(vWorldPosition).y * 0.5 + 0.5;
      vec3 c = h > 0.5 ? mix(midColor, topColor, (h - 0.5) * 2.0) : mix(bottomColor, midColor, h * 2.0);
      gl_FragColor = vec4(c, 1.0);
    }`
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(420, 32, 32), skyMat));

scene.add(new THREE.HemisphereLight(0x88ccff, 0x051020, 0.95));
const keyLight = new THREE.DirectionalLight(0xbfe9ff, 1.5);
keyLight.position.set(60, 130, 50);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -180; keyLight.shadow.camera.right = 180;
keyLight.shadow.camera.top = 180; keyLight.shadow.camera.bottom = -180;
keyLight.shadow.camera.far = 420;
keyLight.shadow.bias = -0.0006;
scene.add(keyLight);
const cyanLight = new THREE.PointLight(0x3fe0ff, 0.7, 320);
cyanLight.position.set(0, 50, 0);
scene.add(cyanLight);

// ================= 海底地面（焦散 shader）=================
const floorMat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 } },
  vertexShader: `
    varying vec2 vW;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vW = wp.xz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`,
  fragmentShader: `
    varying vec2 vW;
    uniform float uTime;
    void main() {
      vec2 p = vW * 0.17;
      float c1 = sin(p.x * 1.3 + uTime * 0.5 + sin(p.y * 1.05 + uTime * 0.36) * 1.9);
      float c2 = sin(p.y * 1.55 + uTime * 0.42 + sin(p.x * 0.9 - uTime * 0.3) * 1.9);
      float c = pow(clamp((c1 + c2) * 0.25 + 0.5, 0.0, 1.0), 8.0);
      float dist = length(vW) / 225.0;
      float fade = smoothstep(1.0, 0.3, dist);
      vec3 base = vec3(0.006, 0.030, 0.060);
      vec3 col = base + vec3(0.045, 0.22, 0.34) * c * fade;
      gl_FragColor = vec4(col, 1.0);
    }`
});
const floor = new THREE.Mesh(new THREE.CircleGeometry(WORLD_SIZE * 1.25, 96), floorMat);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// 柔和光斑（叠加在地面上增加深度感）
function addGlowSpot(radius, color, opacity, x, z) {
  const g = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 40),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  g.rotation.x = -Math.PI / 2;
  g.position.set(x, 0.05, z);
  scene.add(g);
}
addGlowSpot(30, 0x1c5f8a, 0.07, -24, 12);
addGlowSpot(24, 0x2a6ba0, 0.06, 34, -18);
addGlowSpot(20, 0x154a72, 0.06, 0, 40);
addGlowSpot(26, 0x123a5e, 0.05, -40, -24);
addGlowSpot(18, 0x1c5f8a, 0.05, 46, 28);

// 水下光柱
const shaftMat = new THREE.ShaderMaterial({
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { uTime: { value: 0 } },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    varying vec2 vUv; uniform float uTime;
    void main() {
      float edge = smoothstep(0.0, 0.28, vUv.x) * smoothstep(1.0, 0.72, vUv.x);
      float vert = pow(1.0 - vUv.y, 1.6);
      float flick = 0.72 + 0.28 * sin(uTime * 0.7 + vUv.x * 5.0);
      gl_FragColor = vec4(vec3(0.38, 0.82, 1.0) * 0.5, edge * vert * flick * 0.055);
    }`
});
const shaftGeo = new THREE.PlaneGeometry(1, 1);
for (let i = 0; i < 6; i++) {
  const m = new THREE.Mesh(shaftGeo, shaftMat);
  m.scale.set(12 + Math.random() * 12, 70, 1);
  const a = (i / 6) * Math.PI * 2 + Math.random() * 0.8;
  const r = 30 + Math.random() * 55;
  m.position.set(Math.cos(a) * r, 28, Math.sin(a) * r);
  m.rotation.y = Math.random() * Math.PI;
  m.rotation.z = 0.16;
  scene.add(m);
}

// 悬浮星尘（两层）
function addDust(count, size, opacity, yMax) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * WORLD_SIZE * 1.7;
    pos[i * 3 + 1] = Math.random() * yMax + 0.5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * WORLD_SIZE * 1.7;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0x9fe8ff, size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
  return pts;
}
const dustA = addDust(150, 0.38, 0.34, 34);
const dustB = addDust(80, 0.75, 0.2, 60);

// ================= 黑洞（单位半径，整体按 holeSize 缩放）=================
const holeGroup = new THREE.Group();
const holeVisual = new THREE.Group();
holeGroup.add(holeVisual);
scene.add(holeGroup);

// 核心：菲涅尔边缘发光球
const coreMat = new THREE.ShaderMaterial({
  uniforms: { uGlow: { value: new THREE.Color(0x39d4ff) } },
  vertexShader: `
    varying vec3 vN; varying vec3 vV;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal);
      vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    varying vec3 vN; varying vec3 vV; uniform vec3 uGlow;
    void main() {
      float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
      float rim = pow(f, 3.0);
      vec3 col = mix(vec3(0.004, 0.006, 0.02), uGlow * 1.35, rim);
      gl_FragColor = vec4(col, 1.0);
    }`
});
const holeCore = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 48), coreMat);
holeCore.castShadow = true;
holeVisual.add(holeCore);

// 吸积盘（螺旋 shader 平面）
const diskMat = new THREE.ShaderMaterial({
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { uTime: { value: 0 } },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    varying vec2 vUv; uniform float uTime;
    void main() {
      vec2 p = vUv - 0.5;
      float r = length(p) * 2.0;
      float a = atan(p.y, p.x);
      float spiral = sin(a * 5.0 + r * 15.0 - uTime * 4.5);
      float ring = smoothstep(0.30, 0.52, r) * (1.0 - smoothstep(0.80, 1.0, r));
      float alpha = ring * (0.42 + 0.32 * spiral);
      vec3 col = mix(vec3(0.10, 0.72, 1.0), vec3(0.62, 0.40, 1.0), smoothstep(0.3, 0.95, r));
      gl_FragColor = vec4(col * 1.05, alpha * 0.62);
    }`
});
const diskPivot = new THREE.Group();
diskPivot.rotation.x = -Math.PI / 2 + 0.16;
diskPivot.rotation.y = 0.14;
holeVisual.add(diskPivot);
const disk = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), diskMat);
disk.scale.setScalar(2.15);
disk.renderOrder = 2;
diskPivot.add(disk);

// 细光环（枢轴组倾斜，子物体绕自身 z 轴自转）
const ringPivot = new THREE.Group();
ringPivot.rotation.x = Math.PI / 2 + 0.2;
ringPivot.rotation.y = 0.15;
holeVisual.add(ringPivot);
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(1.55, 0.035, 10, 80),
  new THREE.MeshBasicMaterial({ color: 0x3fe0ff, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false })
);
ring.renderOrder = 2;
ringPivot.add(ring);

const ring2 = new THREE.Mesh(
  new THREE.TorusGeometry(1.86, 0.018, 8, 80),
  new THREE.MeshBasicMaterial({ color: 0x7ef0ff, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false })
);
ring2.renderOrder = 2;
ringPivot.add(ring2);

// 眼睛
const eyeGeo = new THREE.SphereGeometry(0.22, 16, 16);
const eyeMatW = new THREE.MeshBasicMaterial({ color: 0xffffff });
const pupilGeo = new THREE.SphereGeometry(0.11, 12, 12);
const pupilMatB = new THREE.MeshBasicMaterial({ color: 0x04060c });

const eyeL = new THREE.Mesh(eyeGeo, eyeMatW);
const eyeR = new THREE.Mesh(eyeGeo, eyeMatW);
eyeL.position.set(-0.32, 0.2, 0.85);
eyeR.position.set(0.32, 0.2, 0.85);
eyeL.scale.set(0.62, 1.08, 0.5);
eyeR.scale.set(0.62, 1.08, 0.5);
holeVisual.add(eyeL);
holeVisual.add(eyeR);

const pupilL = new THREE.Mesh(pupilGeo, pupilMatB);
const pupilR = new THREE.Mesh(pupilGeo, pupilMatB);
pupilL.scale.set(0.5, 1.1, 0.35);
pupilR.scale.set(0.5, 1.1, 0.35);
pupilL.position.set(-0.32, 0.215, 0.95);
pupilR.position.set(0.32, 0.215, 0.95);
holeVisual.add(pupilL);
holeVisual.add(pupilR);

// 吸力场
const pullFieldMat = new THREE.MeshBasicMaterial({ color: 0x3fe0ff, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
const pullField = new THREE.Mesh(new THREE.RingGeometry(1.82, 2.06, 72), pullFieldMat);
pullField.rotation.x = -Math.PI / 2;
pullField.position.y = -0.82;
pullField.renderOrder = 1;
holeVisual.add(pullField);

// ================= 生物（共享几何体 + 共享材质）=================
const geoCache = {};
const stdMats = {};
const transMats = {};
const pulseMats = [];

function stdMat(color) {
  let m = stdMats[color];
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.05, emissive: color, emissiveIntensity: 0.42 });
    m.userData.base = 0.42;
    stdMats[color] = m;
    pulseMats.push(m);
  }
  return m;
}
function transMat(color) {
  let m = transMats[color];
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.3, transparent: true, opacity: 0.52, emissive: color, emissiveIntensity: 0.55, depthWrite: false });
    m.userData.base = 0.55;
    transMats[color] = m;
    pulseMats.push(m);
  }
  return m;
}
const glowWhiteMat = new THREE.MeshBasicMaterial({ color: 0xe6f8ff });
const glowCyanMat = new THREE.MeshBasicMaterial({ color: 0xbfefff });

function cg(key, fn) {
  if (!geoCache[key]) geoCache[key] = fn();
  return geoCache[key];
}
const unitSphere = (seg) => cg('sph' + seg, () => new THREE.SphereGeometry(1, seg, seg));

function spherePart(r, x, y, z) {
  const g = new THREE.SphereGeometry(r, 8, 8);
  g.translate(x, y, z);
  return g;
}
function getSpikesGeo(key, count, len, baseR, radius) {
  return cg(key, () => {
    const parts = [];
    const cone = new THREE.ConeGeometry(radius, len, 6);
    cone.translate(0, len / 2, 0);
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const d = new THREE.Vector3(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
      const q = new THREE.Quaternion().setFromUnitVectors(up, d);
      const mat4 = new THREE.Matrix4().compose(d.clone().multiplyScalar(baseR), q, new THREE.Vector3(1, 1, 1));
      parts.push(cone.clone().applyMatrix4(mat4));
    }
    return mergeGeometries(parts, false);
  });
}
function getCellDotsGeo() {
  return cg('cellDots', () => {
    const parts = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      parts.push(spherePart(0.12, Math.cos(a) * 0.78, 0.12, Math.sin(a) * 0.78));
    }
    return mergeGeometries(parts, false);
  });
}
function getFlagellaGeo() {
  return cg('flagella', () => {
    const parts = [];
    for (let i = 0; i < 3; i++) {
      const c = new THREE.CylinderGeometry(0.028, 0.012, 0.8, 5);
      const m = new THREE.Matrix4().makeRotationZ(-Math.PI / 2 + (i - 1) * 0.26);
      m.setPosition(0.85, 0.12 + (i - 1) * 0.16, 0);
      c.applyMatrix4(m);
      parts.push(c);
    }
    return mergeGeometries(parts, false);
  });
}
function getJellySpotsGeo() {
  return cg('jellySpots', () => {
    const parts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      parts.push(spherePart(0.075, Math.cos(a) * 0.5, 0.34, Math.sin(a) * 0.5));
    }
    parts.push(spherePart(0.07, 0, 0.55, 0));
    return mergeGeometries(parts, false);
  });
}
function getJellyTentaclesGeo() {
  return cg('jellyTentacles', () => {
    const parts = [];
    for (let i = 0; i < 5; i++) {
      const c = new THREE.CylinderGeometry(0.032, 0.008, 0.85, 5);
      c.translate(0, -0.42, 0);
      const m = new THREE.Matrix4().makeRotationZ((i - 2) * 0.1);
      m.setPosition((i - 2) * 0.24, -0.36, 0);
      c.applyMatrix4(m);
      parts.push(c);
    }
    return mergeGeometries(parts, false);
  });
}

function buildCreature(geo, color) {
  const g = new THREE.Group();
  switch (geo) {
    case 'sphere': {
      const m = new THREE.Mesh(unitSphere(22), stdMat(color));
      m.castShadow = true;
      g.add(m);
      break;
    }
    case 'cell': {
      g.add(new THREE.Mesh(unitSphere(26), transMat(color)));
      const nuc = new THREE.Mesh(cg('nuc', () => new THREE.SphereGeometry(0.5, 18, 18)), stdMat(color));
      nuc.castShadow = true;
      g.add(nuc);
      g.add(new THREE.Mesh(getCellDotsGeo(), glowCyanMat));
      break;
    }
    case 'virus': {
      const body = new THREE.Mesh(cg('vBody', () => new THREE.SphereGeometry(0.62, 22, 22)), stdMat(color));
      body.castShadow = true;
      g.add(body);
      g.add(new THREE.Mesh(getSpikesGeo('vSpikes', 12, 0.42, 0.58, 0.09), stdMat(color)));
      break;
    }
    case 'paramecium': {
      const body = new THREE.Mesh(unitSphere(22), stdMat(color));
      body.scale.set(1.0, 0.56, 0.5);
      body.castShadow = true;
      g.add(body);
      g.add(new THREE.Mesh(getFlagellaGeo(), glowWhiteMat));
      break;
    }
    case 'jellyfish': {
      const bell = new THREE.Mesh(cg('jBell', () => new THREE.SphereGeometry(0.82, 26, 22)), transMat(color));
      bell.scale.y = 0.72;
      g.add(bell);
      g.add(new THREE.Mesh(getJellySpotsGeo(), glowWhiteMat));
      g.add(new THREE.Mesh(getJellyTentaclesGeo(), stdMat(color)));
      break;
    }
    case 'giantvirus': {
      g.add(new THREE.Mesh(cg('gvMem', () => new THREE.SphereGeometry(0.84, 26, 26)), transMat(color)));
      const core = new THREE.Mesh(cg('gvCore', () => new THREE.SphereGeometry(0.48, 20, 20)), stdMat(color));
      core.castShadow = true;
      g.add(core);
      g.add(new THREE.Mesh(getSpikesGeo('gvSpikes', 16, 0.38, 0.78, 0.055), stdMat(color)));
      break;
    }
    case 'leviathan': {
      const body = new THREE.Mesh(unitSphere(28), transMat(color));
      body.scale.set(1.0, 0.82, 0.9);
      g.add(body);
      const core = new THREE.Mesh(cg('levCore', () => new THREE.SphereGeometry(0.45, 20, 20)), stdMat(color));
      core.castShadow = true;
      g.add(core);
      const eyeG = cg('levEye', () => new THREE.SphereGeometry(0.17, 12, 12));
      const e1 = new THREE.Mesh(eyeG, glowWhiteMat);
      e1.position.set(0.42, 0.28, 0.8);
      const e2 = new THREE.Mesh(eyeG, glowWhiteMat);
      e2.position.set(-0.42, 0.28, 0.8);
      g.add(e1); g.add(e2);
      break;
    }
  }
  return g;
}

// ================= 物体定义 =================
const OBJECT_TYPES = [
  { name: 'particle', label: '微光粒子', emoji: '✨', min: 0.4, max: 0.8, points: 2, weight: 26, geo: 'sphere', palette: [0x3fe0ff, 0x7ef0ff, 0x2ab8d8] },
  { name: 'orb', label: '能量光球', emoji: '🔮', min: 0.6, max: 1.1, points: 4, weight: 16, geo: 'sphere', palette: [0xb78cff, 0x9f7aff, 0x7ef0ff] },
  { name: 'cell', label: '浮游细胞', emoji: '🧫', min: 1.2, max: 2.2, points: 10, weight: 11, geo: 'cell', palette: [0x3fe0ff, 0xff6ec7, 0xb78cff] },
  { name: 'virus', label: '棘刺病毒', emoji: '🦠', min: 2.0, max: 3.5, points: 20, weight: 5.5, geo: 'virus', palette: [0xffd34d, 0xffb84d, 0xffe07a] },
  { name: 'paramecium', label: '草履虫', emoji: '🪱', min: 3.0, max: 5.0, points: 36, weight: 2.6, geo: 'paramecium', palette: [0x3ddc84, 0x2fbf6f, 0x52e89a] },
  { name: 'jellyfish', label: '荧光水母', emoji: '🎐', min: 4.5, max: 7.0, points: 65, weight: 1.6, geo: 'jellyfish', palette: [0xff6ec7, 0xb78cff, 0xff8ad1] },
  { name: 'giantvirus', label: '病毒母体', emoji: '☣️', min: 7.0, max: 11.0, points: 130, weight: 0.9, geo: 'giantvirus', palette: [0xff6ec7, 0xff4d9e, 0xb78cff] },
  { name: 'leviathan', label: '深渊巨兽', emoji: '🐋', min: 12.0, max: 20.0, points: 320, weight: 0.45, geo: 'leviathan', palette: [0x3fe0ff, 0xb78cff, 0xff6ec7] }
];
const TYPE_BY_NAME = {};
OBJECT_TYPES.forEach((t) => { TYPE_BY_NAME[t.name] = t; });
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

let objects = [];

function makeObject(typeDef, forceSize, atPos) {
  const size = forceSize || (typeDef.min + Math.random() * (typeDef.max - typeDef.min));
  const color = pick(typeDef.palette);
  const mesh = buildCreature(typeDef.geo, color);
  mesh.scale.setScalar(0.0001);
  if (atPos) {
    mesh.position.copy(atPos);
  } else {
    const a = Math.random() * Math.PI * 2;
    // 体型越大离玩家越远：小生物贴身可吃，大生物留在远处当目标
    const minD = Math.min(118, Math.max(7, holeSize * 1.9 + size * 1.9));
    const dist = minD + Math.pow(Math.random(), 1.35) * Math.max(1, 132 - minD);
    mesh.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist);
  }
  mesh.rotation.y = Math.random() * Math.PI * 2;
  scene.add(mesh);
  const obj = {
    mesh, size, radius: size, type: typeDef.name, points: typeDef.points, color,
    alive: true, eating: false, eatT: 0, eatAngle: 0, eatDist: 0, startY: 0,
    spawnT: 0,
    phase: Math.random() * Math.PI * 6,
    rotSpeed: (Math.random() - 0.5) * 0.5,
    floatAmp: size * 0.22 + Math.random() * 0.35,
    baseY: size * 0.22
  };
  objects.push(obj);
  return obj;
}

function pickTypeByWeight() {
  let total = 0;
  OBJECT_TYPES.forEach((o) => { total += o.weight; });
  let r = Math.random() * total;
  for (let i = 0; i < OBJECT_TYPES.length; i++) {
    r -= OBJECT_TYPES[i].weight;
    if (r <= 0) return OBJECT_TYPES[i];
  }
  return OBJECT_TYPES[0];
}
function pickForRespawn() {
  if (Math.random() < 0.6) {
    const edible = OBJECT_TYPES.filter((t) => t.min * 1.1 <= holeSize);
    if (edible.length) return pick(edible);
  }
  return pickTypeByWeight();
}
function populateWorld() {
  objects.forEach((o) => scene.remove(o.mesh));
  objects = [];
  for (let i = 0; i < 88; i++) makeObject(pickTypeByWeight());
}

// ================= 粒子池（InstancedMesh）=================
const MAX_PARTICLES = 220;
const particleMesh = new THREE.InstancedMesh(
  new THREE.SphereGeometry(1, 6, 6),
  new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
  MAX_PARTICLES
);
particleMesh.frustumCulled = false;
particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(particleMesh);
const pData = [];
const dummyO = new THREE.Object3D();
const tmpColorP = new THREE.Color();
for (let i = 0; i < MAX_PARTICLES; i++) {
  pData.push({ life: 0, maxLife: 1, pos: new THREE.Vector3(), vel: new THREE.Vector3(), size: 0.1 });
  dummyO.position.set(0, -999, 0);
  dummyO.scale.setScalar(0.0001);
  dummyO.updateMatrix();
  particleMesh.setMatrixAt(i, dummyO.matrix);
  particleMesh.setColorAt(i, tmpColorP.setHex(0xffffff));
}
particleMesh.instanceMatrix.needsUpdate = true;
particleMesh.instanceColor.needsUpdate = true;

function spawnBurst(x, y, z, color, count, force) {
  let spawned = 0;
  for (let i = 0; i < MAX_PARTICLES && spawned < count; i++) {
    const p = pData[i];
    if (p.life > 0) continue;
    p.life = 0.0001;
    p.maxLife = 0.45 + Math.random() * 0.45;
    p.pos.set(x, y, z);
    const a = Math.random() * Math.PI * 2;
    const b = Math.random() * Math.PI * 0.85;
    const sp = (force || 3.5) + Math.random() * 7.5;
    p.vel.set(Math.cos(a) * sp * Math.cos(b * 0.5), Math.sin(b) * sp + 2, Math.sin(a) * sp * Math.cos(b * 0.5));
    p.size = 0.10 + Math.random() * 0.22;
    tmpColorP.setHex(color);
    particleMesh.setColorAt(i, tmpColorP);
    spawned++;
  }
  if (spawned) particleMesh.instanceColor.needsUpdate = true;
}
function ringBurst(x, y, z, r, color, n) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    spawnBurst(x + Math.cos(a) * r, y, z + Math.sin(a) * r, color, 1, 2.5);
  }
}
function updateParticles(dt) {
  for (let i = 0; i < MAX_PARTICLES; i++) {
    const p = pData[i];
    if (p.life === 0) continue;
    p.life += dt;
    const k = p.life / p.maxLife;
    if (k >= 1) {
      p.life = 0;
      dummyO.position.set(0, -999, 0);
      dummyO.scale.setScalar(0.0001);
      dummyO.updateMatrix();
      particleMesh.setMatrixAt(i, dummyO.matrix);
      continue;
    }
    p.vel.y -= 4.5 * dt;
    p.pos.addScaledVector(p.vel, dt);
    dummyO.position.copy(p.pos);
    const s = p.size * (1 - k) * (1 - k * 0.3);
    dummyO.scale.setScalar(Math.max(0.0001, s));
    dummyO.updateMatrix();
    particleMesh.setMatrixAt(i, dummyO.matrix);
  }
  particleMesh.instanceMatrix.needsUpdate = true;
}

// ================= 音效 =================
let audioCtx = null, masterGain = null, ambientGain = null;

function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = soundOn ? 0.9 : 0;
      masterGain.connect(audioCtx.destination);
    } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
function startAmbient() {
  if (!audioCtx || ambientGain) return;
  try {
    const g = audioCtx.createGain();
    g.gain.value = 0.035;
    const filt = audioCtx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 160;
    const o1 = audioCtx.createOscillator(); o1.type = 'sine'; o1.frequency.value = 55;
    const o2 = audioCtx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 58.3;
    const o3 = audioCtx.createOscillator(); o3.type = 'sine'; o3.frequency.value = 82.6;
    const g3 = audioCtx.createGain(); g3.gain.value = 0.35;
    o1.connect(filt); o2.connect(filt); o3.connect(g3); g3.connect(filt);
    filt.connect(g); g.connect(masterGain);
    o1.start(); o2.start(); o3.start();
    ambientGain = g;
  } catch (e) {}
}
function tone(freq, dur, type, vol, slideTo, delay) {
  if (!audioCtx || !soundOn || !masterGain) return;
  try {
    const t = audioCtx.currentTime + (delay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  } catch (e) {}
}
function playEat(lvl) {
  const b = 280 + Math.min(lvl, 10) * 26;
  tone(b, 0.2, 'sine', 0.24, b * 0.42);
  tone(b * 1.5, 0.09, 'triangle', 0.09, b * 0.7);
}
function playBlock() { tone(85, 0.16, 'square', 0.09, 60); }
function playHurt() { tone(160, 0.3, 'sawtooth', 0.16, 70); tone(90, 0.35, 'sine', 0.2, 50); }
function playDash() { tone(300, 0.2, 'triangle', 0.18, 560); }
function playSkill() { tone(420, 0.22, 'sine', 0.2, 700); tone(700, 0.28, 'sine', 0.15, 980, 0.06); }
function playWin() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.38, 'sine', 0.24, null, i * 0.15)); }
function playDie() { [420, 320, 220, 130].forEach((f, i) => tone(f, 0.32, 'sawtooth', 0.16, f * 0.6, i * 0.14)); }
function playMilestone() { tone(660, 0.16, 'sine', 0.16, 880); tone(990, 0.22, 'sine', 0.14, null, 0.1); }

// ================= 输入 =================
let targetX = 0, targetZ = 0;
let isDragging = false, pointerId = null;
const keys = {};
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function setPointerFromEvent(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  const px = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  const py = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(new THREE.Vector2(px, py), camera);
  const pt = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(groundPlane, pt)) {
    targetX = THREE.MathUtils.clamp(pt.x, -WORLD_SIZE + 4, WORLD_SIZE - 4);
    targetZ = THREE.MathUtils.clamp(pt.z, -WORLD_SIZE + 4, WORLD_SIZE - 4);
  }
}
function onPointerDown(e) {
  if (!playing || paused || dead) return;
  isDragging = true;
  pointerId = e.pointerId;
  stage.classList.add('dragging');
  setPointerFromEvent(e);
  ensureAudio();
}
function onPointerMove(e) {
  if (!isDragging || e.pointerId !== pointerId) return;
  setPointerFromEvent(e);
}
function onPointerUp(e) {
  if (e.pointerId === pointerId) {
    isDragging = false;
    pointerId = null;
    stage.classList.remove('dragging');
  }
}
renderer.domElement.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointercancel', onPointerUp);

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (e.repeat) return;
  if (k === ' ') triggerDash();
  else if (k === 'q') triggerSpiral();
  else if (k === 'e') triggerPlanet();
});
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

// ================= 技能 =================
function triggerDash() {
  if (!playing || paused || dead || dashCd > 0 || energy < DASH_COST) return;
  energy -= DASH_COST;
  dashCd = DASH_CD;
  dashing = true;
  dashTime = 0;
  dashDir.set(lastMoveX, 0, lastMoveZ).normalize();
  if (Math.abs(lastMoveX) < 0.01 && Math.abs(lastMoveZ) < 0.01) dashDir.set(0, 0, -1);
  playDash();
}
function triggerSpiral() {
  if (!playing || paused || dead || spiralCd > 0 || energy < SPIRAL_COST) return;
  energy -= SPIRAL_COST;
  spiralCd = SPIRAL_CD;
  playSkill();
  const cx = holeGroup.position.x, cz = holeGroup.position.z;
  const range = holeSize * 4.5 + 6;
  for (let i = objects.length - 1; i >= 0; i--) {
    const o = objects[i];
    if (!o.alive || o.eating) continue;
    if (holeSize < o.size * 1.1) continue;
    const d = Math.hypot(o.mesh.position.x - cx, o.mesh.position.z - cz);
    if (d < range) beginEat(o, cx, cz);
  }
  ringBurst(cx, holeGroup.position.y, cz, range * 0.55, 0x3fe0ff, 26);
  shake = Math.min(1, shake + 0.25);
}
function triggerPlanet() {
  if (!playing || paused || dead || planetCd > 0 || energy < PLANET_COST) return;
  energy -= PLANET_COST;
  planetCd = PLANET_CD;
  playSkill();
  const cx = holeGroup.position.x, cz = holeGroup.position.z;
  const range = Math.min(holeSize * 9 + 10, 110);
  let count = 0;
  for (let i = objects.length - 1; i >= 0; i--) {
    if (count >= 48) break;
    const o = objects[i];
    if (!o.alive || o.eating) continue;
    if (holeSize < o.size * 1.1) continue;
    const d = Math.hypot(o.mesh.position.x - cx, o.mesh.position.z - cz);
    if (d < range) { beginEat(o, cx, cz); count++; }
  }
  ringBurst(cx, holeGroup.position.y, cz, range * 0.4, 0xb78cff, 34);
  ringBurst(cx, holeGroup.position.y, cz, range * 0.65, 0x7ef0ff, 30);
  shake = Math.min(1, shake + 0.55);
  spawnPopupAt(cx, holeGroup.position.y + holeSize * 1.5, cz, '🌌 星球吸星！', 'crit');
}

// ================= 吞噬 / 伤害 =================
function beginEat(o, cx, cz) {
  o.eating = true;
  o.eatT = 0;
  o.eatAngle = Math.atan2(o.mesh.position.z - cz, o.mesh.position.x - cx);
  o.eatDist = Math.hypot(o.mesh.position.x - cx, o.mesh.position.z - cz);
  o.startY = o.mesh.position.y;
  spawnBurst(o.mesh.position.x, o.mesh.position.y + o.size * 0.3, o.mesh.position.z, o.color, 3 + Math.floor(o.size * 1.5), 3);
}

function damagePlayer(nx, nz) {
  if (invuln > 0 || !playing) return;
  invuln = 1.1;
  hp = Math.max(0, hp - 12);
  knockX += nx * 36;
  knockZ += nz * 36;
  shake = Math.min(1, shake + 0.55);
  playHurt();
  hurtEl.classList.remove('show');
  void hurtEl.offsetWidth;
  hurtEl.classList.add('show');
  spawnBurst(holeGroup.position.x, holeGroup.position.y, holeGroup.position.z, 0xff4d6d, 14, 4);
  spawnPopupAt(holeGroup.position.x, holeGroup.position.y + holeSize, holeGroup.position.z, '-12 ❤️', 'crit');
  if (hp <= 0) dieGame();
}

function finishEat(o, index) {
  o.alive = false;
  scene.remove(o.mesh);
  objects.splice(index, 1);
  eatenCount++;
  combo++;
  comboTimer = COMBO_WINDOW;

  const mult = 1 + Math.min(combo, 12) * 0.08;
  const gained = Math.round(o.points * mult);
  score += gained;

  hp = Math.min(MAX_HP, hp + 5);
  energy = Math.min(MAX_ENERGY, energy + 5);

  // 图鉴解锁
  if (!unlocked[o.type]) {
    unlocked[o.type] = true;
    saveBook();
    const def = TYPE_BY_NAME[o.type] || { emoji: '🐾', label: o.type };
    showMilestone(def.emoji + ' 图鉴解锁：' + def.label);
  }
  spawnPopupAt(o.mesh.position.x, o.mesh.position.y + o.size, o.mesh.position.z, '+' + gained, combo >= 5 ? 'crit' : '');

  // 吞噬反馈
  gulp = Math.min(1, gulp + 0.55 + Math.min(o.size * 0.04, 0.35));
  shake = Math.min(0.7, shake + o.size * 0.012);
  spawnBurst(o.mesh.position.x, o.mesh.position.y + o.size * 0.3, o.mesh.position.z, o.color, 8 + Math.floor(o.size * 2), 4);

  // 成长
  const before = holeSize;
  holeSize = Math.min(MAX_SIZE, holeSize + o.size * 0.19 + 0.03);
  for (let i = 0; i < MILESTONES.length; i++) {
    if (before < MILESTONES[i] && holeSize >= MILESTONES[i]) {
      energy = Math.min(MAX_ENERGY, energy + 25);
      showMilestone('🚀 成长到 ' + MILESTONES[i] + 'μm！能量 +25');
      playMilestone();
    }
  }

  playEat(combo);
  updateCombo();

  // 补充新生物
  if (objects.length < 64) makeObject(pickForRespawn());
  if (objects.length < 58) makeObject(pickForRespawn());

  if (holeSize >= MAX_SIZE) winGame();
}

// ================= 飘字 =================
const tmpV = new THREE.Vector3();
function spawnPopupAt(x, y, z, text, cls) {
  tmpV.set(x, y, z).project(camera);
  if (tmpV.z > 1) return;
  const el = document.createElement('div');
  el.className = 'popup' + (cls ? ' ' + cls : '');
  el.textContent = text;
  el.style.left = ((tmpV.x * 0.5 + 0.5) * stage.clientWidth) + 'px';
  el.style.top = ((-tmpV.y * 0.5 + 0.5) * stage.clientHeight) + 'px';
  popupsEl.appendChild(el);
  setTimeout(() => el.remove(), 800);
}

// ================= HUD =================
const hud = { size: -1, prog: -1, score: -1, hp: -1, en: -1, time: '', best: -1 };
function updateHUD() {
  if (Math.abs(holeSize - hud.size) > 0.02) {
    hud.size = holeSize;
    sizeLabel.innerHTML = holeSize.toFixed(1) + '<span class="um">μm</span>';
  }
  const prog = Math.min(1, holeSize / MAX_SIZE);
  if (Math.abs(prog - hud.prog) > 0.001) {
    hud.prog = prog;
    progressFill.style.width = (prog * 100).toFixed(1) + '%';
  }
  if (score !== hud.score) {
    hud.score = score;
    appleNum.textContent = score;
    appleFill.style.width = Math.min(1, score / 800) * 100 + '%';
  }
  if (best !== hud.best) {
    hud.best = best;
    starCount.textContent = best;
  }
  const hpv = Math.max(0, Math.round(hp));
  if (hpv !== hud.hp) {
    hud.hp = hpv;
    heartNum.textContent = hpv;
    heartFill.style.width = (hpv / MAX_HP * 100) + '%';
  }
  const en = Math.max(0, Math.round(energy));
  if (en !== hud.en) {
    hud.en = en;
    boltNum.textContent = en;
    boltFill.style.width = (en / MAX_ENERGY * 100) + '%';
  }
  const t = Math.floor(elapsed);
  const ts = Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2);
  if (ts !== hud.time) {
    hud.time = ts;
    timerEl.textContent = ts;
  }
}
function updateCombo() {
  if (combo >= 2) {
    comboEl.textContent = '🔥 COMBO ×' + combo;
    comboEl.classList.add('show');
  } else {
    comboEl.classList.remove('show');
  }
}
function showMilestone(text) {
  milestoneEl.textContent = text;
  milestoneEl.classList.add('show');
  clearTimeout(milestoneEl._t);
  milestoneEl._t = setTimeout(() => milestoneEl.classList.remove('show'), 2000);
}

// 技能冷却 UI
const cooldownUI = {};
function setCd(el, remaining, total, low) {
  const st = cooldownUI[el.id] || (cooldownUI[el.id] = { pct: -1, low: null });
  const pct = remaining > 0 ? Math.max(1, Math.round(remaining / total * 100)) : 0;
  if (pct !== st.pct) {
    st.pct = pct;
    if (pct > 0) {
      el.classList.add('cooling');
      el.style.setProperty('--cd', pct + '%');
    } else {
      el.classList.remove('cooling');
      el.style.removeProperty('--cd');
    }
  }
  const lo = !!low;
  if (lo !== st.low) {
    st.low = lo;
    el.classList.toggle('low', lo);
  }
}
function updateSkillUI() {
  setCd(skill1Btn, spiralCd, SPIRAL_CD, energy < SPIRAL_COST);
  setCd(skill2Btn, planetCd, PLANET_CD, energy < PLANET_COST);
  setCd(dashBtn, dashCd, DASH_CD, energy < DASH_COST);
}

// ================= 相机 =================
const clock = new THREE.Clock();
const camPos = new THREE.Vector3(0, 22, 28);

function updateCamera(dt) {
  const ty = 17 + holeSize * 0.85;
  const tz = holeGroup.position.z + 25 + holeSize * 1.05;
  const k = 1 - Math.exp(-4.5 * dt);
  camPos.x += (holeGroup.position.x - camPos.x) * k;
  camPos.y += (ty - camPos.y) * k;
  camPos.z += (tz - camPos.z) * k;

  shake = Math.max(0, shake - dt * 2.4);
  const sh = shake * shake * 1.1;
  const ox = (Math.random() - 0.5) * sh;
  const oy = (Math.random() - 0.5) * sh;

  camera.position.set(camPos.x + ox, camPos.y + oy, camPos.z);

  const targetFov = dashing ? 58 : 50;
  const nf = camera.fov + (targetFov - camera.fov) * (1 - Math.exp(-9 * dt));
  if (Math.abs(nf - camera.fov) > 0.02) {
    camera.fov = nf;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(camPos.x, holeGroup.position.y * 0.45, holeGroup.position.z - 5);
}

// ================= 眼睛 =================
function updateEyes(dt, ix, iz) {
  lookX += ((ix || 0) * 0.85 - lookX) * Math.min(1, dt * 6);
  lookY += ((-iz || 0) * 0.5 - lookY) * Math.min(1, dt * 6);

  blinkTimer -= dt;
  if (blinkTimer <= 0) {
    blinkTimer = 2.2 + Math.random() * 3.2;
    blinkPhase = 0.14;
  }
  let bl = 1;
  if (blinkPhase > 0) {
    blinkPhase -= dt;
    const p = 1 - Math.max(0, blinkPhase) / 0.14;
    bl = 1 - 0.88 * Math.sin(p * Math.PI);
  }
  eyeL.scale.set(0.62, 1.08 * bl, 0.5);
  eyeR.scale.set(0.62, 1.08 * bl, 0.5);
  const px = lookX * 0.055;
  const py = lookY * 0.03 + 0.015;
  pupilL.position.set(eyeL.position.x + px, eyeL.position.y + py, eyeL.position.z + 0.095);
  pupilR.position.set(eyeR.position.x + px, eyeR.position.y + py, eyeR.position.z + 0.095);
  pupilL.scale.set(0.5, 1.1 * bl, 0.35);
  pupilR.scale.set(0.5, 1.1 * bl, 0.35);
}

// ================= 游戏循环 =================
function updatePlaying(dt) {
  dashCd = Math.max(0, dashCd - dt);
  spiralCd = Math.max(0, spiralCd - dt);
  planetCd = Math.max(0, planetCd - dt);
  invuln = Math.max(0, invuln - dt);
  if (combo > 0) {
    comboTimer -= dt;
    if (comboTimer <= 0) { combo = 0; updateCombo(); }
  }
  if (!dashing) energy = Math.min(MAX_ENERGY, energy + 7 * dt);

  const baseSpeed = Math.max(10, 23 - holeSize * 0.16);
  let ix = 0, iz = 0;

  if (dashing) {
    dashTime += dt;
    holeGroup.position.x += dashDir.x * 54 * dt;
    holeGroup.position.z += dashDir.z * 54 * dt;
    ix = dashDir.x; iz = dashDir.z;
    if (Math.random() < 0.75) spawnBurst(holeGroup.position.x, holeGroup.position.y, holeGroup.position.z, 0x7ef0ff, 1, 2);
    if (dashTime >= 0.24) dashing = false;
  } else if (isDragging) {
    let dx = targetX - holeGroup.position.x;
    let dz = targetZ - holeGroup.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.05) {
      dx /= dist; dz /= dist;
      const st = Math.min(dist, baseSpeed * dt);
      holeGroup.position.x += dx * st;
      holeGroup.position.z += dz * st;
      ix = dx; iz = dz;
    }
  } else {
    const kx = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
    const kz = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
    if (kx || kz) {
      const l = Math.hypot(kx, kz);
      ix = kx / l; iz = kz / l;
      holeGroup.position.x += ix * baseSpeed * dt;
      holeGroup.position.z += iz * baseSpeed * dt;
    }
  }
  if (ix || iz) { lastMoveX = ix; lastMoveZ = iz; }

  // 击退惯性
  holeGroup.position.x += knockX * dt;
  holeGroup.position.z += knockZ * dt;
  const kd = Math.exp(-5 * dt);
  knockX *= kd; knockZ *= kd;

  holeGroup.position.x = THREE.MathUtils.clamp(holeGroup.position.x, -WORLD_SIZE + 4, WORLD_SIZE - 4);
  holeGroup.position.z = THREE.MathUtils.clamp(holeGroup.position.z, -WORLD_SIZE + 4, WORLD_SIZE - 4);

  const cx = holeGroup.position.x, cz = holeGroup.position.z;

  // 黑洞视觉
  gulp = Math.max(0, gulp - dt * 4.5);
  const gk = gulp * gulp;
  holeVisual.scale.set(holeSize * (1 + 0.12 * gk), holeSize * (1 - 0.14 * gk), holeSize * (1 + 0.12 * gk));
  holeGroup.position.y = holeSize * 0.85 + Math.sin(elapsed * 2.1) * holeSize * 0.015;

  diskMat.uniforms.uTime.value = elapsed;
  disk.rotation.z += dt * 0.35;
  ring.rotation.z += dt * 0.6;
  ring2.rotation.z -= dt * 0.4;
  pullFieldMat.opacity = 0.07 + 0.035 * Math.sin(elapsed * 3);
  updateEyes(dt, ix, iz);

  // 物体
  for (let i = objects.length - 1; i >= 0; i--) {
    const o = objects[i];
    if (!o.alive) continue;
    const m = o.mesh;

    if (o.eating) {
      o.eatT += dt;
      const k = Math.min(o.eatT / 0.24, 1);
      const e = k * k;
      const ang = o.eatAngle + e * 5;
      const rad = (1 - e) * o.eatDist;
      m.position.x = cx + Math.cos(ang) * rad;
      m.position.z = cz + Math.sin(ang) * rad;
      m.position.y = THREE.MathUtils.lerp(o.startY, holeGroup.position.y, e);
      m.scale.setScalar(Math.max(0.001, o.size * (1 - e)));
      m.rotation.y += dt * 20;
      if (k >= 1) finishEat(o, i);
      continue;
    }

    if (o.spawnT < 1) {
      o.spawnT = Math.min(1, o.spawnT + dt / 0.4);
      const t = o.spawnT;
      const s = t * t * (3 - 2 * t);
      const over = 1 + 0.22 * Math.sin(t * Math.PI);
      m.scale.setScalar(o.size * s * over);
    }

    m.rotation.y += o.rotSpeed * dt;
    m.position.y = o.baseY + Math.abs(Math.sin(o.phase + elapsed * 1.3)) * o.floatAmp;

    const dx = m.position.x - cx;
    const dz = m.position.z - cz;
    const d = Math.hypot(dx, dz) || 0.0001;

    if (holeSize >= o.size * 1.1) {
      const pullR = holeSize * 2.4 + o.size;
      if (d < pullR) {
        const pull = (1 - d / pullR) * (12 + o.size * 2.5) * dt;
        const step = Math.min(pull, d);
        m.position.x -= (dx / d) * step;
        m.position.z -= (dz / d) * step;
      }
      if (d < holeSize + o.size * 0.35) beginEat(o, cx, cz);
    } else {
      const minD = holeSize * 0.96 + o.size * 0.92;
      if (d < minD) {
        const nx = -dx / d, nz = -dz / d;
        const push = minD - d;
        holeGroup.position.x += nx * push;
        holeGroup.position.z += nz * push;
        damagePlayer(nx, nz);
      }
    }
  }

  // 关卡
  const lv = levelFor(holeSize);
  if (lv.name !== currentLevelName) {
    currentLevelName = lv.name;
    levelNameEl.textContent = lv.name;
    showMilestone('🌊 进入 ' + lv.name);
    playMilestone();
  }

  updateHUD();
  updateSkillUI();
}

function levelFor(size) {
  for (let i = 0; i < LEVELS.length; i++) {
    if (size < LEVELS[i].max) return LEVELS[i];
  }
  return LEVELS[LEVELS.length - 1];
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (!paused) elapsed += dt;

  dustA.rotation.y += dt * 0.008;
  dustB.rotation.y -= dt * 0.005;
  shaftMat.uniforms.uTime.value = elapsed;
  floorMat.uniforms.uTime.value = elapsed;

  const pulse = 0.9 + 0.18 * Math.sin(elapsed * 2.2);
  for (let i = 0; i < pulseMats.length; i++) {
    pulseMats[i].emissiveIntensity = pulseMats[i].userData.base * pulse;
  }

  if (playing && !paused) {
    updatePlaying(dt);
  } else {
    // 待机时也让黑洞轻微呼吸
    diskMat.uniforms.uTime.value = elapsed;
    holeGroup.position.y = holeSize * 0.85 + Math.sin(elapsed * 1.6) * holeSize * 0.015;
  }

  updateParticles(dt);
  updateCamera(dt);
  composer.render();
}

// ================= 流程 =================
function saveBest() { try { localStorage.setItem(KEY_BEST, String(best)); } catch (e) {} }
function saveBook() { try { localStorage.setItem(KEY_BOOK, JSON.stringify(unlocked)); } catch (e) {} }
function loadSaves() {
  try {
    best = parseInt(localStorage.getItem(KEY_BEST) || '0', 10) || 0;
    const b = JSON.parse(localStorage.getItem(KEY_BOOK) || '{}');
    if (b && typeof b === 'object') Object.assign(unlocked, b);
  } catch (e) { best = 0; }
}

function resetGame() {
  score = 0; holeSize = START_SIZE; eatenCount = 0;
  combo = 0; comboTimer = 0;
  hp = MAX_HP; energy = MAX_ENERGY;
  invuln = 0; knockX = 0; knockZ = 0;
  dashCd = 0; spiralCd = 0; planetCd = 0;
  dashing = false; dashTime = 0;
  lastMoveX = 0; lastMoveZ = -1;
  shake = 0; gulp = 0;
  lookX = 0; lookY = 0; blinkTimer = 2;
  dead = false; paused = false; elapsed = 0;
  holeGroup.position.set(0, START_SIZE * 0.85, 0);
  targetX = 0; targetZ = 0;
  camPos.set(0, 17 + START_SIZE * 0.85, 25 + START_SIZE * 1.05);
  camera.fov = 50;
  camera.updateProjectionMatrix();
  popupsEl.innerHTML = '';
  populateWorld();
  updateHUD();
  updateSkillUI();
  updateCombo();
  winOverlay.classList.add('hide');
  deadOverlay.classList.add('hide');
  pauseOverlay.classList.add('hide');
  bookOverlay.classList.add('hide');
  pauseBtn.textContent = '⏸';
  currentLevelName = LEVELS[0].name;
  levelNameEl.textContent = LEVELS[0].name;
  hud.size = -1; hud.prog = -1; hud.score = -1; hud.hp = -1; hud.en = -1; hud.time = ''; hud.best = -1;
  updateHUD();
}

function startGame() {
  ensureAudio();
  startAmbient();
  resetGame();
  overlay.classList.add('hide');
  playing = true;
  paused = false;
  dead = false;
}

function winGame() {
  playing = false;
  dead = true;
  if (score > best) { best = score; saveBest(); }
  playWin();
  updateHUD();
  winStats.innerHTML = '最终得分 <b>' + score + '</b><br>吞噬了 <b>' + eatenCount + '</b> 个生物 · 最高分 <b>' + best + '</b>';
  winOverlay.classList.remove('hide');
}
function dieGame() {
  playing = false;
  dead = true;
  if (score > best) { best = score; saveBest(); }
  playDie();
  updateHUD();
  deadStats.innerHTML = '得分 <b>' + score + '</b> · 吞噬 <b>' + eatenCount + '</b> 个 · 最高分 <b>' + best + '</b>';
  deadOverlay.classList.remove('hide');
}

function setPaused(v) {
  paused = v;
  pauseBtn.textContent = v ? '▶' : '⏸';
  if (v) pauseOverlay.classList.remove('hide');
  else pauseOverlay.classList.add('hide');
}

// 图鉴
function renderBook() {
  bookGrid.innerHTML = '';
  let found = 0;
  OBJECT_TYPES.forEach((t) => {
    const on = !!unlocked[t.name];
    if (on) found++;
    const card = document.createElement('div');
    card.className = 'book-card' + (on ? '' : ' locked');
    const emoji = document.createElement('span');
    emoji.className = 'book-emoji';
    emoji.textContent = on ? t.emoji : '❓';
    const name = document.createElement('span');
    name.className = 'book-name';
    name.textContent = on ? t.label : '未解锁';
    card.appendChild(emoji);
    card.appendChild(name);
    bookGrid.appendChild(card);
  });
  if (!found) {
    const empty = document.createElement('p');
    empty.className = 'book-empty';
    empty.textContent = '吞噬生物即可解锁图鉴';
    bookGrid.appendChild(empty);
  }
}

// ================= 事件绑定 =================
startBtn.addEventListener('click', startGame);
winRestart.addEventListener('click', startGame);
deadRestart.addEventListener('click', startGame);
resumeBtn.addEventListener('click', () => setPaused(false));
quitBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', () => {
  if (!playing || dead) return;
  setPaused(!paused);
});
soundBtn.addEventListener('click', () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? '🔊' : '🔇';
  if (masterGain) masterGain.gain.value = soundOn ? 0.9 : 0;
});
dashBtn.addEventListener('click', triggerDash);
skill1Btn.addEventListener('click', triggerSpiral);
skill2Btn.addEventListener('click', triggerPlanet);
bookBtn.addEventListener('click', () => {
  renderBook();
  bookOverlay.classList.remove('hide');
  if (playing) { paused = true; pauseBtn.textContent = '▶'; }
});
bookClose.addEventListener('click', () => {
  bookOverlay.classList.add('hide');
  if (playing && !dead) { paused = false; pauseBtn.textContent = '⏸'; }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing && !paused) setPaused(true);
});

function onResize() {
  const w = stage.clientWidth || window.innerWidth;
  const h = stage.clientHeight || window.innerHeight;
  renderer.setSize(w, h);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', onResize);

// ================= 启动 =================
loadSaves();
onResize();
resetGame();
playing = false;
overlay.classList.add('show');
camera.position.set(camPos.x, camPos.y, camPos.z);
camera.lookAt(0, 0, 0);
animate();
