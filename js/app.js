// Main Application State, View Transitions, Native Dialogs & Telemetry

import { I18N } from './i18n.js';
import { sound } from './audio.js';
import { LEVEL_MOUNTERS } from './levels.js';
import { ShardFX, setupFinaleController } from './finale.js';

const STORAGE_KEY = 'thuner_archive10_v2';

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

// Progressive enhancement fallback for <dialog closedby="any">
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
      if (isUnlocked) goToLevel(i);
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
    if (allCleared) showFinale();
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

// Visor Pupil Tracking
window.addEventListener('pointermove', (e) => {
  if (state.motionPaused) return;
  document.querySelectorAll('.v-pupil').forEach((pupil) => {
    const r = pupil.parentElement.getBoundingClientRect();
    if (r.width === 0) return;
    const angle = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    const dx = Math.cos(angle) * 2.5;
    const dy = Math.sin(angle) * 1.4;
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
  fx.paused = state.motionPaused;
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

// Stage Archive Map Modal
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
    btn.disabled = !isUnlocked;
    btn.innerHTML = `
      <span>${lvl.title}</span>
      <span class="archive-status">${isDone ? '[CLEARED]' : isUnlocked ? '[OPEN]' : '[LOCKED]'}</span>
    `;
    btn.addEventListener('click', () => {
      mapDialog.close();
      goToLevel(idx);
    });
    grid.appendChild(btn);
  });

  const finBtn = document.createElement('button');
  finBtn.type = 'button';
  finBtn.className = 'archive-item';
  finBtn.style.gridColumn = '1 / -1';
  const allCleared = state.completed.length === 10;
  finBtn.disabled = !allCleared;
  finBtn.innerHTML = `
    <span>${d.finaleMapItem}</span>
    <span class="archive-status">${allCleared ? '[UNSEALED]' : '[CLASSIFIED]'}</span>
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

applyTranslations();
