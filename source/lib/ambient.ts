/* ============================================================================
 * AMBIENT SOUNDScape — a self-contained WebAudio lounge pad.
 * No audio files, no CDN: a slow chime arpeggio over a warm pad chord,
 * through a gentle feedback delay.
 *
 * INNATE PLAYBACK — no sound button anywhere. Browsers physically refuse to
 * emit audio before the guest's very first touch, so the pad is armed on
 * mount and begins fading in on the first gesture (the press-and-hold on the
 * vault seal). Music ducks while the tab is hidden and swells back on return.
 * ==========================================================================*/

type AudioCtor = typeof AudioContext;

class AmbientAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;
  private readonly onVisibility = (): void => {
    if (!this.ctx || !this.master || this.ctx.state === "closed") return;
    try {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      if (document.hidden) {
        this.master.gain.setTargetAtTime(0, t, 0.35); // duck politely
      } else if (this.playing) {
        this.master.gain.setTargetAtTime(0.5, t, 0.8); // swell back
      }
    } catch {
      /* audio graph unavailable — stay silent */
    }
  };

  /** Create the WebAudio graph (safe to call any time; replayed later). */
  arm(): void {
    try {
      const Ctor: AudioCtor | undefined =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
      if (!Ctor || this.ctx) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0; // muted until the guest opts in
      const delay = this.ctx.createDelay(1.2);
      delay.delayTime.value = 0.42;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.34;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.35;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 2600;

      this.master.connect(filter);
      filter.connect(this.ctx.destination);
      filter.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(this.ctx.destination);
      document.addEventListener("visibilitychange", this.onVisibility);
    } catch {
      this.ctx = null; // audio unsupported — the app stays fully functional
    }
  }

  get isPlaying(): boolean {
    return this.playing;
  }

  private get ready(): boolean {
    return !!(this.ctx && this.ctx.state !== "closed" && this.master);
  }

  private note(freq: number, at: number, dur: number, vol: number, type: OscillatorType): void {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(vol, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  /** One bar of the ambient loop — a soft plucked pentatonic chime over a pad. */
  private bar(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.05;
    // warm pad chord (Fmaj9 flavour)
    const chord = [174.61, 220.0, 261.63, 329.63];
    chord.forEach((f, i) => this.note(f, t, 7.5, 0.028 - i * 0.004, "sine"));
    // glockenspiel-style chime motif, pentatonic
    const motif = [659.25, 783.99, 880.0, 1174.66, 880.0, 659.25];
    const offsets = [0, 0.9, 1.8, 2.7, 3.9, 4.8];
    motif.forEach((f, i) => this.note(f, t + offsets[i], 2.2, 0.05, "sine"));
    this.step++;
  }

  async setPlaying(on: boolean): Promise<void> {
    if (!on) {
      this.playing = false;
      if (this.timer) window.clearInterval(this.timer);
      this.timer = null;
      if (this.ready && this.master && this.ctx) {
        this.master.gain.cancelScheduledValues(this.ctx.currentTime);
        this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
      }
      return;
    }
    this.arm();
    if (!this.ctx || !this.master) return;
    try {
      if (this.ctx.state === "suspended") await this.ctx.resume();
    } catch {
      return; // no gesture yet — the first-gesture listeners will retry
    }
    if (!this.ready || this.playing) return; // idempotent: concurrent calls stay one voice
    this.playing = true;
    if (this.master.gain.value < 0.001) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(0.5, this.ctx.currentTime, 0.8);
    }
    if (this.timer) window.clearInterval(this.timer);
    this.bar();
    this.timer = window.setInterval(() => {
      if (this.playing) this.bar();
    }, 6000);
  }

  dispose(): void {
    document.removeEventListener("visibilitychange", this.onVisibility);
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
    this.playing = false;
    try {
      this.ctx?.close();
    } catch {
      /* noop */
    }
    this.ctx = null;
    this.master = null;
  }

  /**
   * INNATE START — call once on mount. Tries immediately (succeeds on
   * browsers that already grant audio, e.g. returning guests); otherwise the
   * pad fades in on the guest's very first touch or key anywhere, which in
   * practice is the press-and-hold on the vault seal. No button, ever.
   */
  autoStart(): void {
    void this.setPlaying(true); // best-effort; silently rejected pre-gesture
    const begin = (): void => {
      void this.setPlaying(true);
      if (this.playing) {
        window.removeEventListener("pointerdown", begin);
        window.removeEventListener("touchstart", begin);
        window.removeEventListener("keydown", begin);
      }
    };
    window.addEventListener("pointerdown", begin, { passive: true });
    window.addEventListener("touchstart", begin, { passive: true });
    window.addEventListener("keydown", begin);
  }
}

export const ambient = new AmbientAudio();
