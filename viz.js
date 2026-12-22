/* VektorViz v8 — Granular error-reactive HTML5 Canvas visualizations.
 * Every individual bug in Module A, B, or C produces a distinct, real-world visual failure
 * that visibly heals step-by-step as students fix each TODO!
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

  /* ==================== MODULE A: LIVE CLOUD SECURITY & COST FLOW ==================== */
  function drawCloudFlow(canvas, state) {
    const W = 520, H = 205;
    const ctx = fitCanvas(canvas, W, H);
    const s = Object.assign({
      jsonOk: false, isYandex: false, isPrivate: false, noHardcode: false, uniqueKey: false, useEmulator: false, team: '1'
    }, state || {});

    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, W, H);

    function box(x, y, w, h, title, sub, ok, badge) {
      ctx.fillStyle = ok ? '#ecfdf5' : '#fef2f2';
      ctx.strokeStyle = ok ? '#10b981' : '#ef4444';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill(); ctx.stroke();

      ctx.fillStyle = ok ? '#065f46' : '#991b1b';
      ctx.font = '700 11.5px -apple-system, sans-serif';
      ctx.fillText(title, x + 9, y + 20);

      ctx.fillStyle = '#334155';
      ctx.font = '500 10.5px monospace';
      ctx.fillText(sub, x + 9, y + 38);

      ctx.fillStyle = ok ? '#059669' : '#dc2626';
      ctx.font = '700 10px monospace';
      ctx.fillText(badge, x + 9, y + 57);
    }

    function arrow(x1, y1, x2, y2, ok) {
      ctx.strokeStyle = ok ? '#059669' : '#dc2626';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.fillStyle = ok ? '#059669' : '#dc2626';
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 7, y2 - 4); ctx.lineTo(x2 - 7, y2 + 4); ctx.closePath(); ctx.fill();
    }

    // 1. Sandbox / Billing indicator
    box(12, 14, 150, 68, '1. Среда отладки', s.useEmulator ? 'Azure Emulator (0 ₽)' : 'Прод: +48 200 ₽/д!', s.useEmulator, s.useEmulator ? '✓ ПЕСОЧНИЦА ON' : '✗ СЛИВ БЮДЖЕТА');
    arrow(162, 48, 184, 48, s.useEmulator && s.noHardcode);

    // 2. Auth & Unique Object Keys
    const authOk = s.noHardcode && s.uniqueKey;
    const keySub = s.uniqueKey ? 'id_timestamp.jpg' : 'photo.jpg (затирает!)';
    const keyBadge = !s.noHardcode ? '✗ КЛЮЧ YCAJ В КОДЕ' : (!s.uniqueKey ? '✗ ПЕРЕЗАПИСЬ ФАЙЛА' : '✓ ENV + УНИКАЛЬНЫЙ ID');
    box(185, 14, 152, 68, '2. Доступ и ключи', keySub, authOk, keyBadge);
    arrow(337, 48, 359, 48, s.isYandex && s.isPrivate);

    // 3. Yandex Object Storage & ACL
    const s3Ok = s.isYandex && s.isPrivate && s.jsonOk;
    const s3Sub = !s.jsonOk ? 'Ошибка JSON!' : (s.isYandex ? 'Yandex Cloud S3' : 'Локальная БД (98%!)');
    const s3Badge = s.isPrivate ? '🔒 ACL: PRIVATE' : '🔓 PUBLIC LEAK!';
    box(360, 14, 148, 68, '3. Хранилище S3', s3Sub, s3Ok, s3Badge);

    // Bottom live audit console
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(12, 94, W - 24, 98, 9); ctx.fill();

    const buckets = { '1': 's3://metal-defect-otk/', '2': 's3://campus-faces-152fz/', '3': 's3://estate-analytics-ru/' };
    ctx.fillStyle = s.isPrivate ? '#6ee7b7' : '#fca5a5';
    ctx.font = '700 10.5px monospace';
    ctx.fillText('АУДИТ БАКЕТА: ' + (buckets[s.team] || 's3://vektor/') + (s.isPrivate ? '  [ЗАКРЫТ · 152-ФЗ OK]' : '  [ОТКРЫТ ВСЕМУ ИНТЕРНЕТУ!]'), 24, 114);

    // Show each individual remaining issue visually!
    const diag = [
      { ok: s.isYandex && s.jsonOk, tOk: '✓ Хранилище: Yandex Cloud Object Storage подключён', tBad: '✗ Хранилище: БД переполнена, нет YandexCloudObjectStorage' },
      { ok: s.noHardcode, tOk: '✓ Секреты: ключ читается из Environment (безопасно)', tBad: '✗ Уязвимость: ключ YCAJ зашит открытым текстом в коде!' },
      { ok: s.uniqueKey, tOk: '✓ Архив: cam01_001_101502.jpg -> cam01_002_101505.jpg', tBad: '✗ Потеря данных: каждый файл затирает photo.jpg!' },
      { ok: s.useEmulator, tOk: '✓ Затраты: локальный Эмулятор Azure экономит 100% бюджета', tBad: '✗ Убыток: отладка идёт на платном боевом сервере!' }
    ];
    diag.forEach((d, i) => {
      ctx.fillStyle = d.ok ? '#34d399' : '#f87171';
      ctx.font = '500 10.5px monospace';
      ctx.fillText(d.ok ? d.tOk : d.tBad, 24, 134 + i * 15);
    });
  }

  /* ==================== MODULE B - TEAM 1: METAL DEFECT CV (EVERY BUG CHANGES IMAGE!) ==================== */
  function drawMetalCV(canvas, params, sampleIdx) {
    const W = 520, H = 232;
    const ctx = fitCanvas(canvas, W, H);
    const p = Object.assign({ hasMeanShift: false, hasHaralick: false, hasClassifier: false, hasSplit: false, hasAccuracy: false }, params || {});
    const sample = Number(sampleIdx || 0) % 3;
    const isDefect = sample !== 1;
    const seed = 42 + sample * 17;

    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);

    const pw = 154, ph = 128, py = 28, xs = [14, 183, 352];
    const rand = n => { const x = Math.sin(seed + n * 12.9898) * 43758.5453; return x - Math.floor(x); };

    function drawMetalBase(x0, y0, smooth) {
      const grad = ctx.createLinearGradient(x0, y0, x0 + pw, y0 + ph);
      grad.addColorStop(0, '#64748b'); grad.addColorStop(0.5, '#94a3b8'); grad.addColorStop(1, '#475569');
      ctx.fillStyle = grad; ctx.fillRect(x0, y0, pw, ph);

      ctx.strokeStyle = smooth ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1;
      for (let y = 4; y < ph; y += 5) { ctx.beginPath(); ctx.moveTo(x0, y0 + y); ctx.lineTo(x0 + pw, y0 + y); ctx.stroke(); }

      const noiseCount = smooth ? 14 : 230;
      for (let i = 0; i < noiseCount; i++) {
        ctx.fillStyle = rand(i * 3 + 2) > 0.5 ? 'rgba(255,255,255,0.52)' : 'rgba(15,23,42,0.48)';
        ctx.fillRect(x0 + rand(i * 3) * pw, y0 + rand(i * 3 + 1) * ph, smooth ? 1.4 : 2.6, smooth ? 1.4 : 2.6);
      }
      if (!smooth) {
        const g2 = ctx.createRadialGradient(x0 + 34, y0 + 30, 4, x0 + 34, y0 + 30, 44);
        g2.addColorStop(0, 'rgba(255,255,255,0.72)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g2; ctx.fillRect(x0, y0, pw, ph);
      }
      if (isDefect) {
        ctx.strokeStyle = sample === 0 ? '#0f172a' : '#334155';
        ctx.lineWidth = sample === 0 ? 2.6 : 1.8;
        ctx.beginPath();
        if (sample === 0) { ctx.moveTo(x0 + 48, y0 + 40); ctx.lineTo(x0 + 74, y0 + 60); ctx.lineTo(x0 + 96, y0 + 56); ctx.lineTo(x0 + 122, y0 + 86); }
        else { ctx.moveTo(x0 + 38, y0 + 84); ctx.lineTo(x0 + 76, y0 + 74); ctx.lineTo(x0 + 114, y0 + 80); }
        ctx.stroke();
      }
    }

    ctx.font = '700 10.5px monospace';
    ctx.fillStyle = '#94a3b8'; ctx.fillText('1. КАДР С ЛИНИИ', xs[0], 19);
    ctx.fillStyle = p.hasMeanShift ? '#6ee7b7' : '#fca5a5';
    ctx.fillText(p.hasMeanShift ? '2. MEAN SHIFT ✓' : '2. БЛИК + ШУМ ✗', xs[1], 19);
    ctx.fillStyle = p.hasHaralick ? '#6ee7b7' : '#fca5a5';
    ctx.fillText(p.hasHaralick ? '3. GLCM ХАРАЛИК ✓' : '3. НЕТ GLCM ✗', xs[2], 19);

    drawMetalBase(xs[0], py, false);
    drawMetalBase(xs[1], py, p.hasMeanShift);
    if (!p.hasMeanShift) {
      ctx.strokeStyle = '#f59e0b'; ctx.setLineDash([4, 2]); ctx.lineWidth = 1.6;
      ctx.strokeRect(xs[1] + 6, py + 6, 56, 48); ctx.setLineDash([]);
      ctx.fillStyle = '#f59e0b'; ctx.font = '700 9px monospace';
      ctx.fillText('БЛИК!', xs[1] + 10, py + 66);
    }

    const x2 = xs[2];
    if (p.hasHaralick) {
      const cols = 11, rows = 9, cw = pw / cols, ch = ph / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        let e = 0.08 + rand(r * 13 + c) * 0.12;
        if (isDefect && sample === 0 && r >= 2 && r <= 6 && c >= 3 && c <= 8 && Math.abs((r - 2) - (c - 3) * 0.7) < 1.3) e = 0.88;
        if (isDefect && sample === 2 && r >= 5 && r <= 6 && c >= 2 && c <= 8) e = 0.80;
        // CRITICAL: If MeanShift is missing, the glare in top-left triggers a FALSE ALARM hotspot!
        if (!p.hasMeanShift && r <= 3 && c <= 3) e = 0.84;
        ctx.fillStyle = '#0b1220'; ctx.fillRect(x2 + c * cw, py + r * ch, cw, ch);
        ctx.fillStyle = e > 0.65 ? `rgba(239,68,68,${0.4 + e * 0.55})` : e > 0.3 ? 'rgba(245,158,11,0.45)' : 'rgba(16,185,129,0.28)';
        ctx.fillRect(x2 + c * cw + 1, py + r * ch + 1, cw - 2, ch - 2);
      }
      if (!p.hasMeanShift) {
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2; ctx.strokeRect(x2 + 2, py + 2, 54, 54);
        ctx.fillStyle = '#fde68a'; ctx.font = '700 9px monospace'; ctx.fillText('ЛОЖНЫЙ БРАК!', x2 + 4, py + 68);
      }
      if (isDefect && p.hasClassifier) {
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.2;
        if (sample === 0) ctx.strokeRect(x2 + 40, py + 28, 88, 66); else ctx.strokeRect(x2 + 28, py + 66, 96, 30);
      }
    } else {
      drawMetalBase(x2, py, p.hasMeanShift);
      ctx.fillStyle = 'rgba(15,23,42,0.74)'; ctx.fillRect(x2, py, pw, ph);
      ctx.fillStyle = '#fca5a5'; ctx.font = '700 10.5px monospace';
      ctx.fillText('Сырые пиксели:', x2 + 18, py + 52);
      ctx.fillText('текстура не выделена', x2 + 8, py + 70);
      ctx.fillText('(нужен Haralick)', x2 + 18, py + 88);
    }

    // Bottom status bar reacting specifically to EACH remaining bug!
    const all5 = p.hasMeanShift && p.hasHaralick && p.hasClassifier && p.hasSplit && p.hasAccuracy;
    let bgCol = '#7f1d1d', txtCol = '#fecaca', msg = '';
    if (!p.hasClassifier) {
      msg = '✗ РЕГРЕССИЯ ВЫДАЛА ЧИСЛО 2.3714 (вместо класса БРАК / НОРМА!)';
    } else if (!p.hasMeanShift) {
      bgCol = '#78350f'; txtCol = '#fde68a';
      msg = '⚠ БЛИКИ НЕ УБРАНЫ: без MeanShift свет даёт ложный брак (убыток!)';
    } else if (!p.hasHaralick) {
      bgCol = '#78350f'; txtCol = '#fde68a';
      msg = '⚠ НЕТ ПРИЗНАКОВ ТЕКСТУРЫ: подключите Haralick (GLCM) для трещин';
    } else if (!p.hasSplit || !p.hasAccuracy) {
      bgCol = '#1e3a5f'; txtCol = '#93c5fd';
      msg = '⚠ ДЕТЕКТ РАБОТАЕТ, но нет Split / Accuracy - точность модели не доказана';
    } else {
      bgCol = isDefect ? '#7f1d1d' : '#064e3b';
      txtCol = isDefect ? '#fecaca' : '#6ee7b7';
      msg = sample === 0 ? '✓ БРАК НАЙДЕН (Трещина · GLCM Контраст 0.89 · Точность 96.4%)'
          : sample === 1 ? '✓ НОРМА (Лист ровный · GLCM Контраст 0.11 · Точность 98.1%)'
          : '✓ БРАК НАЙДЕН (Скрытая царапина · Контраст 0.80 · Точность 94.8%)';
    }
    ctx.fillStyle = bgCol; ctx.beginPath(); ctx.roundRect(14, 166, W - 28, 30, 7); ctx.fill();
    ctx.fillStyle = txtCol; ctx.font = '700 11.5px monospace'; ctx.fillText(msg, 24, 185);

    // Micro validation pills row
    const pills = [
      { ok: p.hasMeanShift, t: 'MeanShift' }, { ok: p.hasHaralick, t: 'Haralick' },
      { ok: p.hasClassifier, t: 'Классиф.' }, { ok: p.hasSplit, t: 'Split' }, { ok: p.hasAccuracy, t: 'Accuracy' }
    ];
    pills.forEach((pl, i) => {
      const px = 14 + i * 100;
      ctx.fillStyle = pl.ok ? '#065f46' : '#1e293b';
      ctx.beginPath(); ctx.roundRect(px, 204, 94, 20, 5); ctx.fill();
      ctx.fillStyle = pl.ok ? '#6ee7b7' : '#94a3b8';
      ctx.font = '700 10px monospace';
      ctx.fillText((pl.ok ? '✓ ' : '✗ ') + pl.t, px + 8, 217);
    });
  }

  /* ==================== MODULE B - TEAM 2: CAMPUS FACE DETECTION (EVERY BUG CHANGES FRAME!) ==================== */
  function drawCampusCV(canvas, params, sampleIdx) {
    const W = 520, H = 232;
    const ctx = fitCanvas(canvas, W, H);
    const p = Object.assign({ hasHaar: false, hasMultiFace: false, hasClassifier: false, hasPrivacy: false, hasMetric: false }, params || {});
    const sample = Number(sampleIdx || 0) % 3;

    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);
    const cx = 14, cy = 28, cw = 304, ch = 140;

    ctx.font = '700 10.5px monospace';
    ctx.fillStyle = p.hasPrivacy ? '#6ee7b7' : '#fca5a5';
    ctx.fillText(p.hasPrivacy ? 'КАМЕРА ТУРНИКЕТА · 152-ФЗ PRIVATE ✓' : '⚠ КАМЕРА: УТЕЧКА БИОМЕТРИИ (PUBLIC)!', cx, 19);
    ctx.fillStyle = '#94a3b8'; ctx.fillText('КОНТРОЛЬ СКУД', 332, 19);

    const bg = ctx.createLinearGradient(cx, cy, cx, cy + ch);
    bg.addColorStop(0, '#334155'); bg.addColorStop(1, '#1e293b');
    ctx.fillStyle = bg; ctx.fillRect(cx, cy, cw, ch);

    // Red border flash on camera if 152-FZ privacy is violated!
    if (!p.hasPrivacy) { ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.strokeRect(cx + 1, cy + 1, cw - 2, ch - 2); }

    const scenes = [
      [{ x: 96, y: 80, r: 23, ok: true, conf: '95.2%' }, { x: 218, y: 84, r: 21, ok: true, conf: '92.8%' }],
      [{ x: 102, y: 82, r: 23, ok: true, conf: '96.1%' }, { x: 220, y: 82, r: 22, ok: false, conf: '31.4%' }],
      [{ x: 80, y: 84, r: 20, ok: true, conf: '94.0%' }, { x: 158, y: 78, r: 22, ok: true, conf: '93.5%' }, { x: 242, y: 86, r: 19, ok: false, conf: '28.0%' }]
    ];
    const people = scenes[sample];

    people.forEach(per => {
      ctx.fillStyle = per.ok ? '#3b82f6' : '#64748b';
      ctx.beginPath(); ctx.ellipse(cx + per.x, cy + per.y + per.r + 20, per.r * 1.45, 20, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2c4a8';
      ctx.beginPath(); ctx.arc(cx + per.x, cy + per.y, per.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(cx + per.x, cy + per.y - 4, per.r, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(cx + per.x - 6, cy + per.y - 1, 2.1, 0, Math.PI * 2); ctx.arc(cx + per.x + 6, cy + per.y - 1, 2.1, 0, Math.PI * 2); ctx.fill();
    });

    if (p.hasHaar) {
      people.forEach((per, idx) => {
        const bx = cx + per.x - per.r - 6, by = cy + per.y - per.r - 6, bs = (per.r + 6) * 2;
        if (!p.hasMultiFace && idx > 0) {
          // VISUALLY SHOW MISSED PERSON IN SINGLE MODE!
          ctx.strokeStyle = '#ef4444'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.8;
          ctx.strokeRect(bx, by, bs, bs); ctx.setLineDash([]);
          ctx.fillStyle = '#dc2626'; ctx.fillRect(bx - 4, by - 16, bs + 26, 16);
          ctx.fillStyle = '#fff'; ctx.font = '700 9px monospace';
          ctx.fillText('✗ ПРОПУЩЕН!', bx, by - 4);
          return;
        }
        const col = !p.hasClassifier ? '#f59e0b' : (per.ok ? '#10b981' : '#ef4444');
        ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.strokeRect(bx, by, bs, bs);
        ctx.fillStyle = col; ctx.fillRect(bx, by - 16, bs + 22, 16);
        ctx.fillStyle = '#fff'; ctx.font = '700 9.5px monospace';
        ctx.fillText(p.hasClassifier ? (per.ok ? 'СВОЙ ' + per.conf : 'ЧУЖОЙ!') : 'РЕГР: 1.84?', bx + 4, by - 4);
      });
    } else {
      ctx.fillStyle = 'rgba(15,23,42,0.72)'; ctx.fillRect(cx, cy, cw, ch);
      ctx.fillStyle = '#fca5a5'; ctx.font = '700 12px monospace';
      ctx.fillText('✗ HaarObjectDetector НЕ ПОДКЛЮЧЁН', cx + 24, cy + 72);
    }

    // Right status box
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(332, cy, 174, ch, 8); ctx.fill();
    [
      { ok: p.hasHaar, txt: p.hasHaar ? '✓ Haar Cascade ON' : '✗ Haar выключен' },
      { ok: p.hasMultiFace, txt: p.hasMultiFace ? `✓ Лица: ${people.length}/${people.length} (Avg)` : `✗ Single: 1/${people.length}!` },
      { ok: p.hasClassifier, txt: p.hasClassifier ? '✓ Класс: Свой/Чужой' : '✗ Регрессия 1.84' },
      { ok: p.hasPrivacy, txt: p.hasPrivacy ? '✓ 152-ФЗ: Private' : '✗ Public (Штраф!)' },
      { ok: p.hasMetric, txt: p.hasMetric ? '✓ Точность: 95.8%' : '✗ Нет Accuracy' }
    ].forEach((l, i) => {
      ctx.fillStyle = l.ok ? '#6ee7b7' : '#fca5a5';
      ctx.font = '700 10.5px monospace';
      ctx.fillText(l.txt, 342, cy + 23 + i * 26);
    });

    const okAll = p.hasHaar && p.hasMultiFace && p.hasClassifier && p.hasPrivacy && p.hasMetric;
    ctx.fillStyle = okAll ? '#064e3b' : '#7f1d1d';
    ctx.beginPath(); ctx.roundRect(14, 180, W - 28, 38, 8); ctx.fill();
    ctx.fillStyle = okAll ? '#6ee7b7' : '#fecaca';
    ctx.font = '700 11.5px monospace';
    let bMsg = '✓ СКУД ГОТОВ: все лица распознаны, доступ разграничен, 152-ФЗ соблюдён';
    if (!p.hasHaar) bMsg = '✗ КАМЕРА СЛЕПА: подключите HaarObjectDetector';
    else if (!p.hasMultiFace) bMsg = `✗ РЕЖИМ SINGLE: ${people.length - 1} чел. в толпе прошли мимо камеры! Смените на Average`;
    else if (!p.hasClassifier) bMsg = '✗ ОШИБКА МОДЕЛИ: регрессия выдаёт число 1.84 вместо СВОЙ / ЧУЖОЙ';
    else if (!p.hasPrivacy) bMsg = '✗ НАРУШЕНИЕ 152-ФЗ: включите Private защиту биометрии!';
    else if (!p.hasMetric) bMsg = '⚠ ДОБАВЬТЕ МЕТРИКУ Accuracy для приёмки системы безопасности';
    ctx.fillText(bMsg, 24, 203);
  }

  /* ==================== MODULE B - TEAM 3: ESTATE ML (EVERY BUG VISIBLY WARPS CHART!) ==================== */
  function drawEstateML(canvas, params, sampleIdx) {
    const W = 520, H = 232;
    const ctx = fitCanvas(canvas, W, H);
    const p = Object.assign({ hasRegression: false, hasKMeans3: false, hasTextFilter: false, hasOutlierGuard: false, hasR2: false }, params || {});
    const sample = Number(sampleIdx || 0) % 3;

    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);
    const gx = 46, gy = 26, gw = 310, gh = 142;
    ctx.fillStyle = '#111827'; ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);

    ctx.fillStyle = '#94a3b8'; ctx.font = '700 10px monospace';
    ctx.fillText('ЦЕНЫ КВАРТИР: KMEANS + РЕГРЕССИЯ + АНТИФРОД', gx, 16);
    ctx.fillText('Площадь (30..100 м²)', gx + 96, gy + gh + 14);
    ctx.save(); ctx.translate(15, gy + 104); ctx.rotate(-Math.PI / 2); ctx.fillText('Цена (млн ₽)', 0, 0); ctx.restore();

    const sx = a => gx + ((a - 25) / 78) * gw;
    const sy = pr => gy + gh - ((pr - 2) / 23) * gh;
    const clColors = ['#38bdf8', '#34d399', '#a78bfa'];

    for (let i = 0; i < 42; i++) {
      const area = 30 + (i / 41) * 68;
      const price = 5.2 + (area - 30) * 0.25 + Math.sin((i + sample * 7) * 9.3) * 0.8;
      ctx.fillStyle = p.hasKMeans3 ? clColors[area < 52 ? 0 : area < 76 ? 1 : 2] : '#94a3b8';
      ctx.beginPath(); ctx.arc(sx(area), sy(price), 3.4, 0, Math.PI * 2); ctx.fill();
    }

    // 5 Fraudulent fake outliers
    const fakes = [{ area: 86, price: 4.1 }, { area: 92, price: 3.6 }, { area: 78, price: 4.8 }, { area: 89, price: 5.0 }, { area: 95, price: 4.4 }];
    fakes.forEach(fk => {
      const fx = sx(fk.area), fy = sy(fk.price);
      if (p.hasOutlierGuard && p.hasTextFilter) {
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(fx - 4, fy - 4); ctx.lineTo(fx + 4, fy + 4); ctx.moveTo(fx + 4, fy - 4); ctx.lineTo(fx - 4, fy + 4); ctx.stroke();
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(fx, fy, 4.8, 0, Math.PI * 2); ctx.fill();
      }
    });
    if (!p.hasOutlierGuard || !p.hasTextFilter) {
      ctx.fillStyle = '#fca5a5'; ctx.font = '700 9px monospace';
      ctx.fillText(!p.hasTextFilter ? '5 ФЕЙКОВ + СПАМ!' : '5 ФЕЙКОВ (ВЫБРОСЫ!)', sx(64), sy(6.5));
    }

    // Regression line OR broken KMeans flat line!
    if (p.hasRegression) {
      const clean = p.hasOutlierGuard && p.hasTextFilter;
      const halfClean = p.hasOutlierGuard || p.hasTextFilter;
      ctx.strokeStyle = clean ? '#10b981' : '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx(30), sy(clean ? 5.2 : 6.0));
      ctx.lineTo(sx(98), sy(clean ? 22.2 : (halfClean ? 17.8 : 13.8))); // Visibly snaps upward as spam & outliers are removed!
      ctx.stroke();
      if (!clean) {
        ctx.fillStyle = '#fcd34d'; ctx.font = '700 9px monospace';
        ctx.fillText('↓ ФЕЙКИ ТЯНУТ ЦЕНУ ВНИЗ!', sx(42), sy(12.2));
      }
    } else {
      // Broken KMeans outputs flat class number instead of price!
      ctx.strokeStyle = '#ef4444'; ctx.setLineDash([5, 3]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx(30), sy(4)); ctx.lineTo(sx(98), sy(4)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#fca5a5'; ctx.font = '700 9.5px monospace';
      ctx.fillText('✗ KMeans выдал номер кластера (1) вместо цены!', sx(30), sy(9.2));
    }

    // Right metrics
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(368, gy, 138, gh, 8); ctx.fill();
    const clean = p.hasOutlierGuard && p.hasTextFilter;
    const r2Val = !p.hasRegression ? 'N/A ✗' : (clean ? '0.94 ✓' : (p.hasOutlierGuard || p.hasTextFilter ? '0.73 ⚠' : '0.51 ✗'));
    [
      { ok: p.hasRegression, t: p.hasRegression ? '✓ Регрессия OLS' : '✗ KMeans в цене!' },
      { ok: p.hasKMeans3, t: p.hasKMeans3 ? '✓ KMeans (k=3)' : '✗ 1 серый ком' },
      { ok: p.hasTextFilter, t: p.hasTextFilter ? '✓ Антиспам ON' : '✗ Спам в текстах' },
      { ok: p.hasOutlierGuard, t: p.hasOutlierGuard ? '✓ 3σ Выбросы OFF' : '✗ Фейки в базе' },
      { ok: p.hasR2 && clean && p.hasRegression, t: 'Точность R²: ' + r2Val }
    ].forEach((it, i) => {
      ctx.fillStyle = it.ok ? '#6ee7b7' : '#fca5a5';
      ctx.font = '700 10.5px monospace';
      ctx.fillText(it.t, 377, gy + 24 + i * 25);
    });

    const okAll = p.hasRegression && p.hasKMeans3 && p.hasTextFilter && p.hasOutlierGuard && p.hasR2;
    ctx.fillStyle = okAll ? '#064e3b' : '#7f1d1d';
    ctx.beginPath(); ctx.roundRect(14, 190, W - 28, 30, 7); ctx.fill();
    ctx.fillStyle = okAll ? '#6ee7b7' : '#fecaca';
    ctx.font = '700 11px monospace';
    const area = [45, 65, 85][sample], pr = (5.2 + (area - 30) * 0.25).toFixed(1), seg = ['Эконом', 'Комфорт', 'Бизнес'][sample];
    let eMsg = `✓ ЧЕСТНАЯ ОЦЕНКА (${area} м² · ${seg}): ${pr} млн ₽ · R²=0.94 · Фейки отсеяны`;
    if (!p.hasRegression) eMsg = '✗ ОШИБКА: KMeans не умеет считать цену в рублях - нужна Регрессия!';
    else if (!clean) eMsg = '⚠ МОШЕННИКИ ОБВАЛИЛИ ПРОГНОЗ НА 38%: включите TFIDF антиспам и 3σ фильтр!';
    else if (!p.hasKMeans3) eMsg = '⚠ СЕГМЕНТЫ НЕ РАЗДЕЛЕНЫ: поменяйте KMeans(1) на KMeans(3)';
    else if (!p.hasR2) eMsg = '⚠ ДОБАВЬТЕ РАСЧЁТ R² (RSquared) для контроля точности модели';
    ctx.fillText(eMsg, 24, 209);
  }

  /* ==================== MODULE C: REAL EXECUTABLE POISSON + 3-SIGMA CHARTS ==================== */
  function drawStatsDual(canvas, opts) {
    const W = 520, H = 222;
    const ctx = fitCanvas(canvas, W, H);
    const o = Object.assign({
      lambda: 5, minServers: 1, capacityPerServer: 3, poissonFn: null,
      mu: 120, sigma: 15, threshold: 120, ok3Sigma: false, okPois: false, okZ: false
    }, opts || {});

    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);

    // LEFT: LIVE POISSON HISTOGRAM + MOVING CAPACITY LINE
    const lx = 18, ly = 32, lw = 228, lh = 126;
    const srv = Math.max(0, Math.floor(Number(o.minServers) || 0));
    const cap = srv * o.capacityPerServer;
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

    ctx.fillStyle = '#0f172a'; ctx.font = '700 10.5px monospace';
    ctx.fillText(`1. ПУАССОН (λ=${o.lambda}, серверов=${srv}, ёмк=${cap})`, lx, 18);

    const bw = lw / (maxK + 1);
    probs.forEach((pr, k) => {
      const bh = (pr / maxP) * (lh - 16);
      ctx.fillStyle = k > cap ? '#ef4444' : '#2563eb';
      ctx.fillRect(lx + k * bw + 1, ly + lh - bh, Math.max(2, bw - 2), bh);
    });
    ctx.strokeStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(lx, ly + lh); ctx.lineTo(lx + lw, ly + lh); ctx.stroke();

    // Draw moving vertical capacity wall!
    if (pFn && cap <= maxK) {
      const cxWall = lx + (cap + 0.9) * bw;
      ctx.strokeStyle = overload < 0.01 ? '#059669' : '#dc2626';
      ctx.setLineDash([4, 3]); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(cxWall, ly); ctx.lineTo(cxWall, ly + lh); ctx.stroke(); ctx.setLineDash([]);
    }

    const slaOk = overload < 0.01 && cap > 0 && pFn && probs.some(v => v > 0.05);
    ctx.fillStyle = slaOk ? '#059669' : '#dc2626';
    ctx.font = '700 10.5px monospace';
    ctx.fillText(pFn ? `Отказов 503: ${(overload * 100).toFixed(2)}% ${slaOk ? '(< 1% ✓)' : '(ПЕРЕГРУЗКА! ✗)'}` : 'Формула poissonProb не задана ✗', lx, 178);

    // RIGHT: NORMAL BELL CURVE WITH DYNAMIC THRESHOLD LINE!
    const rx = 274, ry = 32, rw = 228, rh = 126;
    ctx.fillStyle = '#0f172a'; ctx.font = '700 10.5px monospace';
    ctx.fillText(`2. НОРМАЛЬНОЕ (μ=${o.mu}, σ=${o.sigma})`, rx, 18);

    const xMin = o.mu - 4 * o.sigma, xMax = o.mu + 4.5 * o.sigma;
    const nx = v => rx + ((v - xMin) / (xMax - xMin)) * rw;

    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const v = xMin + (i / 80) * (xMax - xMin);
      const z = (v - o.mu) / o.sigma;
      const px = nx(v), py = ry + rh - Math.exp(-0.5 * z * z) * (rh - 20);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rx, ry + rh); ctx.lineTo(rx + rw, ry + rh); ctx.stroke();

    const thVal = Number.isFinite(Number(o.threshold)) ? Number(o.threshold) : o.mu;
    const tx = nx(Math.min(xMax, Math.max(xMin, thVal)));
    ctx.strokeStyle = o.ok3Sigma ? '#059669' : '#dc2626';
    ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx, ry + 6); ctx.lineTo(tx, ry + rh); ctx.stroke(); ctx.setLineDash([]);

    // Sample latencies: 5 normal (108..148ms) + 1 real spike (178ms)
    [108, 118, 124, 134, 148, 178].forEach(val => {
      const flagged = val > thVal;
      ctx.fillStyle = flagged ? '#ef4444' : '#10b981';
      ctx.beginPath(); ctx.arc(nx(val), ry + rh - 8, 4, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = o.ok3Sigma ? '#059669' : '#dc2626';
    ctx.font = '700 10.5px monospace';
    ctx.fillText(`Порог 3σ: ${thVal} мс ${o.ok3Sigma ? '(165 ✓)' : '(ложные тревоги! ✗)'}`, rx, 178);

    // Bottom zScore / Outlier guard badge
    ctx.fillStyle = o.okZ ? '#ecfdf5' : '#fef2f2';
    ctx.strokeStyle = o.okZ ? '#a7f3d0' : '#fecaca';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(18, 190, W - 36, 24, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = o.okZ ? '#065f46' : '#991b1b';
    ctx.font = '700 10.5px monospace';
    ctx.fillText(o.okZ
      ? '✓ zScore / isOutlier: аномалия 320 тыс.₽ (z = +6σ > 3σ) автоматически заблокирована!'
      : '✗ zScore / isOutlier не работает: фейковые выбросы +6σ пропускаются в систему!', 28, 206);
  }

  global.VektorViz = { drawCloudFlow, drawMetalCV, drawCampusCV, drawEstateML, drawStatsDual };
})(window);
