/**
 * Shared character animation state machine (no Three.js import).
 *
 * One machine drives Commander Tanvir, the floating guide and the
 * Character Studio figures, so gesture behaviour is identical everywhere
 * and unit-testable without WebGL.
 *
 * Rules (predictable interruption):
 * - Exactly one gesture is active; idle is the rest state.
 * - Salute has highest priority: a competing gesture requested during a
 *   salute is queued and starts when the salute finishes — it never
 *   pulls the salute arm down mid-hold.
 * - A new gesture interrupts a non-salute gesture by cross-fading from
 *   the current blend weight (no snap to base pose).
 * - Re-triggering the active gesture is ignored (no restart snap, no
 *   double completion).
 * - Completion fires exactly once per accepted gesture.
 * - Advance is delta-time based and pause-safe (paused time does not
 *   consume the gesture).
 * - Reduced motion: gestures fade in/out quickly with no oscillation
 *   layer (callers read `oscillation` which is 0).
 */
import {
  GUIDE_ANIMATION_DURATIONS,
  type GuideAnimation,
} from './guideAnimations';

export type CharacterGesture = GuideAnimation;

export interface GestureState {
  /** Currently rendered gesture ('idle' = rest). */
  active: CharacterGesture;
  /** Seconds elapsed in the active gesture. */
  elapsed: number;
  /** Total duration of the active gesture (Infinity for idle). */
  duration: number;
  /** Pose blend weight 0..1 (envelope in/out, interruption-aware). */
  blend: number;
  /** Salute arm weight 0..1; >0 only while salute owns the arm. */
  saluteWeight: number;
  /** Gesture queued behind a salute, if any. */
  queued: CharacterGesture | null;
  /** True between salute start and completion (UI sync). */
  saluting: boolean;
}

export interface GestureMachine {
  readonly state: GestureState;
  /** Request a gesture. Returns true if accepted (started or queued). */
  trigger(name: CharacterGesture): boolean;
  /** Advance by delta seconds. Returns gestures completed this tick. */
  advance(deltaSeconds: number): CharacterGesture[];
  /** Freeze/unfreeze time (off-screen, tab hidden, panel paused). */
  setPaused(paused: boolean): void;
  /** Return to idle immediately (blend decays via advance). */
  reset(): void;
  /** Oscillation amplitude multiplier (0 under reduced motion). */
  readonly oscillation: number;
}

const FADE_IN = 0.4;
const FADE_OUT = 0.4;
const SALUTE_FADE_IN = 0.35;

export const smoothstep = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Frame-rate-independent damping factor for lerp(current, target, k). */
export const dampFactor = (deltaSeconds: number, rate: number): number =>
  1 - Math.exp(-Math.max(0, deltaSeconds) * rate);

export function createGestureMachine(options?: {
  reducedMotion?: boolean;
  durations?: Record<CharacterGesture, number>;
}): GestureMachine {
  const durations = options?.durations ?? GUIDE_ANIMATION_DURATIONS;
  const reducedMotion = options?.reducedMotion ?? false;
  let paused = false;
  // Blend captured at interruption so the new gesture cross-fades from
  // the pose actually on screen instead of snapping through base.
  let blendFloor = 0;

  const state: GestureState = {
    active: 'idle',
    elapsed: 0,
    duration: Infinity,
    blend: 0,
    saluteWeight: 0,
    queued: null,
    saluting: false,
  };

  const start = (name: CharacterGesture) => {
    blendFloor = state.blend;
    state.active = name;
    state.elapsed = 0;
    state.duration = durations[name];
    state.saluting = name === 'salute';
    if (name === 'idle') {
      state.queued = null;
      state.saluting = false;
    }
  };

  const envelope = (): number => {
    if (state.active === 'idle') {
      // Decay any leftover blend back to rest.
      return Math.max(0, blendFloor - state.elapsed / FADE_OUT) * 1;
    }
    const fadeIn = state.active === 'salute' ? SALUTE_FADE_IN : FADE_IN;
    const envIn = smoothstep(state.elapsed / fadeIn);
    const envOut = Number.isFinite(state.duration)
      ? smoothstep((state.duration - state.elapsed) / FADE_OUT)
      : 1;
    // Interruption cross-fade: never drop below the decaying floor of
    // the previous pose during fade-in.
    const floor = blendFloor * Math.max(0, 1 - state.elapsed / FADE_IN);
    return Math.min(1, Math.max(Math.min(envIn, envOut), Math.min(floor, envOut)));
  };

  return {
    state,
    oscillation: reducedMotion ? 0 : 1,
    trigger(name) {
      if (name === state.active && name !== 'idle') return false;
      if (state.saluting && name !== 'salute' && name !== 'idle') {
        state.queued = name;
        return true;
      }
      if (name === 'idle' && state.saluting) {
        // Idle request during salute: queue the return, keep the hold.
        state.queued = 'idle';
        return true;
      }
      start(name);
      return true;
    },
    advance(deltaSeconds) {
      const completed: CharacterGesture[] = [];
      if (paused || deltaSeconds <= 0) return completed;
      const delta = Math.min(deltaSeconds, 0.1);
      state.elapsed += delta;
      if (
        state.active !== 'idle' &&
        Number.isFinite(state.duration) &&
        state.elapsed >= state.duration
      ) {
        completed.push(state.active);
        const next = state.queued;
        state.queued = null;
        state.saluting = false;
        blendFloor = state.blend;
        if (next && next !== 'idle') {
          start(next);
        } else {
          state.active = 'idle';
          state.elapsed = 0;
          state.duration = Infinity;
        }
      }
      state.blend = envelope();
      state.saluteWeight =
        state.active === 'salute' ? state.blend : 0;
      return completed;
    },
    setPaused(value) {
      paused = value;
    },
    reset() {
      state.queued = null;
      state.saluting = false;
      blendFloor = state.blend;
      state.active = 'idle';
      state.elapsed = 0;
      state.duration = Infinity;
      state.saluteWeight = 0;
    },
  };
}
