import { useThree } from '@react-three/fiber';
import { useCallback, useEffect, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { studioEnvironment, type StudioSet } from '../studio';
import type { View } from '../types';

/** Asks for one new frame of this view. */
export function useRedraw(view: View): () => void {
  const invalidate = useThree((s) => s.invalidate);
  return useCallback(() => {
    view.dirty = true;
    invalidate();
  }, [view, invalidate]);
}

export function useStudio(set: StudioSet, intensity = 1): THREE.Scene {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.environment = studioEnvironment(gl, set);
    scene.environmentIntensity = intensity;
  }, [gl, scene, set, intensity]);
  return scene;
}

/** three only honours a material's own envMapIntensity when the map is set on the material itself. */
export function useReflections(object: THREE.Object3D, set: StudioSet): void {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    object.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial) o.material.envMap = studioEnvironment(gl, set);
    });
  }, [gl, object, set]);
}

/** Listens for an event on the view's canvas. */
export function useCue(view: View, name: string, run: (e: Event) => void): void {
  useEffect(() => {
    view.canvas.addEventListener(name, run);
    return () => view.canvas.removeEventListener(name, run);
  }, [view, name, run]);
}

/** Frees everything below an object that was not created by JSX. */
export function disposeTree(object: THREE.Object3D): void {
  object.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose();
  });
}
