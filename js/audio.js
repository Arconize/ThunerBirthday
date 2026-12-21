// Crisp Tactical & Crystalline Web Audio Synthesizer

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.isPlayingSong = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.init();
      this.playClick(740);
    }
    return this.enabled;
  }

  tone(freq, duration = 0.1, type = 'triangle', gainVal = 0.12, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick(freq = 620) {
    this.tone(freq, 0.065, 'sine', 0.11);
  }

  playPop(freq = 620) {
    this.playClick(freq);
  }

  playSlide() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playShard() {
    this.tone(783.99, 0.09, 'triangle', 0.13, 0);
    this.tone(1174.66, 0.16, 'sine', 0.14, 0.06);
  }

  playError() {
    this.tone(155, 0.12, 'sawtooth', 0.08, 0);
    this.tone(130, 0.15, 'sawtooth', 0.08, 0.08);
  }

  playWin() {
    // Crisp minor-9th / cyber-crystal arpeggio
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((f, idx) => {
      this.tone(f, 0.24, 'triangle', 0.13, idx * 0.065);
    });
  }

  playHappyBirthday() {
    if (!this.enabled) this.enabled = true;
    this.init();
    if (!this.ctx || this.isPlayingSong) return;

    this.isPlayingSong = true;
    const G4 = 392.0, A4 = 440.0, B4 = 493.88, C5 = 523.25,
          D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99;
    const seq = [
      [G4, 0.3], [G4, 0.16], [A4, 0.42], [G4, 0.42], [C5, 0.42], [B4, 0.8],
      [G4, 0.3], [G4, 0.16], [A4, 0.42], [G4, 0.42], [D5, 0.42], [C5, 0.8],
      [G4, 0.3], [G4, 0.16], [G5, 0.42], [E5, 0.42], [C5, 0.42], [B4, 0.42], [A4, 0.76],
      [F5, 0.3], [F5, 0.16], [E5, 0.42], [C5, 0.42], [D5, 0.42], [C5, 0.95]
    ];

    let offset = 0.05;
    seq.forEach(([freq, dur]) => {
      this.tone(freq, dur * 0.9, 'sine', 0.15, offset);
      this.tone(freq * 2, dur * 0.5, 'triangle', 0.04, offset);
      offset += dur;
    });

    setTimeout(() => {
      this.isPlayingSong = false;
    }, offset * 1000 + 200);
  }
}

export const sound = new SoundEngine();
