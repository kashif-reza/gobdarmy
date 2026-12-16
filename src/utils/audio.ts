/**
 * Procedural Web Audio API Sound Synthesizer for Tactical BD Simulator
 * Zero external mp3/wav dependencies - 100% generated in real-time
 */

class TacticalSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private lastPlayedAt: Record<string, number> = {};
  public enabled: boolean = true;

  constructor() {
    // Lazy initialize AudioContext on first user interaction to comply with browser autoplay policies
  }

  /**
   * Returns a running context, or null when sound must stay silent.
   *
   * Creating/resuming an AudioContext before the visitor has ever
   * interacted makes Chrome log "The AudioContext was not allowed to
   * start" and leaves the context suspended, so cues triggered
   * programmatically (guide welcome on navigation, salute latch, …)
   * either error in the console or burst out later, stacked. Until
   * `navigator.userActivation.hasBeenActive` we simply do not create
   * the context at all — no warning, no queued sound.
   */
  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    const activation = (navigator as any).userActivation;
    if (activation && !activation.hasBeenActive) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      // One master bus so every cue shares level and can never clip
      // when two cues overlap.
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      // resume() returns a promise; swallow rejection (autoplay policy)
      // instead of leaving an unhandled rejection in the console.
      // Sounds requested while still suspended are dropped, not queued
      // to burst out stacked when the context later starts.
      this.ctx.resume().catch(() => undefined);
      return null;
    }
    if (this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  /** Output node for every cue (master bus, never raw destination). */
  private out(ctx: AudioContext): AudioNode {
    return this.master ?? ctx.destination;
  }

  /**
   * Anti-stack throttle: rapid animation triggers (button mashing,
   * view changes) used to fire the same cue many times a second,
   * which sounded like speaker crackle/errors. Same cue at most
   * once per 140ms.
   */
  private throttled(key: string): boolean {
    const now = performance.now();
    if (now - (this.lastPlayedAt[key] ?? 0) < 140) return true;
    this.lastPlayedAt[key] = now;
    return false;
  }

  // Soft tactical click for buttons
  public playClick(): void {
    if (this.throttled('click')) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, t);
      osc.frequency.exponentialRampToValueAtTime(300, t + 0.045);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.035, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

      osc.connect(gain);
      gain.connect(this.out(ctx));

      osc.start(t);
      osc.stop(t + 0.055);
    } catch {
      // Audio error suppressed
    }
  }

  // Archival card 3D flip flutter / page turn sound
  public playCardFlip(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      // White noise buffer burst filtered for card turn whoosh
      const bufferSize = ctx.sampleRate * 0.08;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.08);
      filter.Q.setValueAtTime(3.0, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.out(ctx));

      noise.start();
      noise.stop(ctx.currentTime + 0.08);
    } catch {
      // Ignore
    }
  }

  // Subtle clock tick during exam countdown
  public playTimerTick(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);

      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.02);

      osc.connect(gain);
      gain.connect(this.out(ctx));

      osc.start();
      osc.stop(ctx.currentTime + 0.02);
    } catch {
      // Ignore
    }
  }

  // Warning alert when timer is low (e.g. under 10 seconds or expiration)
  public playTimerWarningAlert(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      // Two quick pulsing alert beeps
      [0, 0.12].forEach((delay) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(950, ctx.currentTime + delay);
        osc.frequency.setValueAtTime(880, ctx.currentTime + delay + 0.04);

        gain.gain.setValueAtTime(0.06, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.08);

        // Low-pass filter for a pleasant tactical headset radio sound
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2200, ctx.currentTime + delay);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.out(ctx));

        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.08);
      });
    } catch {
      // Ignore
    }
  }

  // Task completion positive chime
  public playTaskComplete(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      // Ascending major dual-tone chime
      const notes = [587.33, 880]; // D5 -> A5
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.09);

        gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.09 + 0.22);

        osc.connect(gain);
        gain.connect(this.out(ctx));

        osc.start(ctx.currentTime + idx * 0.09);
        osc.stop(ctx.currentTime + idx * 0.09 + 0.22);
      });
    } catch {
      // Ignore
    }
  }

  // Task error / timeout buzz
  public playTaskError(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(140, ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.out(ctx));

      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch {
      // Ignore
    }
  }

  // Final exam completion fanfare
  public playExamCompletionFanfare(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      // Chord arpeggio: C5, E5, G5, C6
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        const start = ctx.currentTime + idx * 0.1;
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.07, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.6);

        osc.connect(gain);
        gain.connect(this.out(ctx));

        osc.start(start);
        osc.stop(start + 0.6);
      });
    } catch {
      // Ignore
    }
  }

  // Tactical military radio chirp / squelch transmission burst
  public playRadioChirp(): void {
    if (this.throttled('chirp')) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      // Short filtered burst simulating tactical radio squelch.
      // Frequency and gain are ramped, never stepped: the old
      // setValueAtTime jumps + instant 0.05 gain produced an audible
      // click/pop on phone speakers.
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1560, t);
      osc.frequency.exponentialRampToValueAtTime(2090, t + 0.045);
      osc.frequency.exponentialRampToValueAtTime(1560, t + 0.09);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1900, t);
      filter.Q.setValueAtTime(2.5, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.035, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.out(ctx));

      osc.start(t);
      osc.stop(t + 0.12);
    } catch {
      // Ignore
    }
  }

  // Crisp military salute snap acknowledgment sound
  public playSaluteAcknowledge(): void {
    if (this.throttled('salute')) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      // Sharp military snap followed by low resonance, with a short
      // attack ramp so the snap does not pop the speaker.
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1100, t);
      osc.frequency.exponentialRampToValueAtTime(440, t + 0.09);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.07, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

      osc.connect(gain);
      gain.connect(this.out(ctx));

      osc.start(t);
      osc.stop(t + 0.12);
    } catch {
      // Ignore
    }
  }

  // Gear buckle click
  public playGearToggle(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(650, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.out(ctx));

      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {
      // Ignore
    }
  }
}

export const soundEngine = new TacticalSoundEngine();
