// Katten Opsis: skelett, päls, ansikte och rörelser

// cat/Cat.ts
import * as THREE4 from "three";

// cat/face.ts
import * as THREE2 from "three";

// cat/model.ts
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// cat/math.ts
var clamp = (v2, a, b) => Math.max(a, Math.min(b, v2));
var lerp = (a, b, t) => a + (b - a) * t;
var smoothstep = (a, b, v2) => {
  const t = clamp((v2 - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
function noise3(x, y, z) {
  const hash = (i, j, k) => {
    const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const f = (t) => t * t * (3 - 2 * t);
  const u = f(x - xi), v2 = f(y - yi), w = f(z - zi);
  return lerp(
    lerp(lerp(hash(xi, yi, zi), hash(xi + 1, yi, zi), u), lerp(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u), v2),
    lerp(lerp(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u), lerp(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u), v2),
    w
  );
}

// cat/model.ts
var PALETTE = {
  white: "#fbf6f1",
  black: "#2b2321",
  chocolate: "#6e4c3b",
  ice: "#aad3f3",
  pink: "#f4a3bb",
  earInner: "#b99aa2"
};
var URL = "assets/opsis_cat.glb";
var TAIL_BONES = 7;
var TAIL_TILT = 0.49;
var TAIL_BASE = new THREE.Vector3(0, 11.2, -10.57);
var TAIL_DIR = new THREE.Vector3(0, Math.sin(TAIL_TILT), -Math.cos(TAIL_TILT));
var HEAD_FRAME = [0, 19.2, 2.5];
var PADS = [
  [2.8, 3.75, 1.5, 1.85],
  [-2.9, 3.85, 1.5, 1.85],
  [4.8, -7.1, 1.75, 2.3],
  [-5, -7.1, 1.75, 2.3]
];
function furAndComb(p, n) {
  const ax = Math.abs(p.x);
  const rel = p.clone().sub(TAIL_BASE);
  const s = rel.dot(TAIL_DIR);
  const radial = rel.addScaledVector(TAIL_DIR, -s).length();
  const tail = smoothstep(-1.2, 0.6, s) * smoothstep(5.2, 4, radial);
  const hx = p.x, hy = p.y - HEAD_FRAME[1], hz = p.z - HEAD_FRAME[2];
  const head = smoothstep(13.6, 15.4, p.y) * (1 - tail);
  const ear = smoothstep(23.2, 24.4, p.y) * smoothstep(1.4, 2.6, ax);
  const faceness = smoothstep(7.4, 5.4, Math.hypot(hx, hy * 0.9)) * smoothstep(0, 3, hz);
  const ruff = smoothstep(5.6, 9, ax + Math.max(0, -hy) * 0.8) * smoothstep(5, -1.5, hy);
  let headFur = lerp(0.45, 0.26, faceness) + ruff * 1.55;
  headFur *= smoothstep(2.45, 3.55, Math.hypot(ax - 3.15, hy + 0.37) + (hz < 2 ? 9 : 0));
  headFur *= lerp(0.2, 1, smoothstep(0.75, 1.15, Math.hypot(hx / 3.6, (hy + 2.6) / 2.8) + (hz < 1.5 ? 9 : 0)));
  const inner = smoothstep(0.1, 0.45, n.z);
  const tuft = smoothstep(26.2, 23.6, p.y) * smoothstep(5.6, 3.4, ax);
  headFur = lerp(headFur, lerp(0.34, 0.12 + tuft * 1.5, inner), ear);
  const nose = [hx, hy + 1.3, hz - 7.9];
  const nl = Math.hypot(...nose) || 1;
  const headComb = [nose[0] / nl, nose[1] / nl - 0.35 * ruff, nose[2] / nl];
  const bib = smoothstep(1, 5, p.z) * smoothstep(8, 11.5, p.y) * smoothstep(7.5, 4, ax - (p.y - 10) * 0.2);
  const lowLeg = smoothstep(6, 3, p.y);
  const paw = smoothstep(2.6, 1.5, p.y);
  const bodyFur = lerp(lerp(0.5, 0.32, lowLeg), 0.14, paw) + bib * 0.75;
  const bodyComb = [
    Math.sign(p.x) * 0.15,
    lerp(-0.45, -1, Math.max(bib, lowLeg)),
    lerp(lerp(-1, 0.1, lowLeg), 0.35, Math.max(bib, paw))
  ];
  let fur = lerp(bodyFur, headFur, head);
  let comb = [0, 1, 2].map((i) => lerp(bodyComb[i], headComb[i], head));
  fur = lerp(fur, 2.3, tail);
  comb = [0, 1, 2].map((i) => lerp(comb[i], [0, 0.12, -1][i], tail));
  return { fur, comb };
}
var toSRGB = (c) => c <= 31308e-7 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
function prepare(source) {
  const g = source.clone();
  const pos = g.attributes.position, nrm = g.attributes.normal, col = g.attributes.color;
  const count = pos.count;
  const aColor = new Float32Array(count * 3), aComb = new Float32Array(count * 3), aFur = new Float32Array(count);
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    p.fromBufferAttribute(pos, i);
    n.fromBufferAttribute(nrm, i);
    aColor.set([toSRGB(col.getX(i)), toSRGB(col.getY(i)), toSRGB(col.getZ(i))], i * 3);
    const { fur, comb } = furAndComb(p, n);
    aFur[i] = fur * lerp(0.72, 1.28, noise3(p.x * 0.55, p.y * 0.55, p.z * 0.55));
    const dot = comb[0] * n.x + comb[1] * n.y + comb[2] * n.z;
    const cx = comb[0] - dot * n.x, cy = comb[1] - dot * n.y, cz = comb[2] - dot * n.z;
    const cl = Math.hypot(cx, cy, cz) || 1;
    aComb.set([cx / cl, cy / cl, cz / cl], i * 3);
  }
  const ix = g.index, near = Array.from({ length: count }, () => /* @__PURE__ */ new Set());
  for (let t = 0; t < ix.count; t += 3) for (let e2 = 0; e2 < 3; e2++) {
    const a = ix.getX(t + e2), b = ix.getX(t + (e2 + 1) % 3);
    near[a].add(b);
    near[b].add(a);
  }
  for (let pass = 0; pass < 7; pass++) {
    const old = aColor.slice();
    for (let i = 0; i < count; i++) {
      const w = smoothstep(22.6, 24, pos.getY(i)) * smoothstep(1.8, 3, Math.abs(pos.getX(i))) * smoothstep(-0.1, 0.3, nrm.getZ(i)) * 0.8;
      if (w <= 0 || !near[i].size) continue;
      for (let c = 0; c < 3; c++) {
        let m2 = 0;
        near[i].forEach((j) => m2 += old[j * 3 + c]);
        aColor[i * 3 + c] = lerp(old[i * 3 + c], m2 / near[i].size, w);
      }
    }
  }
  g.deleteAttribute("color");
  g.setAttribute("aColor", new THREE.BufferAttribute(aColor, 3));
  g.setAttribute("aComb", new THREE.BufferAttribute(aComb, 3));
  g.setAttribute("aFur", new THREE.BufferAttribute(aFur, 1));
  return g;
}
function headSurface(g) {
  const pos = g.attributes.position, index = g.index;
  const keep = [];
  for (let t = 0; t < index.count; t += 3) {
    const a = index.getX(t), b = index.getX(t + 1), c = index.getX(t + 2);
    const y = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3, z = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;
    if (y > 13 && z > 1) keep.push(a, b, c);
  }
  const sub = new THREE.BufferGeometry();
  sub.setAttribute("position", pos);
  sub.setIndex(keep);
  return new THREE.Mesh(sub, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
}
var pending = null;
function loadCat() {
  pending ??= (async () => {
    const gltf = await new GLTFLoader().loadAsync(URL);
    let skinned;
    gltf.scene.traverse((o) => {
      if (o.isSkinnedMesh) skinned = o;
    });
    if (!skinned) throw new Error("cat.glb has no skinned mesh");
    gltf.scene.updateMatrixWorld(true);
    const bones = {};
    for (const b of skinned.skeleton.bones) bones[b.name] = b;
    return {
      geometry: prepare(skinned.geometry),
      bindMatrix: skinned.bindMatrix.clone(),
      skeleton: skinned.skeleton,
      bones,
      headSurface: headSurface(skinned.geometry)
    };
  })();
  return pending;
}
function cloneRig(asset) {
  const map = /* @__PURE__ */ new Map();
  const copy = (src) => {
    const b = new THREE.Bone();
    b.name = src.name;
    b.position.copy(src.position);
    b.quaternion.copy(src.quaternion);
    b.scale.copy(src.scale);
    map.set(src, b);
    for (const c of src.children) if (c.isBone) b.add(copy(c));
    return b;
  };
  const root = copy(asset.bones.root);
  const list = asset.skeleton.bones.map((b) => map.get(b));
  const byName = {};
  for (const b of list) byName[b.name] = b;
  return { root, byName, skeleton: new THREE.Skeleton(list, asset.skeleton.boneInverses) };
}
var ray = new THREE.Raycaster();
var hits = [];
var known = new Map();
function hitHead(asset, from, dir) {
  const key = [...from, ...dir].map((x) => x.toFixed(4)).join();
  if (!known.has(key)) known.set(key, castHead(asset, from, dir));
  const k = known.get(key);
  return k && { point: k.point.clone(), normal: k.normal.clone() };
}
function castHead(asset, from, dir) {
  const head = asset.bones.head.getWorldPosition(new THREE.Vector3());
  ray.set(from.clone().add(head), dir.clone().normalize());
  hits.length = 0;
  asset.headSurface.raycast(ray, hits);
  if (!hits.length) return null;
  const hit = hits.reduce((a, b) => a.distance < b.distance ? a : b);
  return { point: hit.point.clone().sub(head), normal: hit.face.normal.clone() };
}
// Högsta punkten på huvudet rakt framifrån. Trianglarna sorteras i ett rutnät en gång, annars tar ansiktet 0,2 sekunder i starten
function framifran(asset, x, y) {
  const S = asset.headSurface;
  if (!asset.rutor) {
    S.updateWorldMatrix(true, false);
    const P = S.geometry.attributes.position, I = S.geometry.index, n = I ? I.count : P.count, R = asset.rutor = new Map(), v = new THREE.Vector3(), V = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) v.fromBufferAttribute(P, i).applyMatrix4(S.matrixWorld).toArray(V, i * 3);
    for (let i = 0; i < n; i += 3) {
      const t = [0, 1, 2].map((k) => (I ? I.getX(i + k) : i + k) * 3), X = t.map((k) => V[k]), Y = t.map((k) => V[k + 1]), T = [X[0], Y[0], V[t[0] + 2], X[1], Y[1], V[t[1] + 2], X[2], Y[2], V[t[2] + 2]];
      for (let a = Math.floor(Math.min(...X)); a <= Math.max(...X); a++) for (let b = Math.floor(Math.min(...Y)); b <= Math.max(...Y); b++) {
        const k = a + "," + b;
        R.has(k) ? R.get(k).push(T) : R.set(k, [T]);
      }
    }
  }
  let z = -Infinity;
  for (const [ax, ay, az, bx, by, bz, cx, cy, cz] of asset.rutor.get(Math.floor(x) + "," + Math.floor(y)) || []) {
    const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (d <= 1e-9) continue;
    const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d, w = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d;
    if (u >= 0 && w >= 0 && u + w <= 1) z = Math.max(z, u * az + w * bz + (1 - u - w) * cz);
  }
  return z;
}
function projectOntoHead(asset, x, y, lift) {
  const head = asset.bones.head.getWorldPosition(new THREE.Vector3());
  const h = framifran(asset, head.x + x, head.y + y);
  return [x, y, (h > -Infinity ? h : head.z + 6) - head.z + lift];
}

// cat/face.ts
var m4 = new THREE2.Matrix4();
var m4b = new THREE2.Matrix4();
var decalVertex = (
  /* glsl */
  `
varying vec2 vP;
void main() {
  vP = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`
);
var eyeVertex = (
  /* glsl */
  `
uniform float uR;
uniform float uRs;
varying vec2 vP;
varying vec3 vN;
varying vec3 vV;
varying vec3 vL;

void main() {
  vP = position.xy / uR;
  vN = normalize(position + vec3(0.0, 0.0, uRs));
  vec4 world = modelMatrix * vec4(position, 1.0);
  // View and light in the eye's own frame, for the iris parallax and the cornea highlight.
  mat3 toLocal = transpose(mat3(modelMatrix));
  vV = normalize(toLocal * (cameraPosition - world.xyz));
  vL = normalize(toLocal * vec3(0.35, 0.8, 0.5));
  gl_Position = projectionMatrix * viewMatrix * world;
}
`
);
var eyeFragment = (
  /* glsl */
  `
uniform float uOpen;
uniform float uSmile;
uniform vec2 uLook;
varying vec2 vP;
varying vec3 vN;
varying vec3 vV;
varying vec3 vL;
uniform vec3 uFaceLight;
void main() {
  vec2 p = vP;
  float aa = fwidth(p.y) * 1.2;
  float x = p.x;
  float dome = sqrt(max(1.0 - x * x, 0.0));
  float closed = uSmile * 0.42 * (1.0 - x * x) - 0.1;
  float top = mix(closed, dome, uOpen);
  float bottom = mix(closed, -dome, uOpen);
  float inside = smoothstep(-aa, aa, top - p.y) * smoothstep(-aa, aa, p.y - bottom) * smoothstep(-aa, aa, 1.0 - length(p));

  float weight = mix(0.085, 0.05, abs(x));
  float lid = (1.0 - smoothstep(weight - aa, weight + aa, abs(p.y - top))) * (1.0 - smoothstep(0.92, 1.0, abs(x)));
  lid *= 1.0 - smoothstep(0.8, 1.0, uOpen);

  // The iris sits a little behind the cornea, so it shifts against the view: depth.
  vec3 V = normalize(vV);
  vec2 parallax = V.xy / max(V.z, 0.35);
  vec2 q = p - uLook * 0.14 - parallax * 0.12;
  vec2 qp = p - uLook * 0.14 - parallax * 0.16; // the pupil sits deeper still
  float r = length(q);
  vec3 col = mix(vec3(0.1, 0.25, 0.47), vec3(0.24, 0.52, 0.83), smoothstep(0.86, 0.55, r));
  col = mix(col, vec3(0.6, 0.83, 0.98), smoothstep(0.1, -0.75, q.y) * smoothstep(0.5, 0.78, r) * 0.95);
  // Fine radial fibres in the iris.
  float fibres = sin(atan(q.y, q.x) * 23.0 + r * 9.0) * 0.5 + 0.5;
  col *= 1.0 - 0.07 * fibres * smoothstep(0.52, 0.62, r) * smoothstep(0.9, 0.7, r);
  col = mix(col, vec3(0.03, 0.04, 0.07), 1.0 - smoothstep(0.52 - aa, 0.52 + aa, length(qp)));
  // Shadow from the upper lid and a darker rim where the eye turns away.
  vec3 N = normalize(vN);
  col *= mix(1.0, 0.62, smoothstep(0.15, 0.95, p.y) * uOpen);
  col *= mix(0.78, 1.0, smoothstep(0.0, 0.55, dot(N, V)));
  col = mix(col, vec3(0.05, 0.04, 0.05), smoothstep(0.9 - aa, 0.9 + aa, length(p)));

  // Painted glints stay put like the sheet's; a soft cornea highlight moves with the light.
  vec2 g = p - uLook * 0.05;
  float glint = 1.0 - smoothstep(0.17 - aa, 0.17 + aa, length(g - vec2(-0.26, 0.34)));
  glint = max(glint, 1.0 - smoothstep(0.075 - aa, 0.075 + aa, length(g - vec2(0.3, -0.28))));
  float spec = pow(max(dot(reflect(-normalize(vL), N), V), 0.0), 24.0) * 0.35;
  col = mix(col, vec3(1.0), glint) + spec * (1.0 - glint);

  col = mix(col, vec3(0.1, 0.07, 0.07), lid);
  float alpha = max(inside, lid);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, 0.0), vec3(2.2)) * uFaceLight;
}
`
);
var muzzleFragment = (
  /* glsl */
  `
uniform float uOpen;
varying vec2 vP;
uniform vec3 uFaceLight;
void main() {
  vec2 p = vP;
  float aa = fwidth(p.y) * 1.2;
  float ax = abs(p.x);

  // The "w": two arcs meeting under the nose.
  float top = 0.1 - 0.13 * (1.0 - pow(abs(ax - 0.21) / 0.21, 2.0)) * step(ax, 0.42) + 0.5 * pow(max(ax - 0.42, 0.0), 2.0);
  float halfWidth = mix(0.42, 0.52, uOpen);
  float depth = uOpen * 0.5;
  float side = sqrt(max(1.0 - pow(ax / halfWidth, 2.0), 0.0));
  float bottom = top - depth * side;

  vec3 col = vec3(0.0);
  float alpha = 0.0;

  float mouth = smoothstep(-aa, aa, top - p.y) * smoothstep(-aa, aa, p.y - bottom) * step(ax, halfWidth);
  if (mouth > 0.0) {
    col = mix(vec3(0.37, 0.11, 0.17), vec3(0.5, 0.17, 0.22), smoothstep(top, bottom, p.y));
    float tongue = 1.0 - smoothstep(-aa, aa, length((p - vec2(0.0, bottom + 0.07)) / vec2(0.27, 0.06 + 0.17 * uOpen)) - 1.0);
    col = mix(col, vec3(0.96, 0.56, 0.65), tongue);
    float fang = smoothstep(-aa, aa, (0.075 - abs(ax - 0.27)) - (top - p.y) * 0.75);
    col = mix(col, vec3(1.0), fang * smoothstep(0.1, 0.3, uOpen));
    alpha = mouth;
  }

  float reach = 1.0 - smoothstep(halfWidth - 0.03, halfWidth + 0.01, ax);
  float line = (1.0 - smoothstep(0.02 - aa, 0.024 + aa, abs(p.y - top))) * reach;
  float rim = (1.0 - smoothstep(0.016 - aa, 0.02 + aa, abs(p.y - bottom))) * reach * smoothstep(0.04, 0.2, uOpen);
  float philtrum = (1.0 - smoothstep(0.012, 0.018 + aa, ax)) * step(0.1, p.y) * step(p.y, 0.27);
  float ink = max(max(line, rim), philtrum);
  col = mix(col, vec3(0.2, 0.1, 0.1), ink);
  alpha = max(alpha, ink);

  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, 0.0), vec3(2.2)) * uFaceLight;
}
`
);
var conformed = /* @__PURE__ */ new Map();
function conform(asset, cx, cy, half, lift) {
  const key = `${cx},${cy},${half}`;
  const cached = conformed.get(key);
  if (cached) return cached;
  const g = new THREE2.PlaneGeometry(half * 2, half * 2, 24, 24);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / half, v2 = pos.getY(i) / half;
    const [x, y, z] = projectOntoHead(asset, cx + u * half, cy + v2 * half, lift(Math.hypot(u, v2)));
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  conformed.set(key, g);
  return g;
}
var noseVertex = (
  /* glsl */
  `
attribute vec3 aUnit;
varying vec3 vUnit;
varying vec3 vN;
varying vec3 vV;
varying vec3 vL;

void main() {
  vUnit = aUnit;
  vec4 world = modelMatrix * vec4(position, 1.0);
  mat3 toLocal = transpose(mat3(modelMatrix));
  vN = normal;
  vV = normalize(toLocal * (cameraPosition - world.xyz));
  vL = normalize(toLocal * vec3(0.35, 0.8, 0.5));
  gl_Position = projectionMatrix * viewMatrix * world;
}
`
);
var noseFragment = (
  /* glsl */
  `
uniform vec3 uPink;
uniform float uFlare;
varying vec3 vUnit;
varying vec3 vN;
varying vec3 vV;
varying vec3 vL;
uniform vec3 uFaceLight;
void main() {
  vec3 N = normalize(vN), V = normalize(vV), L = normalize(vL);
  vec3 u = vUnit;

  // Soft wrap light; the top catches more, the underside falls into a deeper rose.
  float diff = clamp((dot(N, L) + 0.45) / 1.45, 0.0, 1.0);
  vec3 col = uPink * mix(0.8, 1.05, diff);
  col = mix(col, uPink * vec3(0.78, 0.6, 0.66), smoothstep(-0.1, -0.85, u.y) * 0.6);
  col = mix(col, uPink * 1.08, smoothstep(0.2, 0.9, u.y) * 0.5);

  // Nostrils: two commas low on the front, flaring a touch on a sniff.
  vec2 n = vec2(abs(u.x) - 0.36 - 0.03 * uFlare, u.y + 0.3);
  n = mat2(0.85, 0.53, -0.53, 0.85) * n;
  float nostril = 1.0 - smoothstep(0.0, 0.06, length(n / vec2(0.2 + 0.03 * uFlare, 0.085)) - 1.0);
  nostril *= smoothstep(0.1, 0.4, u.z);
  col = mix(col, vec3(0.42, 0.16, 0.22), nostril * 0.9);
  // A soft groove down the middle into the mouth line.
  col *= 1.0 - 0.18 * (1.0 - smoothstep(0.0, 0.07, abs(u.x))) * smoothstep(-0.2, -0.75, u.y);

  // Leather texture and a wet highlight.
  float grain = fract(sin(dot(floor(u * 38.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  col *= 0.97 + 0.04 * grain;
  float spec = pow(max(dot(reflect(-L, N), V), 0.0), 28.0);
  col += vec3(1.0, 0.96, 0.97) * spec * 0.55 * (1.0 - nostril);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  col *= 1.0 - 0.25 * rim;
  gl_FragColor = vec4(col, 1.0);
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, 0.0), vec3(2.2)) * uFaceLight;
}
`
);
function noseGeometry(width, height, depth) {
  const g = new THREE2.SphereGeometry(1, 40, 28);
  const pos = g.attributes.position;
  const unit = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    unit.set([x, y, z], i * 3);
    const t = (y + 1) / 2;
    const wide = 0.28 + 0.72 * Math.pow(t, 0.75);
    const top = y > 0 ? 1 - 0.12 * y * y : 1;
    const zz = z > 0 ? z * (0.85 + 0.15 * t) : z * 3;
    pos.setXYZ(i, x * wide * width, y * top * height, zz * depth);
  }
  g.setAttribute("aUnit", new THREE2.BufferAttribute(unit, 3));
  g.computeVertexNormals();
  return g;
}
var material = (fragmentShader2, uniforms) => new THREE2.ShaderMaterial({ vertexShader: decalVertex, fragmentShader: fragmentShader2, uniforms: { ...uniforms, uFaceLight: FACE }, transparent: true });
var EYE_R = 2.1;
var EYE_ARC = 0.62;
var EYE_RS = EYE_R / Math.sin(EYE_ARC);
var eyeCap = new THREE2.SphereGeometry(EYE_RS, 48, 16, 0, Math.PI * 2, 0, EYE_ARC).rotateX(Math.PI / 2).translate(0, 0, -EYE_RS);
function seatEye(asset, x, y) {
  const centre = hitHead(asset, new THREE2.Vector3(x, y, 30), new THREE2.Vector3(0, 0, -1));
  const forward = new THREE2.Vector3(Math.sign(x) * 0.22, 0.02, 1).normalize();
  const z = centre.normal.clone().lerp(forward, 0.7).normalize();
  const xAxis = new THREE2.Vector3(0, 1, 0).cross(z).normalize();
  const yAxis = z.clone().cross(xAxis);
  const rims = [];
  const sag = EYE_RS * (1 - Math.cos(EYE_ARC));
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2;
    const at = centre.point.clone().addScaledVector(xAxis, Math.cos(a) * EYE_R).addScaledVector(yAxis, Math.sin(a) * EYE_R);
    const hit = hitHead(asset, at.clone().addScaledVector(z, 10), z.clone().negate());
    if (hit) rims.push(hit.point.clone().sub(centre.point).dot(z));
  }
  rims.sort((a, b) => a - b);
  const rim = rims.length ? rims[rims.length >> 1] : 0;
  const apex = centre.point.clone().addScaledVector(z, Math.max(rim, 0) + sag * 0.6);
  return new THREE2.Matrix4().makeBasis(xAxis, yAxis, z).setPosition(apex);
}
var FACE = { value: new THREE2.Color(1, 1, 1) };
var whisk = new Map(), noseGeo = null;
var Face = class {
  eyeUniforms = { uOpen: { value: 1 }, uSmile: { value: 1 }, uLook: { value: new THREE2.Vector2() } };
  muzzleUniforms = { uOpen: { value: 0.5 } };
  noseFlare = { value: 0 };
  nose;
  noseRest;
  /** Placed on the smoothed-out eye and mouth sockets of the source model. */
  constructor(asset, head) {
    const eyeX = 3.15, eyeY = 0.83;
    const eyeMat = new THREE2.ShaderMaterial({
      vertexShader: eyeVertex,
      fragmentShader: eyeFragment,
      uniforms: { uFaceLight: FACE, ...this.eyeUniforms, uR: { value: EYE_R }, uRs: { value: EYE_RS } },
      transparent: true
    });
    for (const s of [-1, 1]) {
      const eye = new THREE2.Mesh(eyeCap, eyeMat);
      eye.matrixAutoUpdate = false;
      eye.matrix.copy(seatEye(asset, s * eyeX, eyeY));
      this.attach(head, eye);
    }
    const muzzle = new THREE2.Mesh(conform(asset, 0, -1.9, 4, () => 0.16), material(muzzleFragment, this.muzzleUniforms));
    this.attach(head, muzzle);
    const n = parseInt(PALETTE.pink.slice(1), 16);
    const noseMat = new THREE2.ShaderMaterial({
      vertexShader: noseVertex,
      fragmentShader: noseFragment,
      uniforms: { uFaceLight: FACE, uPink: { value: new THREE2.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255) }, uFlare: this.noseFlare }
    });
    const tip = hitHead(asset, new THREE2.Vector3(0, -0.42, 30), new THREE2.Vector3(0, 0, -1));
    const z = tip.normal.clone().lerp(new THREE2.Vector3(0, -0.15, 1).normalize(), 0.5).normalize();
    const x = new THREE2.Vector3(0, 1, 0).cross(z).normalize();
    this.noseRest = new THREE2.Matrix4().makeBasis(x, z.clone().cross(x), z).setPosition(tip.point.addScaledVector(z, 0.18));
    this.nose = new THREE2.Mesh(noseGeo ??= noseGeometry(1.05, 0.66, 0.5), noseMat);
    this.nose.matrixAutoUpdate = false;
    this.nose.matrix.copy(this.noseRest);
    this.nose.frustumCulled = false;
    head.add(this.nose);
    const hw = head.getWorldPosition(new THREE2.Vector3());
    const white = new THREE2.MeshBasicMaterial({ color: 16777215 });
    white.color = FACE.value;
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const hit = hitHead(asset, new THREE2.Vector3(s * (1.75 + i % 2 * 0.35), -1.15 - i * 0.28, 30), new THREE2.Vector3(0, 0, -1));
      if (!hit) continue;
      const len = 6.2 - i * 0.5, up = 0.22 - i * 0.17;
      const pts = [0, 0.33, 0.66, 1].map((t) => hit.point.clone().add(new THREE2.Vector3(s * len * t, up * len * t - 1.5 * t * t, -0.3 * len * t * t + 0.5 * t)));
      const wk = s + "," + i;
      if (whisk.has(wk)) {
        const w2 = new THREE2.Mesh(whisk.get(wk), white);
        w2.frustumCulled = false;
        head.add(w2);
        continue;
      }
      const g = new THREE2.TubeGeometry(new THREE2.CatmullRomCurve3(pts), 10, 0.05, 5);
      const at = g.attributes.position, c = new THREE2.Vector3(), curve = new THREE2.CatmullRomCurve3(pts);
      for (let k = 0; k <= 10; k++) {
        curve.getPointAt(k / 10, c);
        for (let j = 0; j <= 5; j++) {
          const q2 = k * 6 + j, r = 1.1 - k / 10;
          at.setXYZ(q2, c.x + (at.getX(q2) - c.x) * r, c.y + (at.getY(q2) - c.y) * r, c.z + (at.getZ(q2) - c.z) * r);
        }
      }
      whisk.set(wk, g);
      const w = new THREE2.Mesh(g, white);
      w.frustumCulled = false;
      head.add(w);
    }
    void hw;
  }
  /** Every few seconds a quick double sniff: the nose bobs up and the nostrils flare. */
  breathe(time) {
    const cycle = time % 5.3;
    const sniff = cycle < 0.5 ? Math.max(0, Math.sin(cycle * Math.PI * 4)) : 0;
    this.noseFlare.value = sniff;
    m4.makeTranslation(0, 0.05 * sniff, 0.02 * sniff).multiply(m4b.makeScale(1 + 0.04 * sniff, 1 - 0.03 * sniff, 1));
    this.nose.matrix.multiplyMatrices(this.noseRest, m4);
  }
  attach(head, mesh) {
    mesh.frustumCulled = false;
    mesh.renderOrder = 10;
    head.add(mesh);
  }
  set(open, smile, mouth, lookX, lookY) {
    this.eyeUniforms.uOpen.value = open;
    this.eyeUniforms.uSmile.value = smile;
    this.eyeUniforms.uLook.value.set(lookX, lookY);
    this.muzzleUniforms.uOpen.value = mouth;
  }
};

// cat/fur.ts
import * as THREE3 from "three";
var SHELLS = 22;
var DENSITY = 13.5;
var vertexShader = (
  /* glsl */
  `
#include <common>
#include <skinning_pars_vertex>

attribute vec3 aColor;
attribute vec3 aComb;
attribute float aFur;

uniform float uH;
uniform float uTime;
uniform vec3 uLag;
uniform vec4 uTouch;
uniform float uScale;

varying vec3 vBind;
varying vec3 vLit;
varying vec3 vAdd;
varying float vVar;
uniform vec3 uSunCol, uSunDir, uSky, uGround;
#ifdef ROOT
varying float vSole;
varying vec3 vLight;
varying float vSpec;
#endif

void main() {
  vec3 objectNormal = normal;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  vec3 transformed = position;
  #include <skinning_vertex>
  vec3 comb = (bindMatrixInverse * skinMatrix * bindMatrix * vec4(aComb, 0.0)).xyz;

  vec4 world = modelMatrix * vec4(transformed, 1.0);
  vec3 N = normalize(mat3(modelMatrix) * objectNormal);
  vec3 C = mat3(modelMatrix) * comb;

  float h = uH;
  float len = aFur;
  vec3 dir = normalize(N + C * (0.3 + 1.2 * h));
  dir.y -= 0.22 * h;
  dir += uLag * h * h;
  dir.x += sin(uTime * 1.7 + position.x * 0.35 + position.z * 0.3) * 0.07 * h * h;

  // Fur parts around the pointer while being petted.
  vec3 away = world.xyz - uTouch.xyz;
  float touch = exp(-dot(away, away) / 22.0) * uTouch.w;
  dir += normalize(away + vec3(0.0, 1e-3, 0.0)) * touch * 1.4 * h;
  len *= 1.0 - 0.3 * touch;

  world.xyz += dir * len * h * uScale;

  // Lit by the game's sun and sky in linear light: soft wrap, forward scatter through the coat, dark roots.
  vec3 V = normalize(cameraPosition - world.xyz);
  float depth = clamp(len * 0.9, 0.0, 1.0);
  float wrap = pow(clamp((dot(N, uSunDir) + 0.42) / 1.42, 0.0, 1.0), 1.35);
  float ao = mix(1.0, 0.30 + 0.70 * pow(h, 0.75), 0.35 + 0.55 * depth);
  vec3 amb = mix(uGround, uSky, 0.5 + 0.5 * N.y);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6) * h;
  float back = pow(max(dot(-V, uSunDir), 0.0), 3.0);
  float strand = pow(max(0.0, 1.0 - abs(dot(normalize(uSunDir + V), normalize(N + vec3(0.0, 0.35, 0.0))) - 0.82) * 5.0), 2.0) * h;
  vec3 light = amb * ao + uSunCol * (wrap * mix(ao, 1.0, 0.35) + rim * (0.30 + 1.6 * back));
  vBind = position;
  vLit = pow(aColor, vec3(2.2)) * light;
  vAdd = amb * rim * 0.16 + uSunCol * strand * 0.045 * depth;
  vVar = mix(0.10, 0.34, depth);
#ifdef ROOT
  vSole = normal.y;
  vLight = light;
  vSpec = pow(max(dot(N, normalize(uSunDir + V)), 0.0), 40.0) * 0.25;
#endif
  gl_Position = projectionMatrix * viewMatrix * world;
}
`
);
var fragmentShader = (
  /* glsl */
  `
uniform float uH;
uniform float uThick;
varying vec3 vBind;
varying vec3 vLit;
varying vec3 vAdd;
varying float vVar;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
vec3 hash3(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
#ifdef ROOT
uniform vec4 uPads[4];
uniform vec3 uPadColor;
uniform vec3 uSunCol;
varying float vSole;
varying vec3 vLight;
varying float vSpec;
float ellipse(vec2 p, vec2 c, vec2 r) {
  return length((p - c) / r) - 1.0;
}

/** Main pad and four toe beans on a sole, in sole-normalised space (toes toward +z). */
float pad(vec2 q) {
  float d = ellipse(vec2(abs(q.x), q.y), vec2(0.0, -0.28), vec2(0.5, 0.36));
  d = min(d, ellipse(vec2(abs(q.x), q.y), vec2(0.19, 0.38), vec2(0.15, 0.19)));
  d = min(d, ellipse(vec2(abs(q.x), q.y), vec2(0.52, 0.18), vec2(0.14, 0.17)));
  return d;
}

#endif

void main() {
  float h = uH;
#ifdef ROOT
  // Skin and the pink pads on the soles.
  float beans = 0.0;
  if (vBind.y < 0.9 && vSole < -0.4) {
    for (int i = 0; i < 4; i++) {
      vec2 q = (vBind.xz - uPads[i].xy) / uPads[i].zw;
      beans = max(beans, 1.0 - smoothstep(-0.06, 0.06, pad(q)));
    }
  }
  float rnd = hash(floor(vBind * ${DENSITY.toFixed(2)}));
  vec3 col = vLit * (1.0 + (rnd - 0.5) * vVar) + vAdd;
  gl_FragColor = vec4(mix(col, pow(uPadColor, vec3(2.2)) * vLight + uSunCol * vSpec, beans), 1.0);
#else
  // Strands lean into clumps as they rise, which gives the sheet's tufted look.
  vec3 clumpCell = floor(vBind * 0.55);
  vec3 clumpCentre = (clumpCell + 0.5 + (hash3(clumpCell) - 0.5) * 0.7) / 0.55;
  vec3 q = (vBind + (clumpCentre - vBind) * h * 0.34) * ${DENSITY.toFixed(2)};
  vec3 id = floor(q);
  float rnd = hash(id);
  float t = h / mix(0.45, 1.0, rnd);
  if (t > 1.0) discard;
  // Each strand leans its own way and tapers to a point, so long fur reads as hair.
  vec3 f = fract(q) - 0.5 - (hash3(id) - 0.5) * h * 0.55;
  float w = (0.62 * pow(1.0 - t, 0.7) + 0.04) * uThick;
  if (dot(f, f) > w * w) discard;
  gl_FragColor = vec4(vLit * (1.0 + (rnd - 0.5) * vVar) + vAdd, 1.0);
#endif
}
`
);
var LIGHT = {
  uSunCol: { value: new THREE3.Color(1.3, 1.1, 0.85) },
  uSunDir: { value: new THREE3.Vector3(0.5, 0.7, 0.5).normalize() },
  uSky: { value: new THREE3.Color(0.55, 0.65, 0.8) },
  uGround: { value: new THREE3.Color(0.2, 0.19, 0.15) }
};
// Kort päls behöver få lager och lång päls många. För varje antal lager S görs en lista per lager med bara de trianglar som behövs där.
var levels = new WeakMap();
function furLevel(geometry, S) {
  let byS = levels.get(geometry);
  if (!byS) levels.set(geometry, byS = {});
  if (byS[S]) return byS[S];
  const ix = geometry.index.array, L = geometry.attributes.aFur.array, P = geometry.attributes.position, N = geometry.attributes.normal, out = Array.from({ length: S }, () => []);
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t], b = ix[t + 1], c = ix[t + 2], len = Math.max(L[a], L[b], L[c]);
    out[0].push(a, b, c);
    if ([a, b, c].every((i) => P.getY(i) < 0.9 && N.getY(i) < -0.4)) continue;
    const K = Math.max(3, Math.min(S, Math.ceil(2 + S * len / 1.5)));
    for (let k = 1; k < K; k++) out[Math.round(k * (S - 1) / (K - 1))].push(a, b, c);
  }
  return byS[S] = out.map((list, i) => {
    if (!i) return geometry;
    const g = new THREE3.BufferGeometry();
    for (const n in geometry.attributes) g.setAttribute(n, geometry.attributes[n]);
    g.setIndex(list);
    g.boundingSphere = geometry.boundingSphere;
    return g;
  });
}
var furMats = null;
function furMaterials() {
  if (furMats) return furMats;
  const pads = { value: PADS.map(([x, z, w, l]) => new THREE3.Vector4(x, z, w, l)) };
  const n = parseInt(PALETTE.pink.slice(1), 16);
  const padColor = { value: new THREE3.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255) };
  return furMats = Array.from({ length: SHELLS }, (_, i) => new THREE3.ShaderMaterial({
    defines: i ? {} : { ROOT: 1 },
    vertexShader,
    fragmentShader,
    uniforms: { ...LIGHT, uTime: { value: 0 }, uScale: { value: 1 }, uLag: { value: null }, uTouch: { value: null }, uPads: pads, uPadColor: padColor, uThick: { value: 1 }, uH: { value: 0 } }
  }));
}
var Fur = class {
  group = new THREE3.Group();
  uniforms = {
    ...LIGHT,
    uTime: { value: 0 },
    uScale: { value: 1 },
    uLag: { value: new THREE3.Vector3() },
    uTouch: { value: new THREE3.Vector4(0, 0, 0, 0) }
  };
  meshes = [];
  constructor(geometry, skeleton, bindMatrix) {
    this.geometry = geometry;
    this.thick = 1;
    this.levels = 2;
    const mats = furMaterials();
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    const klot = geometry.boundingSphere.clone();
    klot.radius *= 1.8;
    for (let i = 0; i < SHELLS; i++) {
      const material2 = mats[i];
      const mesh = new THREE3.SkinnedMesh(geometry, material2);
      // klotet rymmer katten i alla ställningar. Är den utanför bilden ritas den inte alls
      mesh.boundingSphere = klot;
      mesh.castShadow = false;
      // ytterst först: det som ligger bakom slipper då räknas ut
      mesh.renderOrder = -1 - i;
      // alla katter delar material, så att en ny katt i menyn inte kostar något. Varje katts egna värden sätts när den ritas
      mesh.onBeforeRender = (r, s, cam) => {
        if (!i) this.avstand(r, cam);
        const u = material2.uniforms, v = this.uniforms;
        for (const n of ["uTime", "uScale", "uLag", "uTouch"]) u[n].value = v[n].value;
        u.uThick.value = this.thick;
        u.uH.value = i / (this.levels - 1);
        material2.uniformsNeedUpdate = true;
      };
      mesh.bind(skeleton, bindMatrix);
      this.meshes.push(mesh);
      this.group.add(mesh);
    }
  }
  /** Antal lager. Färre lager får tjockare strån, så att pälsen ser lika tät ut. */
  setQuality(S) {
    this.bas = S = Math.min(S, SHELLS);
    for (const n of [5, 3]) if (n < S) furLevel(this.geometry, n);
    this.lager(S);
  }
  /** På håll är hela pälsen ett par bildpunkter tjock, och då räcker färre lager. Körs när det innersta lagret ritas, som är sist, och gäller från nästa bild. Är det flera vyer gäller den närmaste */
  avstand(r, cam) {
    const m = this.meshes[0].matrixWorld.elements, c = cam.matrixWorld.elements, f = r.info.render.frame;
    const px = 1.5 * Math.hypot(m[0], m[1], m[2]) * r.getContext().drawingBufferHeight * cam.projectionMatrix.elements[5] / 2 / Math.max(.1, Math.hypot(m[12] - c[12], m[13] - c[13], m[14] - c[14]));
    if (f !== this.ruta) {
      const p = this.px, n = this.levels, g = n < 4 ? 1.15 : 1, h = n < 6 ? 1.15 : 1;
      if (p !== undefined) this.lager(Math.min(this.bas, p < 1.1 * g ? 3 : p < 2.4 * h ? 5 : SHELLS));
      this.ruta = f;
      this.px = px;
    } else if (px > this.px) this.px = px;
  }
  lager(S) {
    if (S === this.levels && this.klar) return;
    this.klar = true;
    const g = furLevel(this.geometry, S);
    this.levels = S;
    this.thick = Math.min(1.3, Math.pow(20 / S, 0.28));
    this.meshes.forEach((m2, i) => {
      m2.visible = i < S;
      if (i < S) m2.geometry = g[i];
    });
  }
};

// cat/poses.ts
var stand = {
  hipsY: 0,
  hipsZ: 0,
  hipsX: 0,
  spineX: 0,
  chestX: 0,
  neckX: 0,
  neckY: 0,
  headX: 0,
  headY: 0,
  headZ: 0,
  fFootY: 0,
  fFootZ: 0,
  bFootY: 0,
  bFootZ: 0,
  fPawX: 0,
  bPawX: 0,
  bSplay: 0,
  tailX: 0.5,
  tailY: 0,
  tailCurlX: 0.03,
  tailCurlY: 0,
  earX: 0,
  earZ: 0,
  eyes: 1,
  smile: 1,
  mouth: 0
};
var sit = {
  ...stand,
  hipsY: -4.3,
  hipsZ: 2.2,
  hipsX: -0.9,
  spineX: 0.4,
  chestX: 0.25,
  neckX: 0.34,
  headX: -0.06,
  fFootZ: 0.2,
  bFootY: 1.6,
  bFootZ: 11.4,
  bPawX: -1.57,
  bSplay: 0.14,
  // Laid on the floor along the left side, tip forward.
  tailX: -0.05,
  tailY: -1.5,
  tailCurlX: 0,
  tailCurlY: -0.28
};
var lie = {
  ...stand,
  hipsY: -5.1,
  hipsZ: 0.5,
  hipsX: 0.02,
  neckX: -0.06,
  fFootZ: 5.5,
  bFootZ: 3.5,
  tailX: 0.02,
  tailY: -1,
  tailCurlX: -0.02,
  tailCurlY: -0.1
};
var POSES = {
  stand,
  sit,
  lie,
  happy: { ...stand, neckX: -0.14, tailX: 1, tailCurlX: 0.14, earX: 0.2 },
  sleep: { ...lie, hipsY: -5.4, neckX: 0.52, headZ: 0.1, eyes: 0, smile: -0.55, mouth: 0, earX: -0.14, earZ: 0.1 }
};
var STIFFNESS = {
  tailX: 26,
  tailY: 26,
  tailCurlX: 22,
  tailCurlY: 22,
  earX: 130,
  earZ: 130,
  eyes: 180,
  smile: 180,
  mouth: 160,
  neckX: 75,
  neckY: 75,
  headX: 75,
  headY: 75,
  headZ: 75
};

// cat/Cat.ts
var STRIDE = 2.5;
var LIFT = 1.5;
var LEGS = [
  { side: "L", end: "b", phase: 0 },
  { side: "L", end: "f", phase: 0.25 },
  { side: "R", end: "b", phase: 0.5 },
  { side: "R", end: "f", phase: 0.75 }
];
var REST_MOTION = {
  time: 0,
  gait: 0,
  walk: 0,
  blink: 1,
  earTwitch: 0,
  tailWag: 0,
  talk: 0,
  purr: 0,
  lookX: 0,
  lookY: 0
};
var v = new THREE4.Vector3();
var m = new THREE4.Matrix4();
var q = new THREE4.Quaternion();
var e = new THREE4.Euler();
var X_AXIS = new THREE4.Vector3(1, 0, 0);
var Cat = class {
  group = new THREE4.Group();
  bones;
  fur;
  face;
  /** Per-leg offsets on top of the pose (y, z, sideways angle), for standing on the hind legs and dancing. */
  limb = { fL: [0, 0, 0], fR: [0, 0, 0], bL: [0, 0, 0], bR: [0, 0, 0] };
  /** Set to steer the front legs directly as arms: [lift, spread, elbow, paw] per side. Null = feet on the ground by IK. */
  arms = null;
  /** Moves the neck in the chest's frame, so the chin clears the chest when he stands upright. */
  neckShift = new THREE4.Vector3();
  neckRest;
  current = { ...POSES.stand };
  velocity = { ...POSES.stand };
  tail = [];
  rootBone;
  legRest = /* @__PURE__ */ new Map();
  lastRoot = new THREE4.Vector3();
  lastYaw = 0;
  yawRate = 0;
  hipsRest;
  chestRest;
  constructor(asset) {
    const { root, byName, skeleton } = cloneRig(asset);
    this.bones = byName;
    this.rootBone = root;
    this.hipsRest = byName.hips.position.clone();
    this.chestRest = byName.chest.position.clone();
    this.neckRest = byName.neck.position.clone();
    this.group.add(this.rootBone);
    this.group.updateMatrixWorld(true);
    this.fur = new Fur(asset.geometry, skeleton, asset.bindMatrix);
    this.group.add(this.fur.group);
    this.face = new Face(asset, byName.head);
    for (const { side, end } of LEGS) {
      const lo = byName[`${end}Lo${side}`], paw = byName[`${end}Paw${side}`];
      this.legRest.set(`${end}${side}`, {
        foot: paw.getWorldPosition(new THREE4.Vector3()),
        a: lo.position.clone(),
        b: paw.position.clone()
      });
    }
    for (let i = 0; i < TAIL_BONES; i++) this.tail.push({ x: 0, y: 0, vx: 0, vy: 0 });
    for (const k of Object.keys(this.velocity)) this.velocity[k] = 0;
  }
  get root() {
    return this.rootBone;
  }
  /** Jumps straight to a pose (used for the sheet's stills). */
  snap(name, overrides = {}) {
    Object.assign(this.current, POSES[name], overrides);
    for (const k of Object.keys(this.velocity)) this.velocity[k] = 0;
    const p = this.current;
    this.tail.forEach((s) => {
      s.x = s.y = s.vx = s.vy = 0;
    });
    this.setTailTargets(p, REST_MOTION, 0, true);
  }
  /** Springs the pose toward `target`. Slight underdamping gives settle without keyframes. */
  blend(target, dt) {
    for (const key of Object.keys(target)) {
      const k = STIFFNESS[key] ?? 62;
      const c = 2 * Math.sqrt(k) * 0.82;
      this.velocity[key] += (k * (target[key] - this.current[key]) - c * this.velocity[key]) * dt;
      this.current[key] += this.velocity[key] * dt;
    }
  }
  setTailTargets(p, motion, dt, instant = false) {
    const { time, tailWag, walk, gait } = motion;
    this.tail.forEach((seg, i) => {
      const wave = Math.sin(time * 1.5 - i * 0.55) * 0.05 * (1 + i * 0.5);
      const wag = Math.sin(time * 8 - i * 0.7) * 0.11 * tailWag * (1 + i * 0.35);
      const along = i / (TAIL_BONES - 1);
      const sway = Math.sin(gait * Math.PI * 2 - i * 0.65) * 0.09 * (0.6 + i * 0.25) * walk;
      const bob = Math.sin(gait * Math.PI * 4 - 0.8 - i * 0.6) * 0.09 * walk;
      const flutter = Math.sin(time * 3.1 - i * 0.8) * 0.035 * along * walk;
      const carry = (i >= 3 ? 0.1 : -0.04) * walk;
      const turn = clamp(-this.yawRate * 0.08, -0.25, 0.25) * along;
      const tx = (i === 0 ? p.tailX - TAIL_TILT : p.tailCurlX) + bob + carry;
      const ty = (i === 0 ? p.tailY : p.tailCurlY) + wave + wag + sway + flutter + turn;
      if (instant) {
        seg.x = tx;
        seg.y = ty;
        return;
      }
      const k = 70 - i * 7, c = 2 * Math.sqrt(k) * 0.45;
      seg.vx += (k * (tx - seg.x) - c * seg.vx) * dt;
      seg.vy += (k * (ty - seg.y) - c * seg.vy) * dt;
      seg.x += seg.vx * dt;
      seg.y += seg.vy * dt;
    });
  }
  /** Writes the current pose and motion layers into the skeleton. */
  apply(motion, dt = 0) {
    const p = this.current, b = this.bones;
    const { time, walk, gait, talk, purr } = motion;
    const cycle = gait * Math.PI * 2;
    const breath = Math.sin(time * 2.1);
    const bob = Math.abs(Math.sin(cycle)) * 0.45 * walk;
    const rest = (name) => this.legRest.get(name);
    b.hips.position.set(0, this.hipsRest.y + p.hipsY + bob, this.hipsRest.z + p.hipsZ);
    b.hips.rotation.set(p.hipsX + Math.sin(cycle) * 0.025 * walk, 0, Math.sin(cycle * 0.5) * 0.05 * walk);
    b.spine.rotation.set(p.spineX, Math.sin(cycle * 0.5) * 0.06 * walk, 0);
    b.chest.rotation.set(p.chestX + breath * 0.012, -Math.sin(cycle * 0.5) * 0.06 * walk, -Math.sin(cycle * 0.5) * 0.05 * walk);
    b.chest.scale.setScalar(1 + breath * 8e-3);
    b.neck.position.copy(this.neckRest).add(this.neckShift);
    b.neck.rotation.set(p.neckX * 0.5 + Math.sin(cycle) * 0.03 * walk, p.neckY * 0.45, 0, "YXZ");
    b.head.rotation.set(
      p.neckX * 0.5 + p.headX + Math.sin(time * 13) * 0.05 * talk + Math.sin(cycle + 0.5) * 0.03 * walk,
      p.neckY * 0.55 + p.headY,
      p.headZ,
      "YXZ"
    );
    b.chest.position.y = this.chestRest.y + Math.sin(time * 60) * 0.035 * purr;
    b.earL.rotation.set(p.earX + motion.earTwitch * 0.4, 0, -p.earZ);
    b.earR.rotation.set(p.earX + motion.earTwitch, 0, p.earZ);
    for (let i = 0; i < TAIL_BONES; i++) {
      b[`tail${i}`].rotation.set(this.tail[i].x, this.tail[i].y, 0, "YXZ");
    }
    e.set(this.tail[0].x, this.tail[0].y, 0, "YXZ");
    b.tail0.quaternion.setFromAxisAngle(X_AXIS, -b.hips.rotation.x).multiply(q.setFromEuler(e));
    if (dt > 0) {
      const yaw = this.rootBone.rotation.y;
      this.yawRate += ((yaw - this.lastYaw) / dt - this.yawRate) * Math.min(1, dt * 8);
      this.lastYaw = yaw;
    }
    this.setTailTargets(p, motion, dt);
    this.group.updateMatrixWorld(true);
    for (const leg of LEGS) {
      const front = leg.end === "f";
      const local = (gait + leg.phase) % 1;
      const stance = local < 0.62;
      const s = stance ? 1 - local / 0.62 * 2 : (local - 0.62) / 0.38 * 2 - 1;
      const swingEase = stance ? s : Math.sin(((local - 0.62) / 0.38 - 0.5) * Math.PI);
      const lift = stance ? 0 : Math.sin((local - 0.62) / 0.38 * Math.PI) * LIFT;
      const y = (front ? p.fFootY : p.bFootY) + lift * walk;
      const z = (front ? p.fFootZ : p.bFootZ) + swingEase * STRIDE * walk;
      const o = this.limb[`${leg.end}${leg.side}`];
      this.solveLeg(`${leg.end}${leg.side}`, front, y + o[0], z + o[1], front ? p.fPawX : p.bPawX, rest);
    }
    if (this.arms) for (const side of ["L", "R"]) {
      const [lift, spread, elbow, pawX] = this.arms[side], d = side === "L" ? 1 : -1;
      const up = b[`fUp${side}`], lo = b[`fLo${side}`], paw = b[`fPaw${side}`], r = rest(`f${side}`);
      up.rotation.set(-lift, 0, d * spread);
      lo.rotation.set(-elbow, 0, 0);
      lo.position.copy(r.a);
      paw.rotation.set(-pawX, 0, 0);
      paw.position.copy(r.b);
    }
    this.face.set(
      clamp(p.eyes * motion.blink, 0, 1),
      p.smile,
      // Syllables: the mouth opens and shuts in uneven beats while talking.
      clamp(p.mouth + Math.abs(Math.sin(time * 9) * (0.75 + 0.25 * Math.sin(time * 3.7))) * 0.85 * talk, 0, 1),
      motion.lookX,
      motion.lookY
    );
    this.face.breathe(time);
    this.fur.uniforms.uTime.value = time;
    if (dt > 0) {
      const worldPos = this.rootBone.getWorldPosition(v);
      const vx = (worldPos.x - this.lastRoot.x) / dt;
      this.lastRoot.copy(worldPos);
      const lag = this.fur.uniforms.uLag.value;
      lag.x += (clamp(-vx * 0.04, -0.3, 0.3) - lag.x) * Math.min(1, dt * 6);
      lag.y += (clamp(-this.velocity.hipsY * 0.04, -0.4, 0.4) - lag.y) * Math.min(1, dt * 6);
    }
    this.group.updateMatrixWorld(true);
  }
  /** Two-bone IK in the leg's sagittal plane, keeping the paw flat on the floor. */
  solveLeg(name, front, footY, footZ, pawX, rest) {
    const b = this.bones;
    const side = name[1];
    const up = b[`${name[0]}Up${side}`], lo = b[`${name[0]}Lo${side}`], paw = b[`${name[0]}Paw${side}`];
    const r = rest(name);
    const parent = up.parent;
    v.set(r.foot.x, r.foot.y + footY, r.foot.z + footZ);
    this.rootBone.localToWorld(v);
    parent.worldToLocal(v);
    const dy = v.y - up.position.y, dz = v.z - up.position.z;
    const l1 = r.a.length(), l2 = r.b.length();
    const dist = Math.hypot(dy, dz);
    const reach = l1 + l2 - 0.02;
    const stretch = clamp(dist / reach, 1, 1.3);
    const d = clamp(dist, Math.abs(l1 - l2) + 0.05, reach * stretch);
    const L1 = l1 * stretch, L2 = l2 * stretch;
    const bendSign = front ? 1 : -1;
    const A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const target = Math.atan2(dz, dy);
    const upperDir = target + bendSign * A;
    const alpha = upperDir - Math.atan2(r.a.z, r.a.y);
    const ey = Math.cos(upperDir) * L1, ez = Math.sin(upperDir) * L1;
    const lowerDir = Math.atan2(dz - ez, dy - ey);
    const beta = lowerDir - upperDir - (Math.atan2(r.b.z, r.b.y) - Math.atan2(r.a.z, r.a.y));
    up.rotation.x = alpha;
    lo.rotation.x = beta;
    lo.position.copy(r.a).multiplyScalar(stretch);
    paw.position.copy(r.b).multiplyScalar(stretch);
    const p = this.current;
    const parentPitch = front ? p.hipsX + p.spineX + p.chestX : p.hipsX;
    paw.rotation.x = -(parentPitch + alpha + beta) + pawX;
    up.rotation.z = (side === "L" ? 1 : -1) * ((front ? 0 : p.bSplay) + this.limb[name][2]);
  }
  /** Bone world positions used for hit-testing and the ground shadow. */
  worldOf(name, target = new THREE4.Vector3()) {
    this.bones[name].updateWorldMatrix(true, false);
    return target.setFromMatrixPosition(m.copy(this.bones[name].matrixWorld));
  }
};
export {
  Cat,
  FACE,
  LIGHT,
  POSES,
  REST_MOTION,
  SHELLS,
  loadCat
};
