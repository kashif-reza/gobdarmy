# Character Studio Audit — Commander Tanvir & Three-Character Experience

Date: 19 December 2026. Repository `kashif-reza/gobdarmy`.
Live production main verified via GitHub: `d3b2309` (merge PR #34).
This work stacks on draft PR #35 head `a791017` (`fix/gba-phone-ux-001`)
because PR #35 already changes Commander phone framing/controls; branching
from main would create avoidable conflicts in the same component.
Preview only — no merge without owner approval.

## Existing architecture (confirmed)

- `src/components/ArmyGuideCommander3D.tsx` (~1,740 lines): procedural
  Three.js Commander Tanvir. No GLB/VRM/FBX/OBJ model, no skeleton, no
  `AnimationMixer` anywhere in the repo (searched `public/` + `src/`).
  Poses are hand-authored joint angles on arm/head/torso groups,
  cross-faded with a smoothstep envelope + exponential damping.
- `src/components/guideAnimations.ts`: shared gesture names/labels/
  durations, deliberately Three-free so the guide panel can list buttons
  without importing the 3D chunk.
- `src/components/VirtualGuidePanel.tsx`: floating guide; lazy-loads the
  Commander, drives contextual animations via `externalAnimation` nonce.
- `src/components/Personnel3DExplorer.tsx`: procedural Army/Navy/Air
  Force figures with circular hotspot markers, drag rotate, pinch/wheel
  zoom, reset. Arms were static meshes (no shoulder pivots), idle =
  breathing bob + sway + blink only.
- `src/data/personnelData.ts`: three characters, credited photos,
  hotspot evidence labels. Uniforms follow documented catalogue entries;
  no invented insignia.
- Dashboard mounts Commander + Radar behind `Gated3D` (lazy, near-
  viewport, reduced-motion placeholder). Personnel view lazy-loads the
  explorer. Three.js is code-split; not in the initial bundle.
- Dependencies: three 0.187, React 19, Vite 8, Vitest 5. No animation
  library needed; none added.

## Confirmed animation bugs (code-level)

1. **Salute latch defeated by generic blend.** The salute override blends
   the target pose by `saluteWeight`, but the final joint mix multiplies
   by the generic channel `blend`. A competing contextual gesture resets
   `animTime`, so `blend ≈ 0` and both arms are pulled back to base —
   the latch comment claims protection the math does not provide.
   Reproduction: trigger Salute, immediately trigger Welcome/Explain
   (guide panel does this on view change); salute arm drops.
2. **Salute completion timer leaks / double-fires.** `setTimeout(2000)`
   for `onSaluteComplete` is never stored or cleared: unmount still
   fires it, rapid re-trigger stacks timers and double-counts.
3. **Salute re-trigger snaps.** Re-triggering resets `saluteWeight = 0`
   and restarts the wall clock, snapping a raised arm down.
4. **UI/state desync.** A competing gesture sets `isSaluting=false`
   while the latch is still holding the pose; button/note disagree with
   the rendered character.
5. **Frame-rate-dependent smoothing.** Head tracking (`0.08`), drag
   rotation (`0.1`) and orbit (`0.03`) use fixed per-frame lerp factors:
   motion is ~2× faster at 120 Hz than 60 Hz, slower at 30 Hz.
6. **Personnel figures cannot gesture.** Arms are single static meshes
   with no pivot; Navy/Air Force characters have no gesture system.
7. **Personnel explorer renders forever once mounted** (no off-screen /
   tab-hidden pause), DPR cap 2 on phones, shadow map 1024.

## Potential problems (not confirmed without device profiling)

- Real-device FPS / thermal throttling on the owner's phone.
- Two Commander instances (dashboard + guide panel) if both mounted.
- Shadow-map cost on low-end GPUs (Commander already 512px on phone
  after PR #35; explorer still 1024).

## Model assets

None. All characters are procedural. Rigging a GLB would require a
licensed, correctly-uniformed Bangladesh model, which does not exist in
the repo and must not be replaced with random internet models. The
appropriate solution is articulated procedural pivots driven by a shared
animation state machine — exactly what this branch implements. If a
licensed GLB arrives later, `buildCharacter()` / Commander construction
can be swapped while keeping the state machine and anchor ids.

## Recommended architecture (implemented on this branch)

- `src/components/characterAnimation.ts`: pure, Three-free state
  machine. One active gesture, salute highest priority (competing
  gestures queue behind it instead of fighting it), predictable
  interruption (new gesture cross-fades from current blend, never
  snaps), delta-time advance, pause freeze, completion event exactly
  once, reduced-motion = short fade, no oscillation.
- Commander consumes the machine for trigger/blend/salute weight;
  salute arm mix uses `max(blend, saluteWeight)`.
- Personnel explorer arms become shoulder-pivot groups; the same
  machine drives simplified salute/welcome/explain/point/think/goodbye
  poses for Navy/Air Force (and Army figure in studio).
- `src/components/CharacterStudio.tsx`: dedicated studio inside the
  Personnel route — three fictional educational characters, selection,
  gestures, rotate/zoom (existing), fullscreen, reset, uniform hotspot
  inspection, info panel. One character mounted at a time (lazy,
  disposed on switch). Floating guide unchanged and non-competing:
  studio is a destination, guide is an assistant; both share the
  animation definitions/machine.

## Risks

- Pose angles for explorer figures are schematic (single-piece arms, no
  forearm bend) — labelled fictional/educational, not drill-accurate.
- Stacked on PR #35: merge order #35 first, then this PR retargets main.
- Fullscreen API varies on mobile browsers; failure is silent/no-op.
