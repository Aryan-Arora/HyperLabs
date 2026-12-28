import * as THREE from 'three';
import type { Materials } from '../materials.ts';
import { roundedRect, slab, turned } from './shapes.ts';

/*
  The megaphone. Everything on the horn is a true revolve around its axis, so the bell is hollow and you can see
  down its throat. Built with the axis along +y (mouth at y = 0), then laid on its side facing the camera's left.
  Units: 1 = 100px of one square panel in services-still.png.
*/

export const LIP_RADIUS = 2.0;

export function buildMegaphone(m: Materials): THREE.Group {
  const horn = new THREE.Group();
  const add = (g: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = horn) => {
    const mesh = new THREE.Mesh(g, material);
    parent.add(mesh);
    return mesh;
  };

  // Shell, outside and in.
  add(turned([[2.0, 0.12], [1.74, 0.42], [1.5, 0.85], [1.27, 1.45], [1.07, 2.15], [0.92, 2.9], [0.82, 3.55], [0.79, 3.98]]), m.lacquer);
  add(turned([[0.3, 3.3], [0.5, 2.9], [0.78, 2.1], [1.08, 1.3], [1.42, 0.68], [1.7, 0.3], [1.76, 0.2]]), m.lining);

  // Rolled enamel lip between two brass beads.
  add(turned([[1.74, 0.24], [1.74, 0.1], [1.82, -0.06], [1.96, -0.2], [2.1, -0.24], [2.21, -0.16], [2.22, -0.02], [2.13, 0.12], [1.98, 0.24]]), m.enamel);
  const bead = (radius: number, y: number, thickness: number) => {
    const g = new THREE.TorusGeometry(radius, thickness, 16, 160);
    g.rotateX(Math.PI / 2);
    g.translate(0, y, 0);
    return add(g, m.brass);
  };
  bead(1.745, 0.14, 0.034);
  bead(1.99, 0.25, 0.04);

  // Driver in the throat: a wine stem carrying a turned brass cap.
  add(turned([[0.29, 0.6], [0.29, 3.2]], false), m.lacquer);
  add(turned([[0, 0.1], [0.09, 0.1], [0.1, 0.12], [0.17, 0.12], [0.18, 0.1], [0.25, 0.1], [0.26, 0.12], [0.33, 0.12], [0.39, 0.15], [0.42, 0.21], [0.42, 0.66], [0.38, 0.72], [0, 0.72]], false), m.brass);

  // Slotted collar and end cap.
  add(turned([[0.8, 3.94], [0.84, 3.96], [0.86, 4.0], [0.86, 4.1], [0.82, 4.13], [0.8, 4.16], [0.8, 4.56], [0.82, 4.58], [0.83, 4.63], [0.8, 4.7], [0.7, 4.78], [0.5, 4.84], [0, 4.86]], false), m.brass);
  const slot = slab(roundedRect(0.13, 0.3, 0.06), 0.06, 0.012, 2, 6);
  const slots = new THREE.InstancedMesh(slot, m.shadow, 20);
  const pose = new THREE.Object3D();
  for (let i = 0; i < slots.count; i++) {
    const a = (i / slots.count) * Math.PI * 2;
    pose.position.set(Math.sin(a) * 0.785, 4.36, Math.cos(a) * 0.785);
    pose.rotation.set(0, a, 0);
    pose.updateMatrix();
    slots.setMatrixAt(i, pose.matrix);
  }
  horn.add(slots);

  // Lie the horn down: mouth to the left and turned towards the viewer.
  const laid = new THREE.Group();
  horn.rotation.z = -Math.PI / 2;
  laid.add(horn);

  // Fittings live in the laid frame: x runs back along the horn, y is up.
  const knob = add(turned([[0.2, 0], [0.2, 0.05], [0.1, 0.08], [0.085, 0.14], [0.085, 0.36], [0.17, 0.4], [0.19, 0.44], [0.17, 0.5], [0, 0.52]], false, 48), m.brass, laid);
  knob.position.set(3.5, 0.79, 0);

  const saddle = add(slab(roundedRect(1.0, 0.44, 0.08), 0.94, 0.04), m.brass, laid);
  saddle.position.set(2.85, -0.98, 0);
  const plate = add(slab(roundedRect(1.02, 0.42, 0.07), 0.08, 0.025), m.brass, laid);
  plate.position.set(2.85, -0.87, 0.5);
  const screw = turned([[0.075, 0], [0.075, 0.03], [0.05, 0.055], [0, 0.06]], false, 24);
  screw.rotateX(Math.PI / 2);
  for (const x of [2.5, 3.2]) add(screw, m.brass, laid).position.set(x, -0.85, 0.54);

  // Pistol grip with finger grooves.
  const grip = new THREE.Shape();
  grip.moveTo(-0.36, 0.1);
  grip.lineTo(0.46, 0.1);
  grip.bezierCurveTo(0.44, -0.6, 0.3, -1.3, 0.16, -1.82);
  grip.bezierCurveTo(0.08, -2.02, -0.52, -2.06, -0.66, -1.84);
  grip.bezierCurveTo(-0.74, -1.68, -0.62, -1.5, -0.58, -1.34);
  grip.bezierCurveTo(-0.7, -1.2, -0.52, -1.02, -0.47, -0.92);
  grip.bezierCurveTo(-0.6, -0.76, -0.42, -0.58, -0.38, -0.46);
  grip.bezierCurveTo(-0.48, -0.32, -0.38, -0.1, -0.36, 0.1);
  const handle = add(slab(grip, 0.62, 0.2, 9, 14), m.lacquer, laid);
  handle.position.set(2.72, -1.2, 0);
  handle.rotation.z = -0.06;
  for (const [x, y] of [[2.86, -1.42], [2.52, -2.72]] as const) add(screw, m.brass, laid).position.set(x, y, 0.3);

  laid.rotation.set(0.02, 0.5, -0.065);
  const group = new THREE.Group();
  group.add(laid);
  return group;
}
