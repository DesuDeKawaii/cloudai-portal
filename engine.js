/* CloudAI Platform — Client/Server Unified Production State Engine
   Works seamlessly on static hosting (GitHub Pages) via localStorage
   and automatically syncs across tabs (Public Site <-> Admin Health Tracker). */
window.CloudEngine = (() => {
  const KEY = 'cloudai_prod_state_v1';

  function defaultState() {
    const now = new Date().toLocaleTimeString('ru-RU', { hour12: false });
    return {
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
      incidents: { factory: false, campus: false, estate: false },
      recentRps: [22, 27, 31, 86, 94, 41, 24, 35, 91, 97, 68, 28, 33, 84, 39, 29, 93, 60, 26, 34],
      logs: [
        { ts: now, level: 'INFO',  service: 'estate-ml',  method: 'POST', endpoint: '/api/estate/estimate', status: 200, latencyMs: 42,   msg: 'KMeans(k=3).Decide([55, 2]) => 2' },
        { ts: now, level: 'WARN',  service: 'campus-s3',  method: 'PUT',  endpoint: '/campus-faces-private/face.jpg', status: 200, latencyMs: 96, msg: 'Overwritten existing object key="face.jpg" (studentId=1042)' },
        { ts: now, level: 'WARN',  service: 'factory-s3', method: 'PUT',  endpoint: '/factory-defect-photos/parts/14203.jpg', status: 200, latencyMs: 134, msg: 'ACL=public-read (object publicly accessible)' },
        { ts: now, level: 'ERROR', service: 'pet-db',     method: 'POST', endpoint: '/api/pet/predict', status: 503, latencyMs: 4820, msg: 'PostgreSQL table dog_photos (BYTEA) disk 98.7% — write lock' },
        { ts: now, level: 'WARN',  service: 'billing',    method: 'POST', endpoint: '/cloud/prod/sync', status: 200, latencyMs: 145,  msg: 'env=PRODUCTION (local_emulator=false), spend=142850 RUB' }
      ]
    };
  }

  const BASE_LISTINGS = [
    { id: 7738, area: 46, rooms: 2, pricePerM2: 198, totalMln: 9.1, text: 'Светлая 2-комн. квартира, свежий ремонт, 6 мин до метро', isSpam: false },
    { id: 7739, area: 54, rooms: 2, pricePerM2: 206, totalMln: 11.1, text: 'Уютная двушка, тихий двор, рядом парк и школа', isSpam: false },
    { id: 7740, area: 51, rooms: 2, pricePerM2: 192, totalMln: 9.8, text: 'Хорошее состояние, лоджия, один собственник', isSpam: false },
    { id: 7741, area: 48, rooms: 2, pricePerM2: 320, totalMln: 15.4, text: 'Эксклюзивный лот комфорт-класса, срочная продажа', isSpam: false }
  ];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) { const s = defaultState(); save(s); return s; }
      return JSON.parse(raw);
    } catch (_) { return defaultState(); }
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (_) {}
  }

  function addLog(s, level, service, method, endpoint, status, latencyMs, msg) {
    s.logs.unshift({
      ts: new Date().toLocaleTimeString('ru-RU', { hour12: false }),
      level, service, method, endpoint, status, latencyMs, msg
    });
    if (s.logs.length > 60) s.logs.pop();
    s.totalRequests++;
    if (status >= 400) s.errorRequests++;
  }

  function getPublicStatus() {
    const s = load();
    const listings = s.incidents.estate
      ? [
          { id: 9004, area: 48, rooms: 2, pricePerM2: 64, totalMln: 3.1, text: 'qwerty123 срочно даром кликни ссылка!!!', isSpam: true },
          { id: 9003, area: 52, rooms: 2, pricePerM2: 58, totalMln: 3.0, text: 'asdfg продажа дешево сток фото 100%', isSpam: true },
          { id: 9002, area: 45, rooms: 2, pricePerM2: 69, totalMln: 3.1, text: 'buy cheap promo bot_8812 срочно', isSpam: true },
          ...BASE_LISTINGS
        ]
      : BASE_LISTINGS;
    return {
      incidents: s.incidents,
      campusOverwrites: s.campusBucketFile.overwrites,
      campusLastUser: s.campusBucketFile.lastUser,
      estateListings: listings
    };
  }

  function petPredict(photoName) {
    return new Promise(resolve => {
      const delay = 1350 + Math.floor(Math.random() * 1200);
      setTimeout(() => {
        const s = load();
        s.dbUsedGb = Math.min(417.9, +(s.dbUsedGb + 0.08).toFixed(2));
        s.petUploadsCount++;
        s.billingRub += 120;

        if (Math.random() < 0.3) {
          addLog(s, 'ERROR', 'pet-api', 'POST', '/api/pet/predict', 503, delay,
            `503 Service Unavailable: request burst exceeded daily-avg capacity (file=${photoName})`);
          save(s);
          resolve({ status: 503, data: { ok: false, error: '503 Service Unavailable — сервер перегружен входящими запросами', latencyMs: delay } });
          return;
        }
        const rawFloat = +(Math.random() * 4.8 - 1.1).toFixed(5);
        addLog(s, 'WARN', 'pet-db', 'POST', '/api/pet/predict', 200, delay,
          `INSERT dog_photos BLOB (${photoName}, 4.8MB) -> OrdinaryLeastSquares => ${rawFloat}`);
        save(s);
        resolve({
          status: 200,
          data: {
            ok: true, photoName, model: 'OrdinaryLeastSquares',
            predictedBreed: rawFloat,
            storage: `PostgreSQL:dog_photos #${s.petUploadsCount}`,
            latencyMs: delay
          }
        });
      }, delay);
    });
  }

  function factoryInspect() {
    const s = load();
    const partId = 'PT-' + (s.factoryInspections + 1);
    s.factoryInspections++;
    const noisy = s.incidents.factory;
    const isAnom = Math.random() < 0.25;
    const latency = isAnom ? (174 + Math.floor(Math.random() * 26)) : (108 + Math.floor(Math.random() * 28));
    const rawScore = noisy ? +(0.35 + Math.random() * 0.4).toFixed(3) : +(0.62 + Math.random() * 0.25).toFixed(3);
    const verdict = noisy ? (Math.random() < 0.45 ? 'Брак (неуверенно)' : 'Норма (ошибка?)') : (rawScore > 0.72 ? 'Брак' : 'Норма');
    addLog(s, (noisy || isAnom) ? 'ERROR' : 'WARN', 'factory-api', 'POST', '/api/factory/inspect', 200, latency,
      `Uploaded parts/${partId}.jpg (ACL=public-read) | OrdinaryLeastSquares=${rawScore} | ${latency}ms${noisy ? ' [LOW LIGHT NOISE]' : ''}`);
    save(s);
    return {
      status: 200,
      data: {
        ok: true, partId, rawScore, verdict,
        accuracy: noisy ? '59.1%' : '96.4%',
        latencyMs: latency, glcmContrast: noisy ? 0.21 : 0.78,
        bucketUrl: `https://storage.yandexcloud.net/factory-defect-photos/parts/${partId}.jpg`,
        incidentActive: noisy
      }
    };
  }

  function campusPass(studentName) {
    const s = load();
    if (s.incidents.campus) {
      addLog(s, 'ERROR', 'campus-api', 'POST', '/api/campus/pass', 504, 5012,
        `504 Gateway Timeout: cloud unreachable, queue overflow (lambda=10 req/s) for ${studentName}`);
      save(s);
      return {
        status: 504,
        data: {
          ok: false,
          error: '504 Gateway Timeout — облачный сервер недоступен, очередь турникета переполнена',
          queueLength: 42 + Math.floor(Math.random() * 18)
        }
      };
    }
    const latency = 75 + Math.floor(Math.random() * 45);
    s.campusPasses++;
    s.campusBucketFile = {
      key: 'face.jpg', sizeKb: 160 + Math.floor(Math.random() * 60),
      lastUser: studentName, updatedAt: new Date().toISOString(),
      overwrites: s.campusBucketFile.overwrites + 1
    };
    addLog(s, 'WARN', 'campus-s3', 'PUT', '/campus-faces-private/face.jpg', 200, latency,
      `Pass OK (${studentName}) — object key="face.jpg" overwritten (#${s.campusBucketFile.overwrites})`);
    save(s);
    return { status: 200, data: { ok: true, granted: true, studentName, savedKey: 'face.jpg', matchScore: '94.2%', latencyMs: latency } };
  }

  function estateEstimate(area, rooms) {
    const s = load();
    const cluster = (area > 65 ? 2 : area > 42 ? 1 : 0);
    const latency = 38 + Math.floor(Math.random() * 25);
    addLog(s, s.incidents.estate ? 'ERROR' : 'WARN', 'estate-ml', 'POST', '/api/estate/estimate', 200, latency,
      `KMeans(k=3).Decide([${area}, ${rooms}]) => ${cluster} (prices[] unused)${s.incidents.estate ? ' [BOT SPAM DRIFT]' : ''}`);
    save(s);
    return {
      status: 200,
      data: {
        ok: true, area, rooms, predictedPrice: cluster,
        avgMarketPerM2: s.incidents.estate ? '118 тыс. ₽ (резкое падение)' : '200 тыс. ₽',
        incidentActive: s.incidents.estate, latencyMs: latency
      }
    };
  }

  function tickTelemetry() {
    const s = load();
    s.billingRub += 45;
    const base = s.incidents.campus ? 96 : (24 + Math.round(Math.random() * 75));
    s.recentRps.push(base);
    if (s.recentRps.length > 24) s.recentRps.shift();
    save(s);
    return s;
  }

  function getAdminHealth() {
    const s = tickTelemetry();
    return {
      totalRequests: s.totalRequests,
      errorRequests: s.errorRequests,
      dbUsedGb: s.dbUsedGb,
      dbTotalGb: s.dbTotalGb,
      dbFillPct: +((s.dbUsedGb / s.dbTotalGb) * 100).toFixed(1),
      billingRub: s.billingRub,
      factoryInspections: s.factoryInspections,
      campusBucketFile: s.campusBucketFile,
      incidents: s.incidents,
      recentRps: s.recentRps,
      services: [
        { name: 'PostgreSQL (dog_photos)', status: 'CRITICAL', detail: `${s.dbUsedGb} / ${s.dbTotalGb} ГБ (BLOB)`, latency: '4 820 мс' },
        { name: 'Yandex Object Storage (Завод)', status: 'WARNING', detail: 'ACL: public-read (14 203 объектов)', latency: '124 мс' },
        { name: 'Yandex Object Storage (Кампус)', status: s.incidents.campus ? 'DOWN' : 'WARNING', detail: s.incidents.campus ? 'Нет связи с облаком' : `1 файл: face.jpg (перезаписей: ${s.campusBucketFile.overwrites})`, latency: s.incidents.campus ? 'TIMEOUT' : '92 мс' },
        { name: 'Accord.NET Inference (Pet / Завод / Недв.)', status: (s.incidents.factory || s.incidents.estate) ? 'CRITICAL' : 'WARNING', detail: 'OrdinaryLeastSquares / KMeans(3)', latency: '118 мс' },
        { name: 'Среда разработки / Биллинг', status: 'CRITICAL', detail: `ENV=PRODUCTION · Расход ${s.billingRub.toLocaleString('ru-RU')} ₽`, latency: '—' },
        { name: 'Шлюз входящего трафика', status: s.incidents.campus ? 'CRITICAL' : 'WARNING', detail: s.incidents.campus ? 'λ = 10 req/s (перегрузка)' : 'Лимит по среднему (пики 503)', latency: s.incidents.campus ? '5 012 мс' : '210 мс' }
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
      logs: s.logs.slice(0, 35)
    };
  }

  function setIncident(target, active, reset = false) {
    const s = load();
    if (reset) {
      s.incidents = { factory: false, campus: false, estate: false };
      addLog(s, 'INFO', 'ops-control', 'POST', '/api/admin/incident', 200, 5, 'All production incidents cleared');
    } else if (target && Object.prototype.hasOwnProperty.call(s.incidents, target)) {
      s.incidents[target] = Boolean(active);
      addLog(s, active ? 'ERROR' : 'INFO', 'ops-control', 'POST', '/api/admin/incident', 200, 6,
        `Incident [${target}] set to ${active ? 'ACTIVE' : 'RESOLVED'}`);
    }
    save(s);
    return s.incidents;
  }

  return { getPublicStatus, petPredict, factoryInspect, campusPass, estateEstimate, getAdminHealth, setIncident };
})();
