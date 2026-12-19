import { describe, expect, it } from 'vitest';
import { createGestureMachine, dampFactor } from './characterAnimation';

const run = (m: ReturnType<typeof createGestureMachine>, seconds: number, step = 1 / 60) => {
  const done: string[] = [];
  for (let t = 0; t < seconds; t += step) done.push(...m.advance(step));
  return done;
};

describe('character animation state machine', () => {
  it('salute holds full weight and completes exactly once, returning to idle', () => {
    const m = createGestureMachine();
    expect(m.trigger('salute')).toBe(true);
    run(m, 1);
    expect(m.state.saluting).toBe(true);
    expect(m.state.saluteWeight).toBeGreaterThan(0.95);
    const done = run(m, 3);
    expect(done).toEqual(['salute']);
    expect(m.state.active).toBe('idle');
    expect(m.state.saluting).toBe(false);
    expect(run(m, 1)).toEqual([]);
  });

  it('competing gesture during salute queues instead of pulling the arm down', () => {
    const m = createGestureMachine();
    m.trigger('salute');
    run(m, 1);
    expect(m.trigger('welcome')).toBe(true);
    run(m, 0.5);
    expect(m.state.active).toBe('salute');
    expect(m.state.saluteWeight).toBeGreaterThan(0.95);
    const done = run(m, 2);
    expect(done).toContain('salute');
    expect(m.state.active).toBe('welcome');
  });

  it('re-triggering the active gesture is ignored (no snap, no double completion)', () => {
    const m = createGestureMachine();
    m.trigger('salute');
    run(m, 1);
    const weight = m.state.saluteWeight;
    expect(m.trigger('salute')).toBe(false);
    run(m, 0.1);
    expect(m.state.saluteWeight).toBeGreaterThanOrEqual(weight - 0.01);
    expect(run(m, 3)).toEqual(['salute']);
  });

  it('rapid gesture switching cross-fades without blend snapping to zero', () => {
    const m = createGestureMachine();
    m.trigger('explain');
    run(m, 1);
    expect(m.state.blend).toBeGreaterThan(0.9);
    m.trigger('point');
    m.advance(1 / 60);
    expect(m.state.active).toBe('point');
    expect(m.state.blend).toBeGreaterThan(0.5);
    m.trigger('think');
    m.advance(1 / 60);
    expect(m.state.blend).toBeGreaterThan(0.5);
    expect(run(m, 5)).toEqual(['think']);
    expect(m.state.active).toBe('idle');
  });

  it('pause freezes gesture time (off-screen / hidden tab)', () => {
    const m = createGestureMachine();
    m.trigger('salute');
    run(m, 0.5);
    m.setPaused(true);
    expect(run(m, 5)).toEqual([]);
    expect(m.state.active).toBe('salute');
    m.setPaused(false);
    expect(run(m, 3)).toEqual(['salute']);
  });

  it('idle request during salute does not cancel the hold', () => {
    const m = createGestureMachine();
    m.trigger('salute');
    run(m, 1);
    m.trigger('idle');
    run(m, 0.5);
    expect(m.state.active).toBe('salute');
    expect(run(m, 2)).toEqual(['salute']);
    expect(m.state.active).toBe('idle');
  });

  it('reduced motion disables oscillation layer', () => {
    expect(createGestureMachine({ reducedMotion: true }).oscillation).toBe(0);
    expect(createGestureMachine().oscillation).toBe(1);
  });

  it('dampFactor is frame-rate independent', () => {
    const oneStep = dampFactor(1 / 30, 9);
    const twoSteps = 1 - (1 - dampFactor(1 / 60, 9)) ** 2;
    expect(Math.abs(oneStep - twoSteps)).toBeLessThan(1e-9);
  });
});
