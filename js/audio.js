// Synthesized Web Audio Sound & Melody Engine (Zero External Dependencies)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.isPlayingSong = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.init();
      this.playPop(660);
    }
    return this.enabled;
  }

  tone(freq, duration = 0.12, type = 'sine', gainVal = 0.14, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPop(freq = 520) {
    this.tone(freq, 0.09, 'sine', 0.13);
  }

  playSlide() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.11);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playKeyPickup() {
    this.tone(587.33, 0.1, 'triangle', 0.15, 0);
    this.tone(880, 0.18, 'triangle', 0.16, 0.08);
  }

  playError() {
    this.tone(210, 0.14, 'sawtooth', 0.09, 0);
    this.tone(165, 0.18, 'sawtooth', 0.09, 0.09);
  }

  playNote(index) {
    // Pleasant C Major Pentatonic: C5, D5, E5, G5, A5, C6
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = notes[index % notes.length];
    this.tone(freq, 0.32, 'triangle', 0.18, 0);
  }

  playWin() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      this.tone(f, 0.28, 'triangle', 0.15, idx * 0.075);
    });
  }

  playHappyBirthday() {
    if (!this.enabled) {
      this.enabled = true;
    }
    this.init();
    if (!this.ctx || this.isPlayingSong) return;

    this.isPlayingSong = true;
    // Happy Birthday melody in F major / C major: (freq, beats)
    const G4 = 392.0, A4 = 440.0, B4 = 493.88, C5 = 523.25,
          D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99;
    const seq = [
      [G4, 0.32], [G4, 0.18], [A4, 0.45], [G4, 0.45], [C5, 0.45], [B4, 0.85],
      [G4, 0.32], [G4, 0.18], [A4, 0.45], [G4, 0.45], [D5, 0.45], [C5, 0.85],
      [G4, 0.32], [G4, 0.18], [G5, 0.45], [E5, 0.45], [C5, 0.45], [B4, 0.45], [A4, 0.8],
      [F5, 0.32], [F5, 0.18], [E5, 0.45], [C5, 0.45], [D5, 0.45], [C5, 1.0]
    ];

    let offset = 0.05;
    seq.forEach(([freq, dur]) => {
      this.tone(freq, dur * 0.92, 'triangle', 0.17, offset);
      this.tone(freq * 0.5, dur * 0.9, 'sine', 0.07, offset);
      offset += dur;
    });

    setTimeout(() => {
      this.isPlayingSong = false;
    }, offset * 1000 + 200);
  }
}

export const sound = new SoundEngine();
