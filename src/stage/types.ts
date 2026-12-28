import type * as THREE from 'three';

export type SceneName = 'megaphone' | 'knight' | 'cursor' | 'phone' | 'laptop' | 'tablet';

export const PLAY = 'stage:play';
export const LIGHT = 'stage:light';

/** One framed view of the studio: a plain 2D canvas in the page that receives frames from the shared renderer. */
export interface View {
  readonly id: number;
  readonly scene: SceneName;
  readonly canvas: HTMLCanvasElement;
  /** Cropped still for the screen, if the object has one. */
  readonly image: string | undefined;
  /** Empty space around the object, in CSS pixels: top, right, bottom, left. */
  readonly bleed: readonly [number, number, number, number];
  width: number;
  height: number;
  ratio: number;
  visible: boolean;
  dirty: boolean;
  world: THREE.Scene | undefined;
  camera: THREE.Camera | undefined;
  /** Set by scenes that need passes before the main render (floor reflections). */
  before: ((renderer: THREE.WebGLRenderer) => void) | undefined;
}
