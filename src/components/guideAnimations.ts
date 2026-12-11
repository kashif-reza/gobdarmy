/**
 * Shared guide-animation definitions (no Three.js import).
 *
 * Kept in this tiny module so VirtualGuidePanel can list the animation
 * buttons without statically importing ArmyGuideCommander3D — the 3D
 * component must stay lazy-loaded, or the whole Three.js chunk ships
 * on first page load.
 *
 * The commander is a procedural Three.js figure: there is NO VRM/GLB
 * model, skeleton or AnimationMixer. Every animation below is
 * procedural, eased kinematics on the arm / head / torso groups.
 */
export type GuideAnimation =
  | 'idle'
  | 'welcome'
  | 'salute'
  | 'explain'
  | 'point'
  | 'think'
  | 'goodbye';

export const GUIDE_ANIMATIONS: { name: GuideAnimation; label: string; note: string }[] = [
  { name: 'idle', label: 'Idle', note: 'Commander standing at ease' },
  { name: 'welcome', label: 'Welcome', note: 'Welcoming the visitor' },
  { name: 'salute', label: 'Salute', note: 'Saluting in official Bangladesh Army protocol' },
  { name: 'explain', label: 'Explain', note: 'Explaining with open-hand gestures' },
  { name: 'point', label: 'Point', note: 'Pointing toward the section' },
  { name: 'think', label: 'Think', note: 'Considering the question' },
  { name: 'goodbye', label: 'Goodbye', note: 'Farewell — until next time' },
];

export const GUIDE_ANIMATION_DURATIONS: Record<GuideAnimation, number> = {
  idle: Infinity,
  welcome: 2.8,
  salute: 2.3,
  explain: 4.5,
  point: 3.2,
  think: 3.6,
  goodbye: 2.6,
};
