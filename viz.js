/* VektorViz — Shared real-time HTML5 Canvas visualizations for Module A, B (CV/ML), and C (Statistics).
 * Used identically inside student lab.html AND teacher Slide 7 ("Запуск единого сервиса").
 */
(function (global) {
  'use strict';

  function fitCanvas(canvas, w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return ctx;
  }

  /* ==================== MODULE A: CLOUD ARCHITECTURE & SECURITY FLOW ==================== */
  function drawCloudFlow(canvas, state) {
    const W = 520, H = 190;
    const ctx = fitCanvas(canvas, W, H);
    const s = Object.assign({
      jsonOk: false, isYandex: false, isPrivate: false, noHardcode: false, uniqueKey: false, useEmulator: false, team: '1'
    }, state || {});

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    // Helper box
    function box(x, y, w, h, title, sub, ok, badge) {
      ctx.fillStyle = ok ? '#ecfdf5' : '#fef2f2';
      ctx.strokeStyle = ok ? '#10b981' : '#ef4444';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();

      ctx.fillStyle = ok ? '#065f46' : '#991b1b';
      ctx.font = '700 12px -apple-system, sans-serif';
      ctx.fillText(title, x + 10, y + 22);

      ctx.fillStyle = '#334155';
      ctx.font = '500 11px monospace';
      ctx.fillText(sub, x + 10, y + 40);

      ctx.fillStyle = ok ? '#059669' : '#dc2626';
      ctx.font = '700 10.5px monospace';
      ctx.fillText(badge, x + 10, y + 58);
    }

    function arrow(x1, y1, x2, y2, ok) {
      ctx.strokeStyle = ok ? '#059669' : '#dc2626';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.fillStyle = ok ? '#059669' : '#dc2626';
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 7, y2 - 4); ctx.lineTo(x2 - 7, y2 + 4); ctx.closePath(); ctx.fill();
    }

    // 1. Sandbox / Emulator
    box(14, 18, 146, 70, '1. Отладка', s.useEmulator ? 'Azure Emulator' : 'Боевой прод!', s.useEmulator, s.useEmulator ? '✓ ПЕСОЧНИЦА' : '✗ РИСК СБОЯ');
    arrow(160, 53, 184, 53, s.useEmulator && s.noHardcode);

    // 2. Auth & Key Naming
    const keyOk = s.noHardcode && s.uniqueKey;
    box(186, 18, 152, 70, '2. Ключи и путь', s.uniqueKey ? 'id_timestamp.jpg' : 'photo.jpg (затирает)', keyOk, s.noHardcode ? '✓ ENV-СЕКРЕТ' : '✗ КЛЮЧ В КОДЕ');
    arrow(338, 53, 362, 53, s.isYandex && s.isPrivate);

    // 3. Yandex Object Storage
    const s3Ok = s.isYandex && s.isPrivate && s.jsonOk;
    box(364, 18, 142, 70, '3. Object Storage', s.isYandex ? 'Yandex Cloud S3' : 'Чужой/неверный S3', s3Ok, s.isPrivate ? '🔒 ACL: PRIVATE' : '🔓 PUBLIC LEAK');

    // Bottom live bucket preview strip
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(14, 106, W - 28, 70, 9); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px monospace';
    const bucketNames = { '1': 's3://metal-defect-otk/', '2': 's3://campus-faces-152fz/', '3': 's3://estate-analytics-ru/' };
    ctx.fillText('ИНСПЕКТОР БАКЕТА: ' + (bucketNames[s.team] || 's3://vektor-bucket/') + '   ACL=' + (s.isPrivate ? 'PRIVATE (152-ФЗ OK)' : 'PUBLIC-READ (УТЕЧКА!)'), 26, 125);

    ctx.font = '500 11px monospace';
    if (s.uniqueKey) {
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText('✓ cam01_001_101502.jpg  [248 KB]  -> передан в Модуль B', 26, 145);
      ctx.fillText('✓ cam01_002_101505.jpg  [251 KB]  -> передан в Модуль B', 26, 163);
    } else {
      ctx.fillStyle = '#fca5a5';
      ctx.fillText('✗ photo.jpg  [ПЕРЕЗАПИСАН!] предыдущий кадр потерян', 26, 145);
      ctx.fillText('✗ Внимание: все новые файлы затирают друг друга!', 26, 163);
    }
  }

  /* ==================== MODULE B - TEAM 1: METAL DEFECT CV (MEAN SHIFT + HARALICK GLCM) ==================== */
  function drawMetalCV(canvas, params, sampleIdx) {
    const W = 520, H = 225;
    const ctx = fitCanvas(canvas, W, H);
    const p = Object.assign({ hasMeanShift: false, hasHaralick: false, hasClassifier: false, hasSplit: false, hasAccuracy: false }, params || {});
    const sample = Number(sampleIdx || 0) % 3;
    // Sample 0: obvious crack (defect), Sample 1: clean metal (ok), Sample 2: hidden hairline scratch (defect)
    const isDefect = sample !== 1;
    const seed = 42 + sample * 17;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    // 3 stage panels: 1) Raw noisy metal, 2) Mean Shift / Filtered, 3) Haralick GLCM heatmap + Verdict
    const pw = 154, ph = 132, py = 30;
    const xs = [14, 183, 352];

    function rand(n) { const x = Math.sin(seed + n * 12.9898) * 43758.5453; return x - Math.floor(x); }

    // Panel 1: Raw camera photo (brushed steel + glare + noise + crack)
    function drawMetalBase(x0, y0, smooth) {
      const grad = ctx.createLinearGradient(x0, y0, x0 + pw, y0 + ph);
      grad.addColorStop(0, '#64748b'); grad.addColorStop(0.5, '#94a3b8'); grad.addColorStop(1, '#475569');
      ctx.fillStyle = grad; ctx.fillRect(x0, y0, pw, ph);

      // Horizontal brushed steel lines
      ctx.strokeStyle = smooth ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1;
      for (let y = 4; y < ph; y += 5) {
        ctx.beginPath(); ctx.moveTo(x0, y0 + y); ctx.lineTo(x0 + pw, y0 + y); ctx.stroke();
      }
      // Noise speckles (removed if Mean Shift active!)
      const noiseCount = smooth ? 18 : 210;
      for (let i = 0; i < noiseCount; i++) {
        const nx = x0 + rand(i * 3) * pw;
        const ny = y0 + rand(i * 3 + 1) * ph;
        ctx.fillStyle = rand(i * 3 + 2) > 0.5 ? 'rgba(255,255,255,0.45)' : 'rgba(15,23,42,0.45)';
        ctx.fillRect(nx, ny, smooth ? 1.5 : 2.5, smooth ? 1.5 : 2.5);
      }
      // Glare spot if not smoothed
      if (!smooth) {
        const g2 = ctx.createRadialGradient(x0 + 35, y0 + 32, 4, x0 + 35, y0 + 32, 42);
        g2.addColorStop(0, 'rgba(255,255,255,0.55)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g2; ctx.fillRect(x0, y0, pw, ph);
      }
      // Crack/scratch if defect
      if (isDefect) {
        ctx.strokeStyle = sample === 0 ? '#1e293b' : '#334155';
        ctx.lineWidth = sample === 0 ? 2.6 : 1.7;
        ctx.beginPath();
        if (sample === 0) {
          ctx.moveTo(x0 + 48, y0 + 42); ctx.lineTo(x0 + 74, y0 + 62); ctx.lineTo(x0 + 96, y0 + 58); ctx.lineTo(x0 + 122, y0 + 88);
        } else {
          ctx.moveTo(x0 + 38, y0 + 88); ctx.lineTo(x0 + 76, y0 + 76); ctx.lineTo(x0 + 114, y0 + 82);
        }
        ctx.stroke();
      }
    }

    // Titles
    ctx.font = '700 10.5px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('1. КАДР С КАМЕРЫ', xs[0], 20);
    ctx.fillStyle = p.hasMeanShift ? '#6ee7b7' : '#fca5a5';
    ctx.fillText(p.hasMeanShift ? '2. MEAN SHIFT ✓' : '2. ШУМ НЕ УБРАН ✗', xs[1], 20);
    ctx.fillStyle = (p.hasHaralick && p.hasClassifier) ? '#6ee7b7' : '#fca5a5';
    ctx.fillText(p.hasHaralick ? '3. GLCM ХАРАЛИК ✓' : '3. БЕЗ GLCM ✗', xs[2], 20);

    // Draw Panel 1 (Raw)
    drawMetalBase(xs[0], py, false);
    // Draw Panel 2 (Mean Shift smoothed if enabled, else noisy)
    drawMetalBase(xs[1], py, p.hasMeanShift);

    // Draw Panel 3 (Haralick GLCM heatmap)
    const x2 = xs[2];
    if (p.hasHaralick) {
      // Grid of GLCM contrast cells
      const cols = 11, rows = 9, cw = pw / cols, ch = ph / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let energy = 0.08 + rand(r * 13 + c) * 0.12;
          if (isDefect && sample === 0 && r >= 2 && r <= 6 && c >= 3 && c <= 8 && Math.abs((r - 2) - (c - 3) * 0.7) < 1.3) energy = 0.85;
          if (isDefect && sample === 2 && r >= 5 && r <= 6 && c >= 2 && c <= 8) energy = 0.78;
          if (!p.hasMeanShift && r <= 3 && c <= 3) energy = Math.max(energy, 0.72); // glare false alarm without MeanShift!
          const col = energy > 0.65 ? `rgba(239,68,68,${0.35 + energy * 0.6})` : energy > 0.3 ? 'rgba(245,158,11,0.45)' : 'rgba(16,185,129,0.28)';
          ctx.fillStyle = '#0b1220'; ctx.fillRect(x2 + c * cw, py + r * ch, cw, ch);
          ctx.fillStyle = col; ctx.fillRect(x2 + c * cw + 1, py + r * ch + 1, cw - 2, ch - 2);
        }
      }
      if (isDefect && p.hasClassifier) {
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.2;
        if (sample === 0) ctx.strokeRect(x2 + 40, py + 32, 88, 66);
        else ctx.strokeRect(x2 + 28, py + 70, 96, 30);
      }
    } else {
      drawMetalBase(x2, py, false);
      ctx.fillStyle = 'rgba(15,23,42,0.72)'; ctx.fillRect(x2, py, pw, ph);
      ctx.fillStyle = '#fca5a5'; ctx.font = '700 11px monospace';
      ctx.fillText('Нет извлечения', x2 + 22, py + 60);
      ctx.fillText('текстур Haralick', x2 + 16, py + 78);
    }

    // Verdict bar at bottom
    const ready = p.hasMeanShift && p.hasHaralick && p.hasClassifier;
    ctx.fillStyle = ready ? (isDefect ? '#7f1d1d' : '#064e3b') : '#1e293b';
    ctx.beginPath(); ctx.roundRect(14, 174, W - 28, 38, 8); ctx.fill();
    ctx.font = '700 12.5px monospace';
    if (!p.hasClassifier) {
      ctx.fillStyle = '#fca5a5';
      ctx.fillText('✗ ОШИБКА МОДЕЛИ: Регрессия выдала число 2.3714 вместо класса БРАК/НОРМА', 26, 198);
    } else if (!p.hasMeanShift || !p.hasHaralick) {
      ctx.fillStyle = '#fcd34d';
      ctx.fillText('⚠ ПАЙПЛАЙН НЕПОЛНЫЙ: включите MeanShift + Haralick GLCM для точного детекта', 26, 198);
    } else {
      ctx.fillStyle = isDefect ? '#fecaca' : '#6ee7b7';
      const label = sample === 0 ? 'ВЕРДИКТ: БРАК (Трещина · GLCM Контраст 0.89 · Точность 96.4%)'
                  : sample === 1 ? 'ВЕРДИКТ: НОРМА (Поверхность ровная · GLCM Контраст 0.11 · 98.1%)'
                  : 'ВЕРДИКТ: БРАК (Скрытая царапина · GLCM Контраст 0.78 · 94.8%)';
      ctx.fillText('✓ ' + label, 26, 198);
    }
  }

  /* ==================== MODULE B - TEAM 2: CAMPUS FACE DETECTION (HAAR + CLASSIFIER) ==================== */
  function drawCampusCV(canvas, params, sampleIdx) {
    const W = 520, H = 225;
    const ctx = fitCanvas(canvas, W, H);
    const p = Object.assign({ hasHaar: false, hasMultiFace: false, hasClassifier: false, hasPrivacy: false, hasMetric: false }, params || {});
    const sample = Number(sampleIdx || 0) % 3;

    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);

    // Left: Turnstile Camera Canvas (310x162), Right: Recognition telemetry panel
    const cx = 14, cy = 28, cw = 304, ch = 144;
    ctx.font = '700 10.5px monospace'; ctx.fillStyle = '#94a3b8';
    ctx.fillText('КАМЕРА ТУРНИКЕТА №2 · 1080p LIVE', cx, 19);
    ctx.fillText('ЖУРНАЛ РАСПОЗНАВАНИЯ', 332, 19);

    // Lobby background
    const bg = ctx.createLinearGradient(cx, cy, cx, cy + ch);
    bg.addColorStop(0, '#334155'); bg.addColorStop(1, '#1e293b');
    ctx.fillStyle = bg; ctx.fillRect(cx, cy, cw, ch);
    // Perspective grid lines (hallway)
    ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 50, cy); ctx.lineTo(cx + i * 50, cy + ch); ctx.stroke(); }

    // Draw stylized faces in scene
    const scenes = [
      [{ x: 96, y: 82, r: 24, name: 'Студент #402', ok: true, conf: '95.2%' }, { x: 218, y: 86, r: 22, name: 'Студент #118', ok: true, conf: '92.8%' }],
      [{ x: 102, y: 84, r: 24, name: 'Студент #209', ok: true, conf: '96.1%' }, { x: 220, y: 84, r: 23, name: 'Чужой (Гость)', ok: false, conf: '31.4%' }],
      [{ x: 84, y: 86, r: 21, name: 'Студент #315', ok: true, conf: '94.0%' }, { x: 162, y: 80, r: 23, name: 'Студент #087', ok: true, conf: '93.5%' }, { x: 244, y: 88, r: 20, name: 'Чужой', ok: false, conf: '28.0%' }]
    ];
    const people = scenes[sample];

    people.forEach(per => {
      // Shoulders
      ctx.fillStyle = per.ok ? '#3b82f6' : '#64748b';
      ctx.beginPath(); ctx.ellipse(cx + per.x, cy + per.y + per.r + 22, per.r * 1.45, 22, 0, Math.PI, Math.PI * 2); ctx.fill();
      // Head
      ctx.fillStyle = '#e2c4a8';
      ctx.beginPath(); ctx.arc(cx + per.x, cy + per.y, per.r, 0, Math.PI * 2); ctx.fill();
      // Hair
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(cx + per.x, cy + per.y - 4, per.r, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      // Eyes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(cx + per.x - 7, cy + per.y - 1, 2.2, 0, Math.PI * 2); ctx.arc(cx + per.x + 7, cy + per.y - 1, 2.2, 0, Math.PI * 2); ctx.fill();
      // Mouth
      ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx + per.x, cy + per.y + 7, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    });

    // Haar bounding boxes
    if (p.hasHaar) {
      const detected = p.hasMultiFace ? people : [people[0]];
      detected.forEach(per => {
        const bx = cx + per.x - per.r - 6, by = cy + per.y - per.r - 6, bs = (per.r + 6) * 2;
        const col = !p.hasClassifier ? '#f59e0b' : (per.ok ? '#10b981' : '#ef4444');
        ctx.strokeStyle = col; ctx.lineWidth = 2.2;
        ctx.strokeRect(bx, by, bs, bs);
        ctx.fillStyle = col;
        ctx.fillRect(bx, by - 16, bs + 18, 16);
        ctx.fillStyle = '#fff'; ctx.font = '700 9.5px monospace';
        ctx.fillText(p.hasClassifier ? (per.ok ? 'СВОЙ ' + per.conf : 'ЧУЖОЙ!') : 'FACE ?', bx + 4, by - 4);
      });
    } else {
      ctx.fillStyle = 'rgba(239,68,68,0.85)'; ctx.font = '700 12px monospace';
      ctx.fillText('✗ HaarObjectDetector не подключён', cx + 22, cy + 74);
    }

    // Right status panel
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(332, cy, 174, ch, 8); ctx.fill();
    const lines = [
      { ok: p.hasHaar, txt: p.hasHaar ? '✓ Haar Cascade ON' : '✗ Haar OFF' },
      { ok: p.hasMultiFace, txt: p.hasMultiFace ? `✓ Поиск: ${people.length}/${people.length} лиц` : `✗ Single: 1/${people.length} лиц!` },
      { ok: p.hasClassifier, txt: p.hasClassifier ? '✓ Класс: Свой/Чужой' : '✗ Нет классификации' },
      { ok: p.hasPrivacy, txt: p.hasPrivacy ? '✓ 152-ФЗ: Private' : '✗ Утечка биометрии!' }
    ];
    lines.forEach((l, i) => {
      ctx.fillStyle = l.ok ? '#6ee7b7' : '#fca5a5';
      ctx.font = '700 11px monospace';
      ctx.fillText(l.txt, 344, cy + 28 + i * 30);
    });

    // Bottom status bar
    const okAll = p.hasHaar && p.hasMultiFace && p.hasClassifier && p.hasPrivacy;
    ctx.fillStyle = okAll ? '#064e3b' : '#7f1d1d';
    ctx.beginPath(); ctx.roundRect(14, 182, W - 28, 32, 8); ctx.fill();
    ctx.fillStyle = okAll ? '#6ee7b7' : '#fecaca';
    ctx.font = '700 11.5px monospace';
    ctx.fillText(okAll
      ? `✓ СКУД ГОТОВ: Найдено ${people.length} из ${people.length} чел. в кадре · Доступ разграничен · 152-ФЗ соблюдён`
      : '✗ ПРОПУСКНАЯ СИСТЕМА С ОШИБКОЙ: исправьте Haar (Average), классификатор и защиту 152-ФЗ', 24, 202);
  }

  /* ==================== MODULE B - TEAM 3: ESTATE KMEANS + REGRESSION + OUTLIERS ==================== */
  function drawEstateML(canvas, params, sampleIdx) {
    const W = 520, H = 225;
    const ctx = fitCanvas(canvas, W, H);
    const p = Object.assign({ hasRegression: false, hasKMeans3: false, hasTextFilter: false, hasOutlierGuard: false, hasR2: false }, params || {});
    const sample = Number(sampleIdx || 0) % 3;

    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);

    const gx = 46, gy = 26, gw = 310, gh = 140;
    ctx.fillStyle = '#111827'; ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);

    ctx.fillStyle = '#94a3b8'; ctx.font = '700 10px monospace';
    ctx.fillText('KMEANS (3 СЕГМЕНТА) + ЛИНЕЙНАЯ РЕГРЕССИЯ ЦЕНЫ', gx, 16);
    ctx.fillText('Площадь (30..100 м²)', gx + 100, gy + gh + 16);
    ctx.save(); ctx.translate(15, gy + 102); ctx.rotate(-Math.PI / 2); ctx.fillText('Цена (млн ₽)', 0, 0); ctx.restore();

    // Deterministic apartment dataset (area 30..98 -> price 5..24M)
    const pts = [];
    for (let i = 0; i < 42; i++) {
      const t = (i / 41);
      const jitter = Math.sin((i + sample * 7) * 9.3) * 0.06;
      const area = 30 + t * 68;
      const price = 5.2 + (area - 30) * 0.25 + jitter * 14;
      const cl = area < 52 ? 0 : area < 76 ? 1 : 2;
      pts.push({ area, price, cl, fake: false });
    }
    // 5 fraudulent fake outliers (huge area, tiny price!)
    const fakes = [
      { area: 86, price: 4.1 }, { area: 92, price: 3.6 }, { area: 78, price: 4.8 }, { area: 89, price: 5.0 }, { area: 95, price: 4.4 }
    ];

    const sx = a => gx + ((a - 25) / 78) * gw;
    const sy = pr => gy + gh - ((pr - 2) / 23) * gh;

    const clColors = ['#38bdf8', '#34d399', '#a78bfa'];
    pts.forEach(pt => {
      ctx.fillStyle = p.hasKMeans3 ? clColors[pt.cl] : '#94a3b8';
      ctx.beginPath(); ctx.arc(sx(pt.area), sy(pt.price), 3.4, 0, Math.PI * 2); ctx.fill();
    });

    // Draw outliers (crossed out if filtered, bright red poisoning dots if not)
    fakes.forEach(fk => {
      const fx = sx(fk.area), fy = sy(fk.price);
      if (p.hasOutlierGuard && p.hasTextFilter) {
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(fx - 4, fy - 4); ctx.lineTo(fx + 4, fy + 4); ctx.moveTo(fx + 4, fy - 4); ctx.lineTo(fx - 4, fy + 4); ctx.stroke();
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Regression line
    if (p.hasRegression) {
      const clean = p.hasOutlierGuard && p.hasTextFilter;
      ctx.strokeStyle = clean ? '#10b981' : '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx(30), sy(clean ? 5.2 : 6.1));
      ctx.lineTo(sx(98), sy(clean ? 22.2 : 14.2)); // skewed downward by fakes!
      ctx.stroke();
    }

    // Right metrics box
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(368, gy, 138, gh, 8); ctx.fill();
    const okAll = p.hasRegression && p.hasKMeans3 && p.hasTextFilter && p.hasOutlierGuard;
    const r2Val = !p.hasRegression ? 'N/A' : (p.hasOutlierGuard && p.hasTextFilter ? '0.94 ✓' : '0.51 ✗');
    const info = [
      { ok: p.hasRegression, t: p.hasRegression ? '✓ Регрессия OLS' : '✗ KMeans для цены!' },
      { ok: p.hasKMeans3, t: p.hasKMeans3 ? '✓ KMeans (k=3)' : '✗ Кластеры: k=1' },
      { ok: p.hasTextFilter, t: p.hasTextFilter ? '✓ Антиспам текст' : '✗ Спам в базе' },
      { ok: p.hasOutlierGuard, t: p.hasOutlierGuard ? '✓ 5 фейков отсеяно' : '✗ Выбросы в обуч.' },
      { ok: okAll, t: 'Точность R²: ' + r2Val }
    ];
    info.forEach((it, i) => {
      ctx.fillStyle = it.ok ? '#6ee7b7' : '#fca5a5';
      ctx.font = '700 10.5px monospace';
      ctx.fillText(it.t, 377, gy + 24 + i * 24);
    });

    // Bottom strip
    ctx.fillStyle = okAll ? '#064e3b' : '#7f1d1d';
    ctx.beginPath(); ctx.roundRect(14, 186, W - 28, 28, 7); ctx.fill();
    ctx.fillStyle = okAll ? '#6ee7b7' : '#fecaca';
    ctx.font = '700 11px monospace';
    const testArea = [45, 65, 85][sample];
    const predPrice = (5.2 + (testArea - 30) * 0.25).toFixed(1);
    const seg = sample === 0 ? 'Эконом' : sample === 1 ? 'Комфорт' : 'Бизнес';
    ctx.fillText(okAll
      ? `✓ ПРОГНОЗ (${testArea} м² · ${seg}): ${predPrice} млн ₽ · Фейки отфильтрованы`
      : '✗ ПРОГНОЗ ИСКАЖЁН: подключите Регрессию, KMeans(3) и фильтр выбросов/спама', 24, 204);
  }

  /* ==================== MODULE C: DUAL STATS CHARTS (POISSON + NORMAL 3-SIGMA) ==================== */
  function drawStatsDual(canvas, opts) {
    const W = 520, H = 210;
    const ctx = fitCanvas(canvas, W, H);
    const o = Object.assign({ lambda: 5, minServers: 1, capacityPerServer: 3, poissonFn: null, mu: 120, sigma: 15, threshold: 165, ok3Sigma: false }, opts || {});

    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);

    // LEFT HALF: POISSON HISTOGRAM
    const lx = 20, ly = 30, lw = 225, lh = 132;
    const cap = Math.max(0, Math.floor(o.minServers) * o.capacityPerServer);
    const maxK = Math.max(15, Math.ceil(o.lambda * 2.5));
    const builtinPois = (l, k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return (Math.pow(l, k) * Math.exp(-l)) / f; };
    const pFn = o.poissonFn || (o.okPois ? builtinPois : null);
    const probs = [];
    let overload = 0;
    for (let k = 0; k <= maxK; k++) {
      let pr = 0;
      try { pr = pFn ? Number(pFn(o.lambda, k)) : 0; } catch (_) {}
      if (!Number.isFinite(pr) || pr < 0) pr = 0;
      probs.push(pr);
      if (k > cap) overload += pr;
    }
    const maxP = Math.max(0.05, ...probs);

    ctx.fillStyle = '#0f172a'; ctx.font = '700 11px monospace';
    ctx.fillText(`1. ПУАССОН (λ=${o.lambda}, ёмкость=${cap} req/s)`, lx, 18);

    const bw = lw / (maxK + 1);
    probs.forEach((pr, k) => {
      const bh = (pr / maxP) * (lh - 16);
      ctx.fillStyle = k > cap ? '#ef4444' : '#2563eb';
      ctx.fillRect(lx + k * bw + 1, ly + lh - bh, Math.max(2, bw - 2), bh);
    });
    ctx.strokeStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(lx, ly + lh); ctx.lineTo(lx + lw, ly + lh); ctx.stroke();

    const slaOk = overload < 0.01 && cap > 0 && probs.some(v => v > 0.05);
    ctx.fillStyle = slaOk ? '#059669' : '#dc2626';
    ctx.font = '700 11px monospace';
    ctx.fillText(pFn ? `Отказов 503: ${(overload * 100).toFixed(2)}% ${slaOk ? '(< 1% ✓)' : '(> 1% ✗)'}` : 'Формула Пуассона не задана ✗', lx, 186);

    // RIGHT HALF: NORMAL BELL CURVE (MU +- 3 SIGMA)
    const rx = 274, ry = 30, rw = 226, rh = 132;
    ctx.fillStyle = '#0f172a'; ctx.font = '700 11px monospace';
    ctx.fillText(`2. НОРМАЛЬНОЕ (μ=${o.mu}, σ=${o.sigma})`, rx, 18);

    const xMin = o.mu - 4 * o.sigma, xMax = o.mu + 4.5 * o.sigma;
    const nx = v => rx + ((v - xMin) / (xMax - xMin)) * rw;

    // Curve path
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const v = xMin + (i / 80) * (xMax - xMin);
      const z = (v - o.mu) / o.sigma;
      const yVal = Math.exp(-0.5 * z * z);
      const px = nx(v), py = ry + rh - yVal * (rh - 22);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rx, ry + rh); ctx.lineTo(rx + rw, ry + rh); ctx.stroke();

    // Threshold vertical line
    const tx = nx(Math.min(xMax, Math.max(xMin, o.threshold)));
    ctx.strokeStyle = o.ok3Sigma ? '#059669' : '#ef4444';
    ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx, ry + 8); ctx.lineTo(tx, ry + rh); ctx.stroke();
    ctx.setLineDash([]);

    // Sample latency dots (normal vs outlier)
    [108, 118, 124, 132, 148, 178].forEach(val => {
      const isOut = val > o.threshold;
      ctx.fillStyle = isOut ? '#ef4444' : '#10b981';
      ctx.beginPath(); ctx.arc(nx(val), ry + rh - 8, 4, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = o.ok3Sigma ? '#059669' : '#dc2626';
    ctx.font = '700 11px monospace';
    ctx.fillText(`Порог 3σ: ${Number.isFinite(o.threshold) ? o.threshold : '?'} мс ${o.ok3Sigma ? '(165 ✓)' : '(ожид. 165 ✗)'}`, rx, 186);
  }

  global.VektorViz = { drawCloudFlow, drawMetalCV, drawCampusCV, drawEstateML, drawStatsDual };
})(window);
