(() => {
  // 1. Theme Toggle (Light mode default)
  const root = document.documentElement;
  const THEME_KEY = 'ph-theme-v2';
  const savedTheme = localStorage.getItem(THEME_KEY);
  root.setAttribute('data-theme', savedTheme === 'dark' ? 'dark' : 'light');
  const themeBtn = document.getElementById('themeToggle');
  themeBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
  });

  // 2. Mobile Menu
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  mobileBtn?.addEventListener('click', () => navLinks?.classList.toggle('open'));
  navLinks?.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => navLinks.classList.remove('open'))
  );

  // 3. Interactive 60fps 3D LiDAR + Distributed Network Hero Canvas
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let mouse = { x: 0.5, y: 0.5 };
    const points = [];
    const COUNT = 84;

    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener('resize', resize);
    resize();

    for (let i = 0; i < COUNT; i++) {
      const ring = 0.18 + Math.random() * 0.72;
      const angle = Math.random() * Math.PI * 2;
      points.push({
        angle,
        ring,
        speed: (0.0012 + Math.random() * 0.0022) * (i % 2 === 0 ? 1 : -1),
        size: 1.4 + Math.random() * 2.1,
      });
    }

    window.addEventListener('pointermove', (e) => {
      mouse.x = e.clientX / Math.max(window.innerWidth, 1);
      mouse.y = e.clientY / Math.max(window.innerHeight, 1);
    });

    let t = 0;
    function draw() {
      t += 0.014;
      ctx.clearRect(0, 0, w, h);
      const isLight = root.getAttribute('data-theme') === 'light';
      const cx = w * 0.72 + (mouse.x - 0.5) * 30;
      const cy = h * 0.48 + (mouse.y - 0.5) * 22;
      const maxR = Math.min(w, h) * 0.46;

      ctx.lineWidth = 1;
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, maxR * (r / 4), maxR * (r / 4) * 0.52, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.12)' : 'rgba(56, 189, 248, 0.09)';
        ctx.stroke();
      }

      const projected = points.map((p) => {
        p.angle += p.speed;
        const rx = Math.cos(p.angle) * maxR * p.ring;
        const ry = Math.sin(p.angle) * maxR * p.ring * 0.52 + Math.sin(t + p.ring * 4) * 10;
        return { x: cx + rx, y: cy + ry, size: p.size };
      });

      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].x - projected[j].x;
          const dy = projected[i].y - projected[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 102) {
            const alpha = (1 - dist / 102) * (isLight ? 0.16 : 0.22);
            ctx.strokeStyle = isLight
              ? `rgba(37, 99, 235, ${alpha.toFixed(3)})`
              : `rgba(99, 102, 241, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(projected[i].x, projected[i].y);
            ctx.lineTo(projected[j].x, projected[j].y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fillStyle = i % 4 === 0
          ? (isLight ? 'rgba(2, 132, 199, 0.65)' : 'rgba(34, 211, 238, 0.85)')
          : (isLight ? 'rgba(79, 70, 229, 0.4)' : 'rgba(59, 130, 246, 0.55)');
        ctx.fill();
      }

      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  // 4. Showreel Video Controls & Chapter Sync
  const video = document.getElementById('showreelVideo');
  const playToggle = document.getElementById('reelPlayToggle');
  const replayBtn = document.getElementById('reelReplay');
  const chapterBtns = Array.from(document.querySelectorAll('.chapter-btn'));

  playToggle?.addEventListener('click', () => {
    if (!video) return;
    if (video.paused) {
      video.play();
      playToggle.textContent = 'Pause';
    } else {
      video.pause();
      playToggle.textContent = 'Play';
    }
  });

  replayBtn?.addEventListener('click', () => {
    if (!video) return;
    video.currentTime = 0;
    video.play();
    if (playToggle) playToggle.textContent = 'Pause';
  });

  chapterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!video) return;
      video.currentTime = parseFloat(btn.dataset.time || '0');
      video.play();
      if (playToggle) playToggle.textContent = 'Pause';
    });
  });

  video?.addEventListener('timeupdate', () => {
    const ct = video.currentTime;
    let activeIdx = 0;
    chapterBtns.forEach((b, idx) => {
      if (ct >= parseFloat(b.dataset.time || '0')) activeIdx = idx;
    });
    chapterBtns.forEach((b, idx) => b.classList.toggle('active', idx === activeIdx));
  });

  // 5. Project Filter Tabs
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      projectCards.forEach((card) => {
        const cats = (card.dataset.category || '').split(' ');
        card.classList.toggle('hidden', f !== 'all' && !cats.includes(f));
      });
    });
  });

  // 6. Technical Case Study Modal (Architecture SVG + Trade-offs)
  const CASES = {
    dfedadp: {
      eyebrow: 'CASE STUDY · FEDERATED ML & DISTRIBUTED FINTECH',
      title: 'DFedADP — Decentralized Federated Fraud Detection',
      html: `
        <div class="arch-hint">Swipe diagram horizontally →</div>
        <div class="arch-box">
          <svg viewBox="0 0 640 160" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="14" y="26" width="145" height="108" rx="10" fill="#111827" stroke="#818CF8" stroke-width="1.5"/>
            <text x="86" y="54" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="12" font-weight="700">Bank Node A (HSBC)</text>
            <text x="86" y="76" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">Local Focal Loss</text>
            <text x="86" y="96" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">Gradient Tracking</text>
            <text x="86" y="116" text-anchor="middle" fill="#38BDF8" font-family="monospace" font-size="10">Spring Boot API</text>

            <rect x="246" y="26" width="148" height="108" rx="10" fill="#111827" stroke="#38BDF8" stroke-width="1.5"/>
            <text x="320" y="54" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="12" font-weight="700">P2PFL Gossip Mesh</text>
            <text x="320" y="76" text-anchor="middle" fill="#38BDF8" font-family="monospace" font-size="10">Cosine Similarity</text>
            <text x="320" y="96" text-anchor="middle" fill="#38BDF8" font-family="monospace" font-size="10">Gompertz Weighting</text>
            <text x="320" y="116" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">No Central Server</text>

            <rect x="480" y="26" width="146" height="108" rx="10" fill="#111827" stroke="#818CF8" stroke-width="1.5"/>
            <text x="553" y="54" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="12" font-weight="700">Bank Node B (OCB)</text>
            <text x="553" y="76" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">Local Focal Loss</text>
            <text x="553" y="96" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">Real-Time Scoring</text>
            <text x="553" y="116" text-anchor="middle" fill="#38BDF8" font-family="monospace" font-size="10">Next.js Dashboard</text>

            <path d="M159 80 H246" stroke="#38BDF8" stroke-width="2" stroke-dasharray="4 3"/>
            <path d="M394 80 H480" stroke="#38BDF8" stroke-width="2" stroke-dasharray="4 3"/>
          </svg>
        </div>
        <div>
          <h4>Engineering Trade-offs</h4>
          <ul>
            <li><strong>Decentralized P2P vs. Central Parameter Server:</strong> Eliminates single point of failure and cross-bank trust bottlenecks, trading higher per-node network overhead (<code>~28.5 MB/node</code>) for fault tolerance and privacy compliance.</li>
            <li><strong>Gompertz Non-Linear Weighting + Cosine Similarity:</strong> Penalizes misaligned neighbor gradients aggressively under pathological Non-IID splits instead of uniform averaging (FedAvg), preventing client drift.</li>
            <li><strong>Local Focal Loss:</strong> Prioritizes hard minority fraud samples (&lt;1% positive rate) to raise fraud Recall (<code>~0.60</code>) while keeping F1 balanced (<code>~0.38</code>).</li>
          </ul>
        </div>
        <div>
          <h4>Verification &amp; Links</h4>
          <p>Source code: <a href="https://github.com/DATN-252" target="_blank" rel="noopener" style="color:var(--cyan);font-weight:600">github.com/DATN-252 ↗</a> · Full Report: <a href="https://tinyurl.com/DFedADP" target="_blank" rel="noopener" style="color:var(--cyan);font-weight:600">tinyurl.com/DFedADP ↗</a></p>
        </div>
      `
    },
    adas: {
      eyebrow: 'CASE STUDY · VINGROUP AI20K DATA-CENTRIC AI',
      title: 'Multi-Sensor ADAS Active Sampling & HITL QA Pipeline',
      html: `
        <div class="arch-hint">Swipe diagram horizontally →</div>
        <div class="arch-box">
          <svg viewBox="0 0 640 150" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="12" y="34" width="136" height="82" rx="10" fill="#111827" stroke="#38BDF8" stroke-width="1.5"/>
            <text x="80" y="64" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="11" font-weight="700">70K BDD100K</text>
            <text x="80" y="84" text-anchor="middle" fill="#38BDF8" font-family="monospace" font-size="10">Active / Coreset</text>
            <text x="80" y="100" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">→ 10K High-Entropy</text>

            <rect x="174" y="34" width="138" height="82" rx="10" fill="#111827" stroke="#818CF8" stroke-width="1.5"/>
            <text x="243" y="64" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="11" font-weight="700">Multi-GPU Train</text>
            <text x="243" y="84" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">YOLO11m · RT-DETRv2</text>
            <text x="243" y="100" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">PointPillars 3D</text>

            <rect x="338" y="34" width="138" height="82" rx="10" fill="#111827" stroke="#38BDF8" stroke-width="1.5"/>
            <text x="407" y="64" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="11" font-weight="700">CVAT HITL QA</text>
            <text x="407" y="84" text-anchor="middle" fill="#38BDF8" font-family="monospace" font-size="10">FastAPI + Postgres</text>
            <text x="407" y="100" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">Hungarian · κ Audit</text>

            <rect x="502" y="34" width="126" height="82" rx="10" fill="#111827" stroke="#10B981" stroke-width="1.5"/>
            <text x="565" y="64" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="11" font-weight="700">Release Gate</text>
            <text x="565" y="84" text-anchor="middle" fill="#10B981" font-family="monospace" font-size="10">DVC · FiftyOne</text>
            <text x="565" y="100" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">SHA256 · PII Audit</text>

            <path d="M148 75 H174 M312 75 H338 M476 75 H502" stroke="#38BDF8" stroke-width="2"/>
          </svg>
        </div>
        <div>
          <h4>Engineering Trade-offs</h4>
          <ul>
            <li><strong>Active/Coreset Selection vs. Full-Dataset Training:</strong> Curating <code>10K</code> high-entropy frames from <code>70K</code> reduces redundant highway frames and class imbalance, accelerating iteration cycles without losing rare edge cases.</li>
            <li><strong>Clip-Level Group Splitting vs. Random Frame Split:</strong> Prevents temporal data leakage between train/val splits where adjacent frames look nearly identical — producing stricter, more honest validation metrics.</li>
            <li><strong>Automated Lossless Round-Trip Checks:</strong> Enforces COCO/YOLO 5-count diff validation and SHA256 manifests before release to eliminate silent label corruption across Datumaro/FiftyOne conversions.</li>
          </ul>
        </div>
      `
    },
    chud: {
      eyebrow: 'CASE STUDY · AUTOMOTIVE EMBEDDED SYSTEMS',
      title: 'Automotive Head-Up Display (CHUD)',
      html: `
        <div class="arch-hint">Swipe diagram horizontally →</div>
        <div class="arch-box">
          <svg viewBox="0 0 640 150" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="14" y="34" width="136" height="82" rx="10" fill="#111827" stroke="#10B981" stroke-width="1.5"/>
            <text x="82" y="64" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="11" font-weight="700">Vehicle ECU</text>
            <text x="82" y="84" text-anchor="middle" fill="#10B981" font-family="monospace" font-size="10">CAN Bus / OBD-II</text>
            <text x="82" y="100" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">PIDs: Speed, RPM</text>

            <rect x="184" y="24" width="248" height="102" rx="10" fill="#111827" stroke="#38BDF8" stroke-width="1.5"/>
            <text x="308" y="48" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="11" font-weight="700">ESP32 (ESP-IDF + FreeRTOS)</text>
            <text x="308" y="70" text-anchor="middle" fill="#38BDF8" font-family="monospace" font-size="10">TWAI Parser Task · ADC Calibration</text>
            <text x="308" y="90" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">RISC-V ULP Co-Processor (Voltage Guard)</text>
            <text x="308" y="110" text-anchor="middle" fill="#10B981" font-family="monospace" font-size="10">Auto Deep-Sleep / Wake-Up</text>

            <rect x="466" y="34" width="156" height="82" rx="10" fill="#111827" stroke="#818CF8" stroke-width="1.5"/>
            <text x="544" y="64" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="11" font-weight="700">LVGL HUD LCD</text>
            <text x="544" y="84" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="10">Real-Time Telemetry</text>
            <text x="544" y="100" text-anchor="middle" fill="#38BDF8" font-family="monospace" font-size="10">Dynamic Backlight</text>

            <path d="M150 75 H184 M432 75 H466" stroke="#10B981" stroke-width="2"/>
          </svg>
        </div>
        <div>
          <h4>Engineering Trade-offs</h4>
          <ul>
            <li><strong>RISC-V ULP Co-Processor vs. Main CPU Polling:</strong> Delegating battery-voltage monitoring to the Ultra-Low Power co-processor enables deep-sleep standby so the HUD never drains the vehicle battery when parked.</li>
            <li><strong>ADC Hardware Curve-Fitting Calibration:</strong> Compensates for ESP32 ADC non-linearity to keep ambient-light backlight transitions smooth between daytime glare and night driving.</li>
          </ul>
        </div>
        <div>
          <h4>Verification &amp; Link</h4>
          <p>Firmware repository: <a href="https://github.com/phanngochoa2004/CHUD" target="_blank" rel="noopener" style="color:var(--cyan);font-weight:600">github.com/phanngochoa2004/CHUD ↗</a></p>
        </div>
      `
    }
  };

  const modal = document.getElementById('caseModal');
  const modalEyebrow = document.getElementById('modalEyebrow');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');

  function openCase(id) {
    const c = CASES[id];
    if (!c || !modal) return;
    if (modalEyebrow) modalEyebrow.textContent = c.eyebrow;
    if (modalTitle) modalTitle.textContent = c.title;
    if (modalBody) modalBody.innerHTML = c.html;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeCase() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.case-modal-btn').forEach((btn) => {
    btn.addEventListener('click', () => openCase(btn.dataset.case));
  });
  modalClose?.addEventListener('click', closeCase);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeCase();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) closeCase();
  });

  // 7. Copy Email Toast
  const copyBtn = document.getElementById('copyEmailBtn');
  const toast = document.getElementById('toast');
  copyBtn?.addEventListener('click', async () => {
    const email = copyBtn.dataset.email || 'phanngochoa2004@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      /* fallback ignored */
    }
    toast?.classList.add('show');
    setTimeout(() => toast?.classList.remove('show'), 2400);
  });

  // 8. Scroll Reveal
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
})();
