import { useGLTF, useTexture } from '@react-three/drei';
import gsap from 'gsap';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { buildCursor } from '../geometry/cursor';
import { buildKnightBase } from '../geometry/knight-base';
import { buildMegaphone, LIP_RADIUS } from '../geometry/megaphone';
import { createMaterials, createRuby } from '../materials';
import { POSES } from '../poses';
import { PLAY, type View } from '../types';
import { disposeTree, useCue, useReflections, useRedraw, useStudio } from './shared';

/*
  The three objects on the discipline cards. Each is framed exactly like its panel in services-still.png, so the still
  can hand over to live 3D without a jump. World units: 7.24 across the square panel.
*/

const PANEL = 7.24;
const FOV = 20;
const PITCH = THREE.MathUtils.degToRad(5);

function Panel({ view, name, children }: { view: View; name: keyof typeof POSES; children: ReactNode }) {
  useStudio('paper');
  const redraw = useRedraw(view);
  const shadow = useTexture(`/models/${name}-shadow.webp`);
  const camera = useMemo(() => {
    const c = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
    const distance = PANEL / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    c.position.set(0, Math.sin(PITCH) * distance, Math.cos(PITCH) * distance);
    c.lookAt(0, 0, 0);
    c.updateMatrixWorld();
    return c;
  }, []);
  useLayoutEffect(() => {
    view.camera = camera;
    redraw();
  }, [view, camera, redraw]);

  return (
    <>
      <directionalLight position={[-6, 9, 8]} intensity={0.7} color="#ffeedd" />
      <directionalLight position={[7, 3, -6]} intensity={1.1} color="#ffd9b8" />
      <mesh rotation-x={-Math.PI / 2} position={[1.5, POSES[name].floor, 0]}>
        <planeGeometry args={[12, 8]} />
        <meshBasicMaterial color="#6b3f2c" alphaMap={shadow} transparent opacity={0.62} depthWrite={false} toneMapped={false} />
      </mesh>
      {children}
    </>
  );
}

export function MegaphoneScene({ view }: { view: View }) {
  const redraw = useRedraw(view);
  const model = useMemo(() => buildMegaphone(createMaterials()), []);
  const lamp = useRef<THREE.PointLight>(null);
  useReflections(model, 'paper');
  useEffect(() => () => disposeTree(model), [model]);

  // A highlight travels once around the lip.
  const run = useCallback((e: Event) => {
    if ((e as CustomEvent<{ on?: boolean }>).detail?.on === false) return;
    const light = lamp.current;
    const mouth = model.children[0];
    if (!light || !mouth) return;
    const state = { turn: 0, power: 0 };
    const place = () => {
      const a = -Math.PI * 0.75 + state.turn * Math.PI * 2;
      light.position.set(-0.95, Math.cos(a) * LIP_RADIUS * 1.12, Math.sin(a) * LIP_RADIUS * 1.12);
      mouth.localToWorld(light.position);
      light.intensity = state.power;
      redraw();
    };
    model.updateWorldMatrix(true, true);
    gsap.killTweensOf(light);
    gsap
      .timeline({ id: 'lip', onUpdate: place, onComplete: place })
      .to(state, { turn: 1, duration: 1.3, ease: 'sine.inOut' }, 0)
      .to(state, { power: 26, duration: 0.25, ease: 'power2.out' }, 0)
      .to(state, { power: 0, duration: 0.4, ease: 'power2.in' }, 0.9);
  }, [model, redraw]);
  useCue(view, PLAY, run);

  return (
    <Panel view={view} name="megaphone">
      <primitive object={model} position={POSES.megaphone.position} />
      <pointLight ref={lamp} intensity={0} distance={5} decay={2} color="#ffe2b8" />
    </Panel>
  );
}

export function KnightScene({ view }: { view: View }) {
  const redraw = useRedraw(view);
  const { nodes } = useGLTF('/models/knight.glb', false, false);
  const horse = nodes['Knight'] as THREE.Mesh;
  const model = useMemo(() => {
    const geometry = horse.geometry.clone();
    geometry.setAttribute('bake', geometry.getAttribute('color'));
    geometry.deleteAttribute('color');
    const mesh = new THREE.Mesh(geometry, createRuby(true));
    mesh.scale.copy(horse.scale);
    const group = new THREE.Group();
    group.add(mesh, buildKnightBase(createRuby(false), createMaterials().brass));
    return group;
  }, [horse]);
  useReflections(model, 'paper');
  useEffect(() => () => disposeTree(model), [model]);

  // Turns 7 degrees on its base, then settles back.
  const run = useCallback((e: Event) => {
    if ((e as CustomEvent<{ on?: boolean }>).detail?.on === false) return;
    const rest = POSES.knight.yaw;
    gsap.killTweensOf(model.rotation);
    gsap
      .timeline({ onUpdate: redraw })
      .to(model.rotation, { y: rest + THREE.MathUtils.degToRad(7), duration: 0.55, ease: 'power2.inOut' })
      .to(model.rotation, { y: rest, duration: 0.95, ease: 'power3.inOut' }, '+=0.12');
  }, [model, redraw]);
  useCue(view, PLAY, run);

  return (
    <Panel view={view} name="knight">
      <primitive object={model} position={POSES.knight.position} rotation-y={POSES.knight.yaw} />
    </Panel>
  );
}

export function CursorScene({ view }: { view: View }) {
  const redraw = useRedraw(view);
  const model = useMemo(() => buildCursor(createMaterials()), []);
  useReflections(model, 'paper');
  useEffect(() => () => disposeTree(model), [model]);

  // Presses down 3px and returns once.
  const run = useCallback((e: Event) => {
    if ((e as CustomEvent<{ on?: boolean }>).detail?.on === false) return;
    const cssWidth = view.width / view.ratio || 280;
    const press = (3 / cssWidth) * PANEL;
    const [, y] = POSES.cursor.position;
    gsap.killTweensOf(model.position);
    gsap
      .timeline({ onUpdate: redraw })
      .to(model.position, { y: y - press, duration: 0.12, ease: 'power2.out' })
      .to(model.position, { y, duration: 0.32, ease: 'power2.inOut' });
  }, [model, redraw, view]);
  useCue(view, PLAY, run);

  return (
    <Panel view={view} name="cursor">
      <primitive object={model} position={POSES.cursor.position} rotation={POSES.cursor.rotation} />
    </Panel>
  );
}
