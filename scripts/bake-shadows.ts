/*
  Bakes the soft studio shadow under each card object into public/models/*-shadow.webp.

    npm run models

  Every triangle is projected onto the floor from many points on a large softbox above left, plus a dome of ambient
  light, and the coverage is averaged. That gives a real penumbra (tight at the contact, soft further out) for the
  price of one small texture, instead of a shadow map on every frame.
*/
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import * as THREE from 'three';
import { buildCursor } from '../src/stage/geometry/cursor.ts';
import { buildKnightBase } from '../src/stage/geometry/knight-base.ts';
import { buildMegaphone } from '../src/stage/geometry/megaphone.ts';
import { createMaterials } from '../src/stage/materials.ts';
import { POSES } from '../src/stage/poses.ts';

const WIDTH = 384;
const HEIGHT = 256;
/** Floor area covered by the texture, matching the plane in scenes/objects.tsx. */
const AREA = { x: 1.5, z: 0, w: 12, d: 8 };

function knightGeometry(): THREE.BufferGeometry {
  const file = readFileSync('public/models/knight.glb');
  const jsonLength = file.readUInt32LE(12);
  const json = JSON.parse(file.subarray(20, 20 + jsonLength).toString());
  const bin = 28 + jsonLength;
  const [p, , , i] = json.bufferViews;
  const scale = json.nodes[0].scale[0] / 32767;
  const count = json.accessors[0].count;
  const position = new Float32Array(count * 3);
  for (let v = 0; v < count; v++) for (let c = 0; c < 3; c++) position[v * 3 + c] = file.readInt16LE(bin + p.byteOffset + v * 8 + c * 2) * scale;
  const index = Array.from({ length: json.accessors[3].count }, (_, k) => file.readUInt16LE(bin + i.byteOffset + k * 2));
  return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(position, 3)).setIndex(index);
}

function worldTriangles(object: THREE.Object3D): Float32Array {
  object.updateWorldMatrix(true, true);
  const out: number[] = [];
  const v = new THREE.Vector3();
  object.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) out.push(...v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray());
  });
  return new Float32Array(out);
}

function castFrom(triangles: Float32Array, floor: number, light: THREE.Vector3, mask: Uint8Array): void {
  mask.fill(0);
  const sx = new Float32Array(3);
  const sy = new Float32Array(3);
  for (let t = 0; t < triangles.length; t += 9) {
    for (let c = 0; c < 3; c++) {
      const x = triangles[t + c * 3]!;
      const h = Math.max(triangles[t + c * 3 + 1]! - floor, 0);
      const z = triangles[t + c * 3 + 2]!;
      sx[c] = ((x - (light.x / light.y) * h - AREA.x) / AREA.w + 0.5) * WIDTH;
      sy[c] = ((z - (light.z / light.y) * h - AREA.z) / AREA.d + 0.5) * HEIGHT;
    }
    const [ax, bx, cx] = sx as unknown as [number, number, number];
    const [ay, by, cy] = sy as unknown as [number, number, number];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) continue;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
    const x1 = Math.min(WIDTH - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy)));
    const y1 = Math.min(HEIGHT - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const u = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
      const v = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
      if (u >= -0.02 && v >= -0.02 && u + v <= 1.02) mask[y * WIDTH + x] = 1;
    }
  }
}

/** Low-discrepancy points, so a few dozen lights already look smooth. */
const halton = (i: number, base: number) => {
  let f = 1;
  let r = 0;
  for (let n = i; n > 0; n = Math.floor(n / base)) r += (f /= base) * (n % base);
  return r;
};

async function bake(name: string, object: THREE.Object3D, floor: number): Promise<void> {
  const triangles = worldTriangles(object);
  const total = new Float32Array(WIDTH * HEIGHT);
  const mask = new Uint8Array(WIDTH * HEIGHT);
  const key = 72;
  const dome = 72;
  const light = new THREE.Vector3();
  for (let i = 1; i <= key + dome; i++) {
    const isKey = i <= key;
    if (isKey) light.set(-1.45 + (halton(i, 2) - 0.5) * 1.1, 1, 0.55 + (halton(i, 3) - 0.5) * 1.1);
    else {
      const a = halton(i, 2) * Math.PI * 2;
      const r = Math.sqrt(halton(i, 3)) * 1.5;
      light.set(Math.cos(a) * r, 1, Math.sin(a) * r);
    }
    castFrom(triangles, floor, light, mask);
    const share = isKey ? 0.55 / key : 0.45 / dome;
    for (let p = 0; p < total.length; p++) total[p]! += mask[p]! * share;
  }
  // Fade out before the texture ends, so the plane never shows an edge.
  const pixels = Buffer.alloc(total.length);
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
    const edge = Math.min(x, WIDTH - 1 - x, y, HEIGHT - 1 - y) / 40;
    pixels[y * WIDTH + x] = 255 * Math.min(1, total[y * WIDTH + x]!) ** 1.6 * Math.min(1, edge);
  }
  await sharp(pixels, { raw: { width: WIDTH, height: HEIGHT, channels: 1 } }).blur(2.6).toColourspace('srgb').webp({ quality: 88 }).toFile(`public/models/${name}-shadow.webp`);
  console.log(`${name}-shadow.webp`);
}

const materials = createMaterials();

const megaphone = buildMegaphone(materials);
megaphone.position.set(...POSES.megaphone.position);
const cursor = buildCursor(materials);
cursor.position.set(...POSES.cursor.position);
cursor.rotation.set(...POSES.cursor.rotation);
const knight = new THREE.Group();
knight.add(new THREE.Mesh(knightGeometry(), materials.lacquer), buildKnightBase(materials.lacquer, materials.brass));
knight.position.set(...POSES.knight.position);
knight.rotation.y = POSES.knight.yaw;

await bake('megaphone', megaphone, POSES.megaphone.floor);
await bake('knight', knight, POSES.knight.floor);
await bake('cursor', cursor, POSES.cursor.floor);
