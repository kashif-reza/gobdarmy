# Character Studio — Implementation Report

Date: 19 December 2026. Branch `feature/character-studio`, stacked on
draft PR #35 (`fix/gba-phone-ux-001`, head `a791017`) which is based on
production main `d3b2309`. Preview only — **no merge without owner
approval**. Merge order: PR #35 first, then retarget this PR to main.

## Original problems (see docs/character-studio-audit.md)

Salute latch defeated by generic blend; salute completion timer leaked
and could double-fire; salute re-trigger snapped; UI desync during
competing gestures; frame-rate-dependent smoothing; Navy/Air Force
figures had static arms and no gestures; explorer rendered forever
off-screen at DPR 2 on phones; no unified three-character experience.

## Changes implemented

1. `src/components/characterAnimation.ts` — shared, Three-free gesture
   state machine: one active gesture, salute priority with queue,
   interruption cross-fade from current blend, re-trigger ignored,
   exactly-once completion, delta-time advance, pause freeze,
   reduced-motion oscillation off, frame-rate-independent `dampFactor`.
2. `src/components/characterAnimation.test.ts` — 8 unit tests: salute
   hold/completion, queue behind salute, re-trigger, rapid switching,
   pause, idle-during-salute, reduced motion, damping independence.
3. `ArmyGuideCommander3D.tsx` — consumes the machine (trigger gate,
   queued-gesture handoff in loop, pause sync, reduced-motion
   oscillation), salute arm mix uses `max(blend, saluteWeight)`,
   salute-complete timer stored/cleared on re-trigger and unmount,
   head/drag/orbit smoothing converted to delta-time damping.
   Existing controls, stance, headgear, audio, framing preserved.
4. `Personnel3DExplorer.tsx` — arms rebuilt on shoulder pivots (rest
   pose unchanged), gesture + zoom-signal props driven by the shared
   machine, simplified schematic poses for all 7 gestures,
   IntersectionObserver + tab-hidden pause, phone DPR cap 1.5, phone
   shadow map 512, portrait aspect-aware camera distance.
5. `src/components/CharacterStudio.tsx` — dedicated studio: Commander
   Tanvir / Naval Officer / Air Force Pilot selection, large stage,
   gestures, zoom buttons, fullscreen, reset camera & posture,
   uniform-kit inspection with sources/evidence, character info,
   bilingual EN/বাংলা, fictional-educational labelling. One character
   mounted at a time; lazy chunks; disposal on switch via existing
   component cleanup.
6. `PersonnelView.tsx` — "CHARACTER STUDIO" entry; existing photo
   dialogue, 3D Explorer 2.0, Commander guide link and Uniform
   Encyclopedia entries preserved. Floating guide unchanged.

## Animation architecture

Procedural only — the repo has no GLB/VRM/FBX/OBJ model or skeleton.
Commander keeps authored two-segment arm poses; explorer figures use
single-piece arm pivots, so their salute is schematic (arm raised
beside the head, no forearm bend to the temple). This is labelled
fictional/educational in the UI and must not be presented as
drill-accurate. A future licensed GLB can replace figure construction
while keeping the state machine, gesture names and hotspot anchors.

## Performance

- No new dependencies; Three.js remains code-split/lazy.
- Explorer: off-screen/tab-hidden render pause, phone DPR 1.5,
  512px phone shadows.
- Commander: existing gated mounting + pause retained; machine time
  freezes while paused.
- Real-device FPS not measured in VM; owner phone check decides.

## Testing (executed)

- `npm run lint` (tsc --noEmit): clean.
- `npm test`: 22/22 passed (6 files, incl. 8 new state-machine tests).
- `npm run build`: pass (existing large-chunk warning only).
- Headless Chromium (SwiftShader) against production build:
  Personnel → Character Studio, Commander mobile 390, Navy salute
  mobile 390, Air Force welcome desktop 1440 — overflow 0, page
  errors 0. Screenshots reviewed visually; portrait camera crop found
  and fixed during QA.
- Not executed: real-device touch/FPS, fullscreen on physical phone,
  WebGL-unavailable path (existing fallback code retained), guide
  panel open/close regression beyond typecheck/build.

## Known limitations

- Explorer salute/wave are schematic single-piece-arm poses.
- Fullscreen may no-op on some mobile browsers (caught silently).
- Stacked on PR #35; do not merge before it.
- Owner phone check + final approval required before merge.
