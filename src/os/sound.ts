type AnyWin = Window & { webkitAudioContext?: typeof AudioContext };

class SoundEngine {
  private ctx: AudioContext | null = null;
  muted = false;

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const w = window as AnyWin;
        this.ctx = w.webkitAudioContext ? new w.webkitAudioContext() : new AudioContext();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain: number, when = 0, slide?: number) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  click() { this.tone(2100, 0.03, 'square', 0.045); this.tone(720, 0.05, 'sine', 0.035, 0.006); }
  clack() { this.tone(150, 0.07, 'square', 0.09); this.tone(92, 0.1, 'sine', 0.07, 0.012); }
  pop() { this.tone(480, 0.14, 'sine', 0.12, 0, 940); }
  shutter() { this.tone(1900, 0.05, 'square', 0.07); this.tone(310, 0.09, 'sine', 0.1, 0.05); }
  send() { this.tone(880, 0.1, 'sine', 0.07, 0, 1320); }
  receive() { this.tone(620, 0.12, 'sine', 0.07, 0, 440); }

  chime() {
    [392, 523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, 1.7, 'sine', 0.085, i * 0.3));
    this.tone(196, 2.4, 'triangle', 0.045, 0.12);
  }

  hum() {
    this.tone(55, 3, 'sine', 0.15);
    this.tone(110, 3, 'sine', 0.06);
    this.tone(36, 3, 'sine', 0.1);
  }
}

export const sound = new SoundEngine();
