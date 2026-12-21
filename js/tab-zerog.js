// Tab 2: Zero-G Cash Space Module (2D physics sandbox) + Stack the Bag -> Launch the Rocket!

const ROCKET_BEST_KEY = 'cohort1_rocket_best';

const MILESTONES = [
  { name: 'ETH Polyterrasse', km: 0.05 },
  { name: 'ETH Dome', km: 0.12 },
  { name: 'Üetliberg', km: 0.87 },
  { name: 'Cruise Altitude', km: 10 },
  { name: 'Kármán Line', km: 100 },
  { name: 'Starlab / ISS', km: 408 },
  { name: 'Geostationary', km: 35786 },
  { name: 'Moon Base', km: 384400 },
];

function formatAltitude(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 100) return `${km.toFixed(1)} km`;
  return `${Math.round(km).toLocaleString('en-US')} km`;
}

export function initZerogTab(container, state) {
  const { wins, totalCHF, formatCHF, audio, rain, showToast } = state;

  container.innerHTML = `
    <div class="zerog-wrap">
      <div class="zerog-header">
        <div>
          <p class="zerog-kicker">ISS Module · Payload Bay 01 · Real Cohort Liquidity</p>
          <h2 class="zerog-title">Zero-G Cash Space Module</h2>
          <p class="zerog-sub">
            Fling our actual <strong>${formatCHF(totalCHF)}</strong> around in microgravity, then
            stack the bag and launch the Cohort 01 rocket straight out of Zurich.
          </p>
        </div>
        <div class="submode-switch" role="tablist" aria-label="Space module mode">
          <button type="button" class="submode-btn is-active" data-submode="pit" id="btn-submode-pit">
            🛸 Zero-G Cash Pit
          </button>
          <button type="button" class="submode-btn" data-submode="stack" id="btn-submode-stack">
            🚀 Stack &amp; Launch
          </button>
        </div>
      </div>

      <!-- SUBMODE 1: ZERO-G CASH PIT -->
      <div class="zerog-card" id="subpanel-pit">
        <div class="zerog-toolbar">
          <div class="toolbar-group" role="group" aria-label="Gravity preset">
            <button type="button" class="gravity-pill is-active" data-gravity="earth" id="btn-grav-earth">Earth 1G</button>
            <button type="button" class="gravity-pill" data-gravity="moon" id="btn-grav-moon">Moon 0.16G</button>
            <button type="button" class="gravity-pill" data-gravity="zerog" id="btn-grav-zerog">ZERO-G 0G</button>
          </div>
          <div class="toolbar-group">
            <button type="button" class="btn-secondary" id="btn-pit-drop">+5 Bills</button>
            <button type="button" class="btn-secondary" id="btn-pit-shake">🌪 Shake Module</button>
            <button type="button" class="btn-secondary" id="btn-pit-reset">↺ Reset Real Stack</button>
          </div>
        </div>
        <div class="canvas-deck">
          <canvas id="zerog-canvas" width="960" height="520" aria-label="Interactive zero-G cash physics sandbox"></canvas>
        </div>
        <div class="deck-hint">
          <span>Drag &amp; flick any CHF brick, coin, StarWash, or El Tony can!</span>
          <span id="pit-status">Gravity: 1.00 G · Objects: 0</span>
        </div>
      </div>

      <!-- SUBMODE 2: STACK THE BAG -> LAUNCH THE ROCKET -->
      <div class="zerog-card" id="subpanel-stack" hidden>
        <div class="stack-layout">
          <div class="stack-canvas-deck">
            <canvas id="stack-canvas" width="620" height="520" aria-label="Stack the Bag and Launch the Rocket mini-game"></canvas>
          </div>
          <aside class="telemetry-panel">
            <h3 class="telemetry-heading">Flight Telemetry</h3>
            <div class="telemetry-grid">
              <div class="telem-box">
                <div class="telem-label">Bricks Stacked</div>
                <div class="telem-val" id="st-bricks">0 / 15</div>
              </div>
              <div class="telem-box">
                <div class="telem-label">Perfect Combo</div>
                <div class="telem-val is-gold" id="st-combo">0x</div>
              </div>
              <div class="telem-box">
                <div class="telem-label">Real Fuel Base</div>
                <div class="telem-val is-accent" id="st-fuel">${formatCHF(totalCHF)}</div>
              </div>
              <div class="telem-box">
                <div class="telem-label" id="st-alt-label">Projected Alt</div>
                <div class="telem-val is-gold" id="st-alt">0 m</div>
              </div>
            </div>

            <div class="stack-actions">
              <button type="button" class="btn-primary" id="btn-stack-drop">⬇ Drop Brick (Space / Tap)</button>
              <button type="button" class="btn-launch" id="btn-stack-launch" disabled>🔥 IGNITE &amp; LAUNCH!</button>
              <button type="button" class="btn-secondary" id="btn-stack-reset">↺ Stack &amp; Launch Again</button>
            </div>

            <div class="launch-summary" id="launch-summary" hidden></div>

            <div>
              <div class="telem-label" style="margin-bottom:6px">
                Altitude Milestones · Best: <span id="st-best" style="color:#fbbf24">0 m</span>
              </div>
              <ul class="milestone-list" id="st-milestones">
                ${MILESTONES.map(
                  (m, i) => `
                  <li class="milestone-item" data-ms-idx="${i}">
                    <span>${m.name}</span>
                    <span>${formatAltitude(m.km)}</span>
                  </li>`
                ).join('')}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  `;

  let tabActive = false;
  let submode = 'pit'; // 'pit' | 'stack'
  let rafId = null;
  let lastTs = 0;

  const subPitBtn = container.querySelector('#btn-submode-pit');
  const subStackBtn = container.querySelector('#btn-submode-stack');
  const subPitPanel = container.querySelector('#subpanel-pit');
  const subStackPanel = container.querySelector('#subpanel-stack');

  function setSubmode(next) {
    submode = next;
    subPitBtn.classList.toggle('is-active', next === 'pit');
    subStackBtn.classList.toggle('is-active', next === 'stack');
    subPitPanel.hidden = next !== 'pit';
    subStackPanel.hidden = next !== 'stack';
    rain.setAmbientRate(next === 'pit' ? 0.6 : 1.0);
  }

  subPitBtn.addEventListener('click', () => setSubmode('pit'));
  subStackBtn.addEventListener('click', () => setSubmode('stack'));

  // =========================================================
  // SUBMODE 1: ZERO-G CASH PIT (2D Rigid-ish Physics)
  // =========================================================
  const zCanvas = container.querySelector('#zerog-canvas');
  const zctx = zCanvas.getContext('2d');
  const ZW = zCanvas.width;
  const ZH = zCanvas.height;
  const pitStatus = container.querySelector('#pit-status');

  const GRAVITIES = {
    earth: { g: 760, label: '1.00 G' },
    moon: { g: 135, label: '0.16 G' },
    zerog: { g: 0, label: '0.00 G (MICROGRAVITY)' },
  };
  let currentGravity = 'earth';

  let bodies = [];
  let draggedBody = null;
  let dragOffset = { x: 0, y: 0 };
  let lastPointer = { x: 0, y: 0, vx: 0, vy: 0, t: 0 };

  const bgStars = Array.from({ length: 65 }, (_, i) => ({
    x: (i * 113) % ZW,
    y: (i * 67) % ZH,
    r: (i % 4 === 0 ? 2 : 1.1),
  }));

  function createBrick(label, x, y, color = '#7c3aed', accent = '#c4b5fd') {
    const w = 96;
    const h = 44;
    return {
      kind: 'bill',
      label: label.slice(0, 12),
      x,
      y,
      w,
      h,
      r: 30,
      vx: (Math.random() - 0.5) * 140,
      vy: (Math.random() - 0.5) * 80,
      angle: (Math.random() - 0.5) * 0.6,
      va: (Math.random() - 0.5) * 2.2,
      mass: 2.2,
      restitution: 0.56,
      color,
      accent,
    };
  }

  function createSpecial(kind, x, y) {
    if (kind === 'coin') {
      return {
        kind: 'coin',
        label: '5',
        x,
        y,
        w: 30,
        h: 30,
        r: 16,
        vx: (Math.random() - 0.5) * 180,
        vy: -40 - Math.random() * 80,
        angle: Math.random() * Math.PI,
        va: (Math.random() - 0.5) * 5,
        mass: 0.9,
        restitution: 0.72,
      };
    }
    if (kind === 'washer') {
      return {
        kind: 'washer',
        label: 'StarWash',
        x,
        y,
        w: 62,
        h: 66,
        r: 34,
        vx: (Math.random() - 0.5) * 90,
        vy: 0,
        angle: (Math.random() - 0.5) * 0.3,
        va: (Math.random() - 0.5) * 1.4,
        mass: 3.4,
        restitution: 0.5,
      };
    }
    if (kind === 'cubesat') {
      return {
        kind: 'cubesat',
        label: 'OpTA-Sat',
        x,
        y,
        w: 58,
        h: 48,
        r: 28,
        vx: (Math.random() - 0.5) * 110,
        vy: 0,
        angle: (Math.random() - 0.5) * 0.5,
        va: (Math.random() - 0.5) * 1.9,
        mass: 2.6,
        restitution: 0.62,
      };
    }
    // El Tony Mate can
    return {
      kind: 'tony',
      label: 'TONY',
      x,
      y,
      w: 28,
      h: 50,
      r: 21,
      vx: (Math.random() - 0.5) * 130,
      vy: 0,
      angle: (Math.random() - 0.5) * 0.7,
      va: (Math.random() - 0.5) * 3.1,
      mass: 1.4,
      restitution: 0.68,
    };
  }

  function resetRealStack() {
    bodies = [];
    // Spawn 1 brick per 1,000 CHF for every win! (capped at 28 bricks for silky perf)
    let count = 0;
    const palette = ['#7c3aed', '#6d28d9', '#8b5cf6', '#5b21b6'];
    for (let wi = 0; wi < wins.length; wi += 1) {
      const w = wins[wi];
      const bricksForWin = Math.max(1, Math.round(w.amount / 1000));
      for (let b = 0; b < bricksForWin && count < 28; b += 1) {
        const col = count % 5;
        const row = Math.floor(count / 5);
        const x = 160 + col * 155 + (Math.random() - 0.5) * 28;
        const y = 70 + row * 48 - Math.random() * 140;
        bodies.push(createBrick(w.project, x, y, palette[wi % palette.length]));
        count += 1;
      }
    }
    // Add fun special props
    bodies.push(createSpecial('washer', 240, 40));
    bodies.push(createSpecial('cubesat', 720, 60));
    bodies.push(createSpecial('tony', 480, 30));
    for (let i = 0; i < 6; i += 1) {
      bodies.push(createSpecial('coin', 140 + i * 130, -20 - i * 18));
    }
    updatePitStatus();
  }

  function updatePitStatus() {
    pitStatus.textContent = `Gravity: ${GRAVITIES[currentGravity].label} · Objects: ${bodies.length}`;
  }

  resetRealStack();

  container.querySelectorAll('.gravity-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentGravity = btn.dataset.gravity;
      container.querySelectorAll('.gravity-pill').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      if (currentGravity === 'zerog') {
        // Gentle floaty scatter!
        for (const b of bodies) {
          b.vy -= 90 + Math.random() * 160;
          b.vx += (Math.random() - 0.5) * 140;
          b.va += (Math.random() - 0.5) * 2.5;
        }
        audio.boing();
        showToast('ZERO-G activated — money is drifting!');
      } else {
        audio.thud();
      }
      updatePitStatus();
    });
  });

  container.querySelector('#btn-pit-drop').addEventListener('click', () => {
    const names = wins.map((w) => w.project);
    for (let i = 0; i < 5; i += 1) {
      if (bodies.length >= 60) bodies.shift();
      const name = names[Math.floor(Math.random() * names.length)] || 'COHORT';
      bodies.push(createBrick(name, 160 + Math.random() * (ZW - 320), -30 - i * 28));
    }
    audio.chaChing();
    updatePitStatus();
  });

  container.querySelector('#btn-pit-shake').addEventListener('click', () => {
    for (const b of bodies) {
      b.vx += (Math.random() - 0.5) * 650;
      b.vy -= 260 + Math.random() * 340;
      b.va += (Math.random() - 0.5) * 8;
    }
    audio.boing();
  });

  container.querySelector('#btn-pit-reset').addEventListener('click', () => {
    resetRealStack();
    audio.coin();
  });

  function getZPoint(e) {
    const rect = zCanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * ZW,
      y: ((e.clientY - rect.top) / rect.height) * ZH,
    };
  }

  zCanvas.addEventListener('pointerdown', (e) => {
    const p = getZPoint(e);
    for (let i = bodies.length - 1; i >= 0; i -= 1) {
      const b = bodies[i];
      if (Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 12) {
        draggedBody = b;
        dragOffset.x = b.x - p.x;
        dragOffset.y = b.y - p.y;
        lastPointer = { x: p.x, y: p.y, vx: 0, vy: 0, t: performance.now() };
        zCanvas.setPointerCapture(e.pointerId);
        // Move to top of draw order
        bodies.splice(i, 1);
        bodies.push(b);
        audio.coin();
        break;
      }
    }
  });

  zCanvas.addEventListener('pointermove', (e) => {
    if (!draggedBody) return;
    const p = getZPoint(e);
    const now = performance.now();
    const dt = Math.max(8, now - lastPointer.t) / 1000;
    lastPointer.vx = (p.x - lastPointer.x) / dt;
    lastPointer.vy = (p.y - lastPointer.y) / dt;
    lastPointer.x = p.x;
    lastPointer.y = p.y;
    lastPointer.t = now;
    draggedBody.x = Math.max(draggedBody.r, Math.min(ZW - draggedBody.r, p.x + dragOffset.x));
    draggedBody.y = Math.max(draggedBody.r, Math.min(ZH - draggedBody.r, p.y + dragOffset.y));
    draggedBody.vx = 0;
    draggedBody.vy = 0;
  });

  function releaseDrag() {
    if (!draggedBody) return;
    draggedBody.vx = Math.max(-950, Math.min(950, lastPointer.vx * 0.65));
    draggedBody.vy = Math.max(-950, Math.min(950, lastPointer.vy * 0.65));
    draggedBody.va += (draggedBody.vx * 0.004);
    draggedBody = null;
  }

  zCanvas.addEventListener('pointerup', releaseDrag);
  zCanvas.addEventListener('pointercancel', releaseDrag);

  function stepPhysics(dt) {
    const g = GRAVITIES[currentGravity].g;
    const damping = currentGravity === 'zerog' ? 0.996 : 0.993;

    for (const b of bodies) {
      if (b === draggedBody) continue;
      b.vy += g * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle += b.va * dt;
      b.vx *= damping;
      b.vy *= damping;
      b.va *= 0.985;

      // Wall bounds
      const pad = b.r;
      if (b.x < pad) {
        b.x = pad;
        b.vx = Math.abs(b.vx) * b.restitution;
        b.va += b.vy * 0.002;
      } else if (b.x > ZW - pad) {
        b.x = ZW - pad;
        b.vx = -Math.abs(b.vx) * b.restitution;
        b.va -= b.vy * 0.002;
      }
      if (b.y < pad) {
        b.y = pad;
        b.vy = Math.abs(b.vy) * b.restitution;
      } else if (b.y > ZH - pad) {
        b.y = ZH - pad;
        b.vy = -Math.abs(b.vy) * (currentGravity === 'zerog' ? 0.72 : b.restitution * 0.68);
        b.vx *= 0.9;
        // Gently settle flat on floor under gravity
        if (currentGravity !== 'zerog' && Math.abs(b.vy) < 40) {
          const target = Math.round(b.angle / Math.PI) * Math.PI;
          b.va += (target - b.angle) * 4 * dt;
          b.va *= 0.85;
        }
      }
    }

    // Circle-based pairwise collision & impulse (fast, rock-solid, zero tunneling)
    for (let i = 0; i < bodies.length; i += 1) {
      const a = bodies[i];
      for (let j = i + 1; j < bodies.length; j += 1) {
        const b = bodies[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = (a.r + b.r) * 0.88;
        if (dist > 0.001 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          const totalMass = a.mass + b.mass;
          const aShare = a === draggedBody ? 0 : b.mass / totalMass;
          const bShare = b === draggedBody ? 0 : a.mass / totalMass;

          a.x -= nx * overlap * aShare;
          a.y -= ny * overlap * aShare;
          b.x += nx * overlap * bShare;
          b.y += ny * overlap * bShare;

          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const velAlongNormal = rvx * nx + rvy * ny;
          if (velAlongNormal < 0) {
            const e = Math.min(a.restitution, b.restitution);
            const jImp = (-(1 + e) * velAlongNormal) / (1 / a.mass + 1 / b.mass);
            const ix = jImp * nx;
            const iy = jImp * ny;
            if (a !== draggedBody) {
              a.vx -= ix / a.mass;
              a.vy -= iy / a.mass;
              a.va -= (nx * rvy - ny * rvx) * 0.0007;
            }
            if (b !== draggedBody) {
              b.vx += ix / b.mass;
              b.vy += iy / b.mass;
              b.va += (nx * rvy - ny * rvx) * 0.0007;
            }
          }
        }
      }
    }
  }

  function drawPitBody(b) {
    zctx.save();
    zctx.translate(b.x, b.y);
    zctx.rotate(b.angle);

    if (b.kind === 'bill') {
      zctx.fillStyle = b.color;
      zctx.strokeStyle = '#ddd6fe';
      zctx.lineWidth = 2;
      zctx.beginPath();
      zctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 6);
      zctx.fill();
      zctx.stroke();

      // Inner accent band
      zctx.fillStyle = 'rgba(221, 214, 254, 0.25)';
      zctx.fillRect(-b.w / 2 + 8, -b.h / 2 + 6, 26, b.h - 12);
      // Swiss cross
      zctx.fillStyle = '#ef4444';
      zctx.fillRect(-b.w / 2 + 12, -7, 14, 14);
      zctx.fillStyle = '#fff';
      zctx.fillRect(-b.w / 2 + 17, -4.5, 4, 9);
      zctx.fillRect(-b.w / 2 + 14.5, -2, 9, 4);
      // Text
      zctx.fillStyle = '#f5f3ff';
      zctx.font = '800 11px "JetBrains Mono", monospace';
      zctx.textAlign = 'right';
      zctx.fillText('1000 CHF', b.w / 2 - 7, -3);
      zctx.fillStyle = '#fde68a';
      zctx.font = '700 10px "Space Grotesk", sans-serif';
      zctx.fillText(b.label, b.w / 2 - 7, 11);
    } else if (b.kind === 'coin') {
      zctx.fillStyle = '#eab308';
      zctx.strokeStyle = '#fef08a';
      zctx.lineWidth = 2.5;
      zctx.beginPath();
      zctx.arc(0, 0, b.r, 0, Math.PI * 2);
      zctx.fill();
      zctx.stroke();
      zctx.fillStyle = '#713f12';
      zctx.font = '800 13px "JetBrains Mono", monospace';
      zctx.textAlign = 'center';
      zctx.textBaseline = 'middle';
      zctx.fillText('5', 0, 1);
    } else if (b.kind === 'washer') {
      zctx.fillStyle = '#f8fafc';
      zctx.strokeStyle = '#94a3b8';
      zctx.lineWidth = 2;
      zctx.beginPath();
      zctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 8);
      zctx.fill();
      zctx.stroke();
      zctx.fillStyle = '#cbd5e1';
      zctx.fillRect(-b.w / 2 + 2, -b.h / 2 + 2, b.w - 4, 14);
      zctx.fillStyle = '#0ea5e9';
      zctx.beginPath();
      zctx.arc(0, 8, 17, 0, Math.PI * 2);
      zctx.fill();
      zctx.fillStyle = '#e0f2fe';
      zctx.beginPath();
      zctx.arc(-5, 3, 5, 0, Math.PI * 2);
      zctx.fill();
      zctx.fillStyle = '#0f172a';
      zctx.font = '800 8px monospace';
      zctx.textAlign = 'center';
      zctx.fillText('STARWASH', 0, -b.h / 2 + 11);
    } else if (b.kind === 'cubesat') {
      zctx.fillStyle = '#2563eb';
      zctx.fillRect(-40, -10, 22, 20);
      zctx.fillRect(18, -10, 22, 20);
      zctx.fillStyle = '#e2e8f0';
      zctx.strokeStyle = '#fbbf24';
      zctx.lineWidth = 2;
      zctx.fillRect(-18, -18, 36, 36);
      zctx.strokeRect(-18, -18, 36, 36);
      zctx.fillStyle = '#0f172a';
      zctx.font = '800 8px monospace';
      zctx.textAlign = 'center';
      zctx.textBaseline = 'middle';
      zctx.fillText('OpTA', 0, 0);
    } else if (b.kind === 'tony') {
      zctx.fillStyle = '#10b981';
      zctx.strokeStyle = '#a7f3d0';
      zctx.lineWidth = 1.6;
      zctx.beginPath();
      zctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 5);
      zctx.fill();
      zctx.stroke();
      zctx.fillStyle = '#fde047';
      zctx.fillRect(-b.w / 2 + 2, -b.h / 2 + 2, b.w - 4, 8);
      zctx.save();
      zctx.rotate(-Math.PI / 2);
      zctx.fillStyle = '#064e3b';
      zctx.font = '800 9px monospace';
      zctx.textAlign = 'center';
      zctx.textBaseline = 'middle';
      zctx.fillText('EL TONY', 0, 0);
      zctx.restore();
    }

    zctx.restore();
  }

  function drawPit() {
    // Flight deck starry backdrop
    const grad = zctx.createLinearGradient(0, 0, 0, ZH);
    grad.addColorStop(0, '#070c18');
    grad.addColorStop(1, '#101d35');
    zctx.fillStyle = grad;
    zctx.fillRect(0, 0, ZW, ZH);

    // Subtle bulkhead rings
    zctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
    zctx.lineWidth = 2;
    zctx.beginPath();
    zctx.arc(ZW / 2, ZH / 2, 220, 0, Math.PI * 2);
    zctx.stroke();
    zctx.beginPath();
    zctx.arc(ZW / 2, ZH / 2, 130, 0, Math.PI * 2);
    zctx.stroke();

    // Stars
    zctx.fillStyle = 'rgba(226, 232, 240, 0.5)';
    for (const s of bgStars) {
      zctx.fillRect(s.x, s.y, s.r, s.r);
    }

    // Watermark label inside module
    zctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    zctx.font = '800 32px "Space Grotesk", sans-serif';
    zctx.textAlign = 'center';
    zctx.textBaseline = 'middle';
    zctx.fillText(`COHORT 01 · ${formatCHF(totalCHF)}`, ZW / 2, ZH / 2);

    // Floor pad
    zctx.fillStyle = 'rgba(34, 211, 238, 0.12)';
    zctx.fillRect(0, ZH - 6, ZW, 6);

    for (const b of bodies) drawPitBody(b);
  }

  // =========================================================
  // SUBMODE 2: STACK THE BAG -> LAUNCH THE ROCKET!
  // =========================================================
  const sCanvas = container.querySelector('#stack-canvas');
  const sctx = sCanvas.getContext('2d');
  const SW = sCanvas.width;
  const SH = sCanvas.height;

  const stBricksEl = container.querySelector('#st-bricks');
  const stComboEl = container.querySelector('#st-combo');
  const stAltLabel = container.querySelector('#st-alt-label');
  const stAltEl = container.querySelector('#st-alt');
  const stBestEl = container.querySelector('#st-best');
  const btnDrop = container.querySelector('#btn-stack-drop');
  const btnLaunch = container.querySelector('#btn-stack-launch');
  const btnReset = container.querySelector('#btn-stack-reset');
  const summaryEl = container.querySelector('#launch-summary');
  const msItems = Array.from(container.querySelectorAll('.milestone-item'));

  let bestAltKm = Number(localStorage.getItem(ROCKET_BEST_KEY) || '0') || 0;
  stBestEl.textContent = formatAltitude(bestAltKm);

  const MAX_BRICKS = 15;
  const BRICK_H = 26;
  const PAD_Y = SH - 56;

  let stackGame = null;

  function computeProjectedAltitude(bricksCount, perfectTotal) {
    // Base fuel from real cohort CHF (13,000 CHF => ~18 km baseline) + dramatic scaling with bricks & combos!
    const baseKm = (totalCHF / 1000) * 1.4;
    const stackFactor = Math.pow(1.92, bricksCount);
    const comboBonus = 1 + perfectTotal * 0.45;
    return Math.min(480000, baseKm * stackFactor * comboBonus);
  }

  function resetStackGame() {
    stackGame = {
      phase: 'stacking', // 'stacking' | 'ready' | 'countdown' | 'launching' | 'done'
      stack: [
        { x: SW / 2 - 90, w: 180, y: PAD_Y, label: 'LAUNCHPAD' },
      ],
      active: {
        x: 120,
        w: 170,
        dir: 1,
        speed: 175,
        label: wins[0]?.project || 'Zodipol',
      },
      trimmed: [],
      particles: [],
      perfectCount: 0,
      combo: 0,
      camY: 0,
      targetCamY: 0,
      feedback: '',
      feedbackTimer: 0,
      countdown: 3.0,
      rocketY: 0,
      altKm: 0,
      peakAltKm: 0,
      shake: 0,
      stars: Array.from({ length: 70 }, (_, i) => ({
        x: (i * 89) % SW,
        y: (i * 53) % SH,
        r: (i % 3 === 0 ? 2 : 1),
      })),
    };
    summaryEl.hidden = true;
    btnDrop.disabled = false;
    btnLaunch.disabled = true;
    stAltLabel.textContent = 'Projected Alt';
    updateStackTelemetry();
  }

  function updateStackTelemetry() {
    const count = stackGame.stack.length - 1;
    stBricksEl.textContent = `${count} / ${MAX_BRICKS}`;
    stComboEl.textContent = `${stackGame.combo}x`;
    const isFlying = stackGame.phase === 'launching' || stackGame.phase === 'done';
    const shownAlt = isFlying
      ? stackGame.altKm
      : computeProjectedAltitude(count, stackGame.perfectCount);
    stAltEl.textContent = formatAltitude(shownAlt);

    msItems.forEach((el, idx) => {
      el.classList.toggle('is-reached', shownAlt >= MILESTONES[idx].km);
    });
  }

  function dropBrick() {
    if (!stackGame || stackGame.phase !== 'stacking') return;
    const prev = stackGame.stack[stackGame.stack.length - 1];
    const cur = stackGame.active;

    const overlapLeft = Math.max(prev.x, cur.x);
    const overlapRight = Math.min(prev.x + prev.w, cur.x + cur.w);
    const overlapW = overlapRight - overlapLeft;

    if (overlapW <= 6) {
      // Missed completely — rocket can still launch from existing stack!
      stackGame.trimmed.push({
        x: cur.x,
        y: prev.y - BRICK_H,
        w: cur.w,
        vx: cur.dir * 80,
        vy: -40,
        angle: 0,
        va: cur.dir * 3.5,
      });
      stackGame.feedback = 'MISS! Ready to launch!';
      stackGame.feedbackTimer = 1.4;
      audio.bonk();
      btnDrop.disabled = true;
      if (stackGame.stack.length - 1 >= 1) {
        stackGame.phase = 'ready';
        btnLaunch.disabled = false;
      } else {
        stackGame.phase = 'ready';
        btnLaunch.disabled = false;
      }
      updateStackTelemetry();
      return;
    }

    const dx = Math.abs(cur.x - prev.x);
    let nextX = overlapLeft;
    let nextW = overlapW;

    if (dx <= 7) {
      // PERFECT SNAP!
      nextX = prev.x;
      nextW = Math.min(180, prev.w + (stackGame.combo >= 1 ? 6 : 0));
      stackGame.combo += 1;
      stackGame.perfectCount += 1;
      stackGame.feedback = `PERFECT! ${stackGame.combo}x`;
      stackGame.feedbackTimer = 1.1;
      audio.perfect();
      for (let i = 0; i < 16; i += 1) {
        stackGame.particles.push({
          x: nextX + nextW / 2,
          y: prev.y - BRICK_H,
          vx: (Math.random() - 0.5) * 200,
          vy: -60 - Math.random() * 140,
          life: 0.7,
          color: i % 2 === 0 ? '#fde047' : '#38bdf8',
          kind: 'spark',
        });
      }
    } else {
      stackGame.combo = 0;
      const trimLeft = cur.x < prev.x;
      const trimW = cur.w - overlapW;
      stackGame.trimmed.push({
        x: trimLeft ? cur.x : overlapRight,
        y: prev.y - BRICK_H,
        w: trimW,
        vx: (trimLeft ? -1 : 1) * 90,
        vy: -30,
        angle: 0,
        va: (trimLeft ? -1 : 1) * 3.8,
      });
      stackGame.feedback = '+1,000 CHF';
      stackGame.feedbackTimer = 0.7;
      audio.thud();
    }

    const winLabel = wins[(stackGame.stack.length - 1) % wins.length]?.project || 'COHORT';
    stackGame.stack.push({
      x: nextX,
      w: nextW,
      y: prev.y - BRICK_H,
      label: winLabel,
    });

    const stackedCount = stackGame.stack.length - 1;
    btnLaunch.disabled = stackedCount < 1;

    // Pan camera smoothly upward
    const desiredTop = PAD_Y - 190;
    if (prev.y - BRICK_H < desiredTop) {
      stackGame.targetCamY = desiredTop - (prev.y - BRICK_H);
    }

    if (stackedCount >= MAX_BRICKS) {
      stackGame.phase = 'ready';
      btnDrop.disabled = true;
      stackGame.feedback = 'MAX STACK! IGNITE!';
      stackGame.feedbackTimer = 2.0;
      audio.chaChing();
    } else {
      const nextLabel = wins[stackedCount % wins.length]?.project || 'COHORT';
      stackGame.active = {
        x: stackedCount % 2 === 0 ? 40 : SW - nextW - 40,
        w: nextW,
        dir: stackedCount % 2 === 0 ? 1 : -1,
        speed: Math.min(360, 175 + stackedCount * 15),
        label: nextLabel,
      };
    }

    updateStackTelemetry();
  }

  function startLaunchSequence() {
    if (!stackGame) return;
    if (stackGame.phase !== 'stacking' && stackGame.phase !== 'ready') return;
    const count = stackGame.stack.length - 1;
    stackGame.phase = 'countdown';
    stackGame.countdown = 2.6;
    stackGame.peakAltKm = computeProjectedAltitude(count, stackGame.perfectCount);
    stackGame.altKm = 0;
    stackGame.rocketY = 0;
    btnDrop.disabled = true;
    btnLaunch.disabled = true;
    stAltLabel.textContent = 'Live Altitude';
    audio.coin();
  }

  btnDrop.addEventListener('click', dropBrick);
  btnLaunch.addEventListener('click', startLaunchSequence);
  btnReset.addEventListener('click', () => {
    resetStackGame();
    audio.coin();
  });

  sCanvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (stackGame.phase === 'stacking') {
      dropBrick();
    } else if (stackGame.phase === 'ready') {
      startLaunchSequence();
    } else if (stackGame.phase === 'done') {
      resetStackGame();
    }
  });

  function onKeyDown(e) {
    if (!tabActive || submode !== 'stack') return;
    if (e.code === 'Space' && !e.repeat) {
      const tag = document.activeElement?.tagName;
      if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'A') return;
      e.preventDefault();
      if (stackGame.phase === 'stacking') dropBrick();
      else if (stackGame.phase === 'ready') startLaunchSequence();
    }
  }
  window.addEventListener('keydown', onKeyDown);

  resetStackGame();

  function updateAndDrawStack(dt) {
    const sg = stackGame;
    sg.camY += (sg.targetCamY - sg.camY) * Math.min(1, dt * 6);
    if (sg.feedbackTimer > 0) sg.feedbackTimer -= dt;
    if (sg.shake > 0) sg.shake = Math.max(0, sg.shake - dt * 16);

    if (sg.phase === 'stacking') {
      const a = sg.active;
      a.x += a.dir * a.speed * dt;
      if (a.x < 16) {
        a.x = 16;
        a.dir = 1;
      } else if (a.x + a.w > SW - 16) {
        a.x = SW - 16 - a.w;
        a.dir = -1;
      }
    } else if (sg.phase === 'countdown') {
      const prevCeil = Math.ceil(sg.countdown);
      sg.countdown -= dt;
      const nextCeil = Math.ceil(sg.countdown);
      if (nextCeil !== prevCeil && nextCeil > 0) audio.coin();
      sg.shake = 2.5 + (2.6 - sg.countdown) * 1.5;
      // pre-launch steam
      const top = sg.stack[sg.stack.length - 1];
      sg.particles.push({
        x: top.x + top.w / 2 + (Math.random() - 0.5) * 40,
        y: top.y + 4,
        vx: (Math.random() - 0.5) * 90,
        vy: 30 + Math.random() * 50,
        life: 0.45,
        color: '#e2e8f0',
        kind: 'smoke',
      });
      if (sg.countdown <= 0) {
        sg.phase = 'launching';
        audio.launch();
        const rect = sCanvas.getBoundingClientRect();
        rain.burst(46, rect.left + rect.width / 2, rect.top + rect.height * 0.55);
      }
    } else if (sg.phase === 'launching') {
      sg.rocketY += (240 + sg.rocketY * 1.15) * dt;
      sg.shake = 5;
      const progress = Math.min(1, sg.rocketY / 1100);
      const eased = Math.pow(progress, 2.2);
      sg.altKm = sg.peakAltKm * eased;
      updateStackTelemetry();

      // Cash & flame exhaust!
      const top = sg.stack[sg.stack.length - 1];
      const rx = top.x + top.w / 2;
      const ry = top.y - 2;
      for (let i = 0; i < 3; i += 1) {
        sg.particles.push({
          x: rx + (Math.random() - 0.5) * 26,
          y: ry + 8,
          vx: (Math.random() - 0.5) * 120,
          vy: 140 + Math.random() * 200,
          life: 0.65,
          color: i === 0 ? '#fde047' : i === 1 ? '#fb923c' : '#a78bfa',
          kind: Math.random() < 0.35 ? 'coin' : 'flame',
        });
      }

      if (sg.rocketY >= 1100) {
        sg.phase = 'done';
        sg.altKm = sg.peakAltKm;
        if (sg.peakAltKm > bestAltKm) {
          bestAltKm = sg.peakAltKm;
          localStorage.setItem(ROCKET_BEST_KEY, String(bestAltKm));
          stBestEl.textContent = formatAltitude(bestAltKm);
        }
        const highest = [...MILESTONES].reverse().find((m) => sg.peakAltKm >= m.km);
        summaryEl.innerHTML = `
          <strong>🚀 Mission Complete!</strong><br/>
          Peak altitude: <strong>${formatAltitude(sg.peakAltKm)}</strong><br/>
          Milestone cleared: <strong>${highest ? highest.name : 'ETH Lawn'}</strong><br/>
          Fuel used: ${formatCHF(totalCHF)} base + ${sg.stack.length - 1} stacked bricks (${sg.perfectCount} perfect).
        `;
        summaryEl.hidden = false;
        audio.chaChing();
        updateStackTelemetry();
      }
    }

    // Update trimmed bricks
    for (let i = sg.trimmed.length - 1; i >= 0; i -= 1) {
      const tr = sg.trimmed[i];
      tr.vy += 580 * dt;
      tr.x += tr.vx * dt;
      tr.y += tr.vy * dt;
      tr.angle += tr.va * dt;
      if (tr.y > SH + 200) sg.trimmed.splice(i, 1);
    }

    // Update particles
    for (let i = sg.particles.length - 1; i >= 0; i -= 1) {
      const p = sg.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) sg.particles.splice(i, 1);
    }

    // ---- DRAW ----
    const altFrac =
      sg.phase === 'launching' || sg.phase === 'done'
        ? Math.min(1, Math.log10(1 + sg.altKm) / 5.5)
        : 0;

    // Atmosphere gradient shifts from twilight blue -> deep space black!
    const bg = sctx.createLinearGradient(0, 0, 0, SH);
    if (altFrac < 0.45) {
      bg.addColorStop(0, '#0c1936');
      bg.addColorStop(1, '#1e3a5f');
    } else {
      bg.addColorStop(0, '#020617');
      bg.addColorStop(1, '#0b1530');
    }
    sctx.fillStyle = bg;
    sctx.fillRect(0, 0, SW, SH);

    // Stars (brighter with altitude, scrolling downward during launch!)
    const starAlpha = 0.25 + altFrac * 0.75;
    sctx.fillStyle = `rgba(248, 250, 252, ${starAlpha.toFixed(2)})`;
    for (const st of sg.stars) {
      const sy = (st.y + sg.rocketY * 0.85) % SH;
      sctx.fillRect(st.x, sy, st.r, st.r);
    }

    // Apply shake + camera
    const shx = (Math.random() - 0.5) * sg.shake * 2;
    const shy = (Math.random() - 0.5) * sg.shake * 2;
    sctx.save();
    const launchCamShift = sg.phase === 'launching' ? sg.rocketY : 0;
    sctx.translate(shx, sg.camY + shy + launchCamShift);

    // Ground / Launchpad
    sctx.fillStyle = '#334155';
    sctx.fillRect(0, PAD_Y + 26, SW, 120);
    sctx.fillStyle = '#fb923c';
    sctx.fillRect(SW / 2 - 110, PAD_Y + 26, 220, 6);

    // Gantry crane arm during stacking
    if (sg.phase === 'stacking') {
      const a = sg.active;
      const top = sg.stack[sg.stack.length - 1];
      const brickY = top.y - BRICK_H;
      sctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      sctx.lineWidth = 2;
      sctx.beginPath();
      sctx.moveTo(a.x + a.w / 2, brickY - 180);
      sctx.lineTo(a.x + a.w / 2, brickY);
      sctx.stroke();

      // Active moving brick
      sctx.fillStyle = '#8b5cf6';
      sctx.strokeStyle = '#fef08a';
      sctx.lineWidth = 2;
      sctx.beginPath();
      sctx.roundRect(a.x, brickY, a.w, BRICK_H - 2, 4);
      sctx.fill();
      sctx.stroke();
      sctx.fillStyle = '#f5f3ff';
      sctx.font = '800 10px "JetBrains Mono", monospace';
      sctx.textAlign = 'center';
      sctx.textBaseline = 'middle';
      sctx.fillText(`1000 CHF · ${a.label}`, a.x + a.w / 2, brickY + (BRICK_H - 2) / 2);
    }

    // Stacked tower
    for (let i = 0; i < sg.stack.length; i += 1) {
      const b = sg.stack[i];
      if (i === 0) {
        sctx.fillStyle = '#475569';
        sctx.strokeStyle = '#94a3b8';
        sctx.lineWidth = 2;
        sctx.fillRect(b.x, b.y, b.w, BRICK_H);
        sctx.strokeRect(b.x, b.y, b.w, BRICK_H);
        sctx.fillStyle = '#e2e8f0';
        sctx.font = '800 10px "JetBrains Mono", monospace';
        sctx.textAlign = 'center';
        sctx.textBaseline = 'middle';
        sctx.fillText('ETH SPACE PAD', b.x + b.w / 2, b.y + BRICK_H / 2);
      } else {
        sctx.fillStyle = i % 2 === 0 ? '#6d28d9' : '#7c3aed';
        sctx.strokeStyle = '#ddd6fe';
        sctx.lineWidth = 1.5;
        sctx.beginPath();
        sctx.roundRect(b.x, b.y, b.w, BRICK_H - 2, 4);
        sctx.fill();
        sctx.stroke();
        sctx.fillStyle = '#f5f3ff';
        sctx.font = '700 9px "JetBrains Mono", monospace';
        sctx.textAlign = 'center';
        sctx.textBaseline = 'middle';
        if (b.w > 46) {
          sctx.fillText(b.w > 110 ? `1000 · ${b.label}` : '1k', b.x + b.w / 2, b.y + (BRICK_H - 2) / 2);
        }
      }
    }

    // ETH Cohort 01 Rocket clamped on top of stack!
    const topBrick = sg.stack[sg.stack.length - 1];
    const rx = topBrick.x + topBrick.w / 2;
    const ry = topBrick.y;
    // Rocket body
    sctx.fillStyle = '#f8fafc';
    sctx.beginPath();
    sctx.roundRect(rx - 18, ry - 68, 36, 66, 8);
    sctx.fill();
    // Nosecone
    sctx.fillStyle = '#ef4444';
    sctx.beginPath();
    sctx.moveTo(rx - 18, ry - 62);
    sctx.lineTo(rx, ry - 94);
    sctx.lineTo(rx + 18, ry - 62);
    sctx.closePath();
    sctx.fill();
    // Window & stripe
    sctx.fillStyle = '#38bdf8';
    sctx.strokeStyle = '#0f172a';
    sctx.lineWidth = 2;
    sctx.beginPath();
    sctx.arc(rx, ry - 44, 7, 0, Math.PI * 2);
    sctx.fill();
    sctx.stroke();
    sctx.fillStyle = '#0f172a';
    sctx.font = '800 8px monospace';
    sctx.textAlign = 'center';
    sctx.fillText('ETH-01', rx, ry - 22);
    // Fins
    sctx.fillStyle = '#ef4444';
    sctx.beginPath();
    sctx.moveTo(rx - 18, ry - 22);
    sctx.lineTo(rx - 30, ry - 2);
    sctx.lineTo(rx - 18, ry - 2);
    sctx.closePath();
    sctx.fill();
    sctx.beginPath();
    sctx.moveTo(rx + 18, ry - 22);
    sctx.lineTo(rx + 30, ry - 2);
    sctx.lineTo(rx + 18, ry - 2);
    sctx.closePath();
    sctx.fill();

    // Flame during launch
    if (sg.phase === 'launching') {
      const fl = 28 + Math.random() * 26;
      sctx.fillStyle = '#fb923c';
      sctx.beginPath();
      sctx.moveTo(rx - 14, ry - 1);
      sctx.lineTo(rx, ry + fl);
      sctx.lineTo(rx + 14, ry - 1);
      sctx.closePath();
      sctx.fill();
      sctx.fillStyle = '#fef08a';
      sctx.beginPath();
      sctx.moveTo(rx - 7, ry - 1);
      sctx.lineTo(rx, ry + fl * 0.65);
      sctx.lineTo(rx + 7, ry - 1);
      sctx.closePath();
      sctx.fill();
    }

    // Trimmed falling pieces
    for (const tr of sg.trimmed) {
      sctx.save();
      sctx.translate(tr.x + tr.w / 2, tr.y + BRICK_H / 2);
      sctx.rotate(tr.angle);
      sctx.fillStyle = 'rgba(139, 92, 246, 0.72)';
      sctx.fillRect(-tr.w / 2, -BRICK_H / 2, tr.w, BRICK_H - 2);
      sctx.restore();
    }

    // Particles
    for (const p of sg.particles) {
      sctx.save();
      sctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
      if (p.kind === 'coin') {
        sctx.fillStyle = '#eab308';
        sctx.beginPath();
        sctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        sctx.fill();
      } else {
        sctx.fillStyle = p.color;
        sctx.beginPath();
        sctx.arc(p.x, p.y, p.kind === 'smoke' ? 8 : 4, 0, Math.PI * 2);
        sctx.fill();
      }
      sctx.restore();
    }

    sctx.restore();

    // HUD overlays (screen-space)
    if (sg.feedbackTimer > 0 && sg.feedback) {
      sctx.save();
      sctx.fillStyle = '#fde047';
      sctx.font = '800 22px "Bungee", "Space Grotesk", sans-serif';
      sctx.textAlign = 'center';
      sctx.fillText(sg.feedback, SW / 2, 54);
      sctx.restore();
    }

    if (sg.phase === 'countdown') {
      sctx.save();
      sctx.fillStyle = 'rgba(2, 6, 23, 0.4)';
      sctx.fillRect(0, 0, SW, SH);
      sctx.fillStyle = '#fb923c';
      sctx.font = '800 72px "JetBrains Mono", monospace';
      sctx.textAlign = 'center';
      sctx.textBaseline = 'middle';
      sctx.fillText(`T-${Math.max(1, Math.ceil(sg.countdown))}`, SW / 2, SH / 2 - 10);
      sctx.restore();
    }

    if (sg.phase === 'launching') {
      sctx.fillStyle = 'rgba(2, 6, 23, 0.65)';
      sctx.beginPath();
      sctx.roundRect(14, 14, 186, 46, 10);
      sctx.fill();
      sctx.fillStyle = '#22d3ee';
      sctx.font = '700 10px "JetBrains Mono", monospace';
      sctx.textAlign = 'left';
      sctx.fillText('LIVE ALTITUDE', 26, 30);
      sctx.fillStyle = '#fde047';
      sctx.font = '800 18px "JetBrains Mono", monospace';
      sctx.fillText(formatAltitude(sg.altKm), 26, 50);
    }

    if (sg.phase === 'done') {
      sctx.fillStyle = 'rgba(2, 6, 23, 0.7)';
      sctx.beginPath();
      sctx.roundRect(SW / 2 - 165, SH / 2 - 58, 330, 116, 14);
      sctx.fill();
      sctx.strokeStyle = '#fbbf24';
      sctx.lineWidth = 2;
      sctx.stroke();
      sctx.fillStyle = '#fbbf24';
      sctx.font = '800 20px "JetBrains Mono", monospace';
      sctx.textAlign = 'center';
      sctx.fillText('LIFTOFF SUCCESS!', SW / 2, SH / 2 - 22);
      sctx.fillStyle = '#f8fafc';
      sctx.font = '800 28px "JetBrains Mono", monospace';
      sctx.fillText(formatAltitude(sg.peakAltKm), SW / 2, SH / 2 + 12);
      sctx.fillStyle = '#7dd3fc';
      sctx.font = '700 12px "Space Grotesk", sans-serif';
      sctx.fillText('Tap canvas or Reset to fly higher', SW / 2, SH / 2 + 40);
    }
  }

  function loop(ts) {
    if (!tabActive) {
      rafId = null;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    if (submode === 'pit') {
      stepPhysics(dt);
      drawPit();
    } else {
      updateAndDrawStack(dt);
    }

    rafId = requestAnimationFrame(loop);
  }

  function onActivate() {
    tabActive = true;
    rain.setAmbientRate(submode === 'pit' ? 0.6 : 1.0);
    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    }
  }

  function onDeactivate() {
    tabActive = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  return { onActivate, onDeactivate };
}
