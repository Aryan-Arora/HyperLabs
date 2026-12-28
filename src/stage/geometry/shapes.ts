import * as THREE from 'three';

export function roundedRect(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A polygon with every corner rounded. */
export function roundedPolygon(points: [number, number][], radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const n = points.length;
  points.forEach((p, i) => {
    const here = new THREE.Vector2(...p);
    const before = new THREE.Vector2(...points[(i + n - 1) % n]!).sub(here);
    const after = new THREE.Vector2(...points[(i + 1) % n]!).sub(here);
    const cut = Math.min(radius, before.length() * 0.45, after.length() * 0.45);
    const from = here.clone().add(before.setLength(cut));
    const to = here.clone().add(after.setLength(cut));
    if (i === 0) shape.moveTo(from.x, from.y);
    else shape.lineTo(from.x, from.y);
    shape.quadraticCurveTo(here.x, here.y, to.x, to.y);
  });
  shape.closePath();
  return shape;
}

/** A solid slab with bevelled edges, centred on z. */
export function slab(shape: THREE.Shape, depth: number, bevel: number, segments = 5, curveSegments = 20): THREE.ExtrudeGeometry {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(depth - bevel * 2, 0.0001),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: segments,
    curveSegments,
  });
  g.translate(0, 0, -depth / 2 + bevel);
  return g;
}

/** Revolves a smooth profile of [radius, height] points around the y axis. */
export function turned(profile: [number, number][], smooth = true, segments = 128): THREE.LatheGeometry {
  const raw = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const points = smooth ? new THREE.SplineCurve(raw).getPoints(profile.length * 8) : raw;
  points.forEach((p) => (p.x = Math.max(p.x, 0)));
  return new THREE.LatheGeometry(points, segments);
}

/** Bows the flat front of a slab by tilting its normals, so a lacquered or brushed face picks up a soft gradient. */
export function crown(g: THREE.BufferGeometry, amount: number): THREE.BufferGeometry {
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    if (n.getZ(i) < 0.999) continue;
    v.set(p.getX(i) * amount, p.getY(i) * amount, 1).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
