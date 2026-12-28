/*
  Where each object stands inside its square panel (1 unit = 100px of the 724px panel in services-still.png, origin in
  the centre). Shared with scripts/bake-shadows.ts, so re-run `npm run models` after changing one.
*/
export const POSES = {
  megaphone: { position: [-1.74, 0.45, 0] as [number, number, number], floor: -2.62 },
  knight: { position: [-0.08, -2.82, 0] as [number, number, number], yaw: 0.36, floor: -2.82 },
  cursor: {
    position: [-0.02, 0.1, 0] as [number, number, number],
    rotation: [-0.16, 0.4, 0.02] as [number, number, number],
    floor: -2.6,
  },
};
