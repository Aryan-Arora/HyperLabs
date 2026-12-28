/*
  Sculpts the chess knight and writes public/models/knight.glb.

    npm run models

  The horse is an original signed-distance-field sculpt: a handful of tapered, laterally squashed limbs that are
  smoothly blended, then carved (eye, nostril, mouth, neck crease) and combed (mane). It is polygonised with
  surface nets, simplified, and given exact normals from the field. Two lighting terms are baked per vertex:
  COLOR_0.r = ambient occlusion, COLOR_0.g = how thin the glass is (drives the ruby glow in the shader).

  Sculpting units are the pixels of one square panel in services-still.png (x right, y down, z to the viewer),
  so a point can be read straight off the reference. One model unit = 100 of them.
*/
import { mkdirSync, writeFileSync } from 'node:fs';
import { MeshoptSimplifier } from 'meshoptimizer';

type V3 = [number, number, number];
/** x, y, in-plane radius, sideways radius, z offset */
type Bone = [x: number, y: number, r: number, w: number, z?: number];

const STEP = 1.7;
const MIN: V3 = [170, 48, -104];
const MAX: V3 = [548, 470, 104];
const FLOOR = 459;
const TARGET_TRIANGLES = 52_000;
/** The base is centred on this column; the sculpt sits on y = 458. */
const ORIGIN: V3 = [352, 645, 0];

const { min, max, sqrt, abs, sin, PI } = Math;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smooth union and subtraction (quadratic polynomial). */
const join = (a: number, b: number, k: number) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
const carve = (a: number, b: number, k: number) => -join(-a, b, k);

/** Catmull-Rom through the bones, so limbs bend instead of kinking. */
function smoothBones(bones: Bone[], per = 7): Required<Bone>[] {
  const out: Required<Bone>[] = [];
  const at = (i: number) => bones[clamp(i, 0, bones.length - 1)]!;
  for (let i = 0; i < bones.length - 1; i++) {
    for (let j = 0; j < per; j++) {
      const t = j / per;
      out.push([0, 1, 2, 3, 4].map((c) => {
        const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)].map((b) => b[c] ?? 0) as [number, number, number, number];
        return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3);
      }) as Required<Bone>);
    }
  }
  const last = at(bones.length - 1);
  out.push([last[0], last[1], last[2], last[3], last[4] ?? 0]);
  return out;
}

interface Limb { d: number; s: number; t: number }
const hit: Limb = { d: 0, s: 0, t: 0 };

/** Distance to a tapered limb with an elliptical section. Also reports how far along (s) and across (t) we are. */
function limb(bones: Required<Bone>[], x: number, y: number, z: number): Limb {
  let best = Infinity;
  let run = 0;
  for (let i = 0; i < bones.length - 1; i++) {
    const a = bones[i]!;
    const b = bones[i + 1]!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len2 = dx * dx + dy * dy || 1e-6;
    const len = sqrt(len2);
    const h = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / len2);
    const r = mix(a[2], b[2], h);
    const w = mix(a[3], b[3], h);
    const px = x - a[0] - dx * h;
    const py = y - a[1] - dy * h;
    const pz = ((z - mix(a[4], b[4], h)) * r) / w;
    const d = (sqrt(px * px + py * py + pz * pz) - r) * min(1, w / r + 0.25);
    if (d < best) {
      best = d;
      hit.s = run + len * h;
      hit.t = (px * dy - py * dx) / len / r;
    }
    run += len;
  }
  hit.d = best;
  return hit;
}

const ellipsoid = (x: number, y: number, z: number, c: V3, r: V3, tilt = 0) => {
  const cos = Math.cos(tilt);
  const s = sin(tilt);
  const dx = x - c[0];
  const dy = y - c[1];
  const ex = (dx * cos + dy * s) / r[0];
  const ey = (-dx * s + dy * cos) / r[1];
  const ez = (z - c[2]) / r[2];
  return (sqrt(ex * ex + ey * ey + ez * ez) - 1) * min(r[0], r[1], r[2]);
};

const NECK = smoothBones([
  [340, 462, 119, 98], [341, 430, 116, 94], [352, 384, 101, 80], [379, 332, 80, 63],
  [403, 282, 68, 52], [411, 230, 61, 45], [398, 182, 56, 40], [366, 142, 46, 35],
]);
const SKULL = smoothBones([
  [352, 134, 38, 33], [322, 152, 45, 35], [286, 194, 36, 27], [244, 233, 28, 20], [215, 259, 25, 19], [206, 277, 24, 21],
]);
const JAW = smoothBones([[322, 222, 38, 27], [286, 238, 28, 19], [252, 262, 18, 13], [230, 290, 18, 15]]);
const CREST = smoothBones([
  [362, 101, 17, 20], [398, 108, 24, 25], [440, 126, 28, 27], [474, 164, 31, 28], [494, 216, 33, 28], [498, 272, 32, 27],
  [488, 330, 30, 25], [472, 384, 24, 22], [462, 424, 17, 18], [467, 447, 14, 15],
], 9);
const FORELOCK = smoothBones([[348, 100, 13, 12], [312, 112, 12, 10], [290, 132, 7, 7], [281, 150, 2, 3]]);
const EAR = smoothBones([[329, 56, 3, 3, 40], [335, 76, 10, 7, 37], [345, 99, 17, 10, 32], [356, 126, 20, 14, 22]]);
const EAR_HOLLOW = smoothBones([[328, 70, 2, 2, 45], [332, 90, 7, 5, 43], [340, 111, 8, 6, 39]]);
const BROW = smoothBones([[276, 170, 3, 4, 29], [288, 158, 4.5, 5, 32], [304, 155, 5, 5, 34.5], [321, 163, 3, 4, 35]]);
const LID_TOP = smoothBones([[281, 177, 2, 2, 28.5], [289, 167, 2.6, 3, 32], [301, 165, 2.6, 3, 34], [313, 173, 2, 2, 34]]);
const LID_LOW = smoothBones([[281, 177, 2, 2, 28.5], [291, 185, 2.3, 3, 31], [303, 185, 2.3, 3, 33], [313, 175, 2, 2, 34]]);
const CHEEKBONE = smoothBones([[318, 192, 4, 5, 35], [290, 208, 5, 5, 28], [262, 226, 3, 4, 21]]);
/** Creases are pressed in as lines on the profile, whatever the depth of the surface there: x, y, width, (unused). */
const MOUTH = smoothBones([[206, 299, 1, 1], [223, 290, 1, 1], [246, 277, 1, 1]]);
const THROAT = smoothBones([[384, 256, 1, 1], [344, 316, 1, 1], [298, 362, 1, 1], [266, 410, 1, 1], [256, 466, 1, 1]]);
const JOWL = smoothBones([[376, 128, 1, 1], [392, 176, 1, 1], [386, 226, 1, 1], [352, 262, 1, 1]]);
const crease = (line: Required<Bone>[], x: number, y: number, width: number) => {
  const d = limb(line, x, y, 0).d + 1;
  return Math.exp(-((d / width) ** 2));
};

function field(x: number, y: number, zSigned: number): number {
  const z = abs(zSigned);

  let neck = limb(NECK, x, y, z).d;
  // Two long muscles: a crease down the throat, and the shoulder behind it.
  neck += 5.5 * crease(THROAT, x, y, 5) + 3 * crease(JOWL, x, y, 6);

  let head = limb(SKULL, x, y, z).d;
  head = join(head, limb(JAW, x, y, z).d, 12);
  head = join(head, ellipsoid(x, y, z, [341, 206, 0], [51, 56, 43]), 14);
  head = join(head, limb(CHEEKBONE, x, y, z).d, 12);
  head = join(head, ellipsoid(x, y, z, [203, 262, 15], [17, 19, 10], 0.3), 8);
  head = carve(head, ellipsoid(x, y, z, [199, 259, 25], [8, 11.5, 8], 0.35), 5);
  head += 5 * crease(MOUTH, x, y, 2.6);
  head = carve(head, ellipsoid(x, y, z, [297, 175, 38], [17, 11, 9], -0.1), 9);
  head = join(head, limb(BROW, x, y, z).d, 7);
  head = join(head, ellipsoid(x, y, z, [297.5, 175.5, 24], [10.5, 9, 9.5]), 1.5);
  head = join(head, limb(LID_TOP, x, y, z).d, 2.5);
  head = join(head, limb(LID_LOW, x, y, z).d, 2.5);

  let ear = limb(EAR, x, y, z).d;
  ear = carve(ear, limb(EAR_HOLLOW, x, y, z).d, 3);
  head = join(head, ear, 7);
  const lock = limb(FORELOCK, x, y, z);
  head = join(head, lock.d + 2.2 * (1 - abs(sin(lock.t * 3.4))), 3);

  let d = join(neck, head, 5);

  // Mane: locks sweep back from the crest. Rounded tops, sharp valleys.
  const mane = limb(CREST, x, y, z);
  if (mane.d < 14) {
    const phase = (mane.s - mane.t * 46 + (z / 28) * 20) / 38;
    const lockShape = sqrt(sin(phase * PI) ** 2 + 0.05) - 0.03;
    const strand = 0.5 + 0.5 * Math.cos(phase * PI * 6);
    const fade = clamp((mane.s + 6) / 40) * clamp((490 - mane.s) / 60, 0.35, 1);
    d = join(d, mane.d + fade * (10.5 * (1 - lockShape) + 0.7 * (1 - strand)), 2.5);
  } else {
    d = join(d, mane.d, 2.5);
  }

  // Sit flat on the collar, with a softened edge.
  return -join(-d, FLOOR - y, 7);
}

/* ---------- surface nets ---------- */

const N = [0, 1, 2].map((i) => Math.ceil((MAX[i]! - MIN[i]!) / STEP) + 1) as V3;
const grid = new Float32Array(N[0] * N[1] * N[2]);
const index = (i: number, j: number, k: number) => i + N[0] * (j + N[1] * k);
// Blocks whose centre is far from the surface get one sample; only the shell is evaluated at full resolution.
const BLOCK = 6;
const FAR = BLOCK * STEP * 2.6;
const blockCentre = (n: number) => n + BLOCK / 2;
for (let k = 0; k < N[2]; k += BLOCK) for (let j = 0; j < N[1]; j += BLOCK) for (let i = 0; i < N[0]; i += BLOCK) {
  const middle = field(MIN[0] + blockCentre(i) * STEP, MIN[1] + blockCentre(j) * STEP, MIN[2] + blockCentre(k) * STEP);
  const near = abs(middle) < FAR;
  for (let c = k; c < min(k + BLOCK, N[2]); c++) for (let b = j; b < min(j + BLOCK, N[1]); b++) for (let a = i; a < min(i + BLOCK, N[0]); a++) {
    grid[index(a, b, c)] = near ? field(MIN[0] + a * STEP, MIN[1] + b * STEP, MIN[2] + c * STEP) : middle;
  }
}

const cell = new Int32Array(grid.length).fill(-1);
const points: number[] = [];
const CORNERS: V3[] = [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
const EDGES = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]] as const;
for (let k = 0; k < N[2] - 1; k++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) {
  const v = CORNERS.map(([a, b, c]) => grid[index(i + a, j + b, k + c)]!);
  const inside = v.filter((d) => d < 0).length;
  if (inside === 0 || inside === 8) continue;
  let count = 0;
  const sum: V3 = [0, 0, 0];
  for (const [a, b] of EDGES) {
    if (v[a]! < 0 === v[b]! < 0) continue;
    const t = v[a]! / (v[a]! - v[b]!);
    for (let c = 0; c < 3; c++) sum[c]! += mix(CORNERS[a]![c]!, CORNERS[b]![c]!, t);
    count++;
  }
  cell[index(i, j, k)] = points.length / 3;
  points.push(MIN[0] + (i + sum[0] / count) * STEP, MIN[1] + (j + sum[1] / count) * STEP, MIN[2] + (k + sum[2] / count) * STEP);
}

const faces: number[] = [];
const AXES: [V3, V3, V3][] = [[[1,0,0],[0,1,0],[0,0,1]], [[0,1,0],[0,0,1],[1,0,0]], [[0,0,1],[1,0,0],[0,1,0]]];
for (let k = 1; k < N[2] - 1; k++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) {
  const here = grid[index(i, j, k)]! < 0;
  for (const [a, u, w] of AXES) {
    if (here === grid[index(i + a[0], j + a[1], k + a[2])]! < 0) continue;
    const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([p, r]) =>
      cell[index(i - u[0] * p! - w[0] * r!, j - u[1] * p! - w[1] * r!, k - u[2] * p! - w[2] * r!)]!);
    // y is flipped on export, which also flips the winding.
    if (here) faces.push(q[0]!, q[2]!, q[1]!, q[0]!, q[3]!, q[2]!);
    else faces.push(q[0]!, q[1]!, q[2]!, q[0]!, q[2]!, q[3]!);
  }
}

/* ---------- simplify, then bake normals, occlusion and thinness from the field ---------- */

await MeshoptSimplifier.ready;
const [kept] = MeshoptSimplifier.simplify(new Uint32Array(faces), new Float32Array(points), 3, TARGET_TRIANGLES * 3, 0.01);
const remap = new Map<number, number>();
const indices = new Uint16Array(kept.length);
const verts: V3[] = [];
kept.forEach((old, n) => {
  let id = remap.get(old);
  if (id === undefined) {
    id = verts.length;
    remap.set(old, id);
    verts.push([points[old * 3]!, points[old * 3 + 1]!, points[old * 3 + 2]!]);
  }
  indices[n] = id;
});
if (verts.length > 65_535) throw new Error(`${verts.length} vertices will not fit 16-bit indices`);

const gradient = ([x, y, z]: V3, e = 1.2): V3 => {
  const g: V3 = [
    field(x + e, y, z) - field(x - e, y, z),
    field(x, y + e, z) - field(x, y - e, z),
    field(x, y, z + e) - field(x, y, z - e),
  ];
  const l = Math.hypot(...g) || 1;
  return [g[0] / l, g[1] / l, g[2] / l];
};

// KHR_mesh_quantization: 16-bit positions (scaled back up by the node) and 16-bit normals.
// 8-bit normals are too coarse here: the clear coat turns the rounding into ripples.
const SCALE = 6.5;
const position = new Int16Array(verts.length * 4);
const normal = new Int16Array(verts.length * 4);
const colour = new Uint8Array(verts.length * 4).fill(255);
verts.forEach((p, i) => {
  const n = gradient(p);
  let blocked = 0;
  let weight = 0;
  for (const reach of [2.5, 6, 12, 22]) {
    const d = field(p[0] + n[0] * reach, p[1] + n[1] * reach, p[2] + n[2] * reach);
    blocked += clamp((reach - d) / reach) / reach ** 0.35;
    weight += 1 / reach ** 0.35;
  }
  const depth = -field(p[0] - n[0] * 26, p[1] - n[1] * 26, p[2] - n[2] * 26);
  colour[i * 4] = 255 * clamp(1 - (blocked / weight) * 1.15);
  colour[i * 4 + 1] = 255 * clamp(1 - depth / 24);
  position.set([p[0] - ORIGIN[0], ORIGIN[1] - p[1], p[2]].map((v) => Math.round((v / 100 / SCALE) * 32767)), i * 4);
  normal.set([n[0], -n[1], n[2]].map((v) => Math.round(v * 32767)), i * 4);
});

/* ---------- write a minimal GLB ---------- */

const bounds = (pick: typeof min) => [0, 1, 2].map((c) => verts.reduce((m, _, i) => pick(m, position[i * 4 + c]!), position[c]!));
const chunks = [position, normal, colour, indices];
let offset = 0;
const bufferViews = chunks.map((c, i) => {
  const view = { buffer: 0, byteOffset: offset, byteLength: c.byteLength, ...(i < 2 && { byteStride: 4 * c.BYTES_PER_ELEMENT }), target: i === 3 ? 34963 : 34962 };
  offset += Math.ceil(c.byteLength / 4) * 4;
  return view;
});
const count = verts.length;
const json = {
  asset: { version: '2.0', generator: 'HyprLabs scripts/sculpt-knight.ts' },
  extensionsUsed: ['KHR_mesh_quantization'],
  extensionsRequired: ['KHR_mesh_quantization'],
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ name: 'Knight', mesh: 0, scale: [SCALE, SCALE, SCALE] }],
  meshes: [{ name: 'Knight', primitives: [{ attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, indices: 3 }] }],
  accessors: [
    { bufferView: 0, componentType: 5122, normalized: true, count, type: 'VEC3', min: bounds(min), max: bounds(max) },
    { bufferView: 1, componentType: 5122, normalized: true, count, type: 'VEC3' },
    { bufferView: 2, componentType: 5121, normalized: true, count, type: 'VEC4' },
    { bufferView: 3, componentType: 5123, count: indices.length, type: 'SCALAR' },
  ],
  bufferViews,
  buffers: [{ byteLength: offset }],
};
const text = Buffer.from(JSON.stringify(json));
const jsonChunk = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
const bin = Buffer.alloc(offset);
chunks.forEach((c, i) => Buffer.from(c.buffer, c.byteOffset, c.byteLength).copy(bin, bufferViews[i]!.byteOffset));
const header = (words: number[]) => Buffer.from(new Uint32Array(words).buffer);
mkdirSync('public/models', { recursive: true });
writeFileSync('public/models/knight.glb', Buffer.concat([
  header([0x46546c67, 2, 28 + jsonChunk.length + bin.length]),
  header([jsonChunk.length, 0x4e4f534a]), jsonChunk,
  header([bin.length, 0x004e4942]), bin,
]));
console.log(`knight.glb: ${count} vertices, ${indices.length / 3} triangles, ${Math.round((28 + jsonChunk.length + bin.length) / 1024)} KB`);
