/** Shared physical motion presets. Keep the v0.3 default; offer alternatives for future consumers. */
export const motionPresets = {
  glide: {stiffness:300,damping:27,mass:1},
  gentle: {stiffness:250,damping:30,mass:1},
  snappy: {stiffness:420,damping:32,mass:1}
} as const;
export type MotionPreset = keyof typeof motionPresets;
