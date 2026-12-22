// Main Application State, View Transitions, Animated Top-Layer Dialogs & Boot Synchronizer

import { I18N } from './i18n.js';
import { sound, bgm } from './audio.js';
import { LEVEL_MOUNTERS } from './levels.js';
import { ShardFX, setupFinaleController } from './finale.js';

const STORAGE_KEY = 'thuner_archive10_v2';

// Grid & matrix stages only (0-based indices):
// 0 = Stage 01 (9x9), 2 = Stage 03 (5x5), 4 = Stage 05 (Collapse Grid), 5 = Stage 06 (7x7 Optics), 9 = Stage 10 (7x7 Symmetry)
const GRID_MATRIX_LEVELS = new Set([0, 2, 4, 5, 9]);
let bootDone = false;

const state = {
  lang: 'fa',
  view: 'intro',
  currentLevel: 0,
  unlockedLevel: 0,
  completed: [],
  levelMoves: 0,
  totalMoves: 0,
  startedAt: Date.now(),
  elapsedCarry: 0,
  motionPaused: false
};

let cleanupCurrentLevel = null;

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  if (saved && typeof saved === 'object') {
    state.lang = saved.lang === 'en' ? 'en' : 'fa';
    state.unlockedLevel = Math.min(10, Math.max(0, Number(saved.unlockedLevel) || 0));
    state.completed = Array.isArray(saved.completed) ? saved.completed : [];
    state.totalMoves = Number(saved.totalMoves) || 0;
    state.elapsedCarry = Number(saved.elapsedCarry) || 0;
    state.currentLevel = Math.min(9, state.unlockedLevel);
  }
} catch {
  // Ignore storage restrictions
}

function saveState() {
  try {
    const secs = state.elapsedCarry + Math.floor((Date.now() - state.startedAt) / 1000);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      lang: state.lang,
      unlockedLevel: state.unlockedLevel,
      completed: state.completed,
      totalMoves: state.totalMoves,
      elapsedCarry: secs
    }));
  } catch {
    // Ignore storage restrictions
  }
}

const getDict = () => I18N[state.lang];

// Cross-browser discrete display transition probe & top-layer exit animation helper
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeTopLayer(dialog) {
  if (!dialog.open) return;
  if (!supportsTopLayerExit() && !state.motionPaused) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400))
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeTopLayer(dialog);
  });
  dialog.querySelectorAll('form[method="dialog"] button').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      closeTopLayer(dialog);
    });
  });
}

// Fallback light-dismiss for <dialog closedby="any">
if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e, dialog); });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialog)) closeTopLayer(dialog);
    });
  }
}

const fx = new ShardFX(document.getElementById('fx-canvas'));
const finaleCtrl = setupFinaleController(fx, getDict);

function transitionView(updateFn, focusTargetId) {
  if (!document.startViewTransition || state.motionPaused) {
    updateFn();
    document.getElementById(focusTargetId)?.focus({ preventScroll: true });
    return;
  }
  const vt = document.startViewTransition(() => updateFn());
  vt.finished.finally(() => {
    document.getElementById(focusTargetId)?.focus({ preventScroll: true });
  });
}

function applyTranslations() {
  const d = getDict();
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'fa' ? 'rtl' : 'ltr';
  document.getElementById('lang-label').textContent = state.lang === 'fa' ? 'EN' : 'FA';

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof d[key] === 'string') {
      el.textContent = d[key];
    }
  });

  const startBtnText = document.querySelector('#btn-start-game [data-i18n="startBtn"]');
  if (startBtnText) {
    if (state.completed.length === 10) {
      startBtnText.textContent = d.openSurpriseBtn;
    } else if (state.unlockedLevel > 0) {
      startBtnText.textContent = `${d.continueBtn}${String(state.currentLevel + 1).padStart(2, '0')}`;
    } else {
      startBtnText.textContent = d.startBtn;
    }
  }

  renderHUDProgress();

  if (state.view === 'game') {
    updateLevelTexts();
  } else if (state.view === 'finale') {
    updateFinaleStats();
  }
}

function renderHUDProgress() {
  const track = document.getElementById('hud-progress');
  track.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isDone = state.completed.includes(i);
    const isUnlocked = i <= state.unlockedLevel;
    const isActive = state.view === 'game' && state.currentLevel === i;

    btn.className = `prog-node ${isDone ? 'completed' : ''} ${isUnlocked ? 'unlocked' : ''} ${isActive ? 'active' : ''}`;
    btn.disabled = !isUnlocked;
    btn.textContent = String(i + 1).padStart(2, '0');
    btn.title = getDict().levels[i].title;
    btn.addEventListener('click', () => {
      if (isUnlocked) {
        sound.playClick(600);
        goToLevel(i);
      }
    });
    track.appendChild(btn);
  }

  const finalNode = document.createElement('button');
  finalNode.type = 'button';
  const allCleared = state.completed.length === 10;
  finalNode.className = `prog-node ${allCleared ? 'completed unlocked' : ''} ${state.view === 'finale' ? 'active' : ''}`;
  finalNode.disabled = !allCleared;
  finalNode.textContent = '★';
  finalNode.title = getDict().finaleMapItem;
  finalNode.addEventListener('click', () => {
    if (allCleared) {
      sound.playClick(660);
      showFinale();
    }
  });
  track.appendChild(finalNode);
}

function updateLevelTexts() {
  const d = getDict();
  const meta = d.levels[state.currentLevel];
  document.getElementById('level-badge').textContent = d.levelOf(state.currentLevel + 1);
  document.getElementById('level-category').textContent = meta.category;
  document.getElementById('level-title').textContent = meta.title;
  document.getElementById('level-desc').textContent = meta.desc;
  document.getElementById('move-counter').textContent = d.movesCount(state.levelMoves);
}

function bumpMoveCounter() {
  const el = document.getElementById('move-counter');
  el.textContent = getDict().movesCount(state.levelMoves);
  if (state.motionPaused) return;
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
  setTimeout(() => el.classList.remove('bump'), 180);
}

function mountCurrentLevel() {
  if (cleanupCurrentLevel) {
    cleanupCurrentLevel();
    cleanupCurrentLevel = null;
  }
  state.levelMoves = 0;
  document.getElementById('level-win-banner').hidden = true;
  updateLevelTexts();
  renderHUDProgress();

  const mountEl = document.getElementById('puzzle-mount');
  mountEl.innerHTML = '';

  cleanupCurrentLevel = LEVEL_MOUNTERS[state.currentLevel]({
    mount: mountEl,
    lang: state.lang,
    fx,
    isMotionPaused: () => state.motionPaused,
    onMove() {
      state.levelMoves++;
      state.totalMoves++;
      bumpMoveCounter();
    },
    onWin() {
      handleLevelWin();
    }
  });
}

function handleLevelWin() {
  sound.playWin();
  fx.burst(65, 0.5, 0.42);

  if (!state.completed.includes(state.currentLevel)) {
    state.completed.push(state.currentLevel);
  }
  if (state.unlockedLevel <= state.currentLevel) {
    state.unlockedLevel = Math.min(10, state.currentLevel + 1);
  }
  saveState();
  renderHUDProgress();

  const d = getDict();
  const meta = d.levels[state.currentLevel];
  document.getElementById('win-comment').textContent = meta.winMsg;

  const isLast = state.currentLevel === 9;
  document.getElementById('next-btn-text').textContent = isLast ? d.openSurpriseBtn : d.nextLevelBtn;

  document.getElementById('level-win-banner').hidden = false;
  document.getElementById('win-heading').focus({ preventScroll: true });
}

function syncBgm() {
  if (!bootDone) {
    bgm.setTrack(null);
    return;
  }
  if (state.view === 'intro') {
    bgm.setTrack('theme');
  } else if (state.view === 'game') {
    bgm.setTrack(GRID_MATRIX_LEVELS.has(state.currentLevel) ? 'minigame' : 'whoAndwhy');
  } else {
    bgm.setTrack(null);
  }
}

function goToLevel(idx) {
  fx.stopAmbient();
  state.currentLevel = idx;
  state.view = 'game';
  syncBgm();
  transitionView(() => {
    document.getElementById('view-intro').hidden = true;
    document.getElementById('view-finale').hidden = true;
    document.getElementById('view-game').hidden = false;
    mountCurrentLevel();
  }, 'level-title');
}

function showIntro() {
  fx.stopAmbient();
  if (cleanupCurrentLevel) {
    cleanupCurrentLevel();
    cleanupCurrentLevel = null;
  }
  state.view = 'intro';
  syncBgm();
  transitionView(() => {
    document.getElementById('view-game').hidden = true;
    document.getElementById('view-finale').hidden = true;
    document.getElementById('view-intro').hidden = false;
    applyTranslations();
  }, 'intro-heading');
}

function updateFinaleStats() {
  const secs = state.elapsedCarry + Math.floor((Date.now() - state.startedAt) / 1000);
  document.getElementById('finale-stats').textContent = getDict().statsLine(state.totalMoves, secs);
}

function showFinale() {
  if (cleanupCurrentLevel) {
    cleanupCurrentLevel();
    cleanupCurrentLevel = null;
  }
  state.view = 'finale';
  syncBgm();
  transitionView(() => {
    document.getElementById('view-intro').hidden = true;
    document.getElementById('view-game').hidden = true;
    document.getElementById('view-finale').hidden = false;
    renderHUDProgress();
    updateFinaleStats();
  }, 'finale-heading');
  finaleCtrl.onEnterFinale();
}

// Interactive Hero Core Click Reaction on Intro
document.getElementById('intro-core')?.parentElement?.addEventListener('click', (e) => {
  sound.playShard();
  const rect = e.currentTarget.getBoundingClientRect();
  fx.burst(22, (rect.left + rect.width / 2) / window.innerWidth, (rect.top + rect.height / 2) / window.innerHeight);
});

// Visor Pupil Tracking
window.addEventListener('pointermove', (e) => {
  if (state.motionPaused) return;
  document.querySelectorAll('.v-pupil').forEach((pupil) => {
    const r = pupil.parentElement.getBoundingClientRect();
    if (r.width === 0) return;
    const angle = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    const dx = Math.cos(angle) * 2.6;
    const dy = Math.sin(angle) * 1.5;
    pupil.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  });
});

document.getElementById('brand-home-btn').addEventListener('click', showIntro);
document.getElementById('brand-home-btn').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    showIntro();
  }
});

document.getElementById('btn-start-game').addEventListener('click', () => {
  sound.init();
  sound.playClick(660);
  if (state.completed.length === 10) {
    showFinale();
  } else {
    goToLevel(Math.min(9, state.unlockedLevel));
  }
});

document.getElementById('btn-reset-level').addEventListener('click', () => {
  sound.playClick(440);
  mountCurrentLevel();
});

document.getElementById('btn-next-level').addEventListener('click', () => {
  sound.playClick(680);
  if (state.currentLevel < 9) {
    goToLevel(state.currentLevel + 1);
  } else {
    showFinale();
  }
});

document.getElementById('btn-sound').addEventListener('click', () => {
  const on = sound.toggle();
  document.getElementById('sound-waves').style.opacity = on ? '1' : '0.15';
});

document.getElementById('btn-motion').addEventListener('click', () => {
  state.motionPaused = !state.motionPaused;
  fx.setPaused(state.motionPaused);
  document.body.classList.toggle('motion-paused', state.motionPaused);
  document.getElementById('motion-ind-1').style.opacity = state.motionPaused ? '0.3' : '1';
  document.getElementById('motion-ind-2').style.opacity = state.motionPaused ? '0.3' : '1';
});

document.getElementById('btn-lang').addEventListener('click', () => {
  state.lang = state.lang === 'fa' ? 'en' : 'fa';
  saveState();
  sound.playClick(580);
  applyTranslations();
  if (state.view === 'game') {
    mountCurrentLevel();
  }
});

// Hint Modal
const hintDialog = document.getElementById('dialog-hint');
document.getElementById('btn-hint').addEventListener('click', () => {
  const d = getDict();
  const lvlIdx = state.view === 'game' ? state.currentLevel : Math.min(9, state.unlockedLevel);
  const meta = d.levels[lvlIdx];
  document.getElementById('hint-dialog-body').textContent = meta.hint;
  document.getElementById('hint-solution-text').textContent = meta.solution;
  document.getElementById('hint-solution-box').hidden = true;
  document.getElementById('btn-show-full-solution').hidden = false;
  sound.playClick(560);
  hintDialog.removeAttribute('data-closing');
  hintDialog.showModal();
});

document.getElementById('btn-show-full-solution').addEventListener('click', () => {
  document.getElementById('hint-solution-box').hidden = false;
  document.getElementById('btn-show-full-solution').hidden = true;
  sound.playClick(520);
});

hintDialog.addEventListener('close', () => {
  hintDialog.returnValue = '';
});

// Stage Archive Map Modal with Staggered Cascade
const mapDialog = document.getElementById('dialog-map');
function openMapModal() {
  const d = getDict();
  const grid = document.getElementById('map-grid');
  grid.innerHTML = '';

  d.levels.forEach((lvl, idx) => {
    const isUnlocked = idx <= state.unlockedLevel;
    const isDone = state.completed.includes(idx);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'archive-item';
    btn.style.setProperty('--stagger-i', String(idx));
    btn.disabled = !isUnlocked;
    btn.innerHTML = `
      <span>${lvl.title}</span>
      <span class="archive-status">${isDone ? '[CLEARED]' : isUnlocked ? '[OPEN]' : '[LOCKED]'}</span>
    `;
    btn.addEventListener('click', async () => {
      sound.playClick(600);
      await closeTopLayer(mapDialog);
      goToLevel(idx);
    });
    grid.appendChild(btn);
  });

  const finBtn = document.createElement('button');
  finBtn.type = 'button';
  finBtn.className = 'archive-item';
  finBtn.style.gridColumn = '1 / -1';
  finBtn.style.setProperty('--stagger-i', '10');
  const allCleared = state.completed.length === 10;
  finBtn.disabled = !allCleared;
  finBtn.innerHTML = `
    <span>${d.finaleMapItem}</span>
    <span class="archive-status">${allCleared ? '[UNSEALED]' : '[CLASSIFIED]'}</span>
  `;
  finBtn.addEventListener('click', async () => {
    sound.playClick(660);
    await closeTopLayer(mapDialog);
    showFinale();
  });
  grid.appendChild(finBtn);

  sound.playClick(560);
  mapDialog.removeAttribute('data-closing');
  mapDialog.showModal();
}

document.getElementById('btn-map').addEventListener('click', openMapModal);
document.getElementById('btn-replay-map').addEventListener('click', openMapModal);

mapDialog.addEventListener('close', () => {
  mapDialog.returnValue = '';
});

document.getElementById('btn-reset-all').addEventListener('click', async () => {
  state.unlockedLevel = 0;
  state.completed = [];
  state.currentLevel = 0;
  state.totalMoves = 0;
  state.elapsedCarry = 0;
  state.startedAt = Date.now();
  saveState();
  await closeTopLayer(mapDialog);
  showIntro();
});

applyTranslations();

// ==========================================================================
// TACTICAL BOOT / LOADING SCREEN & INTRO MUSIC SYNCHRONIZER (Fast 2.6s Boot)
// ==========================================================================
(function initBootSequence() {
  const bootScreen = document.getElementById('boot-screen');
  const introAudio = document.getElementById('intro-audio');
  const gateEl = document.getElementById('boot-gate');
  const loaderEl = document.getElementById('boot-loader');
  const initBtn = document.getElementById('btn-boot-init');
  const skipBtn = document.getElementById('btn-boot-skip');
  const fillEl = document.getElementById('boot-bar-fill');
  const pctEl = document.getElementById('boot-pct');
  const statusEl = document.getElementById('boot-status-line');
  const vizCanvas = document.getElementById('boot-viz');

  if (!bootScreen || !introAudio) {
    bootDone = true;
    syncBgm();
    return;
  }

  // مدت زمان لودینگ به میلی‌ثانیه (۲۶۰۰ = ۲.۶ ثانیه)
  const BOOT_DURATION_MS = 2600;

  const BOOT_LOGS = [
    [0, 'MOUNTING ARCHIVE-10 KERNEL...'],
    [22, 'CALIBRATING DUAL-BEAM OPTICS...'],
    [46, 'INDEXING FORENSIC DOSSIERS...'],
    [72, 'DECRYPTING MOD-4 RESONANCE RINGS...'],
    [94, 'CLEARANCE READY // THUNER']
  ];

  let sequenceStarted = false;
  let dismissed = false;
  let analyser = null;
  let freqData = null;
  let bootStart = 0;

  function setupAnalyser() {
    if (analyser) return;
    try {
      sound.init();
      // Only bind MediaElementSource when AudioContext is actively running so autoplay isn't silenced
      if (!sound.ctx || sound.ctx.state !== 'running') return;
      const source = sound.ctx.createMediaElementSource(introAudio);
      analyser = sound.ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);
      analyser.connect(sound.ctx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch {
      // Fallback gracefully if MediaElementSource already bound or unsupported
    }
  }

  function drawVisualizer(progressRatio, tNow) {
    if (!vizCanvas) return;
    const ctx = vizCanvas.getContext('2d');
    const W = vizCanvas.width;
    const H = vizCanvas.height;
    ctx.clearRect(0, 0, W, H);

    const bars = 24;
    const gap = 4;
    const barW = (W - gap * (bars - 1)) / bars;

    let hasLiveSignal = false;
    if (analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      hasLiveSignal = freqData.some((v) => v > 4);
    }

    for (let i = 0; i < bars; i++) {
      let norm = 0.16;
      if (hasLiveSignal) {
        const val = freqData[Math.min(freqData.length - 1, i + 1)] || 0;
        norm = Math.max(0.12, val / 255);
      } else {
        const waveA = Math.abs(Math.sin(tNow * 0.008 + i * 0.42));
        const waveB = Math.abs(Math.cos(tNow * 0.005 - i * 0.28));
        norm = 0.18 + (0.68 * waveA * 0.65 + 0.35 * waveB) * Math.min(1, progressRatio * 1.6 + 0.25);
      }
      if (state.motionPaused) norm = 0.22;

      const bh = Math.max(4, Math.round(norm * (H - 4)));
      const x = i * (barW + gap);
      const y = H - bh;

      ctx.fillStyle = norm > 0.58 ? '#00e5ff' : '#002bff';
      ctx.fillRect(x, y, barW, bh);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, barW, 2);
    }
  }

  function dismissBoot() {
    if (dismissed) return;
    dismissed = true;
    bootDone = true;
    syncBgm();

    if (!introAudio.paused) {
      const startVol = introAudio.volume;
      const fadeStart = performance.now();
      const fadeTick = (now) => {
        const p = Math.min(1, (now - fadeStart) / 360);
        introAudio.volume = Math.max(0, startVol * (1 - p));
        if (p < 1) {
          requestAnimationFrame(fadeTick);
        } else {
          introAudio.pause();
          introAudio.volume = 1;
        }
      };
      requestAnimationFrame(fadeTick);
    }

    bootScreen.classList.add('is-dismissing');
    setTimeout(() => {
      bootScreen.hidden = true;
      document.getElementById('intro-heading')?.focus({ preventScroll: true });
    }, 600);
  }

  function tick(now) {
    if (dismissed) return;

    const ratio = Math.min(1, (now - bootStart) / BOOT_DURATION_MS);
    const pct = Math.min(100, Math.floor(ratio * 100));
    fillEl.style.width = `${(ratio * 100).toFixed(1)}%`;
    pctEl.textContent = `${String(pct).padStart(2, '0')}%`;

    let currentLog = BOOT_LOGS[0][1];
    for (const [threshold, text] of BOOT_LOGS) {
      if (pct >= threshold) currentLog = text;
    }
    statusEl.textContent = currentLog;

    drawVisualizer(ratio, now);

    if (ratio >= 1 || introAudio.ended) {
      fillEl.style.width = '100%';
      pctEl.textContent = '100%';
      statusEl.textContent = 'ARCHIVE ONLINE // ACCESS READY';
      setTimeout(dismissBoot, 160);
      return;
    }

    requestAnimationFrame(tick);
  }

  function beginLoadingRun() {
    if (sequenceStarted) return;
    sequenceStarted = true;
    bootStart = performance.now();

    gateEl.hidden = true;
    loaderEl.hidden = false;
    skipBtn.hidden = false;

    setupAnalyser();
    requestAnimationFrame(tick);
  }

  introAudio.addEventListener('ended', () => {
    if (!dismissed) {
      fillEl.style.width = '100%';
      pctEl.textContent = '100%';
      statusEl.textContent = 'ARCHIVE ONLINE // ACCESS READY';
      setTimeout(dismissBoot, 140);
    }
  });

  introAudio.addEventListener('error', () => {
    if (!sequenceStarted) beginLoadingRun();
  });

  async function triggerGestureStart() {
    if (sequenceStarted) return;
    try {
      sound.init();
      if (sound.ctx && sound.ctx.state === 'suspended') {
        await sound.ctx.resume();
      }
      setupAnalyser();
      introAudio.currentTime = 0;
      await introAudio.play();
      beginLoadingRun();
    } catch {
      beginLoadingRun();
    }
  }

  initBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerGestureStart();
  });

  bootScreen.addEventListener('click', () => {
    if (!gateEl.hidden && !sequenceStarted) {
      triggerGestureStart();
    }
  });

  window.addEventListener('keydown', function onBootKey(e) {
    if (dismissed) {
      window.removeEventListener('keydown', onBootKey);
      return;
    }
    if (!gateEl.hidden && !sequenceStarted && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      triggerGestureStart();
    } else if (sequenceStarted && e.key === 'Escape') {
      dismissBoot();
    }
  });

  skipBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    dismissBoot();
  });

  // Attempt immediate autoplay on load; if browser policy blocks unmuted audio, present tactical init gate
  const playAttempt = introAudio.play();
  if (playAttempt !== undefined) {
    playAttempt
      .then(() => {
        beginLoadingRun();
      })
      .catch(() => {
        gateEl.hidden = false;
        initBtn?.focus({ preventScroll: true });
      });
  } else {
    gateEl.hidden = false;
  }
})();