// ============================================
// LOCUS — Personal Gravity Field Manager
// Post-Gravity Era Daily Life App (Est. 2089)
// ============================================

(function () {
  "use strict";

  // --- State ---
  const state = {
    intensity: 9.81,
    direction: "down",
    radius: 2.0,
    recording: false,
    activeSection: "dashboard",
  };

  // --- Particle Background ---
  function initParticles() {
    const c = document.getElementById("particle-canvas");
    const ctx = c.getContext("2d");
    let w, h, particles = [];
    function resize() { w = c.width = window.innerWidth; h = c.height = window.innerHeight; }
    resize(); window.addEventListener("resize", resize);
    for (let i = 0; i < 80; i++) {
      particles.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: Math.random() * 2 + 0.5, o: Math.random() * 0.4 + 0.1 });
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(124,106,255,${p.o})`; ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  // --- Gravity Visualizer ---
  function initGravityViz() {
    const c = document.getElementById("gravity-viz");
    if (!c) return;
    const ctx = c.getContext("2d");
    const W = c.width, H = c.height, cx = W / 2, cy = H / 2;
    let angle = 0, fieldLines = [];
    for (let i = 0; i < 12; i++) fieldLines.push({ a: (Math.PI * 2 / 12) * i, phase: Math.random() * Math.PI * 2 });

    function dirAngle() {
      const m = { down: Math.PI / 2, up: -Math.PI / 2, left: Math.PI, right: 0, forward: Math.PI / 4, zero: null };
      return m[state.direction];
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const da = dirAngle();
      angle += 0.008;

      // Grid
      ctx.strokeStyle = "rgba(124,106,255,0.06)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Radius ring
      const rPx = (state.radius / 10) * (W / 2 - 20);
      ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(124,106,255,0.2)"; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);

      // Field lines
      if (da !== null) {
        fieldLines.forEach(fl => {
          const t = angle + fl.phase;
          for (let d = 20; d < rPx; d += 8) {
            const x = cx + Math.cos(fl.a) * d;
            const y = cy + Math.sin(fl.a) * d;
            const pull = (state.intensity / 25);
            const ox = Math.cos(da) * pull * Math.sin(t + d * 0.05) * 15;
            const oy = Math.sin(da) * pull * Math.sin(t + d * 0.05) * 15;
            const alpha = (1 - d / rPx) * 0.5 * pull;
            ctx.beginPath(); ctx.arc(x + ox, y + oy, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0,229,160,${alpha})`; ctx.fill();
          }
        });

        // Arrow
        const arrowLen = 50 * (state.intensity / 9.81);
        const ax = cx + Math.cos(da) * arrowLen;
        const ay = cy + Math.sin(da) * arrowLen;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ax, ay);
        ctx.strokeStyle = "rgba(124,106,255,0.8)"; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.arc(ax, ay, 6, 0, Math.PI * 2);
        ctx.fillStyle = "#7c6aff"; ctx.fill();
        ctx.beginPath(); ctx.arc(ax, ay, 10, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(124,106,255,0.3)"; ctx.lineWidth = 1; ctx.stroke();
      }

      // Center orb
      const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, 30);
      grd.addColorStop(0, da === null ? "rgba(255,110,199,0.6)" : "rgba(124,106,255,0.6)");
      grd.addColorStop(1, "transparent");
      ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2);
      ctx.fillStyle = grd; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = da === null ? "#ff6ec7" : "#7c6aff"; ctx.fill();

      // Orbiting particles
      for (let i = 0; i < 5; i++) {
        const oa = angle * (1.5 + i * 0.3) + (Math.PI * 2 / 5) * i;
        const od = 40 + i * 12;
        const ox = cx + Math.cos(oa) * od, oy = cy + Math.sin(oa) * od;
        ctx.beginPath(); ctx.arc(ox, oy, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,229,160,${0.6 - i * 0.1})`; ctx.fill();
      }

      // Zero-G indicator
      if (da === null) {
        ctx.font = "600 14px 'Space Grotesk'"; ctx.fillStyle = "#ff6ec7"; ctx.textAlign = "center";
        ctx.fillText("ZERO-G", cx, cy + 55);
        for (let i = 0; i < 20; i++) {
          const fa = Math.random() * Math.PI * 2;
          const fd = Math.random() * rPx;
          ctx.beginPath(); ctx.arc(cx + Math.cos(fa) * fd, cy + Math.sin(fa) * fd, 1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,110,199,${Math.random() * 0.3})`; ctx.fill();
        }
      }

      requestAnimationFrame(draw);
    }
    draw();
  }

  // --- Sync Visualizer ---
  function initSyncViz() {
    const c = document.getElementById("sync-viz");
    if (!c) return;
    const ctx = c.getContext("2d");
    const W = c.width, H = c.height;
    let t = 0;
    function draw() {
      ctx.clearRect(0, 0, W, H);
      t += 0.02;
      const x1 = W * 0.3, y1 = H / 2, x2 = W * 0.7, y2 = H / 2;

      // Connection beam
      for (let i = 0; i < 30; i++) {
        const frac = i / 30;
        const x = x1 + (x2 - x1) * frac;
        const y = y1 + Math.sin(t * 3 + frac * Math.PI * 4) * 20 * (1 - Math.abs(frac - 0.5) * 2);
        const alpha = 0.15 + Math.sin(t + frac * 10) * 0.1;
        ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,229,160,${alpha})`; ctx.fill();
      }

      // Wave lines
      ctx.beginPath();
      for (let x = x1; x <= x2; x += 2) {
        const frac = (x - x1) / (x2 - x1);
        const y = y1 + Math.sin(t * 2 + frac * Math.PI * 6) * 15;
        x === x1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(124,106,255,0.3)"; ctx.lineWidth = 1.5; ctx.stroke();

      // Person 1 - You
      const g1 = ctx.createRadialGradient(x1, y1, 0, x1, y1, 40);
      g1.addColorStop(0, "rgba(124,106,255,0.4)"); g1.addColorStop(1, "transparent");
      ctx.beginPath(); ctx.arc(x1, y1, 40, 0, Math.PI * 2); ctx.fillStyle = g1; ctx.fill();
      ctx.beginPath(); ctx.arc(x1, y1, 18, 0, Math.PI * 2); ctx.fillStyle = "#7c6aff"; ctx.fill();
      ctx.font = "600 11px 'Outfit'"; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText("YOU", x1, y1 + 4);

      // Person 2 - Maya
      const g2 = ctx.createRadialGradient(x2, y2, 0, x2, y2, 40);
      g2.addColorStop(0, "rgba(0,229,160,0.4)"); g2.addColorStop(1, "transparent");
      ctx.beginPath(); ctx.arc(x2, y2, 40, 0, Math.PI * 2); ctx.fillStyle = g2; ctx.fill();
      ctx.beginPath(); ctx.arc(x2, y2, 18, 0, Math.PI * 2); ctx.fillStyle = "#00e5a0"; ctx.fill();
      ctx.font = "600 11px 'Outfit'"; ctx.fillStyle = "#06050e"; ctx.fillText("MAYA", x2, y2 + 4);

      // Labels
      ctx.font = "500 10px 'Space Grotesk'"; ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.textAlign = "center";
      ctx.fillText("Sector 12, Earth", x1, y1 + 60);
      ctx.fillText("Tranquility Base, Luna", x2, y2 + 60);
      ctx.fillText("Gravity fields synchronized — 12ms latency", W / 2, H - 20);

      // Sync rings
      const r1 = 30 + Math.sin(t * 1.5) * 8;
      ctx.beginPath(); ctx.arc(x1, y1, r1, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(124,106,255,0.15)"; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(x2, y2, r1, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0,229,160,0.15)"; ctx.stroke();

      requestAnimationFrame(draw);
    }
    draw();
  }

  // --- Navigation ---
  function initNav() {
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const sec = btn.dataset.section;
        document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
        document.getElementById("section-" + sec).classList.add("active");
        state.activeSection = sec;
        if (sec === "driftsync") initSyncViz();
      });
    });
  }

  // --- Controls ---
  function initControls() {
    const intSlider = document.getElementById("intensity-slider");
    const intDisplay = document.getElementById("intensity-display");
    const radSlider = document.getElementById("radius-slider");
    const radDisplay = document.getElementById("radius-display");

    intSlider?.addEventListener("input", () => {
      state.intensity = parseFloat(intSlider.value);
      intDisplay.textContent = state.intensity.toFixed(2) + " m/s²";
      document.getElementById("stat-intensity").textContent = state.intensity.toFixed(2) + " m/s²";
    });
    radSlider?.addEventListener("input", () => {
      state.radius = parseFloat(radSlider.value);
      radDisplay.textContent = state.radius.toFixed(1) + "m bubble";
    });

    document.querySelectorAll(".dir-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".dir-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.direction = btn.dataset.dir;
        const labels = { down: "↓ Standard", up: "↑ Inverted", left: "← Wall-Walk", right: "→ Wall-Walk", forward: "⊙ Ceiling", zero: "∅ Zero-G" };
        document.getElementById("stat-direction").textContent = labels[state.direction] || "";
      });
    });

    document.getElementById("btn-apply-field")?.addEventListener("click", () => {
      showToast("Gravity field updated: " + state.intensity.toFixed(1) + " m/s² " + state.direction, "success");
    });

    // Toggle groups
    document.querySelectorAll(".toggle-group").forEach(group => {
      group.querySelectorAll(".toggle-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          group.querySelectorAll(".toggle-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
        });
      });
    });

    // Store tabs
    document.querySelectorAll(".store-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".store-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
      });
    });
  }

  // --- Schedule ---
  function initSchedule() {
    const schedule = [
      { time: "06:00–07:00", name: "Wake Float", detail: "0.05G drift — gentle micro-gravity wake up", color: "#7c6aff", left: 0, width: 4.17 },
      { time: "07:00–07:30", name: "Morning Anchor", detail: "1.0G ↓ — standard gravity for hygiene & breakfast", color: "#00e5a0", left: 4.17, width: 2.08 },
      { time: "07:30–08:00", name: "Transit Corridor", detail: "0.3G — low-G commute through drift tube", color: "#64b5f6", left: 6.25, width: 2.08 },
      { time: "08:00–12:00", name: "Work Mode", detail: "0.6G ↓ — optimized cognitive gravity (studies show 0.6G improves focus 23%)", color: "#9d8aff", left: 8.33, width: 16.67 },
      { time: "12:00–13:00", name: "Lunch Zero", detail: "0.0G — zero-G dining experience", color: "#ff6ec7", left: 25, width: 4.17 },
      { time: "13:00–17:00", name: "Afternoon Flex", detail: "Variable 0.4-0.8G — adaptive gravity based on activity", color: "#ffb74d", left: 29.17, width: 16.67 },
      { time: "17:00–18:00", name: "Exercise G-Max", detail: "2.5G — high-gravity workout for bone density", color: "#ff4d6a", left: 45.83, width: 4.17 },
      { time: "18:00–22:00", name: "Evening Comfort", detail: "0.8G ↓ — relaxed gravity for family time", color: "#00e5a0", left: 50, width: 16.67 },
      { time: "22:00–06:00", name: "Sleep Drift", detail: "0.02G omnidirectional — deep sleep micro-drift", color: "#7c6aff", left: 66.67, width: 33.33 },
    ];

    const timeline = document.getElementById("schedule-timeline");
    const list = document.getElementById("schedule-list");
    if (!timeline || !list) return;

    schedule.forEach(s => {
      const block = document.createElement("div");
      block.className = "timeline-block";
      block.style.cssText = `left:${s.left}%;width:${s.width}%;background:${s.color};`;
      block.title = s.name;
      block.textContent = s.width > 5 ? s.name : "";
      timeline.appendChild(block);

      const item = document.createElement("div");
      item.className = "schedule-item";
      item.innerHTML = `<div class="schedule-time">${s.time}</div><div class="schedule-name">${s.name}</div><div class="schedule-detail">${s.detail}</div>`;
      item.style.borderLeft = `3px solid ${s.color}`;
      list.appendChild(item);
    });
  }

  // --- GravPacks Store ---
  function initGravPacks() {
    const packs = [
      { name: "Lunar Stroll", desc: "Walk like you're on the Moon. 0.16G pure bliss.", price: "Free", rating: "★★★★★", gradient: ["#1a1a2e", "#16213e", "#0f3460"] },
      { name: "Martian Sunrise", desc: "Red planet gravity at 0.38G. Popular for meditation.", price: "◈ 2.50", rating: "★★★★☆", gradient: ["#2d1b00", "#5c2e00", "#8b4513"] },
      { name: "Jupiter Crush", desc: "2.53G beast mode. For extreme fitness enthusiasts.", price: "◈ 4.99", rating: "★★★★★", gradient: ["#1a0a2e", "#2d1b4e", "#4a2c7a"] },
      { name: "ISS Legacy", desc: "Recreation of 2024 International Space Station zero-G. Historical.", price: "◈ 7.99", rating: "★★★★★", gradient: ["#0a1628", "#152238", "#1e3a5f"] },
      { name: "Beyoncé Live '49", desc: "Feel the exact gravity Beyoncé performed in during her iconic 2149 anti-gravity concert.", price: "◈ 14.99", rating: "★★★★★", gradient: ["#2e1a2e", "#4a2040", "#6b2050"] },
      { name: "Ocean Floor", desc: "Simulated deep-ocean pressure at 1.8G with water-drag haptics.", price: "◈ 3.99", rating: "★★★☆☆", gradient: ["#001a1a", "#003333", "#004d4d"] },
      { name: "Toddler Safe", desc: "0.4G child-proof field. Soft landings, slow drifts. Peace of mind.", price: "◈ 1.99", rating: "★★★★★", gradient: ["#1a2e1a", "#2e4a2e", "#3d6b3d"] },
      { name: "Titan Atmosphere", desc: "Saturn's moon. Thick atmosphere + 0.14G = flight-like gliding.", price: "◈ 5.99", rating: "★★★★☆", gradient: ["#2e2a1a", "#4a4020", "#6b5b28"] },
    ];

    const grid = document.getElementById("gravpacks-grid");
    if (!grid) return;
    packs.forEach(p => {
      const card = document.createElement("div");
      card.className = "gravpack-card";
      card.innerHTML = `
        <div class="gravpack-preview" style="background:linear-gradient(135deg,${p.gradient.join(",")})">
          <canvas width="240" height="140"></canvas>
        </div>
        <div class="gravpack-info">
          <div class="gravpack-name">${p.name}</div>
          <div class="gravpack-desc">${p.desc}</div>
          <div class="gravpack-footer">
            <span class="gravpack-price ${p.price === 'Free' ? 'free' : ''}">${p.price}</span>
            <span class="gravpack-rating">${p.rating}</span>
          </div>
        </div>`;
      grid.appendChild(card);

      // Animate preview
      const cv = card.querySelector("canvas");
      const ctx = cv.getContext("2d");
      let t = Math.random() * 100;
      function anim() {
        t += 0.02;
        ctx.clearRect(0, 0, 240, 140);
        for (let i = 0; i < 15; i++) {
          const x = 120 + Math.cos(t + i * 0.8) * (40 + i * 5);
          const y = 70 + Math.sin(t * 0.7 + i) * (20 + i * 3);
          ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${0.15 + Math.sin(t + i) * 0.1})`; ctx.fill();
        }
        requestAnimationFrame(anim);
      }
      anim();

      card.addEventListener("click", () => showToast(`GravPack "${p.name}" — Preview loaded to PGF simulator`, "info"));
    });
  }

  // --- Spatial Memory ---
  function initSpatialMemory() {
    const memories = [
      { name: "Beach Sunset, Bali 2148", detail: "Full 6-axis • 23 min • 0.97G with tidal micro-shifts", color: "#ffb74d" },
      { name: "Zero-G Dance with Maya", detail: "Drift Sync recording • 8 min • 0.0G omnidirectional", color: "#ff6ec7" },
      { name: "Mountain Summit, Olympus Mons", detail: "Mars gravity • 12 min • 0.38G with wind haptics", color: "#ff4d6a" },
      { name: "Childhood Bedroom (Earth, 2135)", detail: "Reconstructed • 1.0G standard • Nostalgic anchor", color: "#7c6aff" },
      { name: "First Spacewalk", detail: "EVA recording • 45 min • 0.0G with suit constraint sim", color: "#64b5f6" },
    ];

    const list = document.getElementById("memory-list");
    if (!list) return;
    memories.forEach(m => {
      const item = document.createElement("div");
      item.className = "memory-item";
      item.innerHTML = `
        <div class="memory-thumb"><canvas width="50" height="50"></canvas></div>
        <div class="memory-info"><div class="memory-name">${m.name}</div><div class="memory-detail">${m.detail}</div></div>
        <button class="memory-play" title="Replay this memory">▶</button>`;
      list.appendChild(item);

      // Thumb animation
      const cv = item.querySelector("canvas");
      const ctx = cv.getContext("2d");
      let t = Math.random() * 100;
      function anim() {
        t += 0.03;
        ctx.clearRect(0, 0, 50, 50);
        const g = ctx.createRadialGradient(25, 25, 0, 25, 25, 25);
        g.addColorStop(0, m.color + "44"); g.addColorStop(1, "transparent");
        ctx.fillStyle = g; ctx.fillRect(0, 0, 50, 50);
        for (let i = 0; i < 5; i++) {
          ctx.beginPath(); ctx.arc(25 + Math.cos(t + i) * 12, 25 + Math.sin(t * 0.8 + i) * 12, 2, 0, Math.PI * 2);
          ctx.fillStyle = m.color + "88"; ctx.fill();
        }
        requestAnimationFrame(anim);
      }
      anim();

      item.querySelector(".memory-play").addEventListener("click", (e) => {
        e.stopPropagation();
        showToast(`Replaying spatial memory: "${m.name}" — Gravity field reconfiguring...`, "success");
      });
    });

    // Recorder
    const recBtn = document.getElementById("btn-record");
    const recStatus = document.querySelector(".recorder-status");
    recBtn?.addEventListener("click", () => {
      state.recording = !state.recording;
      recBtn.classList.toggle("recording", state.recording);
      recBtn.innerHTML = state.recording ? "■" : "<span>●</span>";
      recStatus.textContent = state.recording ? "Recording Gravity Field..." : "Ready to Record";
      if (state.recording) showToast("Spatial Memory recording started — capturing 6-axis gravity data", "info");
      else showToast("Recording saved to Memory Library", "success");
    });
  }

  // --- Drift stat animation ---
  function initDriftAnimation() {
    const el = document.getElementById("stat-drift");
    if (!el) return;
    setInterval(() => {
      const drift = (Math.random() * 0.05).toFixed(3);
      el.textContent = drift + "°";
    }, 2000);
  }

  // --- Toast ---
  function showToast(msg, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }

  // --- Battery drain sim ---
  function initBattery() {
    const fill = document.querySelector(".battery-fill");
    const pct = document.querySelector(".battery-pct");
    let battery = 87;
    setInterval(() => {
      battery = Math.max(5, battery - 0.1 * (state.intensity / 9.81));
      fill.style.width = battery + "%";
      pct.textContent = Math.round(battery) + "%";
      if (battery < 20) fill.style.background = "linear-gradient(90deg, var(--danger), var(--warn))";
    }, 5000);
  }

  // --- Init ---
  document.addEventListener("DOMContentLoaded", () => {
    initParticles();
    initGravityViz();
    initNav();
    initControls();
    initSchedule();
    initGravPacks();
    initSpatialMemory();
    initDriftAnimation();
    initBattery();
  });
})();
