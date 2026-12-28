import * as THREE from 'three';
import type { Materials } from '../materials.ts';
import { crown, roundedPolygon, slab } from './shapes.ts';

/*
  A solid cursor: a thick brass body with a lacquered face let into the front.
  The outline is read off services-still.png. Units: 1 = 100px of one square panel.
*/

const OUTLINE: [number, number][] = [
  [-2.02, 2.42], // tip
  [-1.18, -2.26], // foot of the long edge
  [-0.2, -0.88], // inner notch
  [0.62, -2.62], // stem
  [1.62, -2.0],
  [0.78, -0.42], // outer notch
  [2.02, -0.12], // wing
];

export function buildCursor(m: Materials): THREE.Group {
  const group = new THREE.Group();
  const body = new THREE.Mesh(crown(slab(roundedPolygon(OUTLINE, 0.2), 0.72, 0.09, 8, 14), 0.05), m.brass);
  group.add(body);

  // Shrink the outline towards itself for the face, leaving an even brass border.
  const inset = 0.17;
  const n = OUTLINE.length;
  const face = OUTLINE.map((p, i): [number, number] => {
    const here = new THREE.Vector2(...p);
    const a = here.clone().sub(new THREE.Vector2(...OUTLINE[(i + n - 1) % n]!)).normalize();
    const b = new THREE.Vector2(...OUTLINE[(i + 1) % n]!).sub(here).normalize();
    const na = new THREE.Vector2(-a.y, a.x);
    const nb = new THREE.Vector2(-b.y, b.x);
    const mitre = na.clone().add(nb).normalize();
    const reach = inset / Math.max(mitre.dot(na), 0.28);
    return [here.x + mitre.x * reach, here.y + mitre.y * reach];
  });
  const lacquer = new THREE.Mesh(crown(slab(roundedPolygon(face, 0.12), 0.16, 0.055, 6, 14), 0.07), m.lacquer);
  lacquer.position.z = 0.33;
  group.add(lacquer);
  group.scale.setScalar(1.04);
  return group;
}
