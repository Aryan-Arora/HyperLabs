import { createRoot, type Root } from 'react-dom/client';
import { Stage } from './Stage';
import type { SceneName, View } from './types';

let root: Root | undefined;
let views: View[] = [];
let count = 0;

function describe(canvas: HTMLCanvasElement): View {
  const bleed = (canvas.dataset['bleed'] ?? '0 0 0 0').split(' ').map(Number);
  return {
    id: ++count,
    scene: canvas.dataset['scene'] as SceneName,
    canvas,
    image: canvas.dataset['image'],
    bleed: [bleed[0] ?? 0, bleed[1] ?? 0, bleed[2] ?? 0, bleed[3] ?? 0],
    width: 0,
    height: 0,
    ratio: 1,
    visible: false,
    dirty: true,
    world: undefined,
    camera: undefined,
    before: undefined,
  };
}

/** Adds views to the shared stage, starting it on first use. */
export function show(canvases: HTMLCanvasElement[]): void {
  if (!root) {
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:0;top:0;width:8px;height:8px;opacity:0;pointer-events:none;z-index:-1;overflow:hidden';
    document.body.append(host);
    root = createRoot(host);
  }
  views = [...views, ...canvases.map(describe)];
  root.render(<Stage views={views} />);
}
