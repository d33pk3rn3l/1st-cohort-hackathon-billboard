// Tab 1: Space Lab Pixel Shrine — interactive 16-bit orbital lab diorama + Flappy Astronaut CRT mini-game.

const FLAPPY_BEST_KEY = 'cohort1_flappy_best';

const JSON_TEMPLATE = `{
  "id": "my-hackathon-win",
  "event": "Space Hackathon 2027",
  "project": "Your Project",
  "amount": 1000,
  "currency": "CHF",
  "date": "21.12.",
  "icon": "rocket",
  "team": ["1st Cohort"],
  "note": "Funded by vibes & El Tony"
}`;

function getFlappyRank(score) {
  if (score >= 4000) return 'Space Billionaire (Certified)';
  if (score >= 2500) return 'Checkpoint #5 Legend';
  if (score >= 1500) return 'El Tony Overlord';
  if (score >= 500) return 'Mensa Rich';
  return 'Humble First-Semester';
}

export function initShrineTab(container, state) {
  const { wins, totalCHF, winCount, projectCount, formatCHF, formatNumber, escapeHTML, iconEmoji, audio, rain, showToast, repoEditUrl } = state;

  const mensaMenus = Math.floor(totalCHF / 6);
  const elTonyCans = Math.floor(totalCHF / 3);
  const bqmRounds = Math.floor(totalCHF / 50);
  const m4Bolts = totalCHF / 10000;
  const falcon9Pct = (totalCHF / 62000000) * 100;

  container.innerHTML = `
    <div class="shrine-wrap">
      <div class="shrine-hero">
        <div class="hero-card">
          <p class="hero-kicker">ETH Zurich · MSc Space Systems · Orbital Side-Quests</p>
          <h1 class="shrine-h1">1st Cohort Hackathon Billboard</h1>
          <p class="hero-sub">
            We came to study orbital mechanics and somehow kept walking out of hackathons with
            purple 1,000 CHF notes. Totally humble. Completely scientific. Auto-summed from
            <code>data/wins.json</code>.
          </p>
        </div>
        <div class="stats-card">
          <div class="total-label">TOTAL BAG SECURED</div>
          <div class="total-amount" id="shrine-total-counter">0 CHF</div>
          <div class="total-meta-row">
            <span class="meta-chip">🏆 ${winCount} Wins</span>
            <span class="meta-chip">🛰️ ${projectCount} Projects</span>
            <span class="meta-chip">💵 ${Math.max(1, Math.round(totalCHF / 1000))} Purple Bills</span>
          </div>
        </div>
      </div>

      <section class="converter-strip" aria-label="What could we buy in Zurich">
        <div class="converter-tile">
          <div class="conv-top"><span>@ CHF 6</span><span class="conv-emoji">🍝</span></div>
          <div class="conv-val">${formatNumber(mensaMenus)}</div>
          <div class="conv-label">ETH Mensa Menus</div>
        </div>
        <div class="converter-tile">
          <div class="conv-top"><span>@ CHF 3</span><span class="conv-emoji">🧉</span></div>
          <div class="conv-val">${formatNumber(elTonyCans)}</div>
          <div class="conv-label">El Tony Mates</div>
        </div>
        <div class="converter-tile">
          <div class="conv-top"><span>@ CHF 50</span><span class="conv-emoji">🍻</span></div>
          <div class="conv-val">${formatNumber(bqmRounds)}</div>
          <div class="conv-label">Rounds at bQm</div>
        </div>
        <div class="converter-tile">
          <div class="conv-top"><span>@ CHF 10k</span><span class="conv-emoji">🔩</span></div>
          <div class="conv-val">${formatNumber(m4Bolts, 1)}</div>
          <div class="conv-label">Space-Grade M4 Bolts</div>
        </div>
        <div class="converter-tile">
          <div class="conv-top"><span>@ CHF 62M</span><span class="conv-emoji">🚀</span></div>
          <div class="conv-val">${falcon9Pct.toFixed(4)}%</div>
          <div class="conv-label">of a Falcon 9 Launch</div>
        </div>
      </section>

      <div class="shrine-stage-grid">
        <div class="diorama-card">
          <div class="panel-head">
            <h2 class="panel-title"><span>✨</span> Space Lab Pixel Shrine</h2>
            <p class="panel-hint">Tap any glowing trophy prop to inspect a win</p>
          </div>
          <div class="pixel-frame">
            <canvas id="shrine-canvas" width="320" height="184" aria-label="Interactive pixel-art space station shrine"></canvas>
          </div>
          <div class="diorama-controls">
            <button type="button" class="btn-primary" id="btn-shrine-toss">💸 Toss Cash</button>
            <button type="button" class="btn-secondary" id="btn-shrine-party" aria-pressed="false">🪩 Party Mode</button>
            <button type="button" class="btn-secondary" id="btn-shrine-cycle">🔁 Cycle Props</button>
          </div>
          <div class="rpg-box" id="rpg-box" aria-live="polite">
            <div class="rpg-icon-badge" id="rpg-icon">🚀</div>
            <div class="rpg-content">
              <div class="rpg-header">
                <span class="rpg-project" id="rpg-project"></span>
                <span class="rpg-amount" id="rpg-amount"></span>
              </div>
              <div class="rpg-event" id="rpg-event"></div>
              <p class="rpg-note" id="rpg-note"></p>
            </div>
          </div>
        </div>

        <div class="crt-card">
          <div class="panel-head">
            <h2 class="panel-title"><span>📺</span> Flappy Astronaut</h2>
            <p class="panel-hint">Tap / Click / Spacebar</p>
          </div>
          <div class="crt-bezel">
            <div class="crt-screen-wrap">
              <canvas id="flappy-canvas" width="260" height="260" aria-label="Flappy Astronaut pixel mini-game"></canvas>
              <div class="crt-scanlines" aria-hidden="true"></div>
            </div>
            <div class="crt-footer">
              <span><span class="crt-led"></span>COHORT-CRT-01</span>
              <span class="crt-stats">
                <span id="flappy-score">0 CHF</span>
                <span class="crt-best" id="flappy-best">BEST 0</span>
              </span>
            </div>
          </div>
          <div class="crt-controls">
            <button type="button" class="btn-primary" id="btn-flappy-start">▶ Play / Boost</button>
            <span class="crt-rank" id="flappy-rank">Rank: Humble First-Semester</span>
          </div>
        </div>
      </div>

      <section class="ledger-card" aria-labelledby="shrine-ledger-title">
        <div class="panel-head">
          <h2 class="panel-title" id="shrine-ledger-title"><span>📜</span> Hackathon Prize Ledger</h2>
          <p class="panel-hint">Click a row to highlight it in the shrine above</p>
        </div>
        <div class="ledger-table-wrap">
          <table class="ledger-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Hackathon / Event</th>
                <th>Date</th>
                <th style="text-align:right">Prize</th>
              </tr>
            </thead>
            <tbody id="shrine-ledger-body">
              ${wins
                .map(
                  (w, i) => `
                <tr class="ledger-row" data-win-index="${i}">
                  <td>
                    <span class="ledger-project">
                      <span aria-hidden="true">${iconEmoji(w.icon)}</span>
                      <span>${escapeHTML(w.project)}</span>
                    </span>
                  </td>
                  <td>
                    <div>${escapeHTML(w.event)}</div>
                    ${w.note ? `<span class="ledger-note">${escapeHTML(w.note)}</span>` : ''}
                  </td>
                  <td>${w.date ? escapeHTML(w.date) : '—'}</td>
                  <td class="ledger-amount">${formatCHF(w.amount)}</td>
                </tr>`
                )
                .join('')}
              <tr class="ledger-total-row">
                <td colspan="3">GRAND COHORT TOTAL</td>
                <td style="text-align:right">${formatCHF(totalCHF)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="pr-cta-card">
        <div>
          <h3>Won another hackathon? Add it in 30 seconds.</h3>
          <p>
            No cloning required. Open <code>data/wins.json</code> in GitHub's web editor, paste one
            block, and open a PR. GitHub Actions validates your JSON and deploys straight to Pages.
          </p>
          <div class="pr-actions">
            <a class="btn-primary" href="${repoEditUrl}" target="_blank" rel="noopener noreferrer">
              + Edit data/wins.json on GitHub
            </a>
            <button type="button" class="btn-secondary" id="btn-copy-json">📋 Copy Template</button>
          </div>
        </div>
        <pre class="json-snippet"><code>${escapeHTML(JSON_TEMPLATE)}</code></pre>
      </section>
    </div>
  `;

  // Animated hero counter
  const counterEl = container.querySelector('#shrine-total-counter');
  let counterStart = null;
  function animateCounter(ts) {
    if (!counterStart) counterStart = ts;
    const progress = Math.min(1, (ts - counterStart) / 900);
    const eased = 1 - Math.pow(1 - progress, 3);
    counterEl.textContent = formatCHF(totalCHF * eased);
    if (progress < 1) requestAnimationFrame(animateCounter);
  }
  requestAnimationFrame(animateCounter);

  // Copy JSON template button
  container.querySelector('#btn-copy-json')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(JSON_TEMPLATE);
      showToast('JSON template copied!');
    } catch {
      showToast('Select the snippet to copy manually');
    }
  });

  // =========================================================
  // 16-BIT PIXEL DIORAMA
  // =========================================================
  const shrineCanvas = container.querySelector('#shrine-canvas');
  const sctx = shrineCanvas.getContext('2d');
  sctx.imageSmoothingEnabled = false;
  const SW = shrineCanvas.width; // 320
  const SH = shrineCanvas.height; // 184

  let selectedIndex = 0;
  let partyMode = false;
  let shrineRaf = null;
  let shrineActive = true;
  let t = 0;

  // Background stars
  const stars = Array.from({ length: 44 }, (_, i) => ({
    x: ((i * 73) % 210) + 55,
    y: ((i * 41) % 62) + 12,
    phase: i * 1.1,
    big: i % 5 === 0,
  }));

  // Floating pixel bills outside window
  const windowBills = Array.from({ length: 6 }, (_, i) => ({
    x: 64 + i * 32,
    y: 16 + ((i * 19) % 52),
    speed: 6 + (i % 3) * 3,
    phase: i * 1.7,
  }));

  // Diorama sparkles (from clicking props or tossing cash)
  const sparkles = [];
  function spawnPixelBurst(x, y, count = 12, color = '#fde047') {
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 18 + Math.random() * 44;
      sparkles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 14,
        life: 0.65 + Math.random() * 0.35,
        color: i % 2 === 0 ? color : '#c4b5fd',
      });
    }
  }

  // Compute clickable prop positions along the display pedestals
  function getPropPositions() {
    const count = wins.length;
    const minX = 44;
    const maxX = 276;
    return wins.map((w, idx) => {
      const ratio = count === 1 ? 0.5 : idx / (count - 1);
      const x = Math.round(minX + ratio * (maxX - minX));
      // Arrange softly in an arc around the cash pile
      const y = idx % 2 === 0 ? 114 : 96;
      return { x, y, win: w, idx };
    });
  }

  let propPositions = getPropPositions();

  function updateRpgBox(idx) {
    selectedIndex = ((idx % wins.length) + wins.length) % wins.length;
    const w = wins[selectedIndex];
    container.querySelector('#rpg-icon').textContent = iconEmoji(w.icon);
    container.querySelector('#rpg-project').textContent = w.project;
    container.querySelector('#rpg-amount').textContent = formatCHF(w.amount);
    const dateTxt = w.date ? ` · ${w.date}` : '';
    const teamTxt = w.team.length ? ` · ${w.team.join(', ')}` : '';
    container.querySelector('#rpg-event').textContent = `${w.event}${dateTxt}${teamTxt}`;
    container.querySelector('#rpg-note').textContent = w.note
      ? `"${w.note}"`
      : 'No note yet — add one via PR!';

    container.querySelectorAll('.ledger-row').forEach((row) => {
      row.classList.toggle('is-selected', Number(row.dataset.winIndex) === selectedIndex);
    });
  }

  updateRpgBox(0);

  function selectProp(idx, withBurst = true) {
    updateRpgBox(idx);
    const pos = propPositions[selectedIndex];
    if (withBurst && pos) {
      spawnPixelBurst(pos.x, pos.y, 14, '#fbbf24');
    }
    audio.coin();
  }

  shrineCanvas.addEventListener('click', (e) => {
    const rect = shrineCanvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * SW;
    const py = ((e.clientY - rect.top) / rect.height) * SH;
    let bestIdx = -1;
    let bestDist = 28;
    for (const p of propPositions) {
      const d = Math.hypot(px - p.x, py - p.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = p.idx;
      }
    }
    if (bestIdx >= 0) {
      selectProp(bestIdx, true);
    } else {
      spawnPixelBurst(px, py, 10, '#38bdf8');
      audio.jump();
    }
  });

  container.querySelectorAll('.ledger-row').forEach((row) => {
    row.addEventListener('click', () => {
      const idx = Number(row.dataset.winIndex);
      selectProp(idx, true);
      shrineCanvas.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  container.querySelector('#btn-shrine-toss')?.addEventListener('click', () => {
    spawnPixelBurst(160, 118, 22, '#fde047');
    const r = shrineCanvas.getBoundingClientRect();
    rain.burst(28, r.left + r.width / 2, r.top + r.height * 0.25);
    audio.chaChing();
  });

  const partyBtn = container.querySelector('#btn-shrine-party');
  partyBtn?.addEventListener('click', () => {
    partyMode = !partyMode;
    partyBtn.classList.toggle('is-active', partyMode);
    partyBtn.setAttribute('aria-pressed', String(partyMode));
    rain.setAmbientRate(partyMode ? 9 : 1.3);
    if (partyMode) {
      audio.airhorn();
      showToast('Party Mode ON — disco astronauts deployed');
    } else {
      showToast('Back to normal orbital lab hours');
    }
  });

  container.querySelector('#btn-shrine-cycle')?.addEventListener('click', () => {
    selectProp(selectedIndex + 1, true);
  });

  // Pixel helpers
  function px(x, y, w, h, color) {
    sctx.fillStyle = color;
    sctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawPixelProp(icon, cx, cy, time, isSelected) {
    const bob = Math.sin(time * (partyMode ? 7 : 2.6) + cx * 0.1) * (partyMode ? 2.5 : 1.3);
    const x = Math.round(cx);
    const y = Math.round(cy + bob);

    // Pedestal beneath prop
    px(cx - 10, cy + 12, 20, 4, '#475569');
    px(cx - 8, cy + 16, 16, 4, '#334155');
    if (isSelected) {
      const pulse = Math.sin(time * 8) > 0 ? '#fbbf24' : '#38bdf8';
      px(x - 14, y - 14, 4, 2, pulse);
      px(x - 14, y - 14, 2, 4, pulse);
      px(x + 10, y - 14, 4, 2, pulse);
      px(x + 12, y - 14, 2, 4, pulse);
      px(x - 14, y + 10, 4, 2, pulse);
      px(x - 14, y + 8, 2, 4, pulse);
      px(x + 10, y + 10, 4, 2, pulse);
      px(x + 12, y + 8, 2, 4, pulse);
    }

    switch (icon) {
      case 'rocket': {
        px(x - 3, y - 10, 6, 14, '#f8fafc');
        px(x - 2, y - 13, 4, 3, '#ef4444');
        px(x - 1, y - 15, 2, 2, '#ef4444');
        px(x - 1, y - 6, 2, 2, '#38bdf8');
        px(x - 6, y + 1, 3, 4, '#ef4444');
        px(x + 3, y + 1, 3, 4, '#ef4444');
        // flame flicker
        const fLen = (Math.floor(time * 12) % 2) + 3;
        px(x - 2, y + 4, 4, fLen, '#fb923c');
        px(x - 1, y + 4, 2, Math.max(2, fLen - 1), '#fde047');
        break;
      }
      case 'beacon': {
        px(x - 2, y - 2, 4, 12, '#94a3b8');
        px(x - 6, y + 6, 12, 4, '#475569');
        px(x - 4, y - 8, 8, 6, '#1e293b');
        const blink = Math.sin(time * 7) > 0;
        px(x - 2, y - 7, 4, 4, blink ? '#38bdf8' : '#fbbf24');
        if (blink) {
          px(x - 8, y - 10, 2, 2, '#7dd3fc');
          px(x + 6, y - 10, 2, 2, '#7dd3fc');
        }
        break;
      }
      case 'satellite': {
        // Solar wings
        px(x - 12, y - 3, 7, 6, '#2563eb');
        px(x - 11, y - 2, 5, 4, '#38bdf8');
        px(x + 5, y - 3, 7, 6, '#2563eb');
        px(x + 6, y - 2, 5, 4, '#38bdf8');
        // Body
        px(x - 4, y - 5, 8, 10, '#e2e8f0');
        px(x - 3, y - 3, 6, 6, '#fbbf24');
        px(x - 1, y - 9, 2, 4, '#cbd5e1');
        px(x - 1, y - 10, 2, 2, Math.sin(time * 6) > 0 ? '#ef4444' : '#fbbf24');
        break;
      }
      case 'trophy': {
        px(x - 6, y - 9, 12, 8, '#fbbf24');
        px(x - 8, y - 7, 2, 4, '#f59e0b');
        px(x + 6, y - 7, 2, 4, '#f59e0b');
        px(x - 4, y - 1, 8, 3, '#f59e0b');
        px(x - 2, y + 2, 4, 4, '#fbbf24');
        px(x - 5, y + 6, 10, 3, '#b45309');
        // gleam
        px(x - 3, y - 7, 2, 3, '#fef9c3');
        break;
      }
      case 'washer': {
        // Cute orbital StarWash washing machine!
        px(x - 8, y - 10, 16, 18, '#f8fafc');
        px(x - 8, y - 10, 16, 4, '#cbd5e1');
        px(x - 6, y - 9, 4, 2, '#38bdf8');
        px(x + 3, y - 9, 2, 2, '#34d399');
        px(x + 5, y - 9, 2, 2, '#ef4444');
        // Drum window
        px(x - 5, y - 4, 10, 10, '#334155');
        px(x - 4, y - 3, 8, 8, '#0284c7');
        // Spinning foam swirl inside drum
        const sw = Math.floor(time * 8) % 4;
        px(x - 3 + (sw % 2) * 3, y - 2 + Math.floor(sw / 2) * 3, 3, 3, '#e0f2fe');
        px(x - 1 + ((sw + 1) % 2) * 2, y + 1 - Math.floor(sw / 2) * 2, 2, 2, '#f8fafc');
        // Floating tiny bubbles
        const bOff = (time * 12) % 10;
        px(x + 9, y - 4 - bOff, 2, 2, '#bae6fd');
        px(x - 11, y - 1 - ((bOff + 4) % 10), 2, 2, '#bae6fd');
        break;
      }
      default: {
        // Purple CHF bill icon
        px(x - 8, y - 5, 16, 10, '#7c3aed');
        px(x - 6, y - 3, 12, 6, '#a78bfa');
        px(x - 2, y - 2, 4, 4, '#ef4444');
        px(x - 1, y - 2, 2, 4, '#f8fafc');
        px(x - 2, y - 1, 4, 2, '#f8fafc');
        break;
      }
    }
  }

  function drawAstronaut(cx, floorY, time, phase, suitColor = '#f8fafc', visor = '#38bdf8') {
    const bounce = Math.abs(Math.sin(time * (partyMode ? 9 : 3.2) + phase)) * (partyMode ? 11 : 4.5);
    const x = Math.round(cx);
    const y = Math.round(floorY - bounce);
    // shadow
    px(x - 4, floorY + 1, 8, 2, 'rgba(2,6,23,0.45)');
    // helmet
    px(x - 4, y - 16, 8, 7, suitColor);
    px(x - 2, y - 14, 5, 3, visor);
    // arms waving
    const wave = Math.sin(time * (partyMode ? 14 : 4) + phase) > 0 ? -2 : 0;
    px(x - 6, y - 9 + wave, 2, 5, suitColor);
    px(x + 4, y - 9 - wave, 2, 5, suitColor);
    // torso & Swiss patch
    px(x - 4, y - 9, 8, 6, suitColor);
    px(x - 1, y - 8, 3, 3, '#ef4444');
    px(x, y - 8, 1, 3, '#ffffff');
    // boots
    px(x - 3, y - 3, 2, 3, '#475569');
    px(x + 1, y - 3, 2, 3, '#475569');
  }

  function drawShrine(dt) {
    t += dt;

    // Cabin wall background
    px(0, 0, SW, SH, partyMode && Math.floor(t * 6) % 2 === 0 ? '#1d1b3a' : '#1e293b');
    // Wall panels
    for (let x = 0; x < SW; x += 32) {
      px(x, 0, 1, 134, '#334155');
    }
    px(0, 86, SW, 4, '#475569');

    // Warm overhead lights
    for (let lx = 26; lx <= 294; lx += 88) {
      px(lx - 10, 4, 20, 4, '#334155');
      const lightColor = partyMode
        ? ['#fbbf24', '#38bdf8', '#f472b6', '#34d399'][(Math.floor(t * 8) + lx) % 4]
        : '#fde68a';
      px(lx - 8, 8, 16, 2, lightColor);
    }

    // Space viewport window
    px(50, 8, 220, 74, '#475569');
    px(54, 12, 212, 66, '#081020');

    // Twinkling stars
    for (const s of stars) {
      const bright = Math.sin(t * 3 + s.phase) > 0.2;
      px(s.x, s.y, s.big ? 2 : 1, s.big ? 2 : 1, bright ? '#f8fafc' : '#64748b');
    }

    // Shooting star occasionally
    const shoot = (t * 45) % 420;
    if (shoot < 210) {
      const sx = 58 + shoot;
      const sy = 16 + shoot * 0.14;
      if (sx < 260 && sy < 62) {
        px(sx, sy, 6, 1, '#fef08a');
        px(sx - 5, sy - 1, 5, 1, '#38bdf8');
      }
    }

    // Curved Earth horizon inside window
    px(54, 62, 212, 16, '#1d4ed8');
    px(74, 58, 172, 6, '#2563eb');
    px(96, 56, 128, 3, '#38bdf8');
    // continents
    px(110, 63, 24, 7, '#22c55e');
    px(180, 65, 32, 8, '#16a34a');
    px(148, 60, 18, 2, '#e0f2fe'); // cloud

    // Floating pixel bills outside window
    for (const wb of windowBills) {
      const bx = 56 + ((wb.x - 56 + t * wb.speed) % 202);
      const by = wb.y + Math.sin(t * 2 + wb.phase) * 4;
      px(bx, by, 9, 5, '#7c3aed');
      px(bx + 2, by + 1, 5, 3, '#c4b5fd');
    }

    // Cabin floor
    px(0, 134, SW, 50, '#283548');
    px(0, 134, SW, 3, '#64748b');
    for (let fx = 0; fx < SW; fx += 24) {
      px(fx, 137, 1, 47, '#1e293b');
    }

    // Left desk with blinking monitor & El Tony can
    px(8, 114, 34, 20, '#334155');
    px(10, 110, 30, 4, '#64748b');
    px(12, 98, 18, 12, '#0f172a');
    px(14, 100, 14, 8, Math.sin(t * 5) > 0 ? '#0ea5e9' : '#34d399');
    // El Tony Mate can on desk
    px(33, 103, 5, 7, '#10b981');
    px(33, 103, 5, 2, '#fde047');

    // Right ETH banner
    px(286, 16, 22, 34, '#0f172a');
    px(288, 18, 18, 30, '#e2e8f0');
    px(290, 22, 14, 4, '#1e293b');
    px(290, 29, 14, 3, '#ef4444');
    px(290, 35, 14, 3, '#38bdf8');
    px(290, 41, 14, 2, '#1e293b');

    // Central growing pile of Swiss purple 1,000 CHF stacks!
    const stackUnits = Math.min(28, Math.max(3, Math.round(totalCHF / 1000)));
    for (let i = 0; i < stackUnits; i += 1) {
      const col = i % 7;
      const row = Math.floor(i / 7);
      const bx = 112 + col * 14 + (row % 2) * 3;
      const by = 149 - row * 6;
      px(bx, by, 12, 6, '#5b21b6');
      px(bx, by, 12, 3, '#8b5cf6');
      px(bx + 2, by + 1, 8, 1, '#ddd6fe');
      px(bx + 5, by, 2, 6, '#fbbf24'); // cash strap
    }

    // Draw clickable win props on pedestals
    propPositions = getPropPositions();
    for (const p of propPositions) {
      drawPixelProp(p.win.icon, p.x, p.y, t, p.idx === selectedIndex);
    }

    // Cute cheering astronauts
    drawAstronaut(78, 152, t, 0.2, '#f8fafc', '#38bdf8');
    drawAstronaut(160, 158, t, 1.8, '#fef3c7', '#f97316');
    drawAstronaut(242, 152, t, 3.1, '#f8fafc', '#34d399');

    // Tiny cabin label banner
    px(106, 166, 108, 14, '#0f172a');
    sctx.fillStyle = partyMode ? '#fde047' : '#cbd5e1';
    sctx.font = 'bold 7px monospace';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText(`STACK: ${formatCHF(totalCHF)}`, 160, 173);

    // Update & draw pixel sparkles
    for (let i = sparkles.length - 1; i >= 0; i -= 1) {
      const sp = sparkles[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 65 * dt;
      sp.life -= dt;
      if (sp.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }
      px(sp.x, sp.y, 2, 2, sp.color);
    }
  }

  // =========================================================
  // FLAPPY ASTRONAUT CRT MINI-GAME
  // =========================================================
  const flappyCanvas = container.querySelector('#flappy-canvas');
  const fctx = flappyCanvas.getContext('2d');
  fctx.imageSmoothingEnabled = false;
  const FW = flappyCanvas.width; // 260
  const FH = flappyCanvas.height; // 260

  let bestScore = Number(localStorage.getItem(FLAPPY_BEST_KEY) || '0') || 0;
  const scoreEl = container.querySelector('#flappy-score');
  const bestEl = container.querySelector('#flappy-best');
  const rankEl = container.querySelector('#flappy-rank');

  function updateFlappyHud(score) {
    scoreEl.textContent = `${score} CHF`;
    bestEl.textContent = `BEST ${bestScore}`;
    rankEl.textContent = `Rank: ${getFlappyRank(Math.max(score, bestScore))}`;
  }
  updateFlappyHud(0);

  const flappy = {
    mode: 'idle', // 'idle' | 'playing' | 'gameover'
    y: 120,
    vy: 0,
    score: 0,
    pipes: [],
    pickups: [],
    spawnTimer: 0,
    stars: Array.from({ length: 24 }, (_, i) => ({
      x: (i * 47) % FW,
      y: (i * 29) % FH,
      s: 14 + (i % 3) * 10,
    })),
    floaters: [],
  };

  function resetFlappy() {
    flappy.mode = 'playing';
    flappy.y = 120;
    flappy.vy = -125;
    flappy.score = 0;
    flappy.pipes = [];
    flappy.pickups = [];
    flappy.floaters = [];
    flappy.spawnTimer = 0.25;
    updateFlappyHud(0);
    audio.jump();
  }

  function flap() {
    if (flappy.mode === 'idle' || flappy.mode === 'gameover') {
      resetFlappy();
      return;
    }
    flappy.vy = -165;
    audio.jump();
  }

  flappyCanvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    flap();
  });

  container.querySelector('#btn-flappy-start')?.addEventListener('click', () => {
    flap();
  });

  function onKeyDown(e) {
    if (!shrineActive) return;
    if (e.code === 'Space' && !e.repeat) {
      const tag = document.activeElement?.tagName;
      if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'A') return;
      e.preventDefault();
      flap();
    }
  }
  window.addEventListener('keydown', onKeyDown);

  function addFloater(x, y, text, color) {
    flappy.floaters.push({ x, y, text, color, life: 0.75 });
  }

  function updateAndDrawFlappy(dt) {
    // Sky backdrop
    fctx.fillStyle = '#090f1f';
    fctx.fillRect(0, 0, FW, FH);

    // Stars
    for (const st of flappy.stars) {
      st.x -= st.s * dt;
      if (st.x < 0) st.x += FW;
      fctx.fillStyle = st.s > 26 ? '#e2e8f0' : '#64748b';
      fctx.fillRect(Math.round(st.x), Math.round(st.y), 2, 2);
    }

    if (flappy.mode === 'playing') {
      flappy.vy += 420 * dt;
      flappy.y += flappy.vy * dt;

      flappy.spawnTimer -= dt;
      if (flappy.spawnTimer <= 0) {
        flappy.spawnTimer = 1.65;
        const gapH = 74;
        const topH = 26 + Math.random() * (FH - gapH - 60);
        flappy.pipes.push({ x: FW + 8, topH, gapH, passed: false });

        // Spawn bonus pickup in the gap
        const isTony = Math.random() < 0.25;
        flappy.pickups.push({
          x: FW + 22,
          y: topH + gapH * 0.5,
          kind: isTony ? 'tony' : 'bill',
          taken: false,
        });
      }

      const astroX = 56;
      const astroR = 7;

      for (let i = flappy.pipes.length - 1; i >= 0; i -= 1) {
        const p = flappy.pipes[i];
        p.x -= 88 * dt;
        if (!p.passed && p.x + 26 < astroX) {
          p.passed = true;
          flappy.score += 100;
          updateFlappyHud(flappy.score);
        }
        if (
          astroX + astroR > p.x &&
          astroX - astroR < p.x + 26 &&
          (flappy.y - astroR < p.topH || flappy.y + astroR > p.topH + p.gapH)
        ) {
          flappy.mode = 'gameover';
          audio.bonk();
        }
        if (p.x < -36) flappy.pipes.splice(i, 1);
      }

      for (let i = flappy.pickups.length - 1; i >= 0; i -= 1) {
        const pk = flappy.pickups[i];
        pk.x -= 88 * dt;
        if (!pk.taken && Math.hypot(pk.x - astroX, pk.y - flappy.y) < 15) {
          pk.taken = true;
          const bonus = pk.kind === 'tony' ? 500 : 250;
          flappy.score += bonus;
          if (pk.kind === 'tony') {
            audio.tonyCrack();
            addFloater(pk.x, pk.y, 'TONY +500!', '#34d399');
          } else {
            audio.coin();
            addFloater(pk.x, pk.y, '+250 CHF', '#c4b5fd');
          }
          updateFlappyHud(flappy.score);
        }
        if (pk.x < -20 || pk.taken) flappy.pickups.splice(i, 1);
      }

      if (flappy.y < 8 || flappy.y > FH - 8) {
        flappy.mode = 'gameover';
        audio.bonk();
      }

      if (flappy.mode === 'gameover' && flappy.score > bestScore) {
        bestScore = flappy.score;
        localStorage.setItem(FLAPPY_BEST_KEY, String(bestScore));
        updateFlappyHud(flappy.score);
      }
    }

    // Draw solar-array obstacles
    for (const p of flappy.pipes) {
      fctx.fillStyle = '#1d4ed8';
      fctx.fillRect(Math.round(p.x), 0, 26, Math.round(p.topH));
      fctx.fillRect(Math.round(p.x), Math.round(p.topH + p.gapH), 26, Math.round(FH - p.topH - p.gapH));
      fctx.fillStyle = '#38bdf8';
      fctx.fillRect(Math.round(p.x + 3), 0, 20, Math.max(0, Math.round(p.topH - 4)));
      fctx.fillRect(
        Math.round(p.x + 3),
        Math.round(p.topH + p.gapH + 4),
        20,
        Math.max(0, Math.round(FH - p.topH - p.gapH - 4))
      );
      fctx.fillStyle = '#94a3b8';
      fctx.fillRect(Math.round(p.x - 2), Math.round(p.topH - 5), 30, 5);
      fctx.fillRect(Math.round(p.x - 2), Math.round(p.topH + p.gapH), 30, 5);
    }

    // Draw pickups
    for (const pk of flappy.pickups) {
      const px0 = Math.round(pk.x);
      const py0 = Math.round(pk.y + Math.sin(t * 7 + pk.x) * 2);
      if (pk.kind === 'tony') {
        fctx.fillStyle = '#10b981';
        fctx.fillRect(px0 - 4, py0 - 6, 8, 12);
        fctx.fillStyle = '#fde047';
        fctx.fillRect(px0 - 4, py0 - 6, 8, 3);
      } else {
        fctx.fillStyle = '#7c3aed';
        fctx.fillRect(px0 - 7, py0 - 4, 14, 8);
        fctx.fillStyle = '#ddd6fe';
        fctx.fillRect(px0 - 5, py0 - 2, 10, 4);
      }
    }

    // Draw player astronaut
    const ay = Math.round(flappy.mode === 'idle' ? 120 + Math.sin(t * 3.5) * 10 : flappy.y);
    const ax = 56;
    // jetpack flame
    if (flappy.vy < 40 || flappy.mode === 'idle') {
      fctx.fillStyle = '#fb923c';
      fctx.fillRect(ax - 11, ay + 1, 5, 5);
      fctx.fillStyle = '#fde047';
      fctx.fillRect(ax - 10, ay + 2, 3, 3);
    }
    fctx.fillStyle = '#f8fafc';
    fctx.fillRect(ax - 6, ay - 7, 12, 12);
    fctx.fillStyle = '#38bdf8';
    fctx.fillRect(ax - 1, ay - 5, 6, 5);
    fctx.fillStyle = '#94a3b8';
    fctx.fillRect(ax - 9, ay - 3, 3, 7); // jetpack

    // Floaters
    for (let i = flappy.floaters.length - 1; i >= 0; i -= 1) {
      const fl = flappy.floaters[i];
      fl.y -= 24 * dt;
      fl.life -= dt;
      if (fl.life <= 0) {
        flappy.floaters.splice(i, 1);
        continue;
      }
      fctx.fillStyle = fl.color;
      fctx.font = 'bold 10px monospace';
      fctx.textAlign = 'center';
      fctx.fillText(fl.text, Math.round(fl.x), Math.round(fl.y));
    }

    // Overlays
    if (flappy.mode === 'idle') {
      fctx.fillStyle = 'rgba(9, 15, 31, 0.58)';
      fctx.fillRect(24, 96, FW - 48, 68);
      fctx.fillStyle = '#fbbf24';
      fctx.font = 'bold 12px monospace';
      fctx.textAlign = 'center';
      fctx.fillText('FLAPPY ASTRONAUT', FW / 2, 118);
      fctx.fillStyle = '#e2e8f0';
      fctx.font = '10px monospace';
      fctx.fillText('Tap or Press SPACE to fly', FW / 2, 138);
      fctx.fillStyle = '#34d399';
      fctx.fillText('Grab CHF & El Tony cans!', FW / 2, 153);
    } else if (flappy.mode === 'gameover') {
      fctx.fillStyle = 'rgba(9, 15, 31, 0.72)';
      fctx.fillRect(28, 92, FW - 56, 76);
      fctx.fillStyle = '#fb7185';
      fctx.font = 'bold 13px monospace';
      fctx.textAlign = 'center';
      fctx.fillText('MISSION SCRUBBED', FW / 2, 116);
      fctx.fillStyle = '#fef3c7';
      fctx.font = '11px monospace';
      fctx.fillText(`Run: ${flappy.score} CHF`, FW / 2, 136);
      fctx.fillStyle = '#7dd3fc';
      fctx.font = '10px monospace';
      fctx.fillText('Tap / SPACE to retry', FW / 2, 155);
    }
  }

  // Main animation loop for Tab 1
  let lastTs = 0;
  function frame(ts) {
    if (!shrineActive) {
      shrineRaf = null;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    drawShrine(dt);
    updateAndDrawFlappy(dt);
    shrineRaf = requestAnimationFrame(frame);
  }

  function startLoop() {
    shrineActive = true;
    rain.setAmbientRate(partyMode ? 9 : 1.3);
    if (!shrineRaf) {
      lastTs = 0;
      shrineRaf = requestAnimationFrame(frame);
    }
  }

  function stopLoop() {
    shrineActive = false;
    if (shrineRaf) {
      cancelAnimationFrame(shrineRaf);
      shrineRaf = null;
    }
  }

  return {
    onActivate: startLoop,
    onDeactivate: stopLoop,
  };
}
