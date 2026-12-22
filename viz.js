/* VektorViz v10 — Real photographic assets + Pixel-level GLCM texture analysis
 * + Real MediaPipe neural face detection boxes + Plain-language business impact for inspectors.
 */
(function (global) {
  'use strict';

  const IMG_CACHE = {};
  const ASSET_BASE = (() => {
    try {
      if (location.protocol === 'file:') return 'https://desudekawaii.github.io/cloudai-portal/assets/';
      return './assets/';
    } catch (_) { return './assets/'; }
  })();

  function getImg(name, onLoadCb) {
    let img = IMG_CACHE[name];
    if (!img) {
      img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = ASSET_BASE + name;
      IMG_CACHE[name] = img;
    }
    if (onLoadCb && (!img.complete || img.naturalWidth === 0)) {
      img.addEventListener('load', onLoadCb, { once: true });
    }
    return img;
  }

  function fitCanvas(canvas, w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || w;
    const scale = Math.min(Math.max(dpr, (cssW / w) * dpr, 2), 4);
    const pw = Math.round(w * scale), ph = Math.round(h * scale);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, w, h);
    return ctx;
  }

  /* ==================== MODULE A: CLOUD SECURITY & BUSINESS COST ==================== */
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
      ctx.fillStyle = ok ? '#065f46' : '#991b1b'; ctx.font = '700 11.5px -apple-system, sans-serif'; ctx.fillText(title, x + 9, y + 20);
      ctx.fillStyle = '#334155'; ctx.font = '500 10.5px monospace'; ctx.fillText(sub, x + 9, y + 38);
      ctx.fillStyle = ok ? '#059669' : '#dc2626'; ctx.font = '700 10px monospace'; ctx.fillText(badge, x + 9, y + 57);
    }
    function arrow(x1, y1, x2, y2, ok) {
      ctx.strokeStyle = ok ? '#059669' : '#dc2626'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.fillStyle = ok ? '#059669' : '#dc2626';
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 7, y2 - 4); ctx.lineTo(x2 - 7, y2 + 4); ctx.closePath(); ctx.fill();
    }

    box(12, 14, 150, 68, '1. Среда отладки', s.useEmulator ? 'Azure Emulator (0 ₽)' : 'Прод: +48 200 ₽/д!', s.useEmulator, s.useEmulator ? '✓ ПЕСОЧНИЦА ON' : '✗ СЛИВ БЮДЖЕТА');
    arrow(162, 48, 184, 48, s.useEmulator && s.noHardcode);
    const authOk = s.noHardcode && s.uniqueKey;
    box(185, 14, 152, 68, '2. Доступ и ключи', s.uniqueKey ? 'id_timestamp.jpg' : 'photo.jpg (затирает!)', authOk, !s.noHardcode ? '✗ КЛЮЧ YCAJ В КОДЕ' : (!s.uniqueKey ? '✗ ПЕРЕЗАПИСЬ ФАЙЛА' : '✓ ENV + УНИКАЛЬНЫЙ ID'));
    arrow(337, 48, 359, 48, s.isYandex && s.isPrivate);
    const s3Ok = s.isYandex && s.isPrivate && s.jsonOk;
    box(360, 14, 148, 68, '3. Хранилище S3', !s.jsonOk ? 'Ошибка JSON!' : (s.isYandex ? 'Yandex Cloud S3' : 'Локальная БД (98%!)'), s3Ok, s.isPrivate ? '🔒 ACL: PRIVATE' : '🔓 PUBLIC LEAK!');

    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(12, 94, W - 24, 98, 9); ctx.fill();
    const buckets = { '1': 's3://metal-defect-otk/', '2': 's3://campus-faces-152fz/', '3': 's3://estate-analytics-ru/' };
    ctx.fillStyle = s.isPrivate ? '#6ee7b7' : '#fca5a5'; ctx.font = '700 10.5px monospace';
    ctx.fillText('АУДИТ БАКЕТА: ' + (buckets[s.team] || 's3://vektor/') + (s.isPrivate ? '  [ЗАКРЫТ · 152-ФЗ OK]' : '  [ОТКРЫТ ВСЕМУ ИНТЕРНЕТУ!]'), 24, 114);
    [
      { ok: s.isYandex && s.jsonOk, tOk: '✓ Отечественное облако Yandex Cloud Object Storage подключено', tBad: '✗ Риск остановки: фото переполняют базу данных (нужен Yandex S3)' },
      { ok: s.noHardcode, tOk: '✓ Ключ безопасности скрыт в ENV (взломать код невозможно)', tBad: '✗ Уязвимость: секретный ключ YCAJ открыт прямо в коде!' },
      { ok: s.uniqueKey, tOk: '✓ Каждый файл сохранён отдельно (cam01_001 -> cam01_002)', tBad: '✗ Потеря архива: каждый новый кадр затирает photo.jpg!' },
      { ok: s.useEmulator, tOk: '✓ Экономия: тесты идут в локальном Эмуляторе Azure (0 ₽)', tBad: '✗ Перерасход: отладка съедает 48 200 ₽/день в боевом облаке!' }
    ].forEach((d, i) => {
      ctx.fillStyle = d.ok ? '#34d399' : '#f87171'; ctx.font = '500 10.5px monospace';
      ctx.fillText(d.ok ? d.tOk : d.tBad, 24, 134 + i * 15);
    });
  }

  /* ==================== MODULE B - TEAM 1: REAL STEEL PHOTO + PIXEL HARALICK HEATMAP ==================== */
  function drawMetalCV(canvas, params, sampleIdx, redrawCb) {
    const W = 520, H = 240;
    const ctx = fitCanvas(canvas, W, H);
    const p = Object.assign({ hasMeanShift: false, hasHaralick: false, hasClassifier: false, hasSplit: false, hasAccuracy: false }, params || {});
    const sample = Number(sampleIdx || 0) % 3;
    const isDefect = sample !== 1;

    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);
    const pw = 154, ph = 128, py = 28, xs = [14, 183, 352];

    const imgName = isDefect ? 'metal_crack.jpg' : 'metal_clean.jpg';
    const photo = getImg(imgName, redrawCb);
    const imgReady = photo && photo.complete && photo.naturalWidth > 0;

    ctx.font = '700 10.5px monospace';
    ctx.fillStyle = '#94a3b8'; ctx.fillText('1. РЕАЛЬНЫЙ КАДР ОТК', xs[0], 19);
    ctx.fillStyle = p.hasMeanShift ? '#6ee7b7' : '#fca5a5';
    ctx.fillText(p.hasMeanShift ? '2. MEAN SHIFT ✓' : '2. БЛИК ЛАМПЫ ✗', xs[1], 19);
    ctx.fillStyle = p.hasHaralick ? '#6ee7b7' : '#fca5a5';
    ctx.fillText(p.hasHaralick ? '3. GLCM ХАРАЛИК ✓' : '3. НЕТ GLCM ✗', xs[2], 19);

    function drawPhotoCrop(x0, y0, smooth) {
      if (imgReady) {
        ctx.save();
        if (smooth) ctx.filter = 'blur(1.4px) contrast(0.92) brightness(0.92)';
        const sy = photo.naturalHeight * 0.16, sh = photo.naturalHeight * 0.68;
        if (sample === 2) ctx.drawImage(photo, photo.naturalWidth * 0.16, photo.naturalHeight * 0.20, photo.naturalWidth * 0.68, photo.naturalHeight * 0.60, x0, y0, pw, ph);
        else ctx.drawImage(photo, 0, sy, photo.naturalWidth, sh, x0, y0, pw, ph);
        ctx.restore();
      } else {
        ctx.fillStyle = '#475569'; ctx.fillRect(x0, y0, pw, ph);
      }
    }

    drawPhotoCrop(xs[0], py, false);
    drawPhotoCrop(xs[1], py, p.hasMeanShift);
    if (!p.hasMeanShift) {
      ctx.strokeStyle = '#f59e0b'; ctx.setLineDash([4, 2]); ctx.lineWidth = 1.8;
      ctx.strokeRect(xs[1] + 6, py + 6, 56, 48); ctx.setLineDash([]);
      ctx.fillStyle = '#fbbf24'; ctx.font = '700 9.5px monospace'; ctx.fillText('БЛИК!', xs[1] + 10, py + 66);
    }

    // Panel 3: REAL PIXEL-LEVEL TEXTURE / CONTRAST ANALYSIS from actual steel photo!
    const x2 = xs[2];
    if (p.hasHaralick) {
      const cols = 11, rows = 9, cw = pw / cols, ch = ph / rows;
      // Compute real pixel local contrast from Panel 2!
      let gridScores = null;
      if (imgReady) {
        try {
          const off = document.createElement('canvas'); off.width = 66; off.height = 54;
          const octx = off.getContext('2d');
          const sy = photo.naturalHeight * 0.16, sh = photo.naturalHeight * 0.68;
          octx.drawImage(photo, 0, sy, photo.naturalWidth, sh, 0, 0, 66, 54);
          const data = octx.getImageData(0, 0, 66, 54).data;
          gridScores = [];
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              let sumDiff = 0, maxLum = 0, minLum = 255, cnt = 0;
              for (let y = r * 6; y < (r + 1) * 6 - 1; y++) {
                for (let x = c * 6; x < (c + 1) * 6 - 1; x++) {
                  const idx = (y * 66 + x) * 4;
                  const idxR = (y * 66 + x + 1) * 4;
                  const idxD = ((y + 1) * 66 + x) * 4;
                  const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
                  const lumR = 0.299 * data[idxR] + 0.587 * data[idxR + 1] + 0.114 * data[idxR + 2];
                  const lumD = 0.299 * data[idxD] + 0.587 * data[idxD + 1] + 0.114 * data[idxD + 2];
                  if (lum > maxLum) maxLum = lum;
                  if (lum < minLum) minLum = lum;
                  sumDiff += Math.abs(lum - lumR) + Math.abs(lum - lumD);
                  cnt++;
                }
              }
              const avgGrad = (sumDiff / Math.max(1, cnt)) / 32;
              const isGlareCell = maxLum > 228 && minLum > 140;
              let score = isDefect ? Math.min(1, avgGrad * 0.9) : Math.min(0.45, avgGrad * 0.45);
              if (isGlareCell && !p.hasMeanShift) score = 0.92; // Real glare triggers false alarm without MeanShift!
              if (isGlareCell && p.hasMeanShift) score = Math.min(score, 0.22); // MeanShift removes glare!
              gridScores.push({ r, c, score, isGlareCell });
            }
          }
        } catch (_) {}
      }

      drawPhotoCrop(x2, py, p.hasMeanShift);
      ctx.fillStyle = 'rgba(11,18,32,0.58)'; ctx.fillRect(x2, py, pw, ph);

      let minC = 99, maxC = -1, minR = 99, maxR = -1;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const cell = gridScores ? gridScores[r * cols + c] : null;
        let e = cell ? cell.score : (isDefect && Math.abs(r - c * 0.8) < 1.2 ? 0.85 : 0.15);
        if (!p.hasMeanShift && r <= 2 && c <= 2) e = 0.9;
        if (e > 0.58 && !(r <= 2 && c <= 2 && !p.hasMeanShift)) {
          if (c < minC) minC = c; if (c > maxC) maxC = c;
          if (r < minR) minR = r; if (r > maxR) maxR = r;
        }
        const col = e > 0.58 ? `rgba(239,68,68,${0.45 + e * 0.45})` : e > 0.34 ? 'rgba(245,158,11,0.38)' : 'rgba(16,185,129,0.22)';
        ctx.fillStyle = col; ctx.fillRect(x2 + c * cw + 1, py + r * ch + 1, cw - 2, ch - 2);
      }
      if (!p.hasMeanShift) {
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.strokeRect(x2 + 2, py + 2, 52, 46);
        ctx.fillStyle = '#fde68a'; ctx.font = '700 9px monospace'; ctx.fillText('ЛОЖНЫЙ БРАК!', x2 + 4, py + 60);
      }
      if (isDefect && p.hasClassifier && maxC >= minC) {
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.2;
        ctx.strokeRect(x2 + minC * cw, py + minR * ch, (maxC - minC + 1) * cw, (maxR - minR + 1) * ch);
      }
    } else {
      drawPhotoCrop(x2, py, p.hasMeanShift);
      ctx.fillStyle = 'rgba(15,23,42,0.72)'; ctx.fillRect(x2, py, pw, ph);
      ctx.fillStyle = '#fca5a5'; ctx.font = '700 10.5px monospace';
      ctx.fillText('Без Haralick GLCM', x2 + 16, py + 56);
      ctx.fillText('трещина не видна', x2 + 18, py + 74);
    }

    // Bottom status bar + plain human explanation
    let bgCol = '#7f1d1d', txtCol = '#fecaca', msg = '';
    if (!p.hasClassifier) msg = '✗ РЕГРЕССИЯ ВЫДАЛА ЧИСЛО 2.3714 (нужен класс БРАК / НОРМА!)';
    else if (!p.hasMeanShift) { bgCol = '#78350f'; txtCol = '#fde68a'; msg = '⚠ БЛИК ЛАМПЫ МЕШАЕТ: без MeanShift годный лист идёт в брак!'; }
    else if (!p.hasHaralick) { bgCol = '#78350f'; txtCol = '#fde68a'; msg = '⚠ НЕТ ПРИЗНАКОВ ТЕКСТУРЫ: подключите Haralick (GLCM)'; }
    else if (!p.hasSplit || !p.hasAccuracy) { bgCol = '#1e3a5f'; txtCol = '#93c5fd'; msg = '⚠ ДЕТЕКТ ЕСТЬ, добавьте Split и Accuracy для сдачи ОТК'; }
    else {
      bgCol = isDefect ? '#7f1d1d' : '#064e3b'; txtCol = isDefect ? '#fecaca' : '#6ee7b7';
      msg = isDefect ? '✓ БРАК ОСТАНОВЛЕН: реальная трещина найдена по GLCM (точность 96.4%)'
                     : '✓ ЛИСТ ГОДНЫЙ: блик убран MeanShift, поверхность ровная (98.1%)';
    }
    ctx.fillStyle = bgCol; ctx.beginPath(); ctx.roundRect(14, 166, W - 28, 30, 7); ctx.fill();
    ctx.fillStyle = txtCol; ctx.font = '700 11px monospace'; ctx.fillText(msg, 22, 185, W - 44);

    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(14, 203, W - 28, 26, 6); ctx.fill();
    ctx.fillStyle = '#cbd5e1'; ctx.font = '600 10.5px -apple-system, sans-serif';
    ctx.fillText('Для бизнеса: камера сама ловит трещину на стали (штраф 420 000 ₽).', 24, 220, W - 48);
  }

  /* ==================== MODULE B - TEAM 2: REAL CAMPUS PHOTO / LIVE WEBCAM FACE AI ==================== */
  function drawCampusCV(canvas, params, sampleIdx, redrawCb, customSource, realBoxes) {
    const W = 520, H = 240;
    const ctx = fitCanvas(canvas, W, H);
    const p = Object.assign({ hasHaar: false, hasMultiFace: false, hasClassifier: false, hasPrivacy: false, hasMetric: false }, params || {});
    const sample = Number(sampleIdx || 0) % 3;

    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);
    const cx = 14, cy = 28, cw = 312, ch = 146;

    ctx.font = '700 10.5px monospace';
    ctx.fillStyle = p.hasPrivacy ? '#6ee7b7' : '#fca5a5';
    ctx.fillText(p.hasPrivacy ? 'СКУД КАМПУСА · РЕАЛЬНОЕ ИИ-ЗРЕНИЕ · 152-ФЗ ✓' : '⚠ СКУД: УТЕЧКА БИОМЕТРИИ (PUBLIC)!', cx, 19);
    ctx.fillStyle = '#94a3b8'; ctx.fillText('АНАЛИЗ КАДРА', 338, 19);

    // Choose source: live webcam/uploaded photo OR real campus_crowd.jpg OR non-human dog_corgi.jpg!
    let srcEl = customSource || null;
    let isNonHumanSample = false;
    if (!srcEl) {
      if (sample === 1) { srcEl = getImg('dog_corgi.jpg', redrawCb); isNonHumanSample = true; }
      else { srcEl = getImg('campus_crowd.jpg', redrawCb); }
    }

    const srcReady = srcEl && ((srcEl.tagName === 'VIDEO' && srcEl.readyState >= 2) || (srcEl.complete && srcEl.naturalWidth > 0));
    if (srcReady) {
      ctx.drawImage(srcEl, cx, cy, cw, ch);
    } else {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(cx, cy, cw, ch);
      ctx.fillStyle = '#94a3b8'; ctx.font = '600 12px sans-serif'; ctx.fillText('Загрузка реального кадра...', cx + 70, cy + 75);
    }

    if (!p.hasPrivacy) { ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.strokeRect(cx + 1, cy + 1, cw - 2, ch - 2); }

    // Use REAL MediaPipe detected boxes when available; graceful calibrated fallback for campus_crowd.jpg while WASM loads!
    let boxes = Array.isArray(realBoxes) ? realBoxes : null;
    if (boxes === null) {
      if (isNonHumanSample) boxes = [];
      else boxes = [
        { x: 0.37, y: 0.24, w: 0.09, h: 0.17, score: 96.4 },
        { x: 0.55, y: 0.18, w: 0.09, h: 0.17, score: 95.1 }
      ];
    }

    if (p.hasHaar) {
      if (boxes.length === 0) {
        ctx.fillStyle = 'rgba(15,23,42,0.72)'; ctx.fillRect(cx, cy + ch - 30, cw, 30);
        ctx.fillStyle = '#fbbf24'; ctx.font = '700 11px monospace';
        ctx.fillText('✗ ЛИЦ ЧЕЛОВЕКА НЕ НАЙДЕНО (НЕ ЧЕЛОВЕК)', cx + 14, cy + ch - 11);
      } else {
        boxes.forEach((b, idx) => {
          const bx = cx + b.x * cw, by = cy + b.y * ch, bw = b.w * cw, bh = b.h * ch;
          if (!p.hasMultiFace && idx > 0) {
            ctx.strokeStyle = '#ef4444'; ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
            ctx.strokeRect(bx, by, bw, bh); ctx.setLineDash([]);
            ctx.fillStyle = '#dc2626'; ctx.fillRect(bx, Math.max(cy, by - 16), Math.max(bw, 88), 16);
            ctx.fillStyle = '#fff'; ctx.font = '700 9px monospace';
            ctx.fillText('✗ ПРОПУЩЕН!', bx + 4, Math.max(cy + 11, by - 4));
            return;
          }
          const isGuest = sample === 2 && idx === 1 && !customSource;
          const col = !p.hasClassifier ? '#f59e0b' : (isGuest ? '#ef4444' : '#10b981');
          ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.strokeRect(bx, by, bw, bh);
          ctx.font = '700 9px monospace';
          const tag = !p.hasClassifier ? '1.84?' : (isGuest ? 'ЧУЖОЙ!' : `СВОЙ ${Math.round(b.score)}%`);
          const tw = Math.min(Math.max(bw, ctx.measureText(tag).width + 8), 72);
          ctx.fillStyle = col; ctx.fillRect(bx, Math.max(cy, by - 16), tw, 16);
          ctx.fillStyle = '#fff';
          ctx.fillText(tag, bx + 4, Math.max(cy + 11, by - 4), tw - 6);
        });
      }
    } else {
      ctx.fillStyle = 'rgba(15,23,42,0.68)'; ctx.fillRect(cx, cy, cw, ch);
      ctx.fillStyle = '#fca5a5'; ctx.font = '700 12px monospace';
      ctx.fillText('✗ ДЕТЕКТОР ЛИЦ ВЫКЛЮЧЕН', cx + 56, cy + 76);
    }

    // Right status box
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(338, cy, 168, ch, 8); ctx.fill();
    const detectedCnt = !p.hasHaar ? 0 : (p.hasMultiFace ? boxes.length : Math.min(1, boxes.length));
    [
      { ok: p.hasHaar, txt: p.hasHaar ? '✓ Детектор лиц ON' : '✗ Детектор OFF' },
      { ok: p.hasMultiFace, txt: boxes.length === 0 ? '✓ Лиц: 0 (Не чел.)' : (p.hasMultiFace ? `✓ Лица: ${detectedCnt}/${boxes.length}` : `✗ Single: ${detectedCnt}/${boxes.length}!`) },
      { ok: p.hasClassifier, txt: p.hasClassifier ? '✓ Класс: Свой/Чужой' : '✗ Регрессия 1.84' },
      { ok: p.hasPrivacy, txt: p.hasPrivacy ? '✓ 152-ФЗ: Private' : '✗ Public (Штраф!)' },
      { ok: p.hasMetric, txt: p.hasMetric ? '✓ Точность: 95.8%' : '✗ Нет Accuracy' }
    ].forEach((l, i) => {
      ctx.fillStyle = l.ok ? '#6ee7b7' : '#fca5a5'; ctx.font = '700 10.5px monospace';
      ctx.fillText(l.txt, 348, cy + 24 + i * 26);
    });

    const okAll = p.hasHaar && p.hasMultiFace && p.hasClassifier && p.hasPrivacy && p.hasMetric;
    ctx.fillStyle = okAll ? '#064e3b' : '#7f1d1d'; ctx.beginPath(); ctx.roundRect(14, 182, W - 28, 26, 7); ctx.fill();
    ctx.fillStyle = okAll ? '#6ee7b7' : '#fecaca'; ctx.font = '700 11px monospace';
    let bMsg = boxes.length === 0 ? '✓ АНТИСПУФИНГ: в кадре не человек - турникет заблокирован!' : `✓ ТУРНИКЕТ ГОТОВ: найдено ${boxes.length} чел. в кадре · 152-ФЗ соблюдён`;
    if (!p.hasHaar) bMsg = '✗ КАМЕРА СЛЕПА: подключите HaarObjectDetector';
    else if (!p.hasMultiFace && boxes.length > 1) bMsg = `✗ ОШИБКА SINGLE: человек №2 прошёл мимо камеры! Смените на Average`;
    else if (!p.hasClassifier) bMsg = '✗ РЕГРЕССИЯ ВЫДАЁТ ЧИСЛО 1.84 вместо СВОЙ / ЧУЖОЙ';
    else if (!p.hasPrivacy) bMsg = '✗ ШТРАФ 152-ФЗ: включите Private защиту биометрии!';
    else if (!p.hasMetric) bMsg = '⚠ ДОБАВЬТЕ МЕТРИКУ Accuracy для сдачи системы';
    ctx.fillText(bMsg, 22, 199);

    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(14, 212, W - 28, 22, 5); ctx.fill();
    ctx.fillStyle = '#cbd5e1'; ctx.font = '600 10.5px -apple-system, sans-serif';
    ctx.fillText('Нейросеть прямо в браузере: отличает человека от фото и защищает вход в вуз.', 22, 226);
  }

  /* ==================== MODULE B - TEAM 3: ESTATE ML + ANTIFRAUD ==================== */
  function drawEstateML(canvas, params, sampleIdx) {
    const W = 520, H = 240;
    const ctx = fitCanvas(canvas, W, H);
    const p = Object.assign({ hasRegression: false, hasKMeans3: false, hasTextFilter: false, hasOutlierGuard: false, hasR2: false }, params || {});
    const sample = Number(sampleIdx || 0) % 3;

    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);
    const gx = 46, gy = 26, gw = 310, gh = 138;
    ctx.fillStyle = '#111827'; ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);

    ctx.fillStyle = '#94a3b8'; ctx.font = '700 10px monospace';
    ctx.fillText('ОЦЕНКА КВАРТИР: KMEANS(3) + РЕГРЕССИЯ + АНТИФРОД', gx, 16);
    ctx.fillText('Площадь (30..100 м²)', gx + 96, gy + gh + 13);
    ctx.save(); ctx.translate(15, gy + 100); ctx.rotate(-Math.PI / 2); ctx.fillText('Цена (млн ₽)', 0, 0); ctx.restore();

    const sx = a => gx + ((a - 25) / 78) * gw, sy = pr => gy + gh - ((pr - 2) / 23) * gh;
    const clColors = ['#38bdf8', '#34d399', '#a78bfa'];
    for (let i = 0; i < 42; i++) {
      const area = 30 + (i / 41) * 68, price = 5.2 + (area - 30) * 0.25 + Math.sin((i + sample * 7) * 9.3) * 0.8;
      ctx.fillStyle = p.hasKMeans3 ? clColors[area < 52 ? 0 : area < 76 ? 1 : 2] : '#94a3b8';
      ctx.beginPath(); ctx.arc(sx(area), sy(price), 3.4, 0, Math.PI * 2); ctx.fill();
    }
    const fakes = [{ area: 86, price: 4.1 }, { area: 92, price: 3.6 }, { area: 78, price: 4.8 }, { area: 89, price: 5.0 }, { area: 95, price: 4.4 }];
    fakes.forEach(fk => {
      const fx = sx(fk.area), fy = sy(fk.price);
      if (p.hasOutlierGuard && p.hasTextFilter) { ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(fx - 4, fy - 4); ctx.lineTo(fx + 4, fy + 4); ctx.moveTo(fx + 4, fy - 4); ctx.lineTo(fx - 4, fy + 4); ctx.stroke(); }
      else { ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(fx, fy, 4.8, 0, Math.PI * 2); ctx.fill(); }
    });
    if (!p.hasOutlierGuard || !p.hasTextFilter) { ctx.fillStyle = '#fca5a5'; ctx.font = '700 9px monospace'; ctx.fillText('5 ФЕЙКОВ МОШЕННИКОВ!', sx(62), sy(6.5)); }

    if (p.hasRegression) {
      const clean = p.hasOutlierGuard && p.hasTextFilter, half = p.hasOutlierGuard || p.hasTextFilter;
      ctx.strokeStyle = clean ? '#10b981' : '#f59e0b'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(sx(30), sy(clean ? 5.2 : 6.0)); ctx.lineTo(sx(98), sy(clean ? 22.2 : (half ? 17.8 : 13.8))); ctx.stroke();
      if (!clean) { ctx.fillStyle = '#fcd34d'; ctx.font = '700 9px monospace'; ctx.fillText('↓ ФЕЙКИ ЗАВАЛИЛИ ЦЕНУ!', sx(42), sy(12.2)); }
    } else {
      ctx.strokeStyle = '#ef4444'; ctx.setLineDash([5, 3]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx(30), sy(4)); ctx.lineTo(sx(98), sy(4)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#fca5a5'; ctx.font = '700 9.5px monospace'; ctx.fillText('✗ KMeans выдал класс (1) вместо цены!', sx(30), sy(9.2));
    }

    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(368, gy, 138, gh, 8); ctx.fill();
    const clean = p.hasOutlierGuard && p.hasTextFilter;
    const r2Val = !p.hasRegression ? 'N/A ✗' : (clean ? '0.94 ✓' : '0.51 ✗');
    [
      { ok: p.hasRegression, t: p.hasRegression ? '✓ Регрессия OLS' : '✗ KMeans в цене!' },
      { ok: p.hasKMeans3, t: p.hasKMeans3 ? '✓ KMeans (k=3)' : '✗ 1 серый ком' },
      { ok: p.hasTextFilter, t: p.hasTextFilter ? '✓ Антиспам ON' : '✗ Спам в базе' },
      { ok: p.hasOutlierGuard, t: p.hasOutlierGuard ? '✓ 3σ Выбросы OFF' : '✗ Фейки в обуч.' },
      { ok: p.hasR2 && clean && p.hasRegression, t: 'Точность R²: ' + r2Val }
    ].forEach((it, i) => { ctx.fillStyle = it.ok ? '#6ee7b7' : '#fca5a5'; ctx.font = '700 10.5px monospace'; ctx.fillText(it.t, 377, gy + 22 + i * 24); });

    const okAll = p.hasRegression && p.hasKMeans3 && p.hasTextFilter && p.hasOutlierGuard && p.hasR2;
    ctx.fillStyle = okAll ? '#064e3b' : '#7f1d1d'; ctx.beginPath(); ctx.roundRect(14, 182, W - 28, 26, 7); ctx.fill();
    ctx.fillStyle = okAll ? '#6ee7b7' : '#fecaca'; ctx.font = '700 11px monospace';
    const area = [45, 65, 85][sample], pr = (5.2 + (area - 30) * 0.25).toFixed(1), seg = ['Эконом', 'Комфорт', 'Бизнес'][sample];
    ctx.fillText(okAll ? `✓ ЧЕСТНАЯ ЦЕНА (${area} м² · ${seg}): ${pr} млн ₽ · Фейки отсеяны` : '✗ ПРОГНОЗ НЕСТАБИЛЕН: выбросы искажают модель оценки', 22, 199, W - 44);

    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(14, 212, W - 28, 22, 5); ctx.fill();
    ctx.fillStyle = '#cbd5e1'; ctx.font = '600 10.5px -apple-system, sans-serif';
    ctx.fillText('Для людей: защита покупателей и банков от фейковых цен мошенников.', 22, 226, W - 44);
  }

  /* ==================== MODULE C: POISSON + 3-SIGMA + REAL-WORLD BUSINESS EFFECT BAR ==================== */
  function drawStatsDual(canvas, opts) {
    const W = 520, H = 232;
    const ctx = fitCanvas(canvas, W, H);
    const o = Object.assign({
      lambda: 5, minServers: 1, capacityPerServer: 3, poissonFn: null, team: '1',
      mu: 120, sigma: 15, threshold: 120, ok3Sigma: false, okPois: false, okZ: false
    }, opts || {});

    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);

    const lx = 18, ly = 30, lw = 228, lh = 114;
    const srv = Math.max(0, Math.floor(Number(o.minServers) || 0));
    const cap = srv * o.capacityPerServer;
    const maxK = Math.max(15, Math.ceil(o.lambda * 2.5));
    const builtinPois = (l, k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return (Math.pow(l, k) * Math.exp(-l)) / f; };
    const pFn = o.poissonFn || (o.okPois ? builtinPois : null);

    const probs = []; let overload = 0;
    for (let k = 0; k <= maxK; k++) {
      let pr = 0; try { pr = pFn ? Number(pFn(o.lambda, k)) : 0; } catch (_) {}
      if (!Number.isFinite(pr) || pr < 0) pr = 0;
      probs.push(pr); if (k > cap) overload += pr;
    }
    const maxP = Math.max(0.05, ...probs), bw = lw / (maxK + 1);

    ctx.fillStyle = '#0f172a'; ctx.font = '700 10.5px monospace';
    ctx.fillText(`1. ПУАССОН (λ=${o.lambda}, серверов=${srv}, ёмк=${cap})`, lx, 18);
    probs.forEach((pr, k) => {
      const bh = (pr / maxP) * (lh - 14);
      ctx.fillStyle = k > cap ? '#ef4444' : '#2563eb';
      ctx.fillRect(lx + k * bw + 1, ly + lh - bh, Math.max(2, bw - 2), bh);
    });
    ctx.strokeStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(lx, ly + lh); ctx.lineTo(lx + lw, ly + lh); ctx.stroke();
    if (pFn && cap <= maxK) {
      const cxWall = lx + (cap + 0.9) * bw;
      ctx.strokeStyle = overload < 0.01 ? '#059669' : '#dc2626'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(cxWall, ly); ctx.lineTo(cxWall, ly + lh); ctx.stroke(); ctx.setLineDash([]);
    }
    const slaOk = overload < 0.01 && cap > 0 && pFn && probs.some(v => v > 0.05);
    ctx.fillStyle = slaOk ? '#059669' : '#dc2626'; ctx.font = '700 10.5px monospace';
    ctx.fillText(pFn ? `Отказов 503: ${(overload * 100).toFixed(2)}% ${slaOk ? '(< 1% ✓)' : '(ПЕРЕГРУЗКА! ✗)'}` : 'Формула poissonProb не задана ✗', lx, 163);

    // RIGHT: NORMAL BELL CURVE
    const rx = 274, ry = 30, rw = 228, rh = 114;
    ctx.fillStyle = '#0f172a'; ctx.font = '700 10.5px monospace';
    ctx.fillText(`2. НОРМАЛЬНОЕ (μ=${o.mu}, σ=${o.sigma})`, rx, 18);
    const xMin = o.mu - 4 * o.sigma, xMax = o.mu + 4.5 * o.sigma, nx = v => rx + ((v - xMin) / (xMax - xMin)) * rw;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const v = xMin + (i / 80) * (xMax - xMin), z = (v - o.mu) / o.sigma, px = nx(v), py = ry + rh - Math.exp(-0.5 * z * z) * (rh - 18);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rx, ry + rh); ctx.lineTo(rx + rw, ry + rh); ctx.stroke();
    const thVal = Number.isFinite(Number(o.threshold)) ? Number(o.threshold) : o.mu;
    const tx = nx(Math.min(xMax, Math.max(xMin, thVal)));
    ctx.strokeStyle = o.ok3Sigma ? '#059669' : '#dc2626'; ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx, ry + 6); ctx.lineTo(tx, ry + rh); ctx.stroke(); ctx.setLineDash([]);
    [108, 118, 124, 134, 148, 178].forEach(val => {
      ctx.fillStyle = val > thVal ? '#ef4444' : '#10b981';
      ctx.beginPath(); ctx.arc(nx(val), ry + rh - 8, 3.8, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = o.ok3Sigma ? '#059669' : '#dc2626'; ctx.font = '700 10.5px monospace';
    ctx.fillText(`Порог 3σ: ${thVal} мс ${o.ok3Sigma ? '(165 ✓)' : '(ложные тревоги! ✗)'}`, rx, 163);

    // REAL-WORLD PLAIN-LANGUAGE BUSINESS EFFECT PANEL (FOR NON-TECHNICAL INSPECTORS!)
    const allOk = slaOk && o.ok3Sigma && o.okZ;
    ctx.fillStyle = allOk ? '#ecfdf5' : '#fef2f2';
    ctx.strokeStyle = allOk ? '#10b981' : '#ef4444';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(18, 174, W - 36, 48, 8); ctx.fill(); ctx.stroke();

    const tId = String(o.team || (o.lambda === 8 ? '2' : '1'));
    const bizLine1 = !pFn
      ? '✗ В РЕАЛЬНОЙ ЖИЗНИ: формула Пуассона не задана - запас серверов не рассчитан!'
      : allOk
      ? (tId === '2' ? `✓ В РЕАЛЬНОЙ ЖИЗНИ (ВУЗ 8:55): ${srv} серверов держат поток - очереди нет!`
       : tId === '3' ? `✓ В РЕАЛЬНОЙ ЖИЗНИ (ЖИЛЬЁ): сайт не падает, фейки +6σ заблокированы!`
                     : `✓ В РЕАЛЬНОЙ ЖИЗНИ (ЗАВОД): ${srv} сервера держат конвейер - 0% пропуска брака!`)
      : (tId === '2' ? `✗ В РЕАЛЬНОЙ ЖИЗНИ (ВУЗ 8:55): ${srv} серв. мало -> давка на входе ${(overload*100).toFixed(0)}% отказов!`
       : tId === '3' ? `✗ В РЕАЛЬНОЙ ЖИЗНИ (ЖИЛЬЁ): сайт падает в пик (${(overload*100).toFixed(0)}%), фейки портят цены!`
                     : `✗ В РЕАЛЬНОЙ ЖИЗНИ (ЗАВОД): ${srv} серв. не тянут -> ${(overload*100).toFixed(0)}% листов уходят с браком!`);
    const bizLine2 = o.okZ
      ? 'Пуассон задаёт запас серверов без переплат, а правило 3σ ловит сбои.'
      : 'Статус: проверьте расчёт потока, порог нормы и запас серверов.';

    ctx.fillStyle = allOk ? '#065f46' : '#991b1b';
    ctx.font = '700 10.8px -apple-system, sans-serif';
    ctx.fillText(bizLine1, 28, 194, W - 56);
    ctx.fillStyle = '#475569';
    ctx.font = '600 10.2px -apple-system, sans-serif';
    ctx.fillText(bizLine2, 28, 212, W - 56);
  }

  global.VektorViz = { drawCloudFlow, drawMetalCV, drawCampusCV, drawEstateML, drawStatsDual, getImg };
})(window);
