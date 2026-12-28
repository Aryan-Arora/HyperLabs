import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { roundedRect, slab } from '../geometry/shapes';
import { LIGHT, PLAY, type View } from '../types';
import { disposeTree, useCue, useRedraw, useStudio } from './shared';

/*
  Phones, laptop and tablets. All are solid models seen straight on by an orthographic camera, so every screen stays
  upright, square to the page and undistorted. One world unit = 1% of the device's width in the layout.
*/

/* ---------- framing ---------- */

/** Lines the camera up with the layout: the device fills the canvas minus its bleed, with y = 0 at its foot. */
function useFrontCamera(view: View): void {
  const redraw = useRedraw(view);
  const camera = useMemo(() => {
    const c = new THREE.OrthographicCamera(-50, 50, 100, 0, 1, 400);
    c.position.z = 200;
    return c;
  }, []);
  const fit = useCallback(() => {
    const [top, right, bottom, left] = view.bleed;
    const w = view.width / view.ratio;
    const h = view.height / view.ratio;
    if (w <= left + right || h <= 0) return;
    const unit = 100 / (w - left - right);
    camera.left = -50 - left * unit;
    camera.right = 50 + right * unit;
    camera.bottom = -bottom * unit;
    camera.top = (h - bottom) * unit;
    void top;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    redraw();
  }, [view, camera, redraw]);
  useLayoutEffect(() => {
    view.camera = camera;
    fit();
  }, [view, camera, fit]);
  useCue(view, 'stage:resize', fit);
}

/* ---------- screens ---------- */

/**
  Draws the still at the exact number of device pixels it will cover. That avoids mipmap blur, so small interface text
  in the website screenshots stays as sharp as it would be in an <img>.
*/
function useScreen(view: View, share: number, aspect: number, fit: 'cover' | 'contain' = 'cover'): THREE.Texture | undefined {
  const [image, setImage] = useState<HTMLImageElement>();
  const [texture, setTexture] = useState<THREE.Texture>();

  useEffect(() => {
    if (!view.image) return;
    const img = new Image();
    let live = true;
    img.src = view.image;
    img.decode().then(() => live && setImage(img), () => undefined);
    return () => {
      live = false;
    };
  }, [view]);

  const paint = useCallback(() => {
    if (!image || view.width === 0) return;
    const [, right, , left] = view.bleed;
    const width = Math.max(1, Math.round((view.width - (left + right) * view.ratio) * share));
    const height = Math.max(1, Math.round(width / aspect));
    setTexture((old) => {
      const have = old?.image as HTMLCanvasElement | undefined;
      if (have && have.width === width && have.height === height) return old;
      const sheet = document.createElement('canvas');
      sheet.width = width;
      sheet.height = height;
      const pen = sheet.getContext('2d')!;
      pen.imageSmoothingQuality = 'high';
      pen.fillStyle = '#ffffff';
      pen.fillRect(0, 0, width, height);
      // Centred, and never stretched: phones and tablets fill the glass, the laptop shows the whole page on white.
      const pick = fit === 'cover' ? Math.max : Math.min;
      const scale = pick(width / image.naturalWidth, height / image.naturalHeight);
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      pen.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
      const next = new THREE.CanvasTexture(sheet);
      next.colorSpace = THREE.SRGBColorSpace;
      next.generateMipmaps = false;
      next.minFilter = THREE.LinearFilter;
      return next;
    });
  }, [image, view, share, aspect, fit]);

  useEffect(paint, [paint]);
  useCue(view, 'stage:resize', paint);
  useEffect(() => () => texture?.dispose(), [texture]);
  return texture;
}

/** A flat rounded panel whose UVs run 0–1 across it. */
function face(w: number, h: number, r: number): THREE.ShapeGeometry {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 24);
  const p = g.getAttribute('position');
  const uv = g.getAttribute('uv');
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

/** Cover glass: the softbox reflected in one upper corner, clear of faces and captions. */
function createGlass(strength: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uFocus: { value: 0 }, uStrength: { value: strength } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec2 vUv; uniform float uFocus; uniform float uStrength;
      void main(){
        // Distance along the diagonal, measured in from the top right corner.
        float d = (1.0 - vUv.x) * 0.55 + (1.0 - vUv.y);
        float edge = 0.27 + uFocus * 0.07;
        float window = smoothstep(edge, edge - 0.012, d) * smoothstep(0.0, edge, d + 0.12);
        float bar = smoothstep(edge + 0.028, edge + 0.034, d) * smoothstep(edge + 0.056, edge + 0.05, d);
        float a = (window * 0.8 + bar * 0.55) * uStrength * (0.65 + 0.9 * uFocus);
        gl_FragColor = vec4(1.0, 0.95, 0.9, a);
      }`,
  });
}

/** The key light, as seen by one device. `hold` keeps the studio dark; the next cue brings the light up, once. */
function useLight(view: View, scene: THREE.Scene, screen: THREE.MeshBasicMaterial): void {
  const redraw = useRedraw(view);
  const run = useCallback((e: Event) => {
    const { hold = false, duration = 0.55, delay = 0 } = (e as CustomEvent<{ hold?: boolean; duration?: number; delay?: number }>).detail ?? {};
    const state = { level: 0 };
    const apply = () => {
      scene.environmentIntensity = 0.12 + 0.88 * state.level;
      screen.color.setScalar(0.16 + 0.84 * state.level);
      redraw();
    };
    apply();
    if (hold) return;
    gsap.to(state, { level: 1, duration, delay, ease: 'power2.out', onUpdate: apply, onComplete: apply });
  }, [scene, screen, redraw]);
  useCue(view, LIGHT, run);
}

/* ---------- phone ---------- */

export const PHONE = { height: 207.6, radius: 16.5, screen: { w: 94.2, h: 201.8, r: 13.6 } };

function buildPhoneBody(): THREE.Group {
  const { height: h, radius: r, screen } = PHONE;
  const titanium = new THREE.MeshStandardMaterial({ color: '#cfcac2', metalness: 1, roughness: 0.28 });
  const rim = new THREE.MeshPhysicalMaterial({ color: '#050304', roughness: 0.2, specularIntensity: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.04 });
  const black = new THREE.MeshBasicMaterial({ color: '#030203' });
  const lens = new THREE.MeshPhysicalMaterial({ color: '#0a1024', roughness: 0.12, clearcoat: 1, metalness: 0.4 });
  const g = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = h / 2, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    g.add(mesh);
    return mesh;
  };

  add(slab(roundedRect(100, h, r), 9, 1.1, 6, 28), titanium);
  // Glass rolls over at the edge, so the black border catches a thin line of light.
  add(slab(roundedRect(98, h - 2, r - 1), 3, 0.9, 6, 28), rim, 0, h / 2, 3.6);

  const button = (side: -1 | 1, fromTop: number, length: number) =>
    add(slab(roundedRect(2.4, length, 0.9), 3.4, 0.7, 4, 8), titanium, side * 50.1, h - fromTop - length / 2);
  button(-1, 34, 9.5);
  button(-1, 52, 17);
  button(-1, 73.5, 17);
  button(1, 61, 27);

  // Camera cutout, drawn above the screen.
  const top = h / 2 + screen.h / 2;
  add(face(30, 8.4, 4.2), black, 0, top - 7, 5.6);
  add(new THREE.CircleGeometry(2.1, 32), rim, 9.8, top - 7, 5.7);
  add(new THREE.CircleGeometry(1.25, 32), lens, 9.8, top - 7, 5.8);
  add(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: '#4a5f9c' }), 9.4, top - 6.6, 5.9);
  return g;
}

export function PhoneScene({ view }: { view: View }) {
  const scene = useStudio('merlot');
  const redraw = useRedraw(view);
  useFrontCamera(view);
  const { screen } = PHONE;
  const texture = useScreen(view, screen.w / 100, screen.w / screen.h);
  const body = useMemo(buildPhoneBody, []);
  const panel = useMemo(() => face(screen.w, screen.h, screen.r), [screen]);
  const lit = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), []);
  const glass = useMemo(() => createGlass(0.2), []);
  useEffect(() => () => disposeTree(body), [body]);
  useLight(view, scene, lit);

  useLayoutEffect(() => {
    lit.map = texture ?? null;
    lit.needsUpdate = true;
    if (texture) redraw();
  }, [lit, texture, redraw]);

  // Focus slides the softbox reflection a little further onto the chosen phone.
  const focus = useCallback((e: Event) => {
    const on = (e as CustomEvent<{ on?: boolean }>).detail?.on ?? true;
    gsap.to(glass.uniforms['uFocus']!, { value: on ? 1 : 0, duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: redraw });
  }, [glass, redraw]);
  useCue(view, PLAY, focus);

  return (
    <>
      <directionalLight position={[-60, 120, 90]} intensity={1.6} color="#ffe9d2" />
      <primitive object={body} />
      {texture && <mesh geometry={panel} material={lit} position={[0, PHONE.height / 2, 5.3]} />}
      <mesh geometry={panel} material={glass} position={[0, PHONE.height / 2, 5.5]} renderOrder={2} />
    </>
  );
}

/* ---------- laptop and tablets ---------- */

/** Mirrors the scene in the polished table: rendered upside down, blurred more the further it falls, and faded out. */
function useTabletop(view: View, content: THREE.Object3D | null): THREE.Mesh {
  const scene = useThree((s) => s.scene);
  const redraw = useRedraw(view);
  const { target, floor } = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 });
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uMap: { value: target.texture }, uDepth: { value: 30 }, uTexel: { value: new THREE.Vector2() } },
      vertexShader: `varying vec4 vClip; varying float vDown;
        void main(){ vDown = -position.y; vClip = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = vClip; }`,
      fragmentShader: `varying vec4 vClip; varying float vDown; uniform sampler2D uMap; uniform float uDepth; uniform vec2 uTexel;
        void main(){
          vec2 at = vClip.xy / vClip.w * 0.5 + 0.5;
          float fall = clamp(vDown / uDepth, 0.0, 1.0);
          float spread = mix(0.8, 13.0, fall);
          vec4 sum = vec4(0.0); float total = 0.0;
          for (int i = -3; i <= 3; i++) for (int j = -4; j <= 4; j++) {
            vec2 o = vec2(float(i), float(j) * 1.6);
            float w = exp(-dot(o, o) * 0.09);
            sum += texture2D(uMap, at + o * uTexel * spread) * w; total += w;
          }
          sum /= total;
          float fade = pow(1.0 - fall, 1.7) * 0.34;
          gl_FragColor = vec4(sum.rgb / max(sum.a, 0.001), sum.a * fade);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    floor.renderOrder = -1;
    floor.frustumCulled = false;
    return { target, floor };
  }, []);

  const fit = useCallback(() => {
    const [, right, bottom, left] = view.bleed;
    const unit = 100 / Math.max(1, view.width / view.ratio - left - right);
    const depth = bottom * unit;
    floor.geometry.dispose();
    floor.geometry = new THREE.PlaneGeometry(100 + (left + right) * unit, depth).translate(0, -depth / 2, 0);
    const material = floor.material as THREE.ShaderMaterial;
    material.uniforms['uDepth']!.value = depth;
    const w = Math.max(2, Math.round(view.width / 2));
    const h = Math.max(2, Math.round(view.height / 2));
    target.setSize(w, h);
    // Blur is specified in CSS pixels, so it looks the same on every screen.
    (material.uniforms['uTexel']!.value as THREE.Vector2).set(view.ratio / view.width, view.ratio / view.height).multiplyScalar(0.55);
    redraw();
  }, [view, floor, target, redraw]);
  useLayoutEffect(fit, [fit]);
  useCue(view, 'stage:resize', fit);

  useEffect(() => {
    if (!content) return;
    view.before = (renderer) => {
      floor.visible = false;
      content.scale.y = -1;
      content.updateMatrixWorld(true);
      renderer.setRenderTarget(target);
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.render(scene, view.camera!);
      content.scale.y = 1;
      content.updateMatrixWorld(true);
      floor.visible = true;
    };
    redraw();
    return () => {
      view.before = undefined;
    };
  }, [view, content, floor, target, scene, redraw]);

  useEffect(() => () => {
    target.dispose();
    disposeTree(floor);
  }, [target, floor]);
  return floor;
}

const champagne = () => new THREE.MeshStandardMaterial({ color: '#e3c6ab', metalness: 0.95, roughness: 0.27 });
const bezel = () => new THREE.MeshPhysicalMaterial({ color: '#060304', roughness: 0.25, specularIntensity: 0.2, clearcoat: 0.35, clearcoatRoughness: 0.05 });

/** Red travertine for the plinths: banded stone with small open pits. */
function createStone(): THREE.MeshStandardMaterial {
  const w = 1024;
  const h = 112;
  const sheet = document.createElement('canvas');
  sheet.width = w;
  sheet.height = h;
  const pen = sheet.getContext('2d')!;
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  pen.fillStyle = '#6e2026';
  pen.fillRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) {
    const y = random() * h;
    pen.fillStyle = random() > 0.5 ? `rgba(168,66,56,${0.05 + random() * 0.16})` : `rgba(48,8,12,${0.05 + random() * 0.16})`;
    pen.beginPath();
    pen.ellipse(random() * w, y, 30 + random() * 150, 0.6 + random() * 3, (random() - 0.5) * 0.06, 0, Math.PI * 2);
    pen.fill();
  }
  for (let i = 0; i < 90; i++) {
    const x = random() * w;
    const y = random() * h;
    const rx = 1.5 + random() * 8;
    const ry = 0.8 + random() * 2.4;
    pen.fillStyle = 'rgba(28,4,8,0.85)';
    pen.beginPath();
    pen.ellipse(x, y, rx, ry, (random() - 0.5) * 0.3, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = 'rgba(214,120,100,0.35)';
    pen.fillRect(x - rx * 0.7, y + ry, rx * 1.4, 1);
  }
  const map = new THREE.CanvasTexture(sheet);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.6 });
}

interface Model {
  body: THREE.Group;
  screen: { w: number; h: number; r: number; y: number; z: number };
  fit: 'cover' | 'contain';
}

export function buildTablet(): Model {
  const h = 70.6;
  const foot = 8.4;
  const y = foot + h / 2;
  const metal = champagne();
  const body = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, at: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, at, z);
    body.add(mesh);
  };
  add(slab(roundedRect(100, h, 5.2), 3.4, 0.55, 5, 24), metal, 0, y, 0);
  add(slab(roundedRect(99, h - 1, 4.7), 1.4, 0.35, 4, 24), bezel(), 0, y, 1.35);
  add(slab(roundedRect(10, 0.9, 0.4), 1.4, 0.2, 3, 8), metal, -36, foot + h + 0.15, 0);
  const plinth = slab(roundedRect(75, foot, 0.35), 16, 0.3, 3, 6);
  const p = plinth.getAttribute('position');
  const uv = plinth.getAttribute('uv');
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 75 + 0.5, p.getY(i) / foot + 0.5);
  add(plinth, createStone(), 0, foot / 2, -2);
  return { body, screen: { w: 95.4, h: 66, r: 2.6, y, z: 2.2 }, fit: 'cover' };
}

export function buildLaptop(): Model {
  const metal = champagne();
  const black = bezel();
  const body = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, y: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, y, z);
    body.add(mesh);
  };
  // Base: a rounded wedge seen edge-on, with the opening notch under the lid.
  const base = new THREE.Shape();
  base.moveTo(-50, 3.25);
  base.lineTo(50, 3.25);
  base.lineTo(50, 2.1);
  base.bezierCurveTo(49.6, 0.9, 47.5, 0.4, 44, 0.3);
  base.lineTo(-44, 0.3);
  base.bezierCurveTo(-47.5, 0.4, -49.6, 0.9, -50, 2.1);
  base.closePath();
  add(slab(base, 60, 0.3, 4, 18), metal, 0, -20);
  add(slab(roundedRect(19.5, 1.15, 0.5), 1, 0.25, 4, 10), new THREE.MeshStandardMaterial({ color: '#8a6045', metalness: 0.9, roughness: 0.45 }), 2.85, 10);
  // Lid.
  const lidHeight = 56;
  const lid = 3 + lidHeight / 2;
  add(slab(roundedRect(89, lidHeight, 2.4), 1.8, 0.4, 5, 20), metal, lid, -8);
  add(slab(roundedRect(88.2, lidHeight - 0.8, 2.1), 1, 0.25, 4, 20), black, lid, -7.2);
  add(slab(roundedRect(80, 1.2, 0.5), 2.4, 0.4, 3, 8), new THREE.MeshStandardMaterial({ color: '#120608', roughness: 0.5 }), 3.7, -6.4);
  return { body, screen: { w: 85.8, h: 51.5, r: 0.7, y: 3 + lidHeight - 1.7 - 51.5 / 2, z: -6 }, fit: 'contain' };
}

function Device({ view, build, children }: { view: View; build: () => Model; children?: ReactNode }) {
  const scene = useStudio('merlot');
  const redraw = useRedraw(view);
  useFrontCamera(view);
  const { body, screen, fit } = useMemo(build, [build]);
  const texture = useScreen(view, screen.w / 100, screen.w / screen.h, fit);
  const panel = useMemo(() => face(screen.w, screen.h, screen.r), [screen]);
  const lit = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), []);
  const glass = useMemo(() => createGlass(0.0), []);
  const [content, setContent] = useState<THREE.Group | null>(null);
  const floor = useTabletop(view, content);
  const ready = useRef(false);
  useEffect(() => () => disposeTree(body), [body]);
  useLight(view, scene, lit);

  useLayoutEffect(() => {
    lit.map = texture ?? null;
    lit.needsUpdate = true;
    if (texture) {
      ready.current = true;
      redraw();
    }
  }, [lit, texture, redraw]);

  const focus = useCallback((e: Event) => {
    const on = (e as CustomEvent<{ on?: boolean }>).detail?.on ?? true;
    gsap.to(glass.uniforms['uFocus']!, { value: on ? 1 : 0, duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: () => {
      glass.uniforms['uStrength']!.value = 0.16 * (glass.uniforms['uFocus']!.value as number);
      redraw();
    } });
  }, [glass, redraw]);
  useCue(view, PLAY, focus);

  return (
    <>
      <directionalLight position={[-60, 120, 90]} intensity={1.8} color="#ffe6cd" />
      <directionalLight position={[0, 90, -60]} intensity={2} color="#ff9a5c" />
      <group ref={setContent}>
        <primitive object={body} />
        {texture && <mesh geometry={panel} material={lit} position={[0, screen.y, screen.z]} />}
        <mesh geometry={panel} material={glass} position={[0, screen.y, screen.z + 0.2]} renderOrder={2} />
        {children}
      </group>
      <primitive object={floor} />
    </>
  );
}

export const LaptopScene = ({ view }: { view: View }) => <Device view={view} build={buildLaptop} />;
export const TabletScene = ({ view }: { view: View }) => <Device view={view} build={buildTablet} />;
