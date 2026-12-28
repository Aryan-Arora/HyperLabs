import * as THREE from 'three';

/*
  One photography studio, two sets. The lights never move between scenes: a large warm key above left, a weaker
  fill on the right and a fine strip behind for the rim. Only the walls change, from cream paper to merlot.
  The room is rendered once into a prefiltered environment map that every scene shares.
*/

export type StudioSet = 'paper' | 'merlot';

const cache = new WeakMap<THREE.WebGLRenderer, Map<StudioSet, THREE.Texture>>();

function panel(colour: string, power: number, size: [number, number], at: [number, number, number]): THREE.Mesh {
  const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power), side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...size), material);
  mesh.position.set(...at);
  mesh.lookAt(0, 0, 0);
  return mesh;
}

export function studioEnvironment(renderer: THREE.WebGLRenderer, set: StudioSet): THREE.Texture {
  let sets = cache.get(renderer);
  if (!sets) cache.set(renderer, (sets = new Map()));
  const known = sets.get(set);
  if (known) return known;

  const room = new THREE.Scene();
  const paper = set === 'paper';
  const walls = new THREE.Mesh(
    new THREE.SphereGeometry(20, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        top: { value: new THREE.Color(paper ? '#4a3a31' : '#2a0509') },
        middle: { value: new THREE.Color(paper ? '#21150f' : '#1c0306') },
        floor: { value: new THREE.Color(paper ? '#e6d0b6' : '#30060a') },
      },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vP; uniform vec3 top; uniform vec3 middle; uniform vec3 floor;
        void main(){ vec3 c = mix(middle, top, smoothstep(0.0, 0.9, vP.y)); c = mix(c, floor, smoothstep(0.0, 0.55, -vP.y)); gl_FragColor = vec4(c, 1.0); }`,
    }),
  );
  room.add(walls);
  room.add(panel('#fff5ea', paper ? 9 : 10, [7, 8], [-9, 9, 8])); // key, above left
  room.add(panel('#fff1e4', paper ? 4.5 : 2.2, [2.2, 9], [-13, 1, 1])); // key's tall edge, for long highlights
  if (paper) room.add(panel('#fff5ea', 8, [15, 1.8], [3, 11, 8])); // long strip overhead, for the horn and the mane
  if (paper) room.add(panel('#fff5ea', 9, [13, 2.4], [13, 7, -1])); // side strip: the long streak down the horn
  room.add(panel('#ffe6d2', paper ? 1.6 : 1.2, [5, 9], [12, 3, 7])); // fill
  room.add(panel('#ffd9b0', paper ? 7 : 12, [1.1, 10], [9, 5, -10])); // rim, right
  room.add(panel('#ffe3c4', paper ? 5 : 9, [9, 0.9], [0, 11, -9])); // rim, top

  room.add(panel(paper ? '#fff0e0' : '#ffe9d8', paper ? 0.42 : 0.95, [16, 12], [3, 2, 17])); // bounce from the camera side

  const generator = new THREE.PMREMGenerator(renderer);
  const texture = generator.fromScene(room, 0.012, 0.1, 60, { size: 512 }).texture;
  generator.dispose();
  room.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  sets.set(set, texture);
  return texture;
}

export function disposeStudio(renderer: THREE.WebGLRenderer): void {
  cache.get(renderer)?.forEach((t) => t.dispose());
  cache.delete(renderer);
}
