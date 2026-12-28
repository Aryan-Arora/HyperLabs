import { Canvas, createPortal, useFrame, useThree } from '@react-three/fiber';
import { Component, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { CursorScene, KnightScene, MegaphoneScene } from './scenes/objects';
import { LaptopScene, PhoneScene, TabletScene } from './scenes/devices';
import { disposeStudio } from './studio';
import type { SceneName, View } from './types';

/*
  One WebGL context for the whole page.

  The renderer is never shown. Each view in the page is an ordinary 2D canvas that scrolls natively with the layout,
  and receives a copy of its frame only when something in it changed. So there is no scroll lag between 3D and HTML,
  nothing renders while idle, and offscreen views cost nothing.
*/

const SCENES: Record<SceneName, (props: { view: View }) => ReactNode> = {
  megaphone: MegaphoneScene,
  knight: KnightScene,
  cursor: CursorScene,
  phone: PhoneScene,
  laptop: LaptopScene,
  tablet: TabletScene,
};

/** Copies each changed, visible view from the shared renderer into its own canvas. */
function Compositor({ views }: { views: View[] }) {
  useFrame(({ gl }) => {
    const due = views.filter((v) => v.dirty && v.visible && v.world && v.camera && v.width > 0);
    if (due.length === 0) return;

    // The shared buffer only ever grows, so alternating between views never reallocates it.
    const buffer = gl.getDrawingBufferSize(new THREE.Vector2());
    const w = Math.max(buffer.x, ...due.map((v) => v.width));
    const h = Math.max(buffer.y, ...due.map((v) => v.height));
    if (w !== buffer.x || h !== buffer.y) {
      gl.setPixelRatio(1);
      gl.setSize(w, h, false);
    }

    for (const view of due) {
      const context = view.canvas.getContext('2d');
      if (!context) continue;
      if (view.canvas.width !== view.width || view.canvas.height !== view.height) {
        view.canvas.width = view.width;
        view.canvas.height = view.height;
      }
      view.before?.(gl);
      gl.setRenderTarget(null);
      gl.setViewport(0, 0, view.width, view.height);
      gl.setScissor(0, 0, view.width, view.height);
      gl.setScissorTest(true);
      gl.clear();
      gl.render(view.world!, view.camera!);
      context.clearRect(0, 0, view.width, view.height);
      context.drawImage(gl.domElement, 0, h - view.height, view.width, view.height, 0, 0, view.width, view.height);
      view.dirty = false;
      if (!view.canvas.dataset['live']) {
        view.canvas.dataset['live'] = 'true';
        view.canvas.dispatchEvent(new CustomEvent('stage:ready', { bubbles: true }));
      }
    }
  }, 1);
  return null;
}

function Frame({ view }: { view: View }) {
  const world = useMemo(() => new THREE.Scene(), []);
  useEffect(() => {
    view.world = world;
    return () => {
      view.world = undefined;
      view.camera = undefined;
      view.before = undefined;
      delete view.canvas.dataset['live'];
    };
  }, [view, world]);
  const Scene = SCENES[view.scene];
  return createPortal(<Suspense fallback={null}><Scene view={view} /></Suspense>, world);
}

/** Keeps `visible` and the pixel size of every view up to date. */
function Watcher({ views }: { views: View[] }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const byCanvas = new Map(views.map((v) => [v.canvas, v]));
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const view = byCanvas.get(e.target as HTMLCanvasElement);
        if (view) view.visible = e.isIntersecting;
      }
      invalidate();
    }, { rootMargin: '200px 0px' });
    const sized = new ResizeObserver((entries) => {
      for (const e of entries) {
        const view = byCanvas.get(e.target as HTMLCanvasElement);
        if (!view) continue;
        view.ratio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
        view.width = Math.round(e.contentRect.width * view.ratio);
        view.height = Math.round(e.contentRect.height * view.ratio);
        view.dirty = true;
        view.canvas.dispatchEvent(new CustomEvent('stage:resize'));
      }
      invalidate();
    });
    views.forEach((v) => {
      seen.observe(v.canvas);
      sized.observe(v.canvas);
    });
    return () => {
      seen.disconnect();
      sized.disconnect();
    };
  }, [views, invalidate]);
  return null;
}

function Housekeeping({ onLost }: { onLost: () => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    gl.autoClear = false;
    gl.setClearColor(0x000000, 0);
    const lost = (e: Event) => {
      e.preventDefault();
      onLost();
    };
    gl.domElement.addEventListener('webglcontextlost', lost);
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', lost);
      disposeStudio(gl);
    };
  }, [gl, onLost]);
  return null;
}

/** If a scene throws (a blocked file, a driver bug), drop back to that view's still instead of breaking the page. */
class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Stage({ views }: { views: View[] }) {
  const [lost, setLost] = useState(false);
  if (lost) return null;
  return (
    <Canvas
      frameloop="demand"
      dpr={1}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping }}
      style={{ width: 8, height: 8 }}
      resize={{ scroll: false }}
    >
      <Housekeeping onLost={() => setLost(true)} />
      <Watcher views={views} />
      <Compositor views={views} />
      {views.map((view) => (
        <Safe key={view.id}><Frame view={view} /></Safe>
      ))}
    </Canvas>
  );
}
