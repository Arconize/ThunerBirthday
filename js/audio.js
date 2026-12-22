// Crisp Tactical & Crystalline Web Audio Synthesizer + BGM Controller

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
    bgm.syncPlayback();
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

class BgmController {
  constructor(soundEngine) {
    this.sound = soundEngine;
    this.tracks = {
      theme: document.getElementById('theme-audio'),
      minigame: document.getElementById('minigame-audio'),
      whoAndwhy: document.getElementById('whoandwhy-audio')
    };
    this.desiredTrack = null;
    this.targetVolume = 0.45; // میزان صدا (بین 0 تا 1) تا روی افکت‌ها غالب نشود
    this.fadeIds = new Map();
    this.unlockBound = false;
  }

  _cancelFade(name) {
    const id = this.fadeIds.get(name);
    if (id) {
      cancelAnimationFrame(id);
      this.fadeIds.delete(name);
    }
  }

  _fade(name, toVol, durationMs = 350, onDone = null) {
    const audio = this.tracks[name];
    if (!audio) return;
    this._cancelFade(name);

    const fromVol = audio.volume;
    if (durationMs <= 0 || Math.abs(toVol - fromVol) < 0.005) {
      audio.volume = toVol;
      if (onDone) onDone();
      return;
    }

    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / durationMs);
      audio.volume = Math.max(0, Math.min(1, fromVol + (toVol - fromVol) * p));
      if (p < 1) {
        this.fadeIds.set(name, requestAnimationFrame(step));
      } else {
        this.fadeIds.delete(name);
        if (onDone) onDone();
      }
    };
    this.fadeIds.set(name, requestAnimationFrame(step));
  }

  _bindAutoplayUnlock() {
    if (this.unlockBound) return;
    this.unlockBound = true;
    const retry = () => {
      this.unlockBound = false;
      window.removeEventListener('pointerdown', retry);
      window.removeEventListener('keydown', retry);
      this.syncPlayback();
    };
    window.addEventListener('pointerdown', retry, { once: true });
    window.addEventListener('keydown', retry, { once: true });
  }

  _stopTrack(name, resetTime = true) {
    const audio = this.tracks[name];
    if (!audio) return;
    if (audio.paused && audio.volume === 0) {
      if (resetTime) audio.currentTime = 0;
      return;
    }
    this._fade(name, 0, 320, () => {
      audio.pause();
      if (resetTime) audio.currentTime = 0;
    });
  }

  _playTrack(name) {
    const audio = this.tracks[name];
    if (!audio || !this.sound.enabled) return;

    audio.loop = true;
    if (audio.paused) {
      audio.volume = 0;
      const p = audio.play();
      if (p !== undefined) {
        p.then(() => {
          if (this.desiredTrack === name && this.sound.enabled) {
            this._fade(name, this.targetVolume, 400);
          } else {
            audio.pause();
            audio.currentTime = 0;
          }
        }).catch(() => {
          this._bindAutoplayUnlock();
        });
      } else {
        this._fade(name, this.targetVolume, 400);
      }
    } else {
      this._fade(name, this.targetVolume, 320);
    }
  }

  setTrack(trackName) {
    this.desiredTrack = trackName;
    this.syncPlayback();
  }

  syncPlayback() {
    for (const name of Object.keys(this.tracks)) {
      if (name === this.desiredTrack && this.sound.enabled) {
        this._playTrack(name);
      } else {
        const isSwitchingAway = name !== this.desiredTrack;
        this._stopTrack(name, isSwitchingAway);
      }
    }
  }
}

export const sound = new SoundEngine();
export const bgm = new BgmController(sound);