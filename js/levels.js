// 10 Hardcore Spatial, Optical, Algebraic & Forensic Detective Engines
// Full Kinetic Gameplay Animations (WAAPI Waypoint Glides, Wake Trails, Spring Gears, Flowing Lasers)

import { sound } from './audio.js';

function coreTokenHTML(isOmega = false) {
  return `<div class="core-token ${isOmega ? 'omega' : ''}"><div class="eyes"><i></i><i></i></div></div>`;
}

function shardSVG() {
  return `<svg class="shard-float" width="20" height="20" viewBox="0 0 24 24" fill="none"><polygon points="12,2 21,12 12,22 3,12" fill="#00e5ff" stroke="#ffffff" stroke-width="1.6"/></svg>`;
}

function socketSVG(color = '#00e5ff') {
  return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" stroke="${color}" stroke-width="2"/><circle cx="12" cy="12" r="3.5" fill="${color}"/></svg>`;
}

function dpadHTML(extraHTML = '') {
  return `
    <div class="dpad-cluster">
      <div class="dpad-wrap" role="group" aria-label="Directional Pad">
        <button type="button" class="dpad-btn dpad-up" data-dir="U" aria-label="Up">▲</button>
        <button type="button" class="dpad-btn dpad-left" data-dir="L" aria-label="Left">◀</button>
        <button type="button" class="dpad-btn dpad-down" data-dir="D" aria-label="Down">▼</button>
        <button type="button" class="dpad-btn dpad-right" data-dir="R" aria-label="Right">▶</button>
      </div>
      ${extraHTML}
    </div>
  `;
}

function canAnimate(isMotionPaused) {
  if (typeof isMotionPaused === 'function' && isMotionPaused()) return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  return true;
}

function pulseClass(el, cls, ms = 340) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

function animateTokenWaypoints(boardEl, cols, tokenEl, waypoints, isMotionPaused) {
  if (!tokenEl || waypoints.length < 2 || !canAnimate(isMotionPaused)) return;
  const cells = boardEl.children;
  const destIdx = waypoints[waypoints.length - 1][0] * cols + waypoints[waypoints.length - 1][1];
  const destCell = cells[destIdx];
  if (!destCell) return;
  const destRect = destCell.getBoundingClientRect();
  if (destRect.width === 0) return;

  const keyframes = waypoints.map(([r, c]) => {
    const cell = cells[r * cols + c];
    const rect = cell ? cell.getBoundingClientRect() : destRect;
    const dx = rect.left - destRect.left;
    const dy = rect.top - destRect.top;
    return { transform: `translate(${dx}px, ${dy}px) rotate(45deg)` };
  });

  const dur = Math.min(340, Math.max(110, (waypoints.length - 1) * 34));
  tokenEl.animate(keyframes, {
    duration: dur,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
  });
}

function burstAtElement(fx, el, count = 18) {
  if (!fx || !el) return;
  const r = el.getBoundingClientRect();
  if (r.width === 0) return;
  fx.burst(count, (r.left + r.width / 2) / window.innerWidth, (r.top + r.height / 2) / window.innerHeight);
}

function bindGridControls(boardEl, mountEl, onDir) {
  const onKey = (e) => {
    if (document.querySelector('dialog[open]')) return;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    const map = {
      ArrowUp: 'U', KeyW: 'U',
      ArrowDown: 'D', KeyS: 'D',
      ArrowLeft: 'L', KeyA: 'L',
      ArrowRight: 'R', KeyD: 'R'
    };
    if (map[e.code]) {
      e.preventDefault();
      onDir(map[e.code]);
    }
  };
  window.addEventListener('keydown', onKey);

  mountEl.querySelectorAll('.dpad-btn').forEach((b) => {
    b.addEventListener('click', () => onDir(b.dataset.dir));
  });

  let sx = 0, sy = 0, down = false;
  boardEl.addEventListener('pointerdown', (e) => {
    sx = e.clientX;
    sy = e.clientY;
    down = true;
  });
  boardEl.addEventListener('pointerup', (e) => {
    if (!down) return;
    down = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.hypot(dx, dy) < 24) return;
    onDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
  });

  return () => window.removeEventListener('keydown', onKey);
}

/* =========================================================================
   STAGE 01: Vector Refraction (9x9 Momentum + 45° Deflectors + Phase Gates)
   Verified 19-move optimal solution, 0 softlocks
   ========================================================================= */
function mountStage1({ mount, onMove, onWin, fx, isMotionPaused }) {
  const GRID = [
    '.#\\.#....',
    '#S...#/..',
    '....##.\\.',
    '.B.......',
    '....#....',
    '..#.2...#',
    '......A.T',
    './..G#1\\.',
    '#../.....'
  ];
  const R = 9, C = 9;
  let pr = 1, pc = 1, phase = 0, mask = 0, won = false;

  mount.innerHTML = `
    <div class="board-grid" id="s1-board" style="grid-template-columns: repeat(9, clamp(31px, 8.2vw, 44px)); grid-auto-rows: clamp(31px, 8.2vw, 44px);"></div>
    ${dpadHTML()}
  `;
  const board = mount.querySelector('#s1-board');

  function render(trail = [], sparks = new Set()) {
    board.innerHTML = '';
    const trailIndex = new Map();
    trail.slice(0, -1).forEach(([tr, tc], idx) => trailIndex.set(`${tr},${tc}`, idx));

    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const ch = GRID[r][c];
        const key = `${r},${c}`;
        const cell = document.createElement('div');
        cell.className = 'g-cell';

        if (trailIndex.has(key) && canAnimate(isMotionPaused)) {
          cell.classList.add('wake-trail');
        }
        if (sparks.has(key) && canAnimate(isMotionPaused)) {
          cell.classList.add('deflect-spark');
        }

        if (ch === '#') {
          cell.classList.add('wall-block');
        } else if (ch === '/' || ch === '\\') {
          cell.innerHTML = `<div class="mirror-blade ${ch === '/' ? 'slash' : 'bslash'}"></div>`;
        } else if (ch === 'A') {
          const closed = phase === 0;
          cell.classList.add(closed ? 'gate-closed' : 'gate-open');
          cell.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.72rem;font-weight:800;color:${closed ? '#ff2e55' : '#00e5ff'};">A</span>`;
        } else if (ch === 'B') {
          const closed = phase === 1;
          cell.classList.add(closed ? 'gate-closed' : 'gate-open');
          cell.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.72rem;font-weight:800;color:${closed ? '#ff2e55' : '#00e5ff'};">B</span>`;
        } else if (ch === 'T') {
          cell.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.74rem;font-weight:800;color:#ffffff;border:1px solid #00e5ff;padding:1px 4px;">T</span>`;
        } else if (ch === '1' && !(mask & 1)) {
          cell.innerHTML = shardSVG();
        } else if (ch === '2' && !(mask & 2)) {
          cell.innerHTML = shardSVG();
        } else if (ch === 'G') {
          cell.classList.add('socket-goal');
          cell.innerHTML = socketSVG(mask === 3 ? '#00e5ff' : '#4c5a73');
        }

        if (r === pr && c === pc) {
          cell.innerHTML = coreTokenHTML(false);
        }
        board.appendChild(cell);
      }
    }

    if (trail.length > 1) {
      const tokenEl = board.querySelector('.core-token');
      animateTokenWaypoints(board, C, tokenEl, trail, isMotionPaused);
    }
  }

  function move(dirName) {
    if (won) return;
    const dMap = { U: 0, R: 1, D: 2, L: 3 };
    const DRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    const SLASH = { 0: 1, 1: 0, 2: 3, 3: 2 };
    const BSLASH = { 0: 3, 3: 0, 2: 1, 1: 2 };

    let r = pr, c = pc, d = dMap[dirName], ph = phase, mk = mask;
    let steps = 0, moved = false;
    const waypoints = [[pr, pc]];
    const sparks = new Set();
    const shardCoords = [];

    while (steps < 50) {
      steps++;
      const [dr, dc] = DRS[d];
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= R || nc < 0 || nc >= C) break;
      const ch = GRID[nr][nc];
      if (ch === '#' || (ch === 'A' && ph === 0) || (ch === 'B' && ph === 1)) break;

      r = nr;
      c = nc;
      moved = true;
      waypoints.push([r, c]);

      if (ch === '1' && !(mk & 1)) {
        mk |= 1;
        sparks.add(`${r},${c}`);
        shardCoords.push([r, c]);
      } else if (ch === '2' && !(mk & 2)) {
        mk |= 2;
        sparks.add(`${r},${c}`);
        shardCoords.push([r, c]);
      } else if (ch === 'T') {
        ph ^= 1;
        sparks.add(`${r},${c}`);
      } else if (ch === '/') {
        d = SLASH[d];
        sparks.add(`${r},${c}`);
      } else if (ch === '\\') {
        d = BSLASH[d];
        sparks.add(`${r},${c}`);
      } else if (ch === 'G' && mk === 3) {
        break;
      }
    }

    if (!moved) {
      sound.playError();
      pulseClass(board, 'board-recoil', 280);
      return;
    }

    pr = r; pc = c; phase = ph; mask = mk;
    if (shardCoords.length > 0) sound.playShard();
    else sound.playSlide();
    onMove();
    render(waypoints, sparks);

    shardCoords.forEach(([sr, sc]) => {
      burstAtElement(fx, board.children[sr * C + sc], 18);
    });

    if (GRID[pr][pc] === 'G' && mask === 3) {
      won = true;
      setTimeout(onWin, 320);
    }
  }

  render();
  return bindGridControls(board, mount, move);
}

/* =========================================================================
   STAGE 02: Forensic Case 01 — Server Room Breach
   ========================================================================= */
function mountStage2({ mount, onMove, onWin, lang, fx }) {
  const isEn = lang === 'en';
  let activeTab = 0;
  let lockedUntil = 0;

  const tabs = isEn
    ? ['01 // Sector Topology & Rules', '02 // Door Scanner Logs', '03 // Suspect Testimonies']
    : ['۰۱ // نقشه بخش‌ها و قوانین', '۰۲ // لاگ اسکنر درها', '۰۳ // اظهارات مظنونین'];

  const paneHTML = [
    isEn ? `
      <div class="statement-list">
        <div class="statement-card"><strong>LINEAR TOPOLOGY:</strong> [0: Lobby] ⇄ [1: Corridor] ⇄ [2: Archive] ⇄ [3: Server Room]. There are no alternate ducts or shortcuts.</div>
        <div class="statement-card"><strong>TRANSIT TIME:</strong> Crossing from any sector to an adjacent sector requires <strong>at least 8 minutes</strong> (e.g. Archive ↔ Server ≥ 8 min; Corridor ↔ Server ≥ 16 min; Lobby ↔ Server ≥ 24 min).</div>
        <div class="statement-card"><strong>FORENSIC FACT:</strong> The breach occurred inside the <strong>Server Room at 23:31</strong>. Exactly ONE culprit cloned ONE innocent employee's badge and used it for ONE swipe entry.</div>
        <div class="statement-card"><strong>INTERROGATION AXIOM:</strong> Every innocent person tells 100% truth. Only the culprit lies.</div>
      </div>
    ` : `
      <div class="statement-list">
        <div class="statement-card"><strong>نقشه خطی ساختمان:</strong> [۰: لابی] ⇄ [۱: راهرو] ⇄ [۲: آرشیو] ⇄ [۳: اتاق سرور]. هیچ مسیر فرعی یا میان‌بری بین بخش‌ها وجود ندارد.</div>
        <div class="statement-card"><strong>قانون زمان تردد:</strong> جابه‌جایی بین هر دو بخشِ مجاور <strong>حداقل ۸ دقیقه</strong> زمان می‌برد (مثلاً آرشیو تا سرور حداقل ۸ دقیقه؛ راهرو تا سرور حداقل ۱۶ دقیقه؛ لابی تا سرور حداقل ۲۴ دقیقه).</div>
        <div class="statement-card"><strong>یافته جرم‌شناسی:</strong> سرقت دقیقاً ساعت <strong>۲۳:۳۱ در اتاق سرور</strong> رخ داده است. تنها یک سارق وجود دارد که کارت یکی از افراد بی‌گناه را کلون کرده و دقیقاً در یکی از رکوردهای لاگ استفاده کرده است.</div>
        <div class="statement-card"><strong>اصل بازجویی:</strong> تمام افراد بی‌گناه ۱۰۰٪ حقیقت را می‌گویند و فقط سارق دروغ می‌گوید.</div>
      </div>
    `,
    `
      <table class="forensic-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>${isEn ? 'Timestamp' : 'زمان'}</th>
            <th>${isEn ? 'Badge ID' : 'کارت ثبت‌شده'}</th>
            <th>${isEn ? 'Sector Entered' : 'بخش ثبت‌شده'}</th>
          </tr>
        </thead>
        <tbody>
          <tr><td class="mono-cell">L1</td><td class="mono-cell">23:10</td><td>${isEn ? 'Kian' : 'کیان'}</td><td>${isEn ? '0 - Lobby' : '۰ - لابی'}</td></tr>
          <tr><td class="mono-cell">L2</td><td class="mono-cell">23:14</td><td>${isEn ? 'Nima' : 'نیما'}</td><td>${isEn ? '1 - Corridor' : '۱ - راهرو'}</td></tr>
          <tr><td class="mono-cell">L3</td><td class="mono-cell">23:20</td><td>${isEn ? 'Tara' : 'تارا'}</td><td>${isEn ? '2 - Archive' : '۲ - آرشیو'}</td></tr>
          <tr><td class="mono-cell">L4</td><td class="mono-cell">23:22</td><td>${isEn ? 'Elsa' : 'السا'}</td><td>${isEn ? '2 - Archive' : '۲ - آرشیو'}</td></tr>
          <tr><td class="mono-cell">L5</td><td class="mono-cell">23:24</td><td>${isEn ? 'Arash' : 'آرش'}</td><td>${isEn ? '0 - Lobby' : '۰ - لابی'}</td></tr>
          <tr><td class="mono-cell">L6</td><td class="mono-cell">23:31</td><td>${isEn ? 'Kian' : 'کیان'}</td><td>${isEn ? '3 - Server Room' : '۳ - اتاق سرور'}</td></tr>
          <tr><td class="mono-cell">L7</td><td class="mono-cell">23:35</td><td>${isEn ? 'Kian' : 'کیان'}</td><td>${isEn ? '1 - Corridor' : '۱ - راهرو'}</td></tr>
          <tr><td class="mono-cell">L8</td><td class="mono-cell">23:36</td><td>${isEn ? 'Tara' : 'تارا'}</td><td>${isEn ? '1 - Corridor' : '۱ - راهرو'}</td></tr>
        </tbody>
      </table>
    `,
    isEn ? `
      <div class="statement-list">
        <div class="statement-card"><strong>Kian:</strong> "I stayed between the Lobby and Corridor all night. I never set foot in the Archive or the Server Room."</div>
        <div class="statement-card"><strong>Nima:</strong> "At 23:28 I was still standing in the Corridor when Arash walked in from the Lobby and spoke to me."</div>
        <div class="statement-card"><strong>Tara:</strong> "When I entered the Archive at 23:20, Elsa wasn't there yet—she walked into the Archive two minutes after me."</div>
        <div class="statement-card"><strong>Arash:</strong> "I entered the Lobby at 23:24 and reached the Corridor at 23:28, where I saw Nima waiting by the water cooler."</div>
        <div class="statement-card"><strong>Elsa:</strong> "I worked nonstop inside the Archive from 23:22 until 23:40, and nobody passed through toward the Server Room."</div>
      </div>
    ` : `
      <div class="statement-list">
        <div class="statement-card"><strong>کیان:</strong> «تمام شب فقط بین لابی و راهرو بودم و اصلاً پایم را داخل آرشیو یا اتاق سرور نگذاشتم.»</div>
        <div class="statement-card"><strong>نیما:</strong> «ساعت ۲۳:۲۸ هنوز توی راهرو ایستاده بودم که آرش از سمت لابی وارد راهرو شد و با هم صحبت کردیم.»</div>
        <div class="statement-card"><strong>تارا:</strong> «وقتی ساعت ۲۳:۲۰ وارد آرشیو شدم السا هنوز آنجا نبود؛ دو دقیقه بعد از من وارد آرشیو شد.»</div>
        <div class="statement-card"><strong>آرش:</strong> «ساعت ۲۳:۲۴ از درِ لابی وارد شدم و ساعت ۲۳:۲۸ رسیدم به راهرو؛ نیما همان‌جا توی راهرو ایستاده بود.»</div>
        <div class="statement-card"><strong>السا:</strong> «از ۲۳:۲۲ تا ۲۳:۴۰ یک‌سره داخل آرشیو مشغول کار بودم و هیچ‌کس هم به سمت اتاق سرور نرفت.»</div>
      </div>
    `
  ];

  const suspects = [
    { id: 'Kian', label: isEn ? 'Kian' : 'کیان' },
    { id: 'Nima', label: isEn ? 'Nima' : 'نیما' },
    { id: 'Tara', label: isEn ? 'Tara' : 'تارا' },
    { id: 'Arash', label: isEn ? 'Arash' : 'آرش' },
    { id: 'Elsa', label: isEn ? 'Elsa' : 'السا' }
  ];

  const optsHTML = `<option value="">—</option>` + suspects.map((s) => `<option value="${s.id}">${s.label}</option>`).join('');
  const logOpts = `<option value="">—</option>` + ['L1','L2','L3','L4','L5','L6','L7','L8'].map((l) => `<option value="${l}">${l}</option>`).join('');

  mount.innerHTML = `
    <div class="dossier-shell">
      <div class="dossier-tabs" id="s2-tabs">
        ${tabs.map((t, i) => `<button type="button" class="tab-btn ${i === 0 ? 'active' : ''}" data-tab="${i}">${t}</button>`).join('')}
      </div>
      <div class="evidence-pane" id="s2-pane">${paneHTML[0]}</div>
      <div class="verdict-panel" id="s2-vpanel">
        <div class="verdict-grid">
          <div class="field-group">
            <label for="s2-culprit">${isEn ? 'Primary Culprit' : 'سارق اصلی'}</label>
            <select id="s2-culprit" class="tac-select">${optsHTML}</select>
          </div>
          <div class="field-group">
            <label for="s2-cloned">${isEn ? 'Cloned Badge Owner' : 'صاحب کارت کلون‌شده'}</label>
            <select id="s2-cloned" class="tac-select">${optsHTML}</select>
          </div>
          <div class="field-group">
            <label for="s2-log">${isEn ? 'Forged Log Entry' : 'رکورد لاگ جعلی'}</label>
            <select id="s2-log" class="tac-select">${logOpts}</select>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div class="feedback-line" id="s2-fb"></div>
          <button type="button" class="action-btn primary-cobalt sm-pad" id="s2-submit">
            ${isEn ? 'Submit Forensic Verdict' : 'ثبت حکم بازپرسی'}
          </button>
        </div>
      </div>
    </div>
  `;

  const vpanel = mount.querySelector('#s2-vpanel');

  mount.querySelectorAll('#s2-tabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = Number(btn.dataset.tab);
      mount.querySelectorAll('#s2-tabs .tab-btn').forEach((b, i) => b.classList.toggle('active', i === activeTab));
      mount.querySelector('#s2-pane').innerHTML = paneHTML[activeTab];
      sound.playClick(540);
    });
  });

  mount.querySelector('#s2-submit').addEventListener('click', () => {
    const fb = mount.querySelector('#s2-fb');
    if (Date.now() < lockedUntil) return;

    const c = mount.querySelector('#s2-culprit').value;
    const co = mount.querySelector('#s2-cloned').value;
    const lg = mount.querySelector('#s2-log').value;

    if (!c || !co || !lg) {
      sound.playError();
      pulseClass(vpanel, 'verdict-rejected', 320);
      fb.textContent = isEn ? 'Complete all three fields before submitting.' : 'هر سه بخش حکم را مشخص کن.';
      return;
    }

    onMove();
    if (c === 'Elsa' && co === 'Kian' && lg === 'L6') {
      vpanel.classList.add('verdict-accepted');
      fb.className = 'feedback-line ok';
      fb.textContent = isEn ? 'VERIFIED // Timeline & alibi contradiction confirmed.' : 'تأیید شد // تناقض زمانی و هویت سارق اثبات گشت.';
      sound.playShard();
      burstAtElement(fx, vpanel, 26);
      setTimeout(onWin, 340);
    } else {
      sound.playError();
      pulseClass(vpanel, 'verdict-rejected', 320);
      lockedUntil = Date.now() + 1800;
      fb.className = 'feedback-line';
      fb.textContent = isEn
        ? 'CONTRADICTION // That hypothesis violates transit times or corroborated innocent statements.'
        : 'رد شد // این فرضیه با زمان انتقال ۸ دقیقه‌ای بین بخش‌ها یا شهادت افراد بی‌گناه تناقض دارد.';
    }
  });

  return () => {};
}

/* =========================================================================
   STAGE 03: Polarity Matrix 5x5 (Hybrid Orthogonal + & Diagonal X Operators)
   ========================================================================= */
function mountStage3({ mount, onMove, onWin, isMotionPaused }) {
  const INIT = [
    [0, 0, 1, 0, 1],
    [0, 1, 0, 0, 0],
    [1, 0, 0, 1, 0],
    [0, 0, 1, 0, 0],
    [1, 0, 1, 1, 1]
  ];
  const grid = INIT.map((row) => [...row]);
  let won = false;

  mount.innerHTML = `<div class="board-grid" id="s3-board" style="grid-template-columns: repeat(5, 1fr);"></div>`;
  const board = mount.querySelector('#s3-board');

  function toggle(r, c) {
    const isX = r === c || r + c === 4;
    const deltas = isX
      ? [[0, 0], [-1, -1], [-1, 1], [1, -1], [1, 1]]
      : [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
    const affected = new Set();
    deltas.forEach(([dr, dc]) => {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) {
        grid[nr][nc] ^= 1;
        affected.add(`${nr},${nc}`);
      }
    });
    return affected;
  }

  function render(flippedSet = new Set()) {
    board.innerHTML = '';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const isX = r === c || r + c === 4;
        const key = `${r},${c}`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `g-cell q-node ${isX ? 'x-type' : ''} ${grid[r][c] ? 'active-lit' : ''}`;
        if (flippedSet.has(key) && canAnimate(isMotionPaused)) {
          btn.classList.add('node-flipped');
        }
        btn.textContent = isX ? '×' : '+';
        btn.setAttribute('aria-label', `Node ${r + 1},${c + 1} (${isX ? 'Diagonal' : 'Orthogonal'})`);
        btn.addEventListener('click', () => {
          if (won) return;
          const affected = toggle(r, c);
          sound.playClick(grid[r][c] ? 680 : 440);
          onMove();
          render(affected);
          if (grid.every((row) => row.every((v) => v === 1))) {
            won = true;
            setTimeout(onWin, 300);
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
   STAGE 04: Forensic Case 02 — Floor 12 Table
   ========================================================================= */
function mountStage4({ mount, onMove, onWin, lang, fx }) {
  const isEn = lang === 'en';
  let tab = 0;
  const notesTime = ['', '', '', '', ''];
  const notesDrink = ['', '', '', '', ''];

  const clues = isEn ? [
    '1. Five seats are arranged in a single row from Seat 1 (far left) to Seat 5 (far right). Arrival times are 20:00, 20:15, 20:30, 20:45, and 21:00.',
    '2. Bahram sat at one of the two extreme ends (Seat 1 or Seat 5), and Farhad sat at the opposite extreme end.',
    '3. Mona did NOT sit immediately adjacent to Raha.',
    '4. The guest in Seat 2 arrived earliest (20:00), while the guest in Seat 5 arrived latest (21:00).',
    '5. Raha arrived exactly 15 minutes after Sayeh.',
    '6. Farhad arrived at 20:45.',
    '7. The guest who arrived last (21:00) ordered Espresso.',
    '8. Whoever sat immediately to the LEFT of the Soda drinker ordered Tea and arrived at 20:15.',
    '9. Mona ordered Tonic and sat immediately to the RIGHT of the Matcha drinker.'
  ] : [
    '۱. پنج صندلی در یک ردیف از صندلی ۱ (چپ‌ترین) تا صندلی ۵ (راست‌ترین) چیده شده‌اند. ساعت‌های ورود عبارت‌اند از ۲۰:۰۰، ۲۰:۱۵، ۲۰:۳۰، ۲۰:۴۵ و ۲۱:۰۰.',
    '۲. «بهرام» روی یکی از دو صندلیِ انتهایی میز (۱ یا ۵) نشست و «فرهاد» روی صندلی انتهاییِ مقابلش.',
    '۳. «مونا» در صندلیِ مجاورِ «رها» ننشسته بود.',
    '۴. مهمانِ صندلی ۲ زودتر از همه (۲۰:۰۰) رسید و مهمانِ صندلی ۵ دیرتر از همه (۲۱:۰۰).',
    '۵. «رها» دقیقاً ۱۵ دقیقه بعد از «سایه» وارد شد.',
    '۶. «فرهاد» ساعت ۲۰:۴۵ رسید.',
    '۷. آخرین نفری که رسید (۲۱:۰۰) اسپرسو سفارش داد.',
    '۸. فردی که بلافاصله سمتِ چپِ سفارش‌دهنده «سودا» نشسته بود، «چای» سفارش داد و ساعت ۲۰:۱۵ رسیده بود.',
    '۹. «مونا» تونیک سفارش داد و بلافاصله سمتِ راستِ کسی نشست که «ماچا» خورده بود.'
  ];

  const guests = [
    { id: 'Farhad', label: isEn ? 'Farhad' : 'فرهاد' },
    { id: 'Mona', label: isEn ? 'Mona' : 'مونا' },
    { id: 'Sayeh', label: isEn ? 'Sayeh' : 'سایه' },
    { id: 'Raha', label: isEn ? 'Raha' : 'رها' },
    { id: 'Bahram', label: isEn ? 'Bahram' : 'بهرام' }
  ];
  const times = ['20:00', '20:15', '20:30', '20:45', '21:00'];
  const drinks = isEn
    ? ['Matcha', 'Tonic', 'Tea', 'Soda', 'Espresso']
    : ['ماچا', 'تونیک', 'چای', 'سودا', 'اسپرسو'];

  const guestOpts = `<option value="">—</option>` + guests.map((g) => `<option value="${g.id}">${g.label}</option>`).join('');
  const timeOpts = `<option value="">—</option>` + times.map((t) => `<option value="${t}">${t}</option>`).join('');

  mount.innerHTML = `
    <div class="dossier-shell">
      <div class="dossier-tabs" id="s4-tabs">
        <button type="button" class="tab-btn active" data-t="0">${isEn ? '01 // 9 Forensic Clues' : '۰۱ // ۹ سرنخ پرونده'}</button>
        <button type="button" class="tab-btn" data-t="1">${isEn ? '02 // Investigator Scratchpad' : '۰۲ // تخته یادداشت بازپرس'}</button>
      </div>
      <div class="evidence-pane" id="s4-pane"></div>

      <div class="verdict-panel" id="s4-vpanel">
        <div class="verdict-grid" style="grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));">
          ${[1, 2, 3, 4, 5].map((s) => `
            <div class="field-group">
              <label for="s4-seat-${s}">${isEn ? `Seat ${s} (${s===1?'Left':s===5?'Right':'Mid'})` : `صندلی ${s} ${s===1?'(چپ)':s===5?'(راست)':''}`}</label>
              <select id="s4-seat-${s}" class="tac-select">${guestOpts}</select>
            </div>
          `).join('')}
        </div>
        <div class="verdict-grid">
          <div class="field-group">
            <label for="s4-culprit">${isEn ? 'Poisoner Identity' : 'مسموم‌کننده اصلی'}</label>
            <select id="s4-culprit" class="tac-select">${guestOpts}</select>
          </div>
          <div class="field-group">
            <label for="s4-ctime">${isEn ? 'Poisoner Arrival Time' : 'ساعت ورود مجرم'}</label>
            <select id="s4-ctime" class="tac-select">${timeOpts}</select>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div class="feedback-line" id="s4-fb"></div>
          <button type="button" class="action-btn primary-cobalt sm-pad" id="s4-submit">
            ${isEn ? 'Verify Reconstruction' : 'تأیید بازسازی صحنه'}
          </button>
        </div>
      </div>
    </div>
  `;

  const pane = mount.querySelector('#s4-pane');
  const vpanel = mount.querySelector('#s4-vpanel');

  function renderPane() {
    if (tab === 0) {
      pane.innerHTML = `<div class="statement-list">${clues.map((c) => `<div class="statement-card">${c}</div>`).join('')}</div>`;
    } else {
      pane.innerHTML = `
        <table class="forensic-table">
          <thead>
            <tr>
              <th>${isEn ? 'Attribute' : 'ویژگی'}</th>
              ${[1,2,3,4,5].map((n) => `<th>${isEn ? 'Seat ' + n : 'صندلی ' + n}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>${isEn ? 'Arrival' : 'ساعت ورود'}</strong></td>
              ${[0,1,2,3,4].map((i) => `
                <td>
                  <select class="tac-select sp-time" data-idx="${i}" style="width:100%;">
                    <option value="">—</option>
                    ${times.map((t) => `<option value="${t}" ${notesTime[i]===t?'selected':''}>${t}</option>`).join('')}
                  </select>
                </td>
              `).join('')}
            </tr>
            <tr>
              <td><strong>${isEn ? 'Drink' : 'نوشیدنی'}</strong></td>
              ${[0,1,2,3,4].map((i) => `
                <td>
                  <select class="tac-select sp-drink" data-idx="${i}" style="width:100%;">
                    <option value="">—</option>
                    ${drinks.map((d) => `<option value="${d}" ${notesDrink[i]===d?'selected':''}>${d}</option>`).join('')}
                  </select>
                </td>
              `).join('')}
            </tr>
          </tbody>
        </table>
      `;
      pane.querySelectorAll('.sp-time').forEach((el) => {
        el.addEventListener('change', () => { notesTime[Number(el.dataset.idx)] = el.value; });
      });
      pane.querySelectorAll('.sp-drink').forEach((el) => {
        el.addEventListener('change', () => { notesDrink[Number(el.dataset.idx)] = el.value; });
      });
    }
  }

  mount.querySelectorAll('#s4-tabs .tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      tab = Number(b.dataset.t);
      mount.querySelectorAll('#s4-tabs .tab-btn').forEach((btn, i) => btn.classList.toggle('active', i === tab));
      sound.playClick(540);
      renderPane();
    });
  });

  mount.querySelector('#s4-submit').addEventListener('click', () => {
    const seats = [1, 2, 3, 4, 5].map((n) => mount.querySelector(`#s4-seat-${n}`).value);
    const culp = mount.querySelector('#s4-culprit').value;
    const ct = mount.querySelector('#s4-ctime').value;
    const fb = mount.querySelector('#s4-fb');

    if (seats.some((s) => !s) || !culp || !ct) {
      sound.playError();
      pulseClass(vpanel, 'verdict-rejected', 320);
      fb.textContent = isEn ? 'Assign all 5 seats plus culprit identity & arrival time.' : 'هر ۵ صندلی، هویت مجرم و ساعت ورودش را کامل مشخص کن.';
      return;
    }

    onMove();
    const exactSeats = ['Farhad', 'Mona', 'Sayeh', 'Raha', 'Bahram'];
    if (seats.every((s, idx) => s === exactSeats[idx]) && culp === 'Sayeh' && ct === '20:15') {
      vpanel.classList.add('verdict-accepted');
      fb.className = 'feedback-line ok';
      fb.textContent = isEn ? 'RECONSTRUCTION LOCKED // Full timeline verified.' : 'بازسازی کامل تأیید شد // مجرم پرونده شناسایی گشت.';
      sound.playShard();
      burstAtElement(fx, vpanel, 26);
      setTimeout(onWin, 340);
    } else {
      sound.playError();
      pulseClass(vpanel, 'verdict-rejected', 320);
      fb.className = 'feedback-line';
      fb.textContent = isEn
        ? 'MISMATCH // One or more seat positions, culprit identity, or arrival time conflicts with the 9 clues.'
        : 'تناقض // ترتیب صندلی‌ها یا مشخصات مجرم با یکی از ۹ سرنخ پرونده هم‌خوانی ندارد.';
    }
  });

  renderPane();
  return () => {};
}

/* =========================================================================
   STAGE 05: Collapse & Slip-Gate (6x6 Multi-Layer + Quantum Warp Pair)
   ========================================================================= */
function mountStage5({ mount, onMove, onWin, lang, fx, isMotionPaused }) {
  const isEn = lang === 'en';
  const INIT = [
    [1, 1, 1, 1, 0, 0],
    [1, 1, 2, 2, 1, 0],
    [0, 2, 3, 2, 1, 0],
    [1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 0],
    [1, 0, 0, 0, 0, 0]
  ];
  const GOAL = [0, 1];
  const W1 = [1, 4], W2 = [4, 1];
  const g = INIT.map((row) => [...row]);
  let pr = 5, pc = 0;
  g[pr][pc] -= 1;
  const hist = [];
  let won = false;

  mount.innerHTML = `
    <div class="board-grid" id="s5-board" style="grid-template-columns: repeat(6, 1fr);"></div>
    <div class="feedback-line" id="s5-msg" style="text-align:center;"></div>
    ${dpadHTML(`<button type="button" class="tac-btn" id="s5-undo">${isEn ? '↩ Undo Step' : '↩ بازگشت گام'}</button>`)}
  `;
  const board = mount.querySelector('#s5-board');
  const msg = mount.querySelector('#s5-msg');

  function stepTo(nr, nc) {
    if (won) return;
    if (Math.abs(nr - pr) + Math.abs(nc - pc) !== 1) return;
    if (nr < 0 || nr >= 6 || nc < 0 || nc >= 6 || g[nr][nc] <= 0) {
      sound.playError();
      pulseClass(board, 'board-recoil', 260);
      return;
    }

    const isW1 = nr === W1[0] && nc === W1[1];
    const isW2 = nr === W2[0] && nc === W2[1];
    if ((isW1 && g[W2[0]][W2[1]] <= 0) || (isW2 && g[W1[0]][W1[1]] <= 0)) {
      sound.playError();
      pulseClass(board, 'board-recoil', 260);
      return;
    }

    const oldR = pr, oldC = pc;
    const vacatedCollapsed = g[oldR][oldC] === 0;
    hist.push({ pr, pc, snap: g.map((row) => [...row]) });

    let warped = false;
    if (isW1) {
      g[W1[0]][W1[1]] -= 1;
      g[W2[0]][W2[1]] -= 1;
      pr = W2[0]; pc = W2[1];
      warped = true;
      sound.playShard();
    } else if (isW2) {
      g[W2[0]][W2[1]] -= 1;
      g[W1[0]][W1[1]] -= 1;
      pr = W1[0]; pc = W1[1];
      warped = true;
      sound.playShard();
    } else {
      g[nr][nc] -= 1;
      pr = nr; pc = nc;
      sound.playClick(580);
    }

    onMove();
    render({
      from: [oldR, oldC],
      collapsedKey: vacatedCollapsed ? `${oldR},${oldC}` : null,
      warped
    });

    if (warped) {
      burstAtElement(fx, board.children[pr * 6 + pc], 20);
    }

    const rem = g.reduce((a, r) => a + r.reduce((x, y) => x + y, 0), 0);
    if (rem === 0 && pr === GOAL[0] && pc === GOAL[1]) {
      won = true;
      msg.textContent = '';
      setTimeout(onWin, 280);
      return;
    }

    const canStep = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dr, dc]) => {
      const rr = pr + dr, cc = pc + dc;
      return rr >= 0 && rr < 6 && cc >= 0 && cc < 6 && g[rr][cc] > 0;
    });
    msg.textContent = !canStep && rem > 0
      ? (isEn ? `Dead end (${rem} charges remaining) — press Undo or Reset.` : `بن‌بست (${rem} ظرفیت باقی‌مانده) — بازگشت یا بازنشانی را بزن.`)
      : '';
  }

  function render(anim = null) {
    board.innerHTML = '';
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const key = `${r},${c}`;
        const cell = document.createElement('div');
        cell.className = 'g-cell lat-cell';
        const isCur = r === pr && c === pc;
        const vis = isCur ? g[r][c] + 1 : g[r][c];
        const isWarp = (r === W1[0] && c === W1[1]) || (r === W2[0] && c === W2[1]);
        const isGoal = r === GOAL[0] && c === GOAL[1];

        if (vis <= 0) {
          cell.classList.add('void');
          if (anim?.collapsedKey === key && canAnimate(isMotionPaused)) {
            cell.classList.add('just-collapsed');
          }
        } else {
          cell.classList.add(`layer-${Math.min(3, vis)}`);
          if (!isCur && g[r][c] > 0 && Math.abs(r - pr) + Math.abs(c - pc) === 1) {
            cell.classList.add('adj-ready');
          }
          if (isWarp && !isCur) {
            cell.innerHTML = `<span style="font-family:var(--font-mono);font-weight:800;color:#00e5ff;font-size:0.82rem;">W</span>`;
          } else if (isGoal && !isCur) {
            cell.innerHTML = socketSVG('#00e5ff');
          }
          if (vis > 1) {
            cell.innerHTML += `<span class="lat-count">${vis}×</span>`;
          }
        }

        if (anim?.warped && isWarp && canAnimate(isMotionPaused)) {
          cell.classList.add('warp-burst');
        }

        if (isCur) {
          cell.innerHTML += coreTokenHTML(false);
        }

        cell.addEventListener('click', () => stepTo(r, c));
        board.appendChild(cell);
      }
    }

    if (anim && canAnimate(isMotionPaused)) {
      const tokenEl = board.querySelector('.core-token');
      if (anim.warped && tokenEl) {
        tokenEl.animate(
          [
            { transform: 'rotate(225deg) scale(0.15)', opacity: 0.2 },
            { transform: 'rotate(45deg) scale(1.12)', opacity: 1 },
            { transform: 'rotate(45deg) scale(1)', opacity: 1 }
          ],
          { duration: 300, easing: 'cubic-bezier(0.34, 1.45, 0.64, 1)' }
        );
      } else if (anim.from && tokenEl) {
        animateTokenWaypoints(board, 6, tokenEl, [anim.from, [pr, pc]], isMotionPaused);
      }
    }
  }

  mount.querySelector('#s5-undo').addEventListener('click', () => {
    if (won || hist.length === 0) return;
    const last = hist.pop();
    pr = last.pr; pc = last.pc;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) g[r][c] = last.snap[r][c];
    msg.textContent = '';
    sound.playClick(420);
    render();
  });

  render();
  return bindGridControls(board, mount, (dir) => {
    const [dr, dc] = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] }[dir];
    stepTo(pr + dr, pc + dc);
  });
}

/* =========================================================================
   STAGE 06: Dual-Beam Interference Optics (Persistent DOM + Flowing Lasers)
   ========================================================================= */
function mountStage6({ mount, onMove, onWin }) {
  const N = 7;
  const MIRRORS = [[2,1],[0,1],[0,6],[4,6],[3,3],[3,5],[1,2],[1,5],[4,0],[6,0],[6,5]];
  const mState = ['\\', '/', '/', '\\', '/', '\\', '\\', '/', '\\', '/', '\\'];
  const WALLS = new Set(['2,4', '5,3']);
  const FB = '2,3', FC = '2,2';
  const SP1 = '0,3', SP2 = '4,2';
  const TB = '4,4', TC = '2,5', TW = '5,5';

  let won = false;
  mount.innerHTML = `
    <div class="optics-wrap">
      <div class="board-grid" id="s6-board" style="grid-template-columns: repeat(7, 1fr);"></div>
      <svg class="optics-svg" id="s6-svg" viewBox="0 0 700 700" preserveAspectRatio="none"></svg>
    </div>
  `;
  const board = mount.querySelector('#s6-board');
  const svg = mount.querySelector('#s6-svg');

  // Build persistent grid cells once so mirror blades smoothly transition 90°!
  const mirrorBlades = [];
  const targetEls = {};

  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const key = `${r},${c}`;
      const mIdx = MIRRORS.findIndex(([mr, mc]) => mr === r && mc === c);
      const el = document.createElement(mIdx >= 0 ? 'button' : 'div');
      if (mIdx >= 0) el.type = 'button';
      el.className = `g-cell opt-cell ${mIdx >= 0 ? 'mirror-node' : ''}`;

      if (key === '2,0') {
        el.style.background = '#002bff';
        el.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.7rem;font-weight:900;color:#fff;">E:B→</span>`;
      } else if (key === '5,2') {
        el.style.background = '#007ea7';
        el.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.7rem;font-weight:900;color:#00e5ff;">E:C↑</span>`;
      } else if (WALLS.has(key)) {
        el.classList.add('wall-block');
      } else if (key === SP1 || key === SP2) {
        el.innerHTML = `<div class="splitter-blade" title="Beam Splitter"></div>`;
      } else if (key === FB) {
        el.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.72rem;font-weight:800;color:#4d79ff;border:1px solid #2955ff;padding:1px 3px;">[B]</span>`;
      } else if (key === FC) {
        el.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.72rem;font-weight:800;color:#00e5ff;border:1px solid #00e5ff;padding:1px 3px;">[C]</span>`;
      } else if (key === TB || key === TC || key === TW) {
        targetEls[key] = el;
      } else if (mIdx >= 0) {
        const blade = document.createElement('div');
        blade.className = `mirror-blade ${mState[mIdx] === '/' ? 'slash' : 'bslash'}`;
        el.appendChild(blade);
        mirrorBlades[mIdx] = blade;
        el.addEventListener('click', () => {
          if (won) return;
          mState[mIdx] = mState[mIdx] === '/' ? '\\' : '/';
          blade.className = `mirror-blade ${mState[mIdx] === '/' ? 'slash' : 'bslash'}`;
          pulseClass(el, 'deflect-spark', 320);
          sound.playClick(600);
          onMove();
          updateBeams();
        });
      }
      board.appendChild(el);
    }
  }

  function traceColor(color, sr, sc, sd) {
    const mMap = new Map();
    MIRRORS.forEach(([r, c], idx) => mMap.set(`${r},${c}`, mState[idx]));

    const DRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    const SLASH = { 0: 1, 1: 0, 2: 3, 3: 2 };
    const BSLASH = { 0: 3, 3: 0, 2: 1, 1: 2 };

    const q = [[sr, sc, sd]];
    const seen = new Set();
    const hits = new Set();
    const segs = [];

    while (q.length) {
      const [r, c, d] = q.shift();
      const nr = r + DRS[d][0], nc = c + DRS[d][1];
      const x1 = c * 100 + 50, y1 = r * 100 + 50;
      const x2 = nc * 100 + 50, y2 = nr * 100 + 50;

      if (nr < 0 || nr >= N || nc < 0 || nc >= N) {
        segs.push([x1, y1, x2, y2]);
        continue;
      }
      const stKey = `${nr},${nc},${d}`;
      if (seen.has(stKey)) continue;
      seen.add(stKey);

      segs.push([x1, y1, x2, y2]);
      const key = `${nr},${nc}`;
      if (WALLS.has(key) || key === '2,0' || key === '5,2') continue;
      if (key === FB && color !== 'B') continue;
      if (key === FC && color !== 'C') continue;
      if (key === TB || key === TC || key === TW) {
        hits.add(key);
        continue;
      }
      if (key === SP1 || key === SP2) {
        q.push([nr, nc, d]);
        q.push([nr, nc, BSLASH[d]]);
      } else if (mMap.has(key)) {
        q.push([nr, nc, mMap.get(key) === '/' ? SLASH[d] : BSLASH[d]]);
      } else {
        q.push([nr, nc, d]);
      }
    }
    return { segs, hits };
  }

  function updateBeams() {
    const resB = traceColor('B', 2, 0, 1);
    const resC = traceColor('C', 5, 2, 0);
    const okTB = resB.hits.has(TB);
    const okTC = resC.hits.has(TC);
    const okTW = resB.hits.has(TW) && resC.hits.has(TW);
    const complete = okTB && okTC && okTW;

    targetEls[TB].innerHTML = socketSVG(okTB ? '#3d6bff' : '#3a455e');
    targetEls[TC].innerHTML = socketSVG(okTC ? '#00e5ff' : '#3a455e');
    targetEls[TW].style.border = okTW ? '2px solid #ffffff' : '1.5px dashed #7f8ea8';
    targetEls[TW].innerHTML = socketSVG(okTW ? '#ffffff' : '#6c7a96');

    const linesB = resB.segs.map(([x1, y1, x2, y2]) => `
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1f4dff" stroke-width="11" stroke-linecap="round" opacity="0.55"/>
      <line class="beam-pulse-line" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#88a8ff" stroke-width="4" stroke-linecap="round"/>
    `).join('');
    const linesC = resC.segs.map(([x1, y1, x2, y2]) => `
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#00e5ff" stroke-width="7" stroke-linecap="round" opacity="0.58"/>
      <line class="beam-pulse-line" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
    `).join('');
    svg.innerHTML = `${linesB}${linesC}`;

    if (complete && !won) {
      won = true;
      sound.playShard();
      setTimeout(onWin, 340);
    }
  }

  updateBeams();
  return () => {};
}

/* =========================================================================
   STAGE 07: Forensic Case 03 — Midnight Dispatch Cryptanalysis
   ========================================================================= */
function mountStage7({ mount, onMove, onWin, lang, fx }) {
  const isEn = lang === 'en';
  let tab = 0;

  const tabs = isEn
    ? ['Artifact I // Shift Header', 'Artifact II // Firewall Capture', 'Artifact III // IDS Relay Graph']
    : ['مدرک اول // هدر شیفتی', 'مدرک دوم // بسته‌های فایروال', 'مدرک سوم // گراف رله و IDS'];

  const panes = [
    isEn ? `
      <div class="statement-list">
        <div class="statement-card"><strong>INTERCEPTED CIPHER SAMPLES (Same Session Key):</strong><br/>
          <span class="mono-cell">PLAINTEXT:  N O D E  ──►  CIPHERTEXT:  P S J M</span><br/>
          <span class="mono-cell">PLAINTEXT:  C O R E  ──►  CIPHERTEXT:  E S X M</span>
        </div>
        <div class="statement-card"><strong>TARGET DISPATCH HEADER:</strong> <span class="mono-cell" style="color:#00e5ff;font-weight:800;">C T K F</span><br/>
          <span style="color:var(--slate);font-size:0.8rem;">Alphabet reference: A=1 B=2 C=3 D=4 E=5 F=6 G=7 H=8 I=9 J=10 K=11 L=12 M=13 N=14 O=15 P=16 Q=17 R=18 S=19 T=20 U=21 V=22 W=23 X=24 Y=25 Z=26</span>
        </div>
        <div class="statement-card"><strong>SECTOR CODE REGISTRY (Segment 1):</strong><br/>
          <span class="mono-cell">FLUX = A3   |   VOID = C9   |   APEX = B7   |   ZERO = D4</span>
        </div>
      </div>
    ` : `
      <div class="statement-list">
        <div class="statement-card"><strong>نمونه‌های شنودشده از همان نشست رمزنگاری:</strong><br/>
          <span class="mono-cell">NODE  ──►  PSJM</span> &nbsp;&nbsp;|&nbsp;&nbsp; <span class="mono-cell">CORE  ──►  ESXM</span>
        </div>
        <div class="statement-card"><strong>هدر رمزگذاری‌شده هدف:</strong> <span class="mono-cell" style="color:#00e5ff;font-weight:800;">C T K F</span><br/>
          <span style="color:var(--slate);font-size:0.8rem;" dir="ltr">A=1 B=2 C=3 D=4 E=5 F=6 G=7 H=8 I=9 J=10 K=11 L=12 M=13 N=14 O=15 P=16 Q=17 R=18 S=19 T=20 U=21 V=22 W=23 X=24 Y=25 Z=26</span>
        </div>
        <div class="statement-card"><strong>جدول کد سکتورها (برای استخراج بخش اول کلید XX):</strong><br/>
          <span class="mono-cell">FLUX = A3   |   VOID = C9   |   APEX = B7   |   ZERO = D4</span>
        </div>
      </div>
    `,
    isEn ? `
      <div class="statement-list">
        <div class="statement-card"><strong>CAPTURED HARDWARE HANDSHAKES (Hexadecimal):</strong><br/>
          <span class="mono-cell">Frame 01:  IN_A = A2 , IN_B = 3F   ──►   OUT = 9D</span><br/>
          <span class="mono-cell">Frame 02:  IN_A = 71 , IN_B = 2B   ──►   OUT = 5A</span><br/>
          <span class="mono-cell">Frame 03:  IN_A = C4 , IN_B = 8E   ──►   OUT = 4A</span>
        </div>
        <div class="statement-card"><strong>CHALLENGE FRAME (Segment 2 — YY):</strong><br/>
          <span class="mono-cell" style="color:#00e5ff;font-weight:800;">Frame 04:  IN_A = F3 , IN_B = A9   ──►   OUT = ??</span>
        </div>
        <div class="statement-card" style="font-size:0.78rem;color:var(--slate);">
          <span class="mono-cell">4-Bit Reference: 0=0000 1=0001 2=0010 3=0011 4=0100 5=0101 6=0110 7=0111 8=1000 9=1001 A=1010 B=1011 C=1100 D=1101 E=1110 F=1111</span>
        </div>
      </div>
    ` : `
      <div class="statement-list">
        <div class="statement-card"><strong>بسته‌های تاییدشده فایروال سخت‌افزاری (در مبنای ۱۶ - Hex):</strong><br/>
          <span class="mono-cell">Frame 01:  A2 , 3F  ──►  9D</span><br/>
          <span class="mono-cell">Frame 02:  71 , 2B  ──►  5A</span><br/>
          <span class="mono-cell">Frame 03:  C4 , 8E  ──►  4A</span>
        </div>
        <div class="statement-card"><strong>بسته چالش هدف (بخش دوم کلید YY):</strong><br/>
          <span class="mono-cell" style="color:#00e5ff;font-weight:800;">Frame 04:  F3 , A9  ──►  ??</span>
        </div>
        <div class="statement-card" style="font-size:0.78rem;color:var(--slate);" dir="ltr">
          <span class="mono-cell">Hex Nibbles: 0=0000 1=0001 2=0010 3=0011 4=0100 5=0101 6=0110 7=0111 8=1000 9=1001 A=1010 B=1011 C=1100 D=1101 E=1110 F=1111</span>
        </div>
      </div>
    `,
    isEn ? `
      <div class="statement-list">
        <div class="statement-card"><strong>PACKET ROUTING PROTOCOL (Segment 3 — ZZ):</strong><br/>
          A token initializes at <strong>R1 = 13</strong> and must reach <strong>R5</strong> in <strong>exactly 3 hops</strong>.<br/>
          <strong>IDS ALARM RULE:</strong> Any hop whose resulting value is <strong>divisible by 3</strong> is immediately dropped!
        </div>
        <div class="statement-card"><strong>DIRECTED LINKS:</strong> <span class="mono-cell">R1 → {R2, R3}  |  R2 → {R3, R4, R5}  |  R3 → {R2, R4}  |  R4 → {R5}</span></div>
        <div class="statement-card"><strong>RELAY TRANSFORMS:</strong> <span class="mono-cell">R2(x) = 2x + 5   |   R3(x) = x + 14   |   R4(x) = 2x − 9   |   R5(x) = x + 11</span><br/>
          Enter the final numeric value arriving at R5 as Segment 3 (ZZ).
        </div>
      </div>
    ` : `
      <div class="statement-list">
        <div class="statement-card"><strong>پروتکل مسیریابی شبکه (بخش سوم کلید ZZ):</strong><br/>
          بسته با مقدار اولیه <strong dir="ltr">R1 = 13</strong> شروع می‌کند و باید <strong>دقیقاً با ۳ پرش (3 Hops)</strong> به <strong>R5</strong> برسد.<br/>
          <strong>فیلتر امنیتی IDS:</strong> در هر پرش، اگر عددِ حاصل <strong>بر ۳ بخش‌پذیر باشد</strong> بسته بلافاصله مسدود و حذف می‌شود!
        </div>
        <div class="statement-card"><strong>یال‌های جهت‌دار گراف:</strong> <span class="mono-cell">R1 → {R2, R3}  |  R2 → {R3, R4, R5}  |  R3 → {R2, R4}  |  R4 → {R5}</span></div>
        <div class="statement-card"><strong>تابع تبدیل هر رله:</strong> <span class="mono-cell">R2(x) = 2x + 5   |   R3(x) = x + 14   |   R4(x) = 2x − 9   |   R5(x) = x + 11</span><br/>
          عدد نهاییِ سالم رسیده به R5، بخش سوم کلید (ZZ) است.
        </div>
      </div>
    `
  ];

  mount.innerHTML = `
    <div class="dossier-shell">
      <div class="dossier-tabs" id="s7-tabs">
        ${tabs.map((t, i) => `<button type="button" class="tab-btn ${i===0?'active':''}" data-t="${i}">${t}</button>`).join('')}
      </div>
      <div class="evidence-pane" id="s7-pane">${panes[0]}</div>
      <div class="verdict-panel" id="s7-vpanel">
        <div style="display:flex;align-items:center;justify-content:center;gap:10px;direction:ltr;flex-wrap:wrap;">
          <input id="s7-p1" class="tac-input code-box" maxlength="2" placeholder="XX" style="width:74px;" aria-label="Segment 1"/>
          <span style="font-family:var(--font-mono);color:var(--cyan);font-weight:800;">—</span>
          <input id="s7-p2" class="tac-input code-box" maxlength="2" placeholder="YY" style="width:74px;" aria-label="Segment 2"/>
          <span style="font-family:var(--font-mono);color:var(--cyan);font-weight:800;">—</span>
          <input id="s7-p3" class="tac-input code-box" maxlength="2" placeholder="ZZ" style="width:74px;" aria-label="Segment 3"/>
          <button type="button" class="action-btn primary-cobalt sm-pad" id="s7-submit">
            ${isEn ? 'Decrypt' : 'تأیید کلید'}
          </button>
        </div>
        <div class="feedback-line" id="s7-fb" style="text-align:center;"></div>
      </div>
    </div>
  `;

  const vpanel = mount.querySelector('#s7-vpanel');

  mount.querySelectorAll('#s7-tabs .tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      tab = Number(b.dataset.t);
      mount.querySelectorAll('#s7-tabs .tab-btn').forEach((btn, i) => btn.classList.toggle('active', i === tab));
      mount.querySelector('#s7-pane').innerHTML = panes[tab];
      sound.playClick(540);
    });
  });

  mount.querySelector('#s7-submit').addEventListener('click', () => {
    const p1 = mount.querySelector('#s7-p1').value.trim().toUpperCase();
    const p2 = mount.querySelector('#s7-p2').value.trim().toUpperCase();
    const p3 = mount.querySelector('#s7-p3').value.trim().toUpperCase();
    const fb = mount.querySelector('#s7-fb');

    onMove();
    const ok1 = p1 === 'B7', ok2 = p2 === '5A', ok3 = p3 === '64';
    if (ok1 && ok2 && ok3) {
      vpanel.classList.add('verdict-accepted');
      fb.className = 'feedback-line ok';
      fb.textContent = isEn ? 'KEY ACCEPTED // B7-5A-64' : 'کلید مخابراتی پذیرفته شد // B7-5A-64';
      sound.playShard();
      burstAtElement(fx, vpanel, 26);
      setTimeout(onWin, 320);
    } else {
      sound.playError();
      pulseClass(vpanel, 'verdict-rejected', 320);
      const matched = [ok1, ok2, ok3].filter(Boolean).length;
      fb.className = 'feedback-line';
      fb.textContent = isEn
        ? `AUTH FAILED // ${matched} of 3 key segments verified.`
        : `خطای رمزگشایی // ${matched} بخش از ۳ بخش کلید صحیح است.`;
    }
  });

  return () => {};
}

/* =========================================================================
   STAGE 08: Five-Ring Resonance Lock (Persistent DOM + Smooth Spring Spin)
   ========================================================================= */
function mountStage8({ mount, onMove, onWin, lang }) {
  const isEn = lang === 'en';
  const M = [
    [1, 1, 0, 1, 0],
    [0, 1, 1, 0, 1],
    [1, 0, 1, 2, 1],
    [0, 3, 1, 1, 0],
    [2, 1, 0, 1, 1]
  ];
  const NAMES = ['I', 'II', 'III', 'IV', 'V'];
  const angles = [2, 1, 2, 2, 0];
  // Cumulative angle in degrees so CSS spring transition never snaps backwards!
  const cumDeg = [180, 90, 180, 180, 0];
  let hoverIdx = -1;
  let won = false;

  mount.innerHTML = `
    <div class="dials-bench">
      <div class="dials-row" id="s8-row"></div>
      <div class="telemetry-readout" id="s8-info" style="min-height:24px;text-align:center;"></div>
    </div>
  `;
  const rowEl = mount.querySelector('#s8-row');
  const infoEl = mount.querySelector('#s8-info');

  function deltaLabel(v) {
    if (v === 1) return '+90°';
    if (v === 2) return '+180°';
    if (v === 3) return '-90°';
    return '';
  }

  const units = [];
  for (let i = 0; i < 5; i++) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'dial-unit';
    card.innerHTML = `
      <span class="dial-id"></span>
      <svg class="dial-wheel" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(120,155,255,0.25)" stroke-width="2"/>
        <line x1="40" y1="4" x2="40" y2="14" stroke="#ffffff" stroke-width="2.5"/>
        <polygon class="dial-needle" points="40,12 29,44 40,37 51,44" stroke="#ffffff" stroke-width="1.4"/>
      </svg>
      <span class="dial-deg"></span>
    `;

    card.addEventListener('pointerenter', () => {
      hoverIdx = i;
      const links = M[i]
        .map((v, j) => (v ? `${NAMES[j]}: ${deltaLabel(v)}` : null))
        .filter(Boolean)
        .join('  |  ');
      infoEl.textContent = isEn ? `Coupling [Ring ${NAMES[i]}] → ${links}` : `اتصال مکانیکی [حلقه ${NAMES[i]}] ← ${links}`;
      syncVisuals();
    });

    card.addEventListener('pointerleave', () => {
      hoverIdx = -1;
      syncVisuals();
    });

    card.addEventListener('click', () => {
      if (won) return;
      for (let j = 0; j < 5; j++) {
        const step = M[i][j];
        if (step !== 0) {
          angles[j] = (angles[j] + step) % 4;
          // step 3 means -90° so it spins counter-clockwise naturally!
          cumDeg[j] += (step === 3 ? -90 : step * 90);
          pulseClass(units[j].card, 'gear-pulsed', 340);
        }
      }
      sound.playClick(520 + i * 40);
      onMove();
      syncVisuals();

      if (angles.every((a) => a === 0)) {
        won = true;
        sound.playShard();
        setTimeout(onWin, 380);
      }
    });

    rowEl.appendChild(card);
    units.push({
      card,
      idEl: card.querySelector('.dial-id'),
      wheelEl: card.querySelector('.dial-wheel'),
      needleEl: card.querySelector('.dial-needle'),
      degEl: card.querySelector('.dial-deg')
    });
  }

  function syncVisuals() {
    for (let i = 0; i < 5; i++) {
      const u = units[i];
      const coupledEffect = hoverIdx >= 0 ? M[hoverIdx][i] : 0;
      u.card.classList.toggle('aligned', angles[i] === 0);
      u.card.classList.toggle('coupled-highlight', coupledEffect > 0);
      u.idEl.textContent = `RING ${NAMES[i]}${coupledEffect ? ` (${deltaLabel(coupledEffect)})` : ''}`;
      u.wheelEl.style.transform = `rotate(${cumDeg[i]}deg)`;
      u.needleEl.setAttribute('fill', angles[i] === 0 ? '#00e5ff' : '#1f4dff');
      u.degEl.textContent = `${angles[i] * 90}°`;
    }
  }

  syncVisuals();
  return () => {};
}

/* =========================================================================
   STAGE 09: Forensic Case 04 — Freight Elevator Conspiracy
   ========================================================================= */
function mountStage9({ mount, onMove, onWin, lang, fx }) {
  const isEn = lang === 'en';
  let tab = 0;
  let cooldown = 0;

  const tabs = isEn
    ? ['01 // Personnel & Vault Specs', '02 // Freight Load Sensor Log', '03 // Specialist Statements']
    : ['۰۱ // پرونده پرسنلی و خزانه', '۰۲ // لاگ سنسور وزن آسانسور', '۰۳ // بازجویی چهار متخصص'];

  const panes = [
    isEn ? `
      <div class="statement-list">
        <div class="statement-card"><strong>BIOMETRIC WEIGHTS:</strong> <span class="mono-cell">Kaveh = 82 kg  |  Sara = 62 kg  |  Mehran = 75 kg  |  Nader = 90 kg</span></div>
        <div class="statement-card"><strong>STOLEN ARTIFACT:</strong> Sealed Titanium Core weighing <strong>exactly 15 kg</strong>. At <strong>02:00</strong> it was locked inside Vault B2; by <strong>03:00</strong> it had reached Ground (G).</div>
        <div class="statement-card"><strong>02:00 INITIAL POSITIONS (Verified Hardware Turnstile):</strong><br/>
          At 02:00, <strong>Kaveh, Sara, and Nader</strong> were downstairs in <strong>B2</strong>, while <strong>Mehran</strong> was upstairs at <strong>Ground (G)</strong>. The Freight Elevator is the ONLY physical path between G and B2 (cannot run empty).</div>
        <div class="statement-card"><strong>CONSPIRACY RULE:</strong> <strong>Exactly TWO people</strong> collaborated on the heist and are lying. The two innocent specialists tell 100% truth.</div>
      </div>
    ` : `
      <div class="statement-list">
        <div class="statement-card"><strong>وزن دقیق ثبت‌شده در پرونده پرسنلی:</strong><br/>
          <strong>کاوه:</strong> ۸۲ کیلوگرم &nbsp;|&nbsp; <strong>سارا:</strong> ۶۲ کیلوگرم &nbsp;|&nbsp; <strong>مهران:</strong> ۷۵ کیلوگرم &nbsp;|&nbsp; <strong>نادر:</strong> ۹۰ کیلوگرم</div>
        <div class="statement-card"><strong>محموله مسروقه:</strong> محفظه تیتانیومی به وزن <strong>دقیقاً ۱۵ کیلوگرم</strong> که ساعت ۰۲:۰۰ در خزانه طبقه <strong>B2</strong> بود و تا قبل از ۰۳:۰۰ به طبقه همکف (<strong>G</strong>) منتقل شد.</div>
        <div class="statement-card"><strong>موقعیت اولیه در ساعت ۰۲:۰۰ (ثبت‌شده در گیت ورودی):</strong><br/>
          راس ساعت ۰۲:۰۰ <strong>کاوه، سارا و نادر</strong> در طبقه <strong>B2</strong> بودند و <strong>مهران</strong> در طبقه همکف (<strong>G</strong>) حضور داشت. تنها راه ارتباطی بین دو طبقه همین آسانسور باربری است (آسانسور بدون سرنشین حرکت نمی‌کند).</div>
        <div class="statement-card"><strong>قاعده بازپرسی:</strong> <strong>دقیقاً ۲ نفر</strong> در سرقت همدست هستند و دروغ می‌گویند، و ۲ نفر بی‌گناه کاملاً حقیقت را بیان می‌کنند.</div>
      </div>
    `,
    `
      <table class="forensic-table">
        <thead>
          <tr>
            <th>Trip ID</th>
            <th>${isEn ? 'Time' : 'ساعت'}</th>
            <th>${isEn ? 'Direction' : 'مسیر حرکت'}</th>
            <th>${isEn ? 'Total Cabin Load' : 'وزن کل کابین'}</th>
          </tr>
        </thead>
        <tbody>
          <tr><td class="mono-cell">E1</td><td class="mono-cell">02:10</td><td class="mono-cell">B2 ──► G</td><td class="mono-cell">82 kg</td></tr>
          <tr><td class="mono-cell">E2</td><td class="mono-cell">02:22</td><td class="mono-cell">G  ──► B2</td><td class="mono-cell">157 kg</td></tr>
          <tr><td class="mono-cell">E3</td><td class="mono-cell">02:36</td><td class="mono-cell">B2 ──► G</td><td class="mono-cell">152 kg</td></tr>
          <tr><td class="mono-cell">E4</td><td class="mono-cell">02:44</td><td class="mono-cell">B2 ──► G</td><td class="mono-cell">90 kg</td></tr>
          <tr><td class="mono-cell">E5</td><td class="mono-cell">02:51</td><td class="mono-cell">B2 ──► G</td><td class="mono-cell">82 kg</td></tr>
        </tbody>
      </table>
    `,
    isEn ? `
      <div class="statement-list">
        <div class="statement-card"><strong>Kaveh (82 kg):</strong> "I went up to Ground at 02:10 to grab calibration tools, rode back down to B2 with Mehran at 02:22, and stayed in the side lab until 02:51."</div>
        <div class="statement-card"><strong>Nader (90 kg):</strong> "I remained in B2 until 02:44. Sara had already gone upstairs earlier, and at 02:44 I rode the elevator up completely alone."</div>
        <div class="statement-card"><strong>Sara (62 kg):</strong> "Mehran stayed at Ground the entire night and never came down to B2. I rode up at 02:36 together with Nader."</div>
        <div class="statement-card"><strong>Mehran (75 kg):</strong> "I manned the Ground control desk from 02:00 to 03:00 and never stepped inside the elevator once."</div>
      </div>
    ` : `
      <div class="statement-list">
        <div class="statement-card"><strong>کاوه (۸۲ کیلوگرم):</strong> «ساعت ۰۲:۱۰ برای برداشتن ابزار به همکف رفتم، ساعت ۰۲:۲۲ همراه مهران دوباره با آسانسور به B2 برگشتم و تا ۰۲:۵۱ در آزمایشگاه فرعی بودم.»</div>
        <div class="statement-card"><strong>نادر (۹۰ کیلوگرم):</strong> «من تا ۰۲:۴۴ در B2 ماندم؛ سارا قبل از من بالا رفته بود و من ساعت ۰۲:۴۴ به تنهایی با آسانسور بالا آمدم.»</div>
        <div class="statement-card"><strong>سارا (۶۲ کیلوگرم):</strong> «مهران تمام شب در طبقه همکف ماند و اصلاً به B2 نیامد؛ من هم ساعت ۰۲:۳۶ همراه نادر با آسانسور بالا رفتم.»</div>
        <div class="statement-card"><strong>مهران (۷۵ کیلوگرم):</strong> «من از ۰۲:۰۰ تا ۰۳:۰۰ پشت میز کنترل همکف (G) بودم و حتی یک بار هم وارد آسانسور نشدم.»</div>
      </div>
    `
  ];

  const pOpts = `<option value="">—</option>` + [
    ['Kaveh', isEn ? 'Kaveh (82 kg)' : 'کاوه (۸۲ کیلو)'],
    ['Sara', isEn ? 'Sara (62 kg)' : 'سارا (۶۲ کیلو)'],
    ['Mehran', isEn ? 'Mehran (75 kg)' : 'مهران (۷۵ کیلو)'],
    ['Nader', isEn ? 'Nader (90 kg)' : 'نادر (۹۰ کیلو)']
  ].map(([v, l]) => `<option value="${v}">${l}</option>`).join('');

  const tripOpts = `<option value="">—</option>` + ['E1','E2','E3','E4','E5'].map((e) => `<option value="${e}">${e}</option>`).join('');

  mount.innerHTML = `
    <div class="dossier-shell">
      <div class="dossier-tabs" id="s9-tabs">
        ${tabs.map((t, i) => `<button type="button" class="tab-btn ${i===0?'active':''}" data-t="${i}">${t}</button>`).join('')}
      </div>
      <div class="evidence-pane" id="s9-pane">${panes[0]}</div>
      <div class="verdict-panel" id="s9-vpanel">
        <div class="verdict-grid">
          <div class="field-group">
            <label for="s9-c1">${isEn ? 'Inside B2 Conspirator' : 'متهم حاضر در B2'}</label>
            <select id="s9-c1" class="tac-select">${pOpts}</select>
          </div>
          <div class="field-group">
            <label for="s9-c2">${isEn ? 'Ground Accomplice' : 'همدست ورودی از همکف'}</label>
            <select id="s9-c2" class="tac-select">${pOpts}</select>
          </div>
          <div class="field-group">
            <label for="s9-smuggle">${isEn ? 'Trip Carrying 15kg Case' : 'سفر حامل محفظه ۱۵ کیلویی'}</label>
            <select id="s9-smuggle" class="tac-select">${tripOpts}</select>
          </div>
          <div class="field-group">
            <label for="s9-proof">${isEn ? 'Trip Exposing Accomplice Descent' : 'سفر اثبات‌کننده ورود همدست به B2'}</label>
            <select id="s9-proof" class="tac-select">${tripOpts}</select>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div class="feedback-line" id="s9-fb"></div>
          <button type="button" class="action-btn primary-cobalt sm-pad" id="s9-submit">
            ${isEn ? 'File Indictment' : 'ثبت کیفرخواست نهایی'}
          </button>
        </div>
      </div>
    </div>
  `;

  const vpanel = mount.querySelector('#s9-vpanel');

  mount.querySelectorAll('#s9-tabs .tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      tab = Number(b.dataset.t);
      mount.querySelectorAll('#s9-tabs .tab-btn').forEach((btn, i) => btn.classList.toggle('active', i === tab));
      mount.querySelector('#s9-pane').innerHTML = panes[tab];
      sound.playClick(540);
    });
  });

  mount.querySelector('#s9-submit').addEventListener('click', () => {
    if (Date.now() < cooldown) return;
    const c1 = mount.querySelector('#s9-c1').value;
    const c2 = mount.querySelector('#s9-c2').value;
    const sm = mount.querySelector('#s9-smuggle').value;
    const pr = mount.querySelector('#s9-proof').value;
    const fb = mount.querySelector('#s9-fb');

    if (!c1 || !c2 || !sm || !pr) {
      sound.playError();
      pulseClass(vpanel, 'verdict-rejected', 320);
      fb.textContent = isEn ? 'Complete all four indictment fields.' : 'هر چهار بخش کیفرخواست را تکمیل کن.';
      return;
    }

    onMove();
    if (c1 === 'Sara' && c2 === 'Mehran' && sm === 'E3' && pr === 'E2') {
      vpanel.classList.add('verdict-accepted');
      fb.className = 'feedback-line ok';
      fb.textContent = isEn ? 'INDICTMENT SEALED // 62 + 75 + 15 = 152 kg confirmed.' : 'کیفرخواست تأیید شد // معادله ۶۲ + ۷۵ + ۱۵ = ۱۵۲ کیلوگرم اثبات گشت.';
      sound.playShard();
      burstAtElement(fx, vpanel, 28);
      setTimeout(onWin, 340);
    } else {
      sound.playError();
      pulseClass(vpanel, 'verdict-rejected', 320);
      cooldown = Date.now() + 1800;
      fb.className = 'feedback-line';
      fb.textContent = isEn
        ? 'REJECTED // Re-check how Kaveh returned to B2 between E1 and E5, and count who must be telling the truth.'
        : 'رد شد // بررسی کن کاوه بین سفرهای E1 و E5 چطور به B2 برگشته و کدام دو نفر الزاماً راست می‌گویند.';
    }
  });

  return () => {};
}

/* =========================================================================
   STAGE 10: Inverse Symmetry (7x7 Mirrored-X Dual-Core + Simultaneous Glides)
   ========================================================================= */
function mountStage10({ mount, onMove, onWin, isMotionPaused }) {
  const GRID = [
    '.......',
    '....#..',
    '.#.T1#.',
    '.#...#2',
    '..###.#',
    '......#',
    '..#....'
  ];
  const R = 7, C = 7;
  let a = [0, 1];
  let b = [0, 5];
  const GA = [6, 5], GB = [6, 1];
  let phase = 0, won = false;

  mount.innerHTML = `
    <div class="board-grid" id="s10-board" style="grid-template-columns: repeat(7, clamp(38px, 10vw, 52px)); grid-auto-rows: clamp(38px, 10vw, 52px);"></div>
    ${dpadHTML()}
  `;
  const board = mount.querySelector('#s10-board');

  function render(prevA = null, prevB = null, toggledT = false) {
    board.innerHTML = '';
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const ch = GRID[r][c];
        const cell = document.createElement('div');
        cell.className = 'g-cell';

        if (ch === '#') {
          cell.classList.add('wall-block');
        } else if (ch === 'T') {
          if (toggledT && canAnimate(isMotionPaused)) cell.classList.add('deflect-spark');
          cell.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.74rem;font-weight:800;color:#fff;border:1px solid #00e5ff;padding:1px 4px;">T</span>`;
        } else if (ch === '1') {
          const closed = phase === 0;
          cell.classList.add(closed ? 'gate-closed' : 'gate-open');
          cell.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.72rem;font-weight:800;color:${closed ? '#ff2e55' : '#00e5ff'};">1</span>`;
        } else if (ch === '2') {
          const closed = phase === 1;
          cell.classList.add(closed ? 'gate-closed' : 'gate-open');
          cell.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.72rem;font-weight:800;color:${closed ? '#ff2e55' : '#00e5ff'};">2</span>`;
        } else if (r === GA[0] && c === GA[1]) {
          cell.innerHTML = socketSVG('#00e5ff');
        } else if (r === GB[0] && c === GB[1]) {
          cell.innerHTML = socketSVG('#3d6bff');
        }

        if (r === a[0] && c === a[1]) {
          cell.innerHTML = coreTokenHTML(false);
        } else if (r === b[0] && c === b[1]) {
          cell.innerHTML = coreTokenHTML(true);
        }
        board.appendChild(cell);
      }
    }

    if (prevA && (prevA[0] !== a[0] || prevA[1] !== a[1])) {
      const alphaEl = board.querySelector('.core-token:not(.omega)');
      animateTokenWaypoints(board, C, alphaEl, [prevA, a], isMotionPaused);
    }
    if (prevB && (prevB[0] !== b[0] || prevB[1] !== b[1])) {
      const omegaEl = board.querySelector('.core-token.omega');
      animateTokenWaypoints(board, C, omegaEl, [prevB, b], isMotionPaused);
    }
  }

  function move(dir) {
    if (won) return;
    const [dr, dc] = { U: [-1, 0], R: [0, 1], D: [1, 0], L: [0, -1] }[dir];

    const tryStep = (pos, rDelta, cDelta) => {
      const nr = pos[0] + rDelta, nc = pos[1] + cDelta;
      if (nr < 0 || nr >= R || nc < 0 || nc >= C) return [...pos];
      const ch = GRID[nr][nc];
      if (ch === '#' || (ch === '1' && phase === 0) || (ch === '2' && phase === 1)) return [...pos];
      return [nr, nc];
    };

    let na = tryStep(a, dr, dc);
    let nb = tryStep(b, dr, -dc);

    if (na[0] === nb[0] && na[1] === nb[1]) {
      if (na[0] === a[0] && na[1] === a[1]) nb = [...b];
      else if (nb[0] === b[0] && nb[1] === b[1]) na = [...a];
      else { na = [...a]; nb = [...b]; }
    }
    if (na[0] === b[0] && na[1] === b[1] && nb[0] === a[0] && nb[1] === a[1]) {
      na = [...a]; nb = [...b];
    }

    let nph = phase;
    let toggledT = false;
    if ((na[0] !== a[0] || na[1] !== a[1]) && GRID[na[0]][na[1]] === 'T') { nph ^= 1; toggledT = true; }
    if ((nb[0] !== b[0] || nb[1] !== b[1]) && GRID[nb[0]][nb[1]] === 'T') { nph ^= 1; toggledT = true; }

    for (const pos of [na, nb]) {
      const ch = GRID[pos[0]][pos[1]];
      if ((ch === '1' && nph === 0) || (ch === '2' && nph === 1)) {
        sound.playError();
        pulseClass(board, 'board-recoil', 260);
        return;
      }
    }

    if (na[0] === a[0] && na[1] === a[1] && nb[0] === b[0] && nb[1] === b[1]) {
      sound.playError();
      pulseClass(board, 'board-recoil', 260);
      return;
    }

    const oldA = [...a], oldB = [...b];
    a = na; b = nb; phase = nph;
    sound.playClick(toggledT ? 720 : 580);
    onMove();
    render(oldA, oldB, toggledT);

    if (a[0] === GA[0] && a[1] === GA[1] && b[0] === GB[0] && b[1] === GB[1]) {
      won = true;
      sound.playShard();
      setTimeout(onWin, 320);
    }
  }

  render();
  return bindGridControls(board, mount, move);
}

export const LEVEL_MOUNTERS = [
  mountStage1,
  mountStage2,
  mountStage3,
  mountStage4,
  mountStage5,
  mountStage6,
  mountStage7,
  mountStage8,
  mountStage9,
  mountStage10
];
