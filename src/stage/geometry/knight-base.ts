import * as THREE from 'three';
import { turned } from './shapes.ts';

/* The knight's stepped base: turned glass with a brass ring. The horse itself comes from scripts/sculpt-knight.ts. */
export function buildKnightBase(glass: THREE.Material, brass: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const foot = turned([[0, 0], [1.46, 0], [1.54, 0.03], [1.585, 0.09], [1.6, 0.16], [1.6, 0.44], [1.585, 0.52], [1.54, 0.58], [1.47, 0.6], [1.4, 0.6]], false);
  const bell = turned([
    [1.42, 0.68], [1.49, 0.7], [1.52, 0.76], [1.51, 0.86], [1.43, 1.0], [1.27, 1.13], [1.12, 1.24], [1.04, 1.35], [1.0, 1.44],
    [1.03, 1.49], [1.13, 1.52], [1.175, 1.58], [1.165, 1.65], [1.1, 1.69], [1.03, 1.71], [1.02, 1.76], [1.06, 1.82], [1.14, 1.86], [1.12, 1.92], [0.6, 1.94], [0, 1.94],
  ]);
  const ring = turned([[1.4, 0.59], [1.49, 0.59], [1.515, 0.61], [1.52, 0.645], [1.515, 0.68], [1.49, 0.7], [1.4, 0.7]], false);
  group.add(new THREE.Mesh(foot, glass), new THREE.Mesh(bell, glass), new THREE.Mesh(ring, brass));
  return group;
}
