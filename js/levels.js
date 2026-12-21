// 10 Handcrafted, Mathematically Verified Brain-Teaser Levels

import { sound } from './audio.js';

function createOrbHTML(isSpark = false, hat = '') {
  return `
    <div class="orb-token ${isSpark ? 'spark-orb' : ''}">
      ${hat ? `<span style="position:absolute;top:-11px;font-size:0.75rem;">${hat}</span>` : ''}
      <div class="eyes"><i></i><i></i></div>
      <div class="smile"></div>
    </div>
  `;
}

function createDpadHTML(extraBtnHTML = '') {
  return `
    <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:center;">
      <div class="dpad-wrap" role="group" aria-label="Directional Controls">
        <button type="button" class="dpad-btn dpad-up" data-dir="U" aria-label="Up">▲</button>
        <button type="button" class="dpad-btn dpad-left" data-dir="L" aria-label="Left">◀</button>
        <button type="button" class="dpad-btn dpad-down" data-dir="D" aria-label="Down">▼</button>
        <button type="button" class="dpad-btn dpad-right" data-dir="R" aria-label="Right">▶</button>
      </div>
      ${extraBtnHTML}
    </div>
  `;
}

function attachSwipeAndKeys(boardEl, mountEl, onDir) {
  const keyHandler = (e) => {
    if (document.querySelector('dialog[open]')) return;
    const map = {
      ArrowUp: 'U', KeyW: 'U',
      ArrowDown: 'D', KeyS: 'D',
      ArrowLeft: 'L', KeyA: 'L',
      ArrowRight: 'R', KeyD: 'R'
    };
    const dir = map[e.code];
    if (dir) {
      e.preventDefault();
      onDir(dir);
    }
  };
  window.addEventListener('keydown', keyHandler);

  mountEl.querySelectorAll('.dpad-btn').forEach((btn) => {
    btn.addEventListener('click', () => onDir(btn.dataset.dir));
  });

  let startX = 0, startY = 0, tracking = false;
  boardEl.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
    startY = e.clientY;
    tracking = true;
  });
  boardEl.addEventListener('pointerup', (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.hypot(dx, dy) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      onDir(dx > 0 ? 'R' : 'L');
    } else {
      onDir(dy > 0 ? 'D' : 'U');
    }
  });

  return () => window.removeEventListener('keydown', keyHandler);
}

/* =========================================================================
   LEVEL 1: Ice Slide Maze (7x7) — Verified 9-move optimal, 0 traps
   ========================================================================= */
function mountLevel1({ mount, onMove, onWin }) {
  const GRID = [
    '..#....',
    '.....#.',
    '.S#....',
    '......#',
    '#...K..',
    '...#...',
    '.#...G.'
  ];
  const R = 7, C = 7;
  let pr = 2, pc = 1;
  let hasKey = false;
  let won = false;

  mount.innerHTML = `
    <div class="board-grid" id="lvl1-board" style="grid-template-columns: repeat(7, 1fr); direction: ltr;"></div>
    ${createDpadHTML()}
  `;
  const board = mount.querySelector('#lvl1-board');

  function render() {
    board.innerHTML = '';
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const ch = GRID[r][c];
        const cell = document.createElement('div');
        cell.className = 'tile ice-tile';
        if (ch === '#') {
          cell.classList.add('wall');
          cell.textContent = '🧊';
        } else if (ch === 'G') {
          cell.classList.add('portal');
          if (hasKey) cell.classList.add('unlocked');
          cell.textContent = '🌀';
        } else if (ch === 'K' && !hasKey) {
          cell.textContent = '🔑';
        }

        if (r === pr && c === pc) {
          cell.innerHTML = createOrbHTML(false, hasKey ? '🔑' : '');
        }
        board.appendChild(cell);
      }
    }
  }

  function move(dir) {
    if (won) return;
    const deltas = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };
    const [dr, dc] = deltas[dir];
    let nr = pr, nc = pc;
    let moved = false;

    while (nr + dr >= 0 && nr + dr < R && nc + dc >= 0 && nc + dc < C && GRID[nr + dr][nc + dc] !== '#') {
      nr += dr;
      nc += dc;
      moved = true;
      if (GRID[nr][nc] === 'K' && !hasKey) {
        hasKey = true;
        sound.playKeyPickup();
      }
      if (GRID[nr][nc] === 'G' && hasKey) {
        break;
      }
    }

    if (!moved) {
      sound.playError();
      return;
    }

    pr = nr;
    pc = nc;
    sound.playSlide();
    onMove();
    render();

    if (GRID[pr][pc] === 'G' && hasKey) {
      won = true;
      setTimeout(onWin, 260);
    }
  }

  render();
  return attachSwipeAndKeys(board, mount, move);
}

/* =========================================================================
   LEVEL 2: Quantum Constellation (Lights Out 4x4) — Verified 5-tap solution
   ========================================================================= */
function mountLevel2({ mount, onMove, onWin }) {
  const N = 4;
  const grid = Array.from({ length: N }, () => Array(N).fill(true));
  const toggleCell = (r, c) => {
    [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dr, dc]) => {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
        grid[nr][nc] = !grid[nr][nc];
      }
    });
  };
  // Scramble cleanly using 5 symmetric-feeling taps
  [[0, 1], [1, 3], [2, 0], [2, 2], [3, 1]].forEach(([r, c]) => toggleCell(r, c));

  let won = false;
  mount.innerHTML = `<div class="board-grid" id="lvl2-board" style="grid-template-columns: repeat(4, 1fr); direction: ltr;"></div>`;
  const board = mount.querySelector('#lvl2-board');

  function render() {
    board.innerHTML = '';
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `tile star-cell ${grid[r][c] ? 'lit' : ''}`;
        btn.setAttribute('aria-label', `Row ${r + 1} Col ${c + 1}`);
        btn.textContent = grid[r][c] ? '🌟' : '✦';
        btn.addEventListener('click', () => {
          if (won) return;
          toggleCell(r, c);
          sound.playPop(grid[r][c] ? 640 : 420);
          onMove();
          render();
          if (grid.every((row) => row.every(Boolean))) {
            won = true;
            setTimeout(onWin, 280);
          }
        });
        board.appendChild(btn);
      }
    }
  }

  render();
  return () => {};
}

/* =========================================================================
   LEVEL 3: Vanishing Sky Clouds (5x5 Hamiltonian + 2x Double Cloud + Undo)
   ========================================================================= */
function mountLevel3({ mount, onMove, onWin, lang }) {
  const INIT = [
    [0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1],
    [1, 2, 1, 1, 1],
    [0, 1, 0, 0, 0]
  ];
  const GOAL = [0, 4];
  const g = INIT.map((row) => [...row]);
  let pr = 4, pc = 1;
  g[pr][pc] -= 1; // Consumed entry into start tile
  const history = [];
  let won = false;

  const undoLabel = lang === 'en' ? '↩ Undo' : '↩ بازگشت';
  mount.innerHTML = `
    <div class="board-grid" id="lvl3-board" style="grid-template-columns: repeat(5, 1fr); direction: ltr;"></div>
    <div id="lvl3-msg" class="scene-toast"></div>
    ${createDpadHTML(`<button type="button" class="secondary-btn sm-btn" id="lvl3-undo">${undoLabel}</button>`)}
  `;
  const board = mount.querySelector('#lvl3-board');
  const msgEl = mount.querySelector('#lvl3-msg');

  function stepTo(nr, nc) {
    if (won) return;
    if (Math.abs(nr - pr) + Math.abs(nc - pc) !== 1) return;
    if (nr < 0 || nr >= 5 || nc < 0 || nc >= 5 || g[nr][nc] <= 0) {
      sound.playError();
      return;
    }

    history.push({ pr, pc, gridSnap: g.map((row) => [...row]) });
    pr = nr;
    pc = nc;
    g[pr][pc] -= 1;
    sound.playPop(540);
    onMove();
    render();

    const rem = g.reduce((acc, row) => acc + row.reduce((a, b) => a + b, 0), 0);
    if (rem === 0 && pr === GOAL[0] && pc === GOAL[1]) {
      won = true;
      msgEl.textContent = '';
      setTimeout(onWin, 260);
      return;
    }

    // Check if stuck
    const hasMove = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dr, dc]) => {
      const rr = pr + dr, cc = pc + dc;
      return rr >= 0 && rr < 5 && cc >= 0 && cc < 5 && g[rr][cc] > 0;
    });
    if (!hasMove) {
      msgEl.textContent = lang === 'en'
        ? 'No adjacent clouds left! Press Undo ↩ or Reset 🔄'
        : 'ابری در کنارت نمانده! دکمه «بازگشت ↩» یا «شروع مجدد 🔄» را بزن.';
    } else {
      msgEl.textContent = '';
    }
  }

  function render() {
    board.innerHTML = '';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const cell = document.createElement('div');
        cell.className = 'tile cloud-tile';
        const isCurrent = r === pr && c === pc;
        const val = g[r][c];
        // Visible durability includes standing tile
        const visualStanding = isCurrent ? val + 1 : val;

        if (visualStanding <= 0) {
          cell.classList.add('void');
        } else if (visualStanding === 2) {
          cell.classList.add('cloud-2');
          cell.innerHTML = `<span class="cloud-badge">2×</span>`;
        } else {
          cell.classList.add('cloud-1');
        }

        if (r === GOAL[0] && c === GOAL[1] && !isCurrent && val > 0) {
          cell.innerHTML += '🏁';
        }

        if (!isCurrent && val > 0 && Math.abs(r - pr) + Math.abs(c - pc) === 1) {
          cell.classList.add('adjacent-hint');
        }

        if (isCurrent) {
          cell.innerHTML += createOrbHTML(false);
        }

        cell.addEventListener('click', () => stepTo(r, c));
        board.appendChild(cell);
      }
    }
  }

  mount.querySelector('#lvl3-undo').addEventListener('click', () => {
    if (won || history.length === 0) return;
    const last = history.pop();
    pr = last.pr;
    pc = last.pc;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) g[r][c] = last.gridSnap[r][c];
    }
    msgEl.textContent = '';
    sound.playPop(380);
    render();
  });

  render();
  return attachSwipeAndKeys(board, mount, (dir) => {
    const d = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] }[dir];
    stepTo(pr + d[0], pc + d[1]);
  });
}

/* =========================================================================
   LEVEL 4: Neon Party Conduit (5x5 Rotatable Pipe Spanning Tree)
   ========================================================================= */
function mountLevel4({ mount, onMove, onWin }) {
  // Bitmask: U=1, R=2, D=4, L=8
  const SOLVED = [
    [2, 10, 14, 10, 8],
    [2, 10, 15, 10, 8],
    [6, 10, 15, 10, 8],
    [7,  8,  7, 10, 8],
    [1,  2, 11, 10, 8]
  ];
  const rotCW = (m) => {
    let n = 0;
    if (m & 1) n |= 2;
    if (m & 2) n |= 4;
    if (m & 4) n |= 8;
    if (m & 8) n |= 1;
    return n;
  };

  const state = SOLVED.map((row, r) =>
    row.map((m, c) => {
      if (m === 15) return m;
      const turns = ((r * 3 + c * 2) % 3) + 1;
      let cur = m;
      for (let t = 0; t < turns; t++) cur = rotCW(cur);
      return cur;
    })
  );

  let won = false;
  mount.innerHTML = `<div class="board-grid" id="lvl4-board" style="grid-template-columns: repeat(5, 1fr); direction: ltr;"></div>`;
  const board = mount.querySelector('#lvl4-board');

  function getPoweredSet() {
    const powered = new Set(['2,2']);
    const q = [[2, 2]];
    const dirs = [
      [-1, 0, 1, 4],
      [0, 1, 2, 8],
      [1, 0, 4, 1],
      [0, -1, 8, 2]
    ];
    while (q.length) {
      const [r, c] = q.shift();
      const mask = state[r][c];
      for (const [dr, dc, bit, opp] of dirs) {
        if (!(mask & bit)) continue;
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= 5 || nc < 0 || nc >= 5) continue;
        if (state[nr][nc] & opp) {
          const key = `${nr},${nc}`;
          if (!powered.has(key)) {
            powered.add(key);
            q.push([nr, nc]);
          }
        }
      }
    }
    return powered;
  }

  function hasNoOpenLeaks() {
    const dirs = [
      [-1, 0, 1, 4],
      [0, 1, 2, 8],
      [1, 0, 4, 1],
      [0, -1, 8, 2]
    ];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const mask = state[r][c];
        for (const [dr, dc, bit, opp] of dirs) {
          if (mask & bit) {
            const nr = r + dr, nc = c + dc;
            if (nr < 0 || nr >= 5 || nc < 0 || nc >= 5) return false;
            if (!(state[nr][nc] & opp)) return false;
          }
        }
      }
    }
    return true;
  }

  function buildPipeSVG(mask, isCenter) {
    const segs = [];
    if (mask & 1) segs.push('<line class="pipe-track" x1="50" y1="50" x2="50" y2="0"/>');
    if (mask & 2) segs.push('<line class="pipe-track" x1="50" y1="50" x2="100" y2="50"/>');
    if (mask & 4) segs.push('<line class="pipe-track" x1="50" y1="50" x2="50" y2="100"/>');
    if (mask & 8) segs.push('<line class="pipe-track" x1="50" y1="50" x2="0" y2="50"/>');
    const isLeaf = [1, 2, 4, 8].includes(mask);
    const radius = isCenter ? 20 : isLeaf ? 14 : 9;
    return `
      <svg class="pipe-svg" viewBox="0 0 100 100">
        ${segs.join('')}
        <circle class="pipe-node" cx="50" cy="50" r="${radius}"/>
        ${isCenter ? '<text x="50" y="57" text-anchor="middle" font-size="24">⚡</text>' : ''}
      </svg>
    `;
  }

  function render() {
    const powered = getPoweredSet();
    board.innerHTML = '';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isPow = powered.has(`${r},${c}`);
        btn.className = `tile pipe-tile ${isPow ? 'powered' : ''}`;
        btn.innerHTML = buildPipeSVG(state[r][c], r === 2 && c === 2);
        btn.addEventListener('click', () => {
          if (won) return;
          state[r][c] = rotCW(state[r][c]);
          sound.playPop(480);
          onMove();
          render();
          const nowPow = getPoweredSet();
          if (nowPow.size === 25 && hasNoOpenLeaks()) {
            won = true;
            setTimeout(onWin, 280);
          }
        });
        board.appendChild(btn);
      }
    }
  }

  render();
  return () => {};
}

/* =========================================================================
   LEVEL 5: Lateral Thinking Interactive Scene (Cloud + Balloon Trick!)
   ========================================================================= */
function mountLevel5({ mount, onMove, onWin, lang }) {
  let starAwake = false;
  let hasBalloon = false;
  let won = false;

  const txt = lang === 'en'
    ? {
        lever: 'Oops! That lever was a trap—the wooden bridge collapsed! Look around the scene...',
        sign: 'Signpost: "When earthly bridges fail, float with a breeze from the sky!"',
        starWoke: '🌟 The Golden Breeze Star is awake and blowing a gentle tailwind!',
        gotBalloon: '🎈 Bloop grabbed the balloon and floated up! Now we just need a breeze...',
        flying: '✨ Woohoo! Floating right across the chasm to the cupcake!'
      }
    : {
        lever: 'ای وای! اهرم تله بود و پل چوبی سقوط کرد! به اجزای دیگر صحنه دقت کن...',
        sign: 'تابلو: «وقتی راه زمین بسته است، با بادکنک و نسیم آسمان پرواز کن!»',
        starWoke: '🌟 ستاره نسیم طلایی بیدار شد و باد ملایمی به سمت کاپ‌کیک وزید!',
        gotBalloon: '🎈 بلوپ بادکنک را گرفت و رفت هوا! حالا فقط یک نسیم می‌خواهیم...',
        flying: '✨ هورااا! پرواز مستقیم از بالای دره به سمت کاپ‌کیک!'
      };

  mount.innerHTML = `
    <div class="scene-box" id="lvl5-scene">
      <div class="scene-wind-star" id="lvl5-star" aria-label="Hidden Wind Star">🌟</div>
      <div class="scene-cloud" id="lvl5-cloud" title="Drag me!">☁️</div>

      <div class="scene-balloon" id="lvl5-balloon" title="Drag me!">🎈</div>

      <button type="button" class="scene-sign" id="lvl5-sign" aria-label="Read Signpost">🪧</button>
      <button type="button" class="scene-lever" id="lvl5-lever" aria-label="Pull Lever">🕹️</button>

      <div class="scene-bloop" id="lvl5-bloop">
        <div class="bloop-character sm-size">
          <div class="bloop-hat" id="lvl5-bloop-balloon" hidden>🎈</div>
          <div class="bloop-face">
            <div class="bloop-eyes">
              <span class="b-eye"><span class="pupil"></span></span>
              <span class="b-eye"><span class="pupil"></span></span>
            </div>
            <div class="bloop-cheeks"><span></span><span></span></div>
            <div class="bloop-mouth happy"></div>
          </div>
        </div>
      </div>

      <div class="scene-bridge" id="lvl5-bridge"></div>
      <div class="scene-cupcake" id="lvl5-cupcake">🧁</div>
      <div class="scene-cliff-left"></div>
      <div class="scene-cliff-right"></div>
    </div>
    <div class="scene-toast" id="lvl5-toast"></div>
  `;

  const scene = mount.querySelector('#lvl5-scene');
  const cloud = mount.querySelector('#lvl5-cloud');
  const star = mount.querySelector('#lvl5-star');
  const balloon = mount.querySelector('#lvl5-balloon');
  const bloopEl = mount.querySelector('#lvl5-bloop');
  const bloopHat = mount.querySelector('#lvl5-bloop-balloon');
  const bridge = mount.querySelector('#lvl5-bridge');
  const toast = mount.querySelector('#lvl5-toast');

  function checkVictory() {
    if (starAwake && hasBalloon && !won) {
      won = true;
      toast.textContent = txt.flying;
      sound.playKeyPickup();
      bloopEl.classList.remove('floating-up');
      bloopEl.classList.add('crossed');
      setTimeout(onWin, 1150);
    }
  }

  mount.querySelector('#lvl5-lever').addEventListener('click', () => {
    if (won) return;
    bridge.classList.add('collapsed');
    sound.playError();
    onMove();
    toast.textContent = txt.lever;
  });

  mount.querySelector('#lvl5-sign').addEventListener('click', () => {
    sound.playPop(500);
    toast.textContent = txt.sign;
  });

  function makeDraggable(el, onDrop) {
    let dragging = false;
    let startX = 0, startY = 0, origX = 0, origY = 0;

    el.addEventListener('pointerdown', (e) => {
      if (won) return;
      dragging = true;
      el.setPointerCapture(e.pointerId);
      startX = e.clientX;
      startY = e.clientY;
      origX = el.offsetLeft;
      origY = el.offsetTop;
    });

    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const nx = origX + (e.clientX - startX);
      const ny = origY + (e.clientY - startY);
      el.style.left = `${Math.max(-20, Math.min(scene.clientWidth - 40, nx))}px`;
      el.style.top = `${Math.max(-10, Math.min(scene.clientHeight - 40, ny))}px`;
    });

    el.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      onDrop();
    });
  }

  makeDraggable(cloud, () => {
    const cRect = cloud.getBoundingClientRect();
    const sRect = star.getBoundingClientRect();
    const dist = Math.hypot(cRect.left - sRect.left, cRect.top - sRect.top);
    if (dist > 48 && !starAwake) {
      starAwake = true;
      star.classList.add('awake');
      sound.playKeyPickup();
      onMove();
      toast.textContent = txt.starWoke;
      checkVictory();
    }
  });

  makeDraggable(balloon, () => {
    const bRect = balloon.getBoundingClientRect();
    const pRect = bloopEl.getBoundingClientRect();
    const dist = Math.hypot(
      (bRect.left + bRect.width / 2) - (pRect.left + pRect.width / 2),
      (bRect.top + bRect.height / 2) - (pRect.top + pRect.height / 2)
    );
    if (dist < 82 && !hasBalloon) {
      hasBalloon = true;
      balloon.hidden = true;
      bloopHat.hidden = false;
      bloopEl.classList.add('floating-up');
      sound.playPop(680);
      onMove();
      if (!starAwake) {
        toast.textContent = txt.gotBalloon;
      }
      checkVictory();
    }
  });

  return () => {};
}

/* =========================================================================
   LEVEL 6: Four-Tier Cake Tower (Tower of Hanoi — 4 Disks)
   ========================================================================= */
function mountLevel6({ mount, onMove, onWin, lang }) {
  // peg arrays hold sizes from bottom to top: [4, 3, 2, 1]
  const pegs = [[4, 3, 2, 1], [], []];
  let selectedPeg = null;
  let won = false;

  const colors = {
    1: { bg: 'linear-gradient(90deg,#ff8fab,#fb6f92)', w: '42%', label: '🍓' },
    2: { bg: 'linear-gradient(90deg,#ffd166,#ffb703)', w: '58%', label: '🍋' },
    3: { bg: 'linear-gradient(90deg,#4cc9f0,#4895ef)', w: '74%', label: '🫐' },
    4: { bg: 'linear-gradient(90deg,#9b5de5,#7b2cbf)', w: '90%', label: '🍇' }
  };

  mount.innerHTML = `
    <div class="hanoi-stage" id="lvl6-stage"></div>
    <div class="scene-toast" id="lvl6-toast"></div>
  `;
  const stage = mount.querySelector('#lvl6-stage');
  const toast = mount.querySelector('#lvl6-toast');

  function handlePegClick(idx) {
    if (won) return;
    if (selectedPeg === null) {
      if (pegs[idx].length === 0) return;
      selectedPeg = idx;
      sound.playPop(500);
      toast.textContent = '';
      render();
    } else if (selectedPeg === idx) {
      selectedPeg = null;
      sound.playPop(380);
      render();
    } else {
      const disk = pegs[selectedPeg][pegs[selectedPeg].length - 1];
      const targetTop = pegs[idx][pegs[idx].length - 1];
      if (targetTop !== undefined && targetTop < disk) {
        sound.playError();
        toast.textContent = lang === 'en'
          ? 'Cannot place a wider cake tier on top of a smaller one!'
          : 'لایه بزرگ‌تر کیک نمی‌تواند روی لایه کوچک‌تر قرار بگیرد!';
        selectedPeg = null;
        render();
        return;
      }
      pegs[selectedPeg].pop();
      pegs[idx].push(disk);
      selectedPeg = null;
      toast.textContent = '';
      sound.playPop(640);
      onMove();
      render();

      if (pegs[2].length === 4) {
        won = true;
        setTimeout(onWin, 280);
      }
    }
  }

  function render() {
    stage.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const pegEl = document.createElement('div');
      pegEl.className = `hanoi-peg ${selectedPeg === i ? 'selected' : ''} ${i === 2 ? 'goal-peg' : ''}`;
      pegEl.setAttribute('role', 'button');
      pegEl.setAttribute('tabindex', '0');
      pegEl.innerHTML = `<div class="peg-rod"></div><div class="peg-base"></div>`;

      // Render top-to-bottom visually using reverse order
      const topFirst = [...pegs[i]].reverse();
      topFirst.forEach((disk) => {
        const d = document.createElement('div');
        d.className = 'cake-disk';
        d.style.width = colors[disk].w;
        d.style.background = colors[disk].bg;
        d.textContent = colors[disk].label;
        pegEl.appendChild(d);
      });

      pegEl.addEventListener('click', () => handlePegClick(i));
      pegEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePegClick(i);
        }
      });
      stage.appendChild(pegEl);
    }
  }

  render();
  return () => {};
}

/* =========================================================================
   LEVEL 7: Prism Laser & Mirrors (6x6 Real-Time Raycast)
   ========================================================================= */
function mountLevel7({ mount, onMove, onWin }) {
  const N = 6;
  const MIRRORS = [[0, 3], [3, 3], [3, 1], [5, 1], [5, 5], [0, 5], [2, 2]];
  // Winning first 5: ['\\', '/', '/', '\\', '/']; start scrambled!
  const mState = ['/', '\\', '\\', '/', '\\', '/', '/'];
  const GEMS = new Set(['0,1', '5,3']);
  const WALLS = new Set(['1,4', '4,3']);
  const TARGET = '2,5';

  let won = false;
  mount.innerHTML = `
    <div class="laser-wrap">
      <div class="board-grid" id="lvl7-board" style="grid-template-columns: repeat(6, 1fr);"></div>
      <svg class="laser-overlay-svg" id="lvl7-svg" viewBox="0 0 600 600" preserveAspectRatio="none"></svg>
    </div>
  `;
  const board = mount.querySelector('#lvl7-board');
  const svg = mount.querySelector('#lvl7-svg');

  function traceRay() {
    const mMap = new Map();
    MIRRORS.forEach(([r, c], idx) => mMap.set(`${r},${c}`, mState[idx]));

    const DRS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // U, R, D, L
    const SLASH = { 1: 0, 0: 1, 3: 2, 2: 3 };
    const BSLASH = { 1: 2, 2: 1, 3: 0, 0: 3 };

    let r = 0, c = 0, d = 1;
    const pts = [[50, 50]];
    const hitGems = new Set();
    const seen = new Set();
    let hitTarget = false;

    while (true) {
      const [dr, dc] = DRS[d];
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= N || nc < 0 || nc >= N) {
        pts.push([nc * 100 + 50, nr * 100 + 50]);
        break;
      }
      const key = `${nr},${nc}`;
      const stateKey = `${nr},${nc},${d}`;
      pts.push([nc * 100 + 50, nr * 100 + 50]);

      if (seen.has(stateKey) || WALLS.has(key)) {
        break;
      }
      seen.add(stateKey);

      if (GEMS.has(key)) hitGems.add(key);
      if (key === TARGET) {
        hitTarget = true;
        break;
      }
      if (mMap.has(key)) {
        d = mMap.get(key) === '/' ? SLASH[d] : BSLASH[d];
      }
      r = nr;
      c = nc;
    }

    return { pts, hitGems, complete: hitTarget && hitGems.size === GEMS.size };
  }

  function render() {
    const { pts, hitGems, complete } = traceRay();
    board.innerHTML = '';

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const key = `${r},${c}`;
        const mIdx = MIRRORS.findIndex(([mr, mc]) => mr === r && mc === c);
        const el = document.createElement(mIdx >= 0 ? 'button' : 'div');
        if (mIdx >= 0) el.type = 'button';
        el.className = `tile laser-tile ${mIdx >= 0 ? 'mirror-cell' : ''}`;

        if (r === 0 && c === 0) {
          el.textContent = '🔦';
        } else if (WALLS.has(key)) {
          el.textContent = '🧱';
        } else if (GEMS.has(key)) {
          el.textContent = '💎';
          if (hitGems.has(key)) {
            el.style.boxShadow = 'inset 0 0 14px rgba(255, 209, 102, 0.75)';
          }
        } else if (key === TARGET) {
          el.innerHTML = createOrbHTML(false, complete ? '✨' : '🎯');
        } else if (mIdx >= 0) {
          const sym = mState[mIdx];
          el.innerHTML = `<div class="mirror-bar ${sym === '/' ? 'slash' : 'bslash'}"></div>`;
          el.addEventListener('click', () => {
            if (won) return;
            mState[mIdx] = mState[mIdx] === '/' ? '\\' : '/';
            sound.playPop(580);
            onMove();
            render();
          });
        }
        board.appendChild(el);
      }
    }

    // Draw SVG Laser Polyline mapped to 600x600
    const polyStr = pts.map(([x, y]) => `${x},${y}`).join(' ');
    const strokeColor = complete ? '#06d6a0' : '#4cc9f0';
    svg.innerHTML = `
      <polyline points="${polyStr}" fill="none" stroke="${strokeColor}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.28"/>
      <polyline points="${polyStr}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    `;

    if (complete && !won) {
      won = true;
      sound.playKeyPickup();
      setTimeout(onWin, 350);
    }
  }

  render();
  return () => {};
}

/* =========================================================================
   LEVEL 8: Harmonic Memory Vault (3-Round Musical Simon)
   ========================================================================= */
function mountLevel8({ mount, onMove, onWin, lang }) {
  const PADS = [
    { sym: '✦', bg: '#5a189a', glow: '#c77dff' },
    { sym: '☾', bg: '#1d3557', glow: '#4cc9f0' },
    { sym: '☀', bg: '#b5651d', glow: '#ffd166' },
    { sym: '❖', bg: '#0b6e4f', glow: '#06d6a0' },
    { sym: '♫', bg: '#9d174d', glow: '#ff7eb3' },
    { sym: '⚡', bg: '#3730a3', glow: '#818cf8' }
  ];
  const ROUNDS = [
    [0, 3, 1],
    [0, 3, 1, 4],
    [0, 3, 1, 4, 2]
  ];

  let roundIdx = 0;
  let stepIdx = 0;
  let playingDemo = false;
  let won = false;
  let timers = [];

  const replayText = lang === 'en' ? '🔊 Replay Melody' : '🔊 پخش دوباره ملودی';
  const roundWord = lang === 'en' ? 'Round' : 'راند';

  mount.innerHTML = `
    <div class="simon-wrap">
      <div class="simon-rounds" id="lvl8-rounds"></div>
      <div class="simon-pads" id="lvl8-pads"></div>
      <div class="scene-toast" id="lvl8-status"></div>
      <button type="button" class="secondary-btn sm-btn" id="lvl8-replay">${replayText}</button>
    </div>
  `;

  const roundsEl = mount.querySelector('#lvl8-rounds');
  const padsEl = mount.querySelector('#lvl8-pads');
  const statusEl = mount.querySelector('#lvl8-status');
  const padBtns = [];

  PADS.forEach((p, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'simon-pad';
    btn.style.setProperty('--pad-bg', p.bg);
    btn.style.setProperty('--pad-glow', p.glow);
    btn.innerHTML = `<span>${p.sym}</span>`;
    btn.addEventListener('click', () => handleUserTap(idx));
    padsEl.appendChild(btn);
    padBtns.push(btn);
  });

  function updateRoundsUI() {
    roundsEl.innerHTML = [0, 1, 2].map((i) => {
      const cls = i < roundIdx ? 'done' : i === roundIdx ? 'current' : '';
      return `<span class="round-pill ${cls}">${roundWord} ${i + 1}</span>`;
    }).join('');
  }

  function flashPad(idx, dur = 380) {
    const btn = padBtns[idx];
    if (!btn) return;
    btn.classList.add('active-glow');
    sound.playNote(idx);
    const t = setTimeout(() => btn.classList.remove('active-glow'), dur);
    timers.push(t);
  }

  function playCurrentSequence() {
    if (won) return;
    timers.forEach(clearTimeout);
    timers = [];
    playingDemo = true;
    stepIdx = 0;
    statusEl.textContent = lang === 'en' ? '🎶 Listen & watch carefully...' : '🎶 با دقت گوش کن و ببین...';

    const seq = ROUNDS[roundIdx];
    seq.forEach((padIdx, i) => {
      const t = setTimeout(() => {
        flashPad(padIdx, 360);
      }, 420 + i * 540);
      timers.push(t);
    });

    const endT = setTimeout(() => {
      playingDemo = false;
      statusEl.textContent = lang === 'en' ? '👆 Your turn! Repeat the melody!' : '👆 نوبت توست! همان ترتیب را بزن!';
    }, 450 + seq.length * 540);
    timers.push(endT);
  }

  function handleUserTap(idx) {
    if (won || playingDemo) return;
    const seq = ROUNDS[roundIdx];
    onMove();

    if (idx === seq[stepIdx]) {
      flashPad(idx, 250);
      stepIdx++;
      if (stepIdx === seq.length) {
        roundIdx++;
        updateRoundsUI();
        if (roundIdx >= ROUNDS.length) {
          won = true;
          statusEl.textContent = lang === 'en' ? '🎵 Harmony Unlocked!' : '🎵 قفل موسیقایی باز شد!';
          setTimeout(onWin, 380);
        } else {
          playingDemo = true;
          statusEl.textContent = lang === 'en' ? '✨ Nice! Next round...' : '✨ عالی بود! راند بعدی...';
          const nt = setTimeout(() => playCurrentSequence(), 650);
          timers.push(nt);
        }
      }
    } else {
      sound.playError();
      statusEl.textContent = lang === 'en' ? 'Oops! Watch the melody again...' : 'اشتباه شد! دوباره به ترتیب دقت کن...';
      playingDemo = true;
      const rt = setTimeout(() => playCurrentSequence(), 850);
      timers.push(rt);
    }
  }

  mount.querySelector('#lvl8-replay').addEventListener('click', () => {
    if (!playingDemo && !won) playCurrentSequence();
  });

  updateRoundsUI();
  playCurrentSequence();

  return () => timers.forEach(clearTimeout);
}

/* =========================================================================
   LEVEL 9: Detective Cipher Safe (Unique 4-Digit Code: 7392)
   ========================================================================= */
function mountLevel9({ mount, onMove, onWin, lang }) {
  const SECRET = '7392';
  const CLUES = [
    {
      code: '7046',
      fa: '🟢 ۱ رقم درست و سر جای درست',
      en: '🟢 1 digit is right & in the right place'
    },
    {
      code: '5713',
      fa: '🟡 ۲ رقم درست هستند ولی جای هر دو اشتباه است',
      en: '🟡 2 digits are right, but both in wrong places'
    },
    {
      code: '8294',
      fa: '🟢 ۱ رقم جای درست و 🟡 ۱ رقم جای اشتباه',
      en: '🟢 1 right place, 🟡 1 wrong place'
    },
    {
      code: '5084',
      fa: '⚫ هیچ‌کدام از این ارقام در رمز نیستند!',
      en: '⚫ Nothing is correct (none of these digits)!'
    },
    {
      code: '1326',
      fa: '🟢 ۱ رقم جای درست و 🟡 ۱ رقم جای اشتباه',
      en: '🟢 1 right place, 🟡 1 wrong place'
    }
  ];

  let buffer = '';
  let won = false;

  const cluesHTML = CLUES.map((c) => `
    <div class="clue-row">
      <div class="clue-digits">${c.code.split('').map((d) => `<span>${d}</span>`).join('')}</div>
      <div class="clue-text">${lang === 'en' ? c.en : c.fa}</div>
    </div>
  `).join('');

  mount.innerHTML = `
    <div class="safe-layout">
      <div class="clues-panel">${cluesHTML}</div>
      <div class="keypad-panel">
        <div class="safe-slots" id="lvl9-slots">
          <div class="safe-slot"></div>
          <div class="safe-slot"></div>
          <div class="safe-slot"></div>
          <div class="safe-slot"></div>
        </div>
        <div class="numpad-grid" id="lvl9-pad">
          ${[1,2,3,4,5,6,7,8,9].map((n) => `<button type="button" class="num-btn" data-k="${n}">${n}</button>`).join('')}
          <button type="button" class="num-btn" data-k="DEL">⌫</button>
          <button type="button" class="num-btn" data-k="0">0</button>
          <button type="button" class="num-btn action-enter" data-k="OK">✓</button>
        </div>
        <div class="guess-history" id="lvl9-history"></div>
      </div>
    </div>
  `;

  const slots = mount.querySelectorAll('.safe-slot');
  const histEl = mount.querySelector('#lvl9-history');

  function calcFeedback(secret, guess) {
    let bulls = 0, cows = 0;
    for (let i = 0; i < 4; i++) if (secret[i] === guess[i]) bulls++;
    const uniq = new Set(guess.split(''));
    uniq.forEach((d) => {
      const sc = secret.split('').filter((x) => x === d).length;
      const gc = guess.split('').filter((x) => x === d).length;
      cows += Math.min(sc, gc);
    });
    return { bulls, cows: cows - bulls };
  }

  function updateSlots() {
    slots.forEach((s, idx) => {
      s.textContent = buffer[idx] || '';
    });
  }

  function submitGuess() {
    if (won || buffer.length < 4) {
      sound.playError();
      return;
    }
    onMove();
    if (buffer === SECRET) {
      won = true;
      sound.playKeyPickup();
      setTimeout(onWin, 260);
      return;
    }
    sound.playError();
    const { bulls, cows } = calcFeedback(SECRET, buffer);
    const row = document.createElement('div');
    row.className = 'guess-item';
    row.innerHTML = `<strong>${buffer}</strong><span>🟢 ${bulls} &nbsp; 🟡 ${cows}</span>`;
    histEl.prepend(row);
    buffer = '';
    updateSlots();
  }

  function pressKey(k) {
    if (won) return;
    if (k === 'DEL') {
      buffer = buffer.slice(0, -1);
      sound.playPop(380);
      updateSlots();
    } else if (k === 'OK') {
      submitGuess();
    } else if (buffer.length < 4 && /^\d$/.test(k)) {
      buffer += k;
      sound.playPop(540);
      updateSlots();
    }
  }

  mount.querySelectorAll('.num-btn').forEach((btn) => {
    btn.addEventListener('click', () => pressKey(btn.dataset.k));
  });

  const keyListener = (e) => {
    if (document.querySelector('dialog[open]')) return;
    if (/^\d$/.test(e.key)) pressKey(e.key);
    else if (e.key === 'Backspace') pressKey('DEL');
    else if (e.key === 'Enter') pressKey('OK');
  };
  window.addEventListener('keydown', keyListener);

  return () => window.removeEventListener('keydown', keyListener);
}

/* =========================================================================
   LEVEL 10: Twin Sync — Bloop & Spark (6x6 Final Boss, 0 traps, 15 moves)
   ========================================================================= */
function mountLevel10({ mount, onMove, onWin }) {
  const GRID = [
    '......',
    '.#..#.',
    '...#..',
    '.#....',
    '....#.',
    '..#...'
  ];
  const R = 6, C = 6;
  let a = [0, 0]; // Bloop (Pink) -> Goal (5, 4)
  let b = [0, 5]; // Spark (Cyan) -> Goal (5, 1)
  const GA = [5, 4];
  const GB = [5, 1];
  let won = false;

  mount.innerHTML = `
    <div class="board-grid" id="lvl10-board" style="grid-template-columns: repeat(6, 1fr); direction: ltr;"></div>
    ${createDpadHTML()}
  `;
  const board = mount.querySelector('#lvl10-board');

  function render() {
    board.innerHTML = '';
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const cell = document.createElement('div');
        cell.className = 'tile ice-tile';
        if (GRID[r][c] === '#') {
          cell.classList.add('wall');
          cell.textContent = '🧱';
        } else if (r === GA[0] && c === GA[1]) {
          cell.style.borderColor = '#ff6b9d';
          cell.style.background = 'rgba(255, 107, 157, 0.2)';
          cell.textContent = '🩷';
        } else if (r === GB[0] && c === GB[1]) {
          cell.style.borderColor = '#4cc9f0';
          cell.style.background = 'rgba(76, 201, 240, 0.2)';
          cell.textContent = '🩵';
        }

        if (r === a[0] && c === a[1]) {
          cell.innerHTML = createOrbHTML(false, '👑');
        } else if (r === b[0] && c === b[1]) {
          cell.innerHTML = createOrbHTML(true, '⚡');
        }
        board.appendChild(cell);
      }
    }
  }

  function move(dir) {
    if (won) return;
    const [dr, dc] = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] }[dir];

    let na = [a[0] + dr, a[1] + dc];
    if (na[0] < 0 || na[0] >= R || na[1] < 0 || na[1] >= C || GRID[na[0]][na[1]] === '#') {
      na = [...a];
    }
    let nb = [b[0] + dr, b[1] + dc];
    if (nb[0] < 0 || nb[0] >= R || nb[1] < 0 || nb[1] >= C || GRID[nb[0]][nb[1]] === '#') {
      nb = [...b];
    }

    // Prevent overlap or head-on swap
    if (na[0] === nb[0] && na[1] === nb[1]) {
      if (na[0] === a[0] && na[1] === a[1]) nb = [...b];
      else if (nb[0] === b[0] && nb[1] === b[1]) na = [...a];
    }
    if (na[0] === b[0] && na[1] === b[1] && nb[0] === a[0] && nb[1] === a[1]) {
      na = [...a];
      nb = [...b];
    }

    if (na[0] === a[0] && na[1] === a[1] && nb[0] === b[0] && nb[1] === b[1]) {
      sound.playError();
      return;
    }

    a = na;
    b = nb;
    sound.playPop(560);
    onMove();
    render();

    if (a[0] === GA[0] && a[1] === GA[1] && b[0] === GB[0] && b[1] === GB[1]) {
      won = true;
      setTimeout(onWin, 300);
    }
  }

  render();
  return attachSwipeAndKeys(board, mount, move);
}

export const LEVEL_MOUNTERS = [
  mountLevel1,
  mountLevel2,
  mountLevel3,
  mountLevel4,
  mountLevel5,
  mountLevel6,
  mountLevel7,
  mountLevel8,
  mountLevel9,
  mountLevel10
];
