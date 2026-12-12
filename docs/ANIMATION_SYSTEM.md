# Animation system

Motion and CSS share the timing and easing conventions in `src/components/immersive/motion.tsx` and `src/app/immersive.css`. Components use short opacity and transform effects. Initial text and controls are rendered on the server. The visitor chooses Full, Reduced or Minimal motion from Appearance or the command palette. The selection is stored locally, and a system reduced-motion preference limits Full motion.

The hero uses a late-loaded Canvas 2D renderer that projects a sphere of connected three-dimensional points. It loads after critical content on eligible desktop devices, caps pixel ratio and drawing frequency, and stops when offscreen or when the document is hidden. Pointer input adjusts the projection. Constrained devices and browsers without the necessary canvas support render the photograph and static backdrop. [Motion accessibility guide](https://motion.dev/docs/react-accessibility)

Buttons and navigation retain native focus and input behavior. Persistent animation has pause controls. Terminal matrix mode is temporary and accessible through its own exit control. The ambient audio player requires both an approved configured file and an explicit visitor action. Seasonal accent and spoken assistant output ship disabled by default.
