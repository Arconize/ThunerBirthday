// Celebration Particle Confetti Engine & Interactive Birthday Cake

import { sound } from './audio.js';

class ConfettiFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.running = false;
    this.paused = false;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  burst(count = 75, originX = 0.5, originY = 0.35) {
    if (this.paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const colors = ['#ff6b9d', '#ffd166', '#4cc9f0', '#06d6a0', '#c77dff', '#ffffff'];
    const cx = this.canvas.width * originX;
    const cy = this.canvas.height * originY;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.22,
        life: 1,
        decay: 0.008 + Math.random() * 0.008
      });
    }

    if (!this.running) {
      this.running = true;
      requestAnimationFrame(() => this.loop());
    }
  }

  grandFireworks() {
    this.burst(90, 0.5, 0.32);
    setTimeout(() => this.burst(65, 0.22, 0.38), 260);
    setTimeout(() => this.burst(65, 0.78, 0.38), 520);
    setTimeout(() => this.burst(80, 0.5, 0.25), 850);
  }

  loop() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.paused) {
      this.particles = [];
      this.running = false;
      return;
    }

    this.particles = this.particles.filter((p) => p.life > 0);
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18; // gravity
      p.vx *= 0.99;
      p.rot += p.vrot;
      p.life -= p.decay;

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rot);
      this.ctx.globalAlpha = Math.max(0, p.life);
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      this.ctx.restore();
    }

    if (this.particles.length > 0) {
      requestAnimationFrame(() => this.loop());
    } else {
      this.running = false;
    }
  }
}

export function setupFinaleController(fx, getDict) {
  const candles = Array.from(document.querySelectorAll('.candle'));
  const promptEl = document.getElementById('candle-prompt');
  const songBtn = document.getElementById('btn-play-song');
  const micBtn = document.getElementById('btn-blow-mic');
  let micStream = null;

  function checkAllOut() {
    const anyLit = candles.some((c) => c.classList.contains('lit'));
    if (!anyLit) {
      promptEl.textContent = getDict().candlesOutMsg;
      fx.grandFireworks();
      sound.playHappyBirthday();
      stopMic();
    }
  }

  function extinguishCandle(c) {
    if (!c.classList.contains('lit')) return;
    c.classList.remove('lit');
    sound.playPop(720);
    fx.burst(25, 0.5, 0.45);
    checkAllOut();
  }

  candles.forEach((c) => {
    c.addEventListener('click', (e) => {
      e.stopPropagation();
      extinguishCandle(c);
    });
    c.addEventListener('pointerenter', (e) => {
      if (e.buttons > 0) extinguishCandle(c);
    });
  });

  // Clicking the cake body extinguishes one lit candle at a time (or relights if all are out!)
  document.getElementById('interactive-cake').addEventListener('click', () => {
    const nextLit = candles.find((c) => c.classList.contains('lit'));
    if (nextLit) {
      extinguishCandle(nextLit);
    } else {
      // Relight all candles if user clicks cake again
      candles.forEach((c) => c.classList.add('lit'));
      promptEl.textContent = getDict().candlePrompt;
      sound.playKeyPickup();
    }
  });

  songBtn.addEventListener('click', () => {
    fx.grandFireworks();
    sound.playHappyBirthday();
  });

  function stopMic() {
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
  }

  micBtn.addEventListener('click', async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      promptEl.textContent = getDict().micDenied;
      return;
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      promptEl.textContent = getDict().micListening;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const actx = new AudioCtx();
      const src = actx.createMediaStreamSource(micStream);
      const analyser = actx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const poll = () => {
        if (!micStream) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        if (avg > 42) {
          const lit = candles.filter((c) => c.classList.contains('lit'));
          if (lit.length > 0) {
            extinguishCandle(lit[0]);
          }
        }
        if (candles.some((c) => c.classList.contains('lit'))) {
          requestAnimationFrame(poll);
        } else {
          actx.close();
        }
      };
      requestAnimationFrame(poll);
    } catch {
      promptEl.textContent = getDict().micDenied;
    }
  });

  return {
    onEnterFinale() {
      candles.forEach((c) => c.classList.add('lit'));
      promptEl.textContent = getDict().candlePrompt;
      fx.grandFireworks();
      setTimeout(() => sound.playHappyBirthday(), 350);
    }
  };
}

export { ConfettiFX };
