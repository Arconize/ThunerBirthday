// Main Application Controller, View Transitions, Progress Persistence & Modals

import { I18N } from './i18n.js';
import { sound } from './audio.js';
import { LEVEL_MOUNTERS } from './levels.js';
import { ConfettiFX, setupFinaleController } from './finale.js';

const STORAGE_KEY = 'thuner_bday_quest_v1';

const state = {
  lang: 'fa',
  view: 'intro', // 'intro' | 'game' | 'finale'
  currentLevel: 0, // 0..9
  unlockedLevel: 0, // 0..10 (10 means all 10 cleared & finale unlocked!)
  completed: [], // array of level indices 0..9
  levelMoves: 0,
  totalMoves: 0,
  startedAt: Date.now(),
  elapsedCarry: 0,
  motionPaused: false
};

let cleanupCurrentLevel = null;

// Load persisted progress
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

// Fallback light-dismiss for <dialog closedby="any"> on browsers lacking closedBy
if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e, dialog); });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialog)) dialog.close();
    });
  }
}

const fx = new ConfettiFX(document.getElementById('fx-canvas'));
const finaleCtrl = setupFinaleController(fx, getDict);

// Smooth View Transition Wrapper with Mandatory Accessibility Focus Routing
function transitionView(updateFn, focusTargetId) {
  if (!document.startViewTransition || state.motionPaused) {
    updateFn();
    document.getElementById(focusTargetId)?.focus({ preventScroll: true });
    return;
  }
  const vt = document.startViewTransition(() => {
    updateFn();
  });
  vt.finished.finally(() => {
    document.getElementById(focusTargetId)?.focus({ preventScroll: true });
  });
}

function applyTranslations() {
  const d = getDict();
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'fa' ? 'rtl' : 'ltr';
  document.getElementById('lang-label').textContent = state.lang === 'fa' ? 'EN' : 'فا';

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof d[key] === 'string') {
      el.textContent = d[key];
    }
  });

  // Update Start button label if player already progressed
  const startBtnText = document.querySelector('#btn-start-game [data-i18n="startBtn"]');
  if (startBtnText) {
    if (state.completed.length === 10) {
      startBtnText.textContent = d.openSurpriseBtn;
    } else if (state.unlockedLevel > 0) {
      startBtnText.textContent = `${d.continueBtn}${state.currentLevel + 1}`;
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

    btn.className = `prog-dot ${isDone ? 'completed' : ''} ${isUnlocked ? 'unlocked' : ''} ${isActive ? 'active' : ''}`;
    btn.disabled = !isUnlocked;
    btn.textContent = isDone && !isActive ? '✓' : String(i + 1);
    btn.title = getDict().levels[i].title;
    btn.addEventListener('click', () => {
      if (isUnlocked) goToLevel(i);
    });
    track.appendChild(btn);
  }

  // Final Gift Dot
  const giftBtn = document.createElement('button');
  giftBtn.type = 'button';
  const allCleared = state.completed.length === 10;
  giftBtn.className = `prog-dot ${allCleared ? 'completed unlocked' : ''} ${state.view === 'finale' ? 'active' : ''}`;
  giftBtn.disabled = !allCleared;
  giftBtn.textContent = '🎁';
  giftBtn.title = getDict().finaleMapItem;
  giftBtn.addEventListener('click', () => {
    if (allCleared) showFinale();
  });
  track.appendChild(giftBtn);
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

  const mounter = LEVEL_MOUNTERS[state.currentLevel];
  cleanupCurrentLevel = mounter({
    mount: mountEl,
    lang: state.lang,
    onMove() {
      state.levelMoves++;
      state.totalMoves++;
      document.getElementById('move-counter').textContent = getDict().movesCount(state.levelMoves);
    },
    onWin() {
      handleLevelWin();
    }
  });
}

function handleLevelWin() {
  sound.playWin();
  fx.burst(70, 0.5, 0.42);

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
  const banner = document.getElementById('level-win-banner');
  document.getElementById('win-comment').textContent = meta.winMsg;

  const isLast = state.currentLevel === 9 || state.completed.length === 10 && state.currentLevel === 9;
  document.getElementById('next-btn-text').textContent = isLast ? d.openSurpriseBtn : d.nextLevelBtn;

  banner.hidden = false;
  document.getElementById('win-heading').focus({ preventScroll: true });
}

function goToLevel(idx) {
  state.currentLevel = idx;
  transitionView(() => {
    state.view = 'game';
    document.getElementById('view-intro').hidden = true;
    document.getElementById('view-finale').hidden = true;
    document.getElementById('view-game').hidden = false;
    mountCurrentLevel();
  }, 'level-title');
}

function showIntro() {
  if (cleanupCurrentLevel) {
    cleanupCurrentLevel();
    cleanupCurrentLevel = null;
  }
  transitionView(() => {
    state.view = 'intro';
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
  transitionView(() => {
    state.view = 'finale';
    document.getElementById('view-intro').hidden = true;
    document.getElementById('view-game').hidden = true;
    document.getElementById('view-finale').hidden = false;
    renderHUDProgress();
    updateFinaleStats();
  }, 'finale-heading');
  finaleCtrl.onEnterFinale();
}

// Interactive Eye Tracking for Hero/Finale Bloop Characters
window.addEventListener('pointermove', (e) => {
  if (state.motionPaused) return;
  document.querySelectorAll('.b-eye').forEach((eye) => {
    const r = eye.getBoundingClientRect();
    if (r.width === 0) return;
    const angle = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    const dx = Math.cos(angle) * 2.2;
    const dy = Math.sin(angle) * 2.2;
    eye.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  });
});

// Top Bar & Controls Wiring
document.getElementById('brand-home-btn').addEventListener('click', showIntro);
document.getElementById('brand-home-btn').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    showIntro();
  }
});

document.getElementById('btn-start-game').addEventListener('click', () => {
  sound.init();
  sound.playPop(620);
  if (state.completed.length === 10) {
    showFinale();
  } else {
    goToLevel(Math.min(9, state.unlockedLevel));
  }
});

document.getElementById('btn-reset-level').addEventListener('click', () => {
  sound.playPop(420);
  mountCurrentLevel();
});

document.getElementById('btn-next-level').addEventListener('click', () => {
  sound.playPop(660);
  if (state.currentLevel < 9) {
    goToLevel(state.currentLevel + 1);
  } else {
    showFinale();
  }
});

document.getElementById('btn-sound').addEventListener('click', () => {
  const on = sound.toggle();
  document.getElementById('sound-icon').textContent = on ? '🔊' : '🔇';
});

document.getElementById('btn-motion').addEventListener('click', () => {
  state.motionPaused = !state.motionPaused;
  fx.paused = state.motionPaused;
  document.body.classList.toggle('motion-paused', state.motionPaused);
  document.getElementById('motion-icon').textContent = state.motionPaused ? '⏸️' : '✨';
});

document.getElementById('btn-lang').addEventListener('click', () => {
  state.lang = state.lang === 'fa' ? 'en' : 'fa';
  saveState();
  sound.playPop(580);
  applyTranslations();
  if (state.view === 'game') {
    mountCurrentLevel();
  }
});

// Hint Native <dialog>
const hintDialog = document.getElementById('dialog-hint');
document.getElementById('btn-hint').addEventListener('click', () => {
  const d = getDict();
  const lvlIdx = state.view === 'game' ? state.currentLevel : Math.min(9, state.unlockedLevel);
  const meta = d.levels[lvlIdx];
  document.getElementById('hint-dialog-body').textContent = meta.hint;
  document.getElementById('hint-solution-text').textContent = meta.solution;
  document.getElementById('hint-solution-box').hidden = true;
  document.getElementById('btn-show-full-solution').hidden = false;
  hintDialog.showModal();
});

document.getElementById('btn-show-full-solution').addEventListener('click', () => {
  document.getElementById('hint-solution-box').hidden = false;
  document.getElementById('btn-show-full-solution').hidden = true;
  sound.playPop(520);
});

hintDialog.addEventListener('close', () => {
  hintDialog.returnValue = '';
});

// Map Native <dialog>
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
    btn.className = 'map-item-btn';
    btn.disabled = !isUnlocked;
    btn.innerHTML = `
      <span>${lvl.title}</span>
      <span>${isDone ? '✅' : isUnlocked ? '🔓' : '🔒'}</span>
    `;
    btn.addEventListener('click', () => {
      mapDialog.close();
      goToLevel(idx);
    });
    grid.appendChild(btn);
  });

  // Finale Card Button inside Map
  const finBtn = document.createElement('button');
  finBtn.type = 'button';
  finBtn.className = 'map-item-btn';
  finBtn.style.gridColumn = '1 / -1';
  const allCleared = state.completed.length === 10;
  finBtn.disabled = !allCleared;
  finBtn.innerHTML = `
    <span>${d.finaleMapItem}</span>
    <span>${allCleared ? '🎂' : '🔒'}</span>
  `;
  finBtn.addEventListener('click', () => {
    mapDialog.close();
    showFinale();
  });
  grid.appendChild(finBtn);

  mapDialog.showModal();
}

document.getElementById('btn-map').addEventListener('click', openMapModal);
document.getElementById('btn-replay-map').addEventListener('click', openMapModal);

mapDialog.addEventListener('close', () => {
  mapDialog.returnValue = '';
});

document.getElementById('btn-reset-all').addEventListener('click', () => {
  state.unlockedLevel = 0;
  state.completed = [];
  state.currentLevel = 0;
  state.totalMoves = 0;
  state.elapsedCarry = 0;
  state.startedAt = Date.now();
  saveState();
  mapDialog.close();
  showIntro();
});

// Initialize UI
applyTranslations();
