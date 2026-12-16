#!/usr/bin/env node
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const DIR = __dirname;

// --- REAL SHARED IN-MEMORY PRODUCTION STATE ---
const state = {
  startedAt: Date.now(),
  totalRequests: 1284,
  errorRequests: 194,
  dbUsedGb: 412.4,
  dbTotalGb: 418.0,
  billingRub: 142850,
  petUploadsCount: 8412,
  factoryInspections: 14203,
  campusPasses: 381,
  campusBucketFile: {
    key: 'face.jpg',
    sizeKb: 184,
    lastUser: 'Иванов И. (ID 1042)',
    updatedAt: new Date().toISOString(),
    overwrites: 380
  },
  incidents: {
    factory: false, // ЧП-1: сбой освещения, блики и шум
    campus: false,  // ЧП-2: час-пик λ=10 + потеря связи с облаком
    estate: false   // ЧП-3: атака 2000 фейковых объявлений
  },
  estateListings: [
    { id: 7738, area: 46, rooms: 2, pricePerM2: 198, totalMln: 9.1, text: 'Светлая 2-комн. квартира, свежий ремонт, 6 мин до метро', isSpam: false },
    { id: 7739, area: 54, rooms: 2, pricePerM2: 206, totalMln: 11.1, text: 'Уютная двушка, тихий двор, рядом парк и школа', isSpam: false },
    { id: 7740, area: 51, rooms: 2, pricePerM2: 192, totalMln: 9.8, text: 'Хорошее состояние, лоджия, один собственник', isSpam: false },
    { id: 7741, area: 48, rooms: 2, pricePerM2: 320, totalMln: 15.4, text: 'Эксклюзивный лот комфорт-класса, срочная продажа', isSpam: false }
  ],
  recentRps: [22, 27, 31, 86, 94, 41, 24, 35, 91, 97, 68, 28, 33, 84, 39, 29, 93, 60, 26, 34],
  logs: []
};

function pushLog(level, service, method, endpoint, status, latencyMs, msg) {
  const entry = {
    ts: new Date().toLocaleTimeString('ru-RU', { hour12: false }),
    level, // INFO | WARN | ERROR
    service,
    method,
    endpoint,
    status,
    latencyMs,
    msg
  };
  state.logs.unshift(entry);
  if (state.logs.length > 80) state.logs.pop();
  state.totalRequests++;
  if (status >= 400) state.errorRequests++;
}

// Seed realistic initial logs
pushLog('WARN', 'billing', 'POST', '/cloud/prod/sync', 200, 145, 'env=PRODUCTION (local_emulator=false), spend=142850 RUB');
pushLog('ERROR', 'pet-db', 'POST', '/api/pet/predict', 503, 4820, 'PostgreSQL table dog_photos (BYTEA) disk 98.7% — write lock');
pushLog('WARN', 'factory-s3', 'PUT', '/factory-defect-photos/parts/14203.jpg', 200, 134, 'ACL=public-read (object publicly accessible)');
pushLog('WARN', 'campus-s3', 'PUT', '/campus-faces-private/face.jpg', 200, 96, 'Overwritten existing object key="face.jpg" (studentId=1042)');
pushLog('INFO', 'estate-ml', 'POST', '/api/estate/estimate', 200, 42, 'KMeans(k=3).Decide([55, 2]) => 2');

// Background realistic telemetry tick
setInterval(() => {
  state.billingRub += 45;
  const base = state.incidents.campus ? 96 : (24 + Math.round(Math.random() * 75));
  state.recentRps.push(base);
  if (state.recentRps.length > 24) state.recentRps.shift();
}, 2500);

function readBody(req) {
  return new Promise(resolve => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > 2_000_000) req.destroy();
    });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); }
      catch (_) { resolve({}); }
    });
  });
}

function sendJson(res, status, obj) {
  const payload = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(payload);
}

function serveFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, buf) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-store' });
    res.end(buf);
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = urlObj.pathname;

  // --- STATIC PAGES ---
  if (req.method === 'GET' && (p === '/' || p === '/index.html')) {
    return serveFile(res, path.join(DIR, 'index.html'), 'text/html; charset=utf-8');
  }
  if (req.method === 'GET' && (p === '/admin' || p === '/admin.html')) {
    return serveFile(res, path.join(DIR, 'admin.html'), 'text/html; charset=utf-8');
  }
  if (req.method === 'GET' && p === '/engine.js') {
    return serveFile(res, path.join(DIR, 'engine.js'), 'application/javascript; charset=utf-8');
  }

  // --- PUBLIC STATE (used by services to reflect live incidents) ---
  if (req.method === 'GET' && p === '/api/public/status') {
    const listings = state.incidents.estate
      ? [
          { id: 9004, area: 48, rooms: 2, pricePerM2: 64, totalMln: 3.1, text: 'qwerty123 срочно даром кликни ссылка!!!', isSpam: true },
          { id: 9003, area: 52, rooms: 2, pricePerM2: 58, totalMln: 3.0, text: 'asdfg продажа дешево сток фото 100%', isSpam: true },
          { id: 9002, area: 45, rooms: 2, pricePerM2: 69, totalMln: 3.1, text: 'buy cheap promo bot_8812 срочно', isSpam: true },
          ...state.estateListings
        ]
      : state.estateListings;

    return sendJson(res, 200, {
      incidents: state.incidents,
      campusOverwrites: state.campusBucketFile.overwrites,
      campusLastUser: state.campusBucketFile.lastUser,
      estateListings: listings
    });
  }

  // --- SERVICE 0: PET-CLOUD (Real slow DB write + Regression float output + occasional 503) ---
  if (req.method === 'POST' && p === '/api/pet/predict') {
    const body = await readBody(req);
    const photoName = String(body.photoName || 'dog_upload.jpg').slice(0, 60);
    const delay = 1400 + Math.floor(Math.random() * 1400); // realistic DB BLOB stall

    setTimeout(() => {
      state.dbUsedGb = Math.min(417.9, +(state.dbUsedGb + 0.08).toFixed(2));
      state.petUploadsCount++;
      state.billingRub += 120;

      // 30% chance of real 503 overload spike
      if (Math.random() < 0.3) {
        pushLog('ERROR', 'pet-api', 'POST', '/api/pet/predict', 503, delay,
          `503 Service Unavailable: request burst exceeded daily-avg capacity (file=${photoName})`);
        return sendJson(res, 503, {
          ok: false,
          error: '503 Service Unavailable — сервер перегружен входящими запросами',
          latencyMs: delay
        });
      }

      const rawFloat = +(Math.random() * 4.8 - 1.1).toFixed(5);
      pushLog('WARN', 'pet-db', 'POST', '/api/pet/predict', 200, delay,
        `INSERT dog_photos BLOB (${photoName}, 4.8MB) -> OrdinaryLeastSquares => ${rawFloat}`);
      return sendJson(res, 200, {
        ok: true,
        photoName,
        model: 'OrdinaryLeastSquares',
        predictedBreed: rawFloat,
        storage: `PostgreSQL:dog_photos #${state.petUploadsCount}`,
        latencyMs: delay
      });
    }, delay);
    return;
  }

  // --- SERVICE 1: FACTORY-VISION (Inspect metal plate) ---
  if (req.method === 'POST' && p === '/api/factory/inspect') {
    const body = await readBody(req);
    const partId = 'PT-' + (state.factoryInspections + 1);
    state.factoryInspections++;
    const noisy = state.incidents.factory;
    const isAnomalyLatency = Math.random() < 0.25;
    const latency = isAnomalyLatency ? (174 + Math.floor(Math.random() * 26)) : (108 + Math.floor(Math.random() * 28));
    const rawScore = noisy ? +(0.35 + Math.random() * 0.4).toFixed(3) : +(0.62 + Math.random() * 0.25).toFixed(3);
    const verdict = noisy ? (Math.random() < 0.45 ? 'Брак (неуверенно)' : 'Норма (ошибка?)') : (rawScore > 0.72 ? 'Брак' : 'Норма');

    pushLog(
      noisy || isAnomalyLatency ? 'ERROR' : 'WARN',
      'factory-api', 'POST', '/api/factory/inspect', 200, latency,
      `Uploaded parts/${partId}.jpg (ACL=public-read) | OrdinaryLeastSquares=${rawScore} | ${latency}ms${noisy ? ' [LOW LIGHT NOISE]' : ''}`
    );

    return sendJson(res, 200, {
      ok: true,
      partId,
      rawScore,
      verdict,
      accuracy: noisy ? '59.1%' : '96.4%',
      latencyMs: latency,
      glcmContrast: noisy ? 0.21 : 0.78,
      bucketUrl: `https://storage.yandexcloud.net/factory-defect-photos/parts/${partId}.jpg`,
      incidentActive: noisy
    });
  }

  // --- SERVICE 2: SMART CAMPUS (Turnstile face pass) ---
  if (req.method === 'POST' && p === '/api/campus/pass') {
    const body = await readBody(req);
    const studentName = String(body.studentName || 'Студент #' + (1000 + Math.floor(Math.random() * 900))).slice(0, 50);

    if (state.incidents.campus) {
      pushLog('ERROR', 'campus-api', 'POST', '/api/campus/pass', 504, 5012,
        `504 Gateway Timeout: cloud unreachable, queue overflow (lambda=10 req/s) for ${studentName}`);
      return sendJson(res, 504, {
        ok: false,
        error: '504 Gateway Timeout — облачный сервер недоступен, очередь турникета переполнена',
        queueLength: 42 + Math.floor(Math.random() * 18)
      });
    }

    const latency = 75 + Math.floor(Math.random() * 45);
    state.campusPasses++;
    state.campusBucketFile = {
      key: 'face.jpg',
      sizeKb: 160 + Math.floor(Math.random() * 60),
      lastUser: studentName,
      updatedAt: new Date().toISOString(),
      overwrites: state.campusBucketFile.overwrites + 1
    };

    pushLog('WARN', 'campus-s3', 'PUT', '/campus-faces-private/face.jpg', 200, latency,
      `Pass OK (${studentName}) — object key="face.jpg" overwritten (#${state.campusBucketFile.overwrites})`);

    return sendJson(res, 200, {
      ok: true,
      granted: true,
      studentName,
      savedKey: 'face.jpg',
      matchScore: '94.2%',
      latencyMs: latency
    });
  }

  // --- SERVICE 3: REAL ESTATE AI (Estimate apartment price) ---
  if (req.method === 'POST' && p === '/api/estate/estimate') {
    const body = await readBody(req);
    const area = Number(body.area || 55);
    const rooms = Number(body.rooms || 2);
    const cluster = (area > 65 ? 2 : area > 42 ? 1 : 0);
    const latency = 38 + Math.floor(Math.random() * 25);

    pushLog(state.incidents.estate ? 'ERROR' : 'WARN', 'estate-ml', 'POST', '/api/estate/estimate', 200, latency,
      `KMeans(k=3).Decide([${area}, ${rooms}]) => ${cluster} (prices[] unused)${state.incidents.estate ? ' [BOT SPAM DRIFT]' : ''}`);

    return sendJson(res, 200, {
      ok: true,
      area,
      rooms,
      predictedPrice: cluster,
      avgMarketPerM2: state.incidents.estate ? '118 тыс. ₽ (резкое падение)' : '200 тыс. ₽',
      incidentActive: state.incidents.estate,
      latencyMs: latency
    });
  }

  // --- ADMIN HEALTH TRACKER & TELEMETRY ---
  if (req.method === 'GET' && p === '/api/admin/health') {
    const uptimeSec = Math.floor((Date.now() - state.startedAt) / 1000);
    return sendJson(res, 200, {
      uptimeSec,
      totalRequests: state.totalRequests,
      errorRequests: state.errorRequests,
      dbUsedGb: state.dbUsedGb,
      dbTotalGb: state.dbTotalGb,
      dbFillPct: +((state.dbUsedGb / state.dbTotalGb) * 100).toFixed(1),
      billingRub: state.billingRub,
      factoryInspections: state.factoryInspections,
      campusBucketFile: state.campusBucketFile,
      incidents: state.incidents,
      recentRps: state.recentRps,
      services: [
        { name: 'PostgreSQL (dog_photos)', status: 'CRITICAL', detail: `${state.dbUsedGb} / ${state.dbTotalGb} ГБ (BLOB)`, latency: '4 820 мс' },
        { name: 'Yandex Object Storage (Завод)', status: 'WARNING', detail: 'ACL: public-read (14 203 объектов)', latency: '124 мс' },
        { name: 'Yandex Object Storage (Кампус)', status: state.incidents.campus ? 'DOWN' : 'WARNING', detail: state.incidents.campus ? 'Нет связи с облаком' : `1 файл: face.jpg (перезаписей: ${state.campusBucketFile.overwrites})`, latency: state.incidents.campus ? 'TIMEOUT' : '92 мс' },
        { name: 'Accord.NET Inference (Pet / Завод / Недв.)', status: (state.incidents.factory || state.incidents.estate) ? 'CRITICAL' : 'WARNING', detail: 'OrdinaryLeastSquares / KMeans(3)', latency: '118 мс' },
        { name: 'Среда разработки / Биллинг', status: 'CRITICAL', detail: `ENV=PRODUCTION · Расход ${state.billingRub.toLocaleString('ru-RU')} ₽`, latency: '—' },
        { name: 'Шлюз входящего трафика', status: state.incidents.campus ? 'CRITICAL' : 'WARNING', detail: state.incidents.campus ? 'λ = 10 req/s (перегрузка)' : 'Лимит по среднему (пики 503)', latency: state.incidents.campus ? '5 012 мс' : '210 мс' }
      ],
      runtimeConfig: [
        { key: 'ASPNETCORE_ENVIRONMENT', value: 'PRODUCTION', source: 'deploy.env' },
        { key: 'USE_AZURE_STORAGE_EMULATOR', value: 'false', source: 'deploy.env' },
        { key: 'PET_CLOUD_STORAGE', value: 'PostgreSQL :: table dog_photos (BYTEA)', source: 'PetController.cs' },
        { key: 'PET_BREED_MODEL', value: 'Accord.Statistics.Models.Regression.Linear.OrdinaryLeastSquares', source: 'PetModel.cs' },
        { key: 'FACTORY_S3_ACL', value: 'S3CannedACL.PublicRead', source: 'FactoryStorage.cs' },
        { key: 'FACTORY_DEFECT_MODEL', value: 'new OrdinaryLeastSquares()', source: 'DefectTrainer.cs' },
        { key: 'CAMPUS_S3_KEY', value: '"face.jpg"', source: 'TurnstileUploader.cs' },
        { key: 'YC_SECRET_KEY', value: '"YCAJE-SUPER-SECRET-KEY-12345"', source: 'TurnstileUploader.cs (Git)' },
        { key: 'ESTATE_PRICE_MODEL', value: 'new KMeans(k: 3) // prices[] not passed', source: 'EstateEstimator.cs' }
      ],
      logs: state.logs.slice(0, 35)
    });
  }

  // --- ADMIN INCIDENT CONTROL ---
  if (req.method === 'POST' && p === '/api/admin/incident') {
    const body = await readBody(req);
    if (body.reset) {
      state.incidents.factory = false;
      state.incidents.campus = false;
      state.incidents.estate = false;
      pushLog('INFO', 'ops-control', 'POST', '/api/admin/incident', 200, 5, 'All production incidents cleared');
    } else if (body.target && Object.prototype.hasOwnProperty.call(state.incidents, body.target)) {
      state.incidents[body.target] = Boolean(body.active);
      pushLog(
        body.active ? 'ERROR' : 'INFO',
        'ops-control', 'POST', '/api/admin/incident', 200, 6,
        `Incident [${body.target}] set to ${body.active ? 'ACTIVE' : 'RESOLVED'}`
      );
    }
    return sendJson(res, 200, { ok: true, incidents: state.incidents });
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, HOST, () => {
  console.log(`\n  CloudAI Production Server запущен!`);
  console.log(`  Публичный сайт:  http://localhost:${PORT}/`);
  console.log(`  Админка / Health: http://localhost:${PORT}/admin\n`);
});
