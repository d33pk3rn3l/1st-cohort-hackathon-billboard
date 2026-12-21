// Tab 3: Unhinged Full Y2K Shrine — Humble Student -> 3rd El Tony Mate -> Full Space Billi.

const WHACK_BEST_KEY = 'cohort1_whack_best';

const POPUP_TEMPLATES = [
  {
    title: 'BREAKING_ZURICH.EXE',
    headline: 'LOCAL ETH SPACE STUDENTS TOO POWERFUL?',
    body: 'Witnesses report cohort walking past Polyterrasse carrying oversized novelty checks.',
  },
  {
    title: 'FINANCE_HACK.DLL',
    headline: 'BANKS HATE THIS ONE WEIRD TRICK!',
    body: 'Just win a space hackathon between problem sets. Repeat until Falcon 9 achieved.',
  },
  {
    title: 'STARWASH_NEWS.HTML',
    headline: 'STARWASH IPO IMMINENT?!',
    body: 'Sources confirm: orbital spin cycle remains nominal. Analysts baffled.',
  },
  {
    title: 'CONGRATULATIONS.COM',
    headline: 'YOU ARE VISITOR #001337!',
    body: 'Claim your prize of 0.0001 extra ECTS credits and a warm nod from orbit.',
  },
];

function getTier(val) {
  if (val >= 67) return 'billi';
  if (val >= 34) return 'tony';
  return 'humble';
}

function getTierLabel(tier) {
  if (tier === 'billi') return 'FULL SPACE BILLI (MAX CHAOS)';
  if (tier === 'tony') return '3RD EL TONY MATE';
  return 'HUMBLE ETH STUDENT (1999)';
}

function getWhackRank(score) {
  if (score >= 18000) return 'Orbital Hedge Fund CEO';
  if (score >= 11000) return 'Full Space Billi';
  if (score >= 5000) return '3rd El Tony Mate';
  return 'Honest Academic';
}

export function initY2kTab(container, state) {
  const { wins, totalCHF, formatCHF, escapeHTML, iconEmoji, audio, rain, showToast } = state;

  let chaos = 78; // default to lively Full Space Billi when user enters Tab 3? Wait — let's start at 100? Actually let's start at 50 (3rd El Tony Mate) or 82 (Full Space Billi) so the tab lives up to its name right away, with easy slider down to Humble Student!
  chaos = 82;
  let tabActive = false;
  let popupCounter = 0;

  container.innerHTML = `
    <div class="y2k-root" id="y2k-root" data-tier="billi">
      <div class="y2k-inner">
        <div class="y2k-control-bar">
          <div class="y2k-control-top">
            <div class="y2k-ctrl-title">
              <span>🎚 SATIRE / BLING PROGRESSION:</span>
              <span class="y2k-tier-badge" id="y2k-tier-badge">FULL SPACE BILLI</span>
            </div>
            <div class="y2k-presets">
              <button type="button" class="y2k-preset-btn" data-val="12" id="btn-tier-humble">1. Humble Student</button>
              <button type="button" class="y2k-preset-btn" data-val="52" id="btn-tier-tony">2. 3rd El Tony Mate</button>
              <button type="button" class="y2k-preset-btn is-active" data-val="96" id="btn-tier-billi">3. Full Space Billi</button>
            </div>
          </div>
          <div class="y2k-slider-row">
            <span>Humble</span>
            <input
              type="range"
              min="0"
              max="100"
              value="82"
              class="y2k-slider"
              id="y2k-chaos-slider"
              aria-label="Satire progression slider from Humble Student to 3rd El Tony Mate to Full Space Billi"
            />
            <span>Space Billi</span>
            <button type="button" class="y2k-preset-btn y2k-only-spicy" id="btn-spawn-popup">
              + Spawn Popup
            </button>
          </div>
        </div>

        <div class="y2k-marquee y2k-only-spicy" aria-hidden="true">
          <span class="y2k-marquee-track">
            ★★★ BREAKING: ETH ZURICH 1ST COHORT SPACE SYSTEMS JUST HIT ${formatCHF(totalCHF)} ★★★
            POWERED BY EL TONY MATE &amp; SLEEP DEPRIVATION ★★★
            ${wins.map((w) => `${w.project.toUpperCase()}: +${formatCHF(w.amount)}`).join(' · ')} ★★★
            NOT FINANCIAL ADVICE ★★★
          </span>
        </div>

        <div class="y2k-hero">
          <div class="sunburst-seal y2k-only-billi" aria-hidden="true">
            CERTIFIED<br/>SPACE<br/>GENIUSES*
          </div>
          <h2 class="y2k-headline" id="y2k-headline">★ 1ST COHORT BAG SECURED ★</h2>
          <p id="y2k-subtitle" style="margin:0;font-size:1rem;">
            *Source: trust us, we literally passed orbital mechanics.
          </p>
          <div class="y2k-total-row">
            <span class="coin-3d y2k-only-spicy" aria-hidden="true">5 CHF</span>
            <span class="y2k-total-big">${formatCHF(totalCHF)}</span>
            <span class="coin-3d y2k-only-spicy" aria-hidden="true">CHF</span>
          </div>
          <div class="dancers-row y2k-only-billi" aria-hidden="true">
            <span class="dancer">🧑‍🚀</span>
            <span class="dancer">🕶️</span>
            <span class="dancer">🚀</span>
            <span class="dancer">💸</span>
          </div>
        </div>

        <div class="badges-strip y2k-only-spicy" aria-label="Retro web badges">
          <span class="badge-88 b-cab">BUILT AT 03:42 IN CAB</span>
          <span class="badge-88 b-tony">EL TONY INSIDE</span>
          <span class="badge-88 b-trust">SOURCE: TRUST US</span>
          <span class="badge-88 b-eth">ETH SPACE 01</span>
          <span class="badge-88 b-hit">VISITOR #001337</span>
        </div>

        <!-- Closable Win98 tabloid popups strictly inside Tab 3 -->
        <div class="popup-stage y2k-only-billi" id="y2k-popup-stage"></div>

        <div class="y2k-grid">
          <!-- Dumb Mini-Game: Whack-a-Novelty-Check -->
          <div class="y2k-box">
            <h3>🔨 Whack-a-Novelty-Check</h3>
            <div class="whack-hud">
              <span>Score: <strong id="whack-score">0 CHF</strong></span>
              <span>Time: <strong id="whack-time">20s</strong></span>
              <span>Best: <strong id="whack-best">0</strong></span>
            </div>
            <div class="whack-grid" id="whack-grid" role="group" aria-label="3 by 3 lunar crater arcade grid">
              ${Array.from(
                { length: 9 },
                (_, i) => `
                <button type="button" class="crater-btn" data-hole="${i}" id="crater-${i}">
                  <span class="crater-emoji">🌑</span>
                  <span class="crater-label">&nbsp;</span>
                </button>`
              ).join('')}
            </div>
            <div class="whack-controls">
              <button type="button" class="btn-primary" id="btn-whack-start">▶ Start 20s Frenzy</button>
              <span id="whack-rank" style="font-family:var(--font-mono);font-size:0.78rem;font-weight:700;">
                Rank: Honest Academic
              </span>
            </div>
          </div>

          <!-- Retro Soundboard & Guestbook -->
          <div class="y2k-box">
            <h3>🔊 Unhinged Soundboard</h3>
            <p style="margin:0 0 10px;font-size:0.82rem;opacity:0.85;">
              Note: Toggle <strong>SFX On</strong> in the top bar for maximum annoyingness.
            </p>
            <div class="soundboard-grid">
              <button type="button" class="sb-btn" data-sfx="chaChing">💰 CHA-CHING</button>
              <button type="button" class="sb-btn" data-sfx="airhorn">📯 AIRHORN</button>
              <button type="button" class="sb-btn" data-sfx="launch">🚀 LIFTOFF</button>
              <button type="button" class="sb-btn" data-sfx="cowbell">🔔 COWBELL</button>
              <button type="button" class="sb-btn" data-sfx="tonyCrack">🧉 TONY CRACK</button>
              <button type="button" class="sb-btn" data-sfx="boing">🪩 BOING</button>
            </div>
            <h3>📖 Cohort Guestbook</h3>
            <ul class="guestbook-list">
              <li><strong>@zodipol_dev:</strong> "We just wanted to learn astrodynamics and now we have giant cardboard checks."</li>
              <li><strong>@starwash_ceo:</strong> "Orbit is temporary. Clean socks in LEO are forever."</li>
              <li><strong>@opta_enjoyer:</strong> "Funded exclusively by checkpoint adrenaline and cold Mate."</li>
            </ul>
          </div>
        </div>

        <div class="y2k-box">
          <h3>📊 Official Unofficial Prize Ledger</h3>
          <div class="y2k-table-wrap">
            <table class="y2k-table">
              <thead>
                <tr>
                  <th>Icon</th>
                  <th>Project</th>
                  <th>Event</th>
                  <th>Date</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${wins
                  .map(
                    (w) => `
                  <tr>
                    <td>${iconEmoji(w.icon)}</td>
                    <td><strong>${escapeHTML(w.project)}</strong></td>
                    <td>${escapeHTML(w.event)}</td>
                    <td>${w.date ? escapeHTML(w.date) : '—'}</td>
                    <td style="font-family:var(--font-mono);font-weight:800;">${formatCHF(w.amount)}</td>
                  </tr>`
                  )
                  .join('')}
                <tr>
                  <td colspan="4" style="font-weight:800;text-align:right;">TOTAL BAG:</td>
                  <td style="font-family:var(--font-mono);font-weight:800;">${formatCHF(totalCHF)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

  const root = container.querySelector('#y2k-root');
  const slider = container.querySelector('#y2k-chaos-slider');
  const badge = container.querySelector('#y2k-tier-badge');
  const headline = container.querySelector('#y2k-headline');
  const subtitle = container.querySelector('#y2k-subtitle');
  const popupStage = container.querySelector('#y2k-popup-stage');
  const presetBtns = Array.from(container.querySelectorAll('.y2k-preset-btn[data-val]'));

  function spawnPopup(tplIndex = null) {
    const existing = popupStage.querySelectorAll('.win98-popup').length;
    if (existing >= 4) return;
    const tpl =
      tplIndex !== null
        ? POPUP_TEMPLATES[tplIndex % POPUP_TEMPLATES.length]
        : POPUP_TEMPLATES[popupCounter % POPUP_TEMPLATES.length];
    popupCounter += 1;

    const card = document.createElement('div');
    card.className = 'win98-popup';
    card.innerHTML = `
      <div class="win98-titlebar">
        <span>${escapeHTML(tpl.title)}</span>
        <button type="button" class="win98-close" aria-label="Close popup">×</button>
      </div>
      <div class="win98-body">
        <strong>${escapeHTML(tpl.headline)}</strong>
        <span>${escapeHTML(tpl.body)}</span>
      </div>
    `;
    card.querySelector('.win98-close').addEventListener('click', () => {
      card.remove();
      audio.boing();
    });
    popupStage.appendChild(card);
  }

  function applyChaos(val) {
    chaos = Math.max(0, Math.min(100, Number(val)));
    slider.value = String(chaos);
    const tier = getTier(chaos);
    root.dataset.tier = tier;
    badge.textContent = getTierLabel(tier);

    presetBtns.forEach((btn) => {
      const targetTier = getTier(Number(btn.dataset.val));
      btn.classList.toggle('is-active', targetTier === tier);
    });

    if (tier === 'humble') {
      headline.textContent = 'ETH Zurich Space Systems — Hackathon Notes';
      subtitle.textContent = 'A modest personal summary of recent student competition results.';
      if (tabActive) rain.setAmbientRate(0.25);
    } else if (tier === 'tony') {
      headline.textContent = '⚡ 3RD EL TONY MATE ACTIVATED ⚡';
      subtitle.textContent = 'It is 03:42 in CAB, the slides are glowing, and somehow we won again.';
      if (tabActive) rain.setAmbientRate(4.5);
    } else {
      headline.textContent = '★ 1ST COHORT BAG SECURED ★';
      subtitle.textContent = '*Source: trust us, we literally passed orbital mechanics.';
      if (tabActive) rain.setAmbientRate(12);
      if (popupStage.children.length === 0) {
        spawnPopup(0);
        spawnPopup(1);
      }
    }
  }

  slider.addEventListener('input', () => applyChaos(slider.value));
  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyChaos(Number(btn.dataset.val));
      const tier = getTier(Number(btn.dataset.val));
      if (tier === 'tony') audio.tonyCrack();
      else if (tier === 'billi') {
        audio.airhorn();
        rain.burst(40, window.innerWidth * 0.5, 160);
      } else audio.coin();
    });
  });

  container.querySelector('#btn-spawn-popup')?.addEventListener('click', () => {
    if (getTier(chaos) !== 'billi') {
      applyChaos(92);
    }
    spawnPopup();
    audio.boing();
  });

  // Soundboard buttons
  container.querySelectorAll('.sb-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fn = btn.dataset.sfx;
      if (!audio.isEnabled()) {
        showToast('Tip: click SFX Off in header to unmute!');
      }
      if (typeof audio[fn] === 'function') audio[fn]();
      if (fn === 'chaChing' || fn === 'launch') {
        rain.burst(28, window.innerWidth * 0.5, 160);
      }
    });
  });

  // Cursor cash trail when in Full Space Billi tier
  let lastSparkleAt = 0;
  function onPointerMove(e) {
    if (!tabActive || getTier(chaos) !== 'billi') return;
    const now = performance.now();
    if (now - lastSparkleAt < 55) return;
    lastSparkleAt = now;
    rain.spawnCursorSparkle(e.clientX, e.clientY);
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // =========================================================
  // WHACK-A-NOVELTY-CHECK (20s Lunar Crater Arcade)
  // =========================================================
  const holeBtns = Array.from(container.querySelectorAll('.crater-btn'));
  const wScoreEl = container.querySelector('#whack-score');
  const wTimeEl = container.querySelector('#whack-time');
  const wBestEl = container.querySelector('#whack-best');
  const wRankEl = container.querySelector('#whack-rank');
  const wStartBtn = container.querySelector('#btn-whack-start');

  let wBest = Number(localStorage.getItem(WHACK_BEST_KEY) || '0') || 0;
  let wScore = 0;
  let wTime = 20;
  let wRunning = false;
  let wTickTimer = null;
  let wSpawnTimer = null;
  const activeHoles = new Map(); // holeIdx -> { kind, points, timeout }

  function updateWhackHud() {
    wScoreEl.textContent = formatCHF(wScore);
    wTimeEl.textContent = `${wTime}s`;
    wBestEl.textContent = formatCHF(wBest);
    wRankEl.textContent = `Rank: ${getWhackRank(Math.max(wScore, wBest))}`;
  }
  updateWhackHud();

  function clearHole(idx) {
    const item = activeHoles.get(idx);
    if (item?.timeout) clearTimeout(item.timeout);
    activeHoles.delete(idx);
    const btn = holeBtns[idx];
    btn.className = 'crater-btn';
    btn.querySelector('.crater-emoji').textContent = '🌑';
    btn.querySelector('.crater-label').innerHTML = '&nbsp;';
  }

  function clearAllHoles() {
    for (let i = 0; i < 9; i += 1) clearHole(i);
  }

  function spawnTarget() {
    if (!wRunning) return;
    const free = [];
    for (let i = 0; i < 9; i += 1) {
      if (!activeHoles.has(i)) free.push(i);
    }
    if (free.length === 0) return;
    const idx = free[Math.floor(Math.random() * free.length)];
    const r = Math.random();
    let kind = 'check';
    let emoji = '🧾';
    let label = '+1,000';
    let points = 1000;
    let cls = 'is-check';
    if (r < 0.18) {
      kind = 'big';
      emoji = '💵';
      label = '+5,000';
      points = 5000;
      cls = 'is-big';
    } else if (r < 0.36) {
      kind = 'tony';
      emoji = '🧉';
      label = '+2,500';
      points = 2500;
      cls = 'is-tony';
    } else if (r < 0.54) {
      kind = 'exam';
      emoji = '📚';
      label = '-1,500';
      points = -1500;
      cls = 'is-exam';
    }

    const btn = holeBtns[idx];
    btn.className = `crater-btn ${cls}`;
    btn.querySelector('.crater-emoji').textContent = emoji;
    btn.querySelector('.crater-label').textContent = label;

    const stayMs = kind === 'big' ? 760 : 980;
    const timeout = setTimeout(() => clearHole(idx), stayMs);
    activeHoles.set(idx, { kind, points, timeout });
  }

  function stopWhack() {
    wRunning = false;
    clearInterval(wTickTimer);
    clearInterval(wSpawnTimer);
    wTickTimer = null;
    wSpawnTimer = null;
    clearAllHoles();
    if (wScore > wBest) {
      wBest = wScore;
      localStorage.setItem(WHACK_BEST_KEY, String(wBest));
      showToast(`New Whack record: ${formatCHF(wBest)}!`);
      audio.chaChing();
    }
    wStartBtn.textContent = '▶ Play Again (20s)';
    updateWhackHud();
  }

  function startWhack() {
    clearInterval(wTickTimer);
    clearInterval(wSpawnTimer);
    clearAllHoles();
    wScore = 0;
    wTime = 20;
    wRunning = true;
    wStartBtn.textContent = '🔥 WHACKING...';
    updateWhackHud();
    spawnTarget();
    wSpawnTimer = setInterval(spawnTarget, 580);
    wTickTimer = setInterval(() => {
      wTime -= 1;
      updateWhackHud();
      if (wTime <= 0) {
        stopWhack();
      }
    }, 1000);
  }

  holeBtns.forEach((btn, idx) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!wRunning) return;
      const item = activeHoles.get(idx);
      if (!item) return;
      wScore = Math.max(0, wScore + item.points);
      if (item.kind === 'exam') {
        audio.bonk();
      } else if (item.kind === 'big') {
        audio.chaChing();
        rain.burst(14, e.clientX, e.clientY);
      } else if (item.kind === 'tony') {
        audio.tonyCrack();
      } else {
        audio.coin();
      }
      clearHole(idx);
      updateWhackHud();
    });
  });

  wStartBtn.addEventListener('click', startWhack);

  // Initialize default visual tier
  applyChaos(chaos);

  function onActivate() {
    tabActive = true;
    applyChaos(chaos);
  }

  function onDeactivate() {
    tabActive = false;
    if (wRunning) stopWhack();
  }

  return { onActivate, onDeactivate };
}
