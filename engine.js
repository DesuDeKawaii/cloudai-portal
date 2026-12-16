/* VektorCloud — Production Telemetry & Real-Time Cloud Sync Engine
   Handles:
   1) Local realistic state & telemetry logs (synced across tabs via localStorage)
   2) Real-time cloud sync (ntfy.sh HTTPS pub/sub) for:
      - Teacher -> All Phones: live Production Incident broadcast
      - Teams' Phones -> Teacher Projector: live Project Solution submissions */
window.VektorEngine = (() => {
  const STORAGE_KEY = 'vektorcloud_state_v2';
  const SUBMISSIONS_KEY = 'vektorcloud_submissions_v2';
  const CLOUD_TOPIC = 'vektorcloud_otkr_live_2026_v2';
  const NTFY_URL = 'https://ntfy.sh/' + CLOUD_TOPIC;

  function defaultState() {
    const now = new Date().toLocaleTimeString('ru-RU', { hour12: false });
    return {
      totalRequests: 14280,
      errorRequests: 1842,
      dbUsedGb: 412.6,
      dbTotalGb: 418.0,
      billingRub: 142850,
      petUploadsCount: 8412,
      factoryInspections: 14203,
      campusPasses: 1384,
      campusBucketFile: {
        key: 'face.jpg',
        sizeKb: 186,
        lastUser: 'Иванов И. (гр. ИВТ-31)',
        updatedAt: new Date().toISOString(),
        overwrites: 1383
      },
      incidents: { factory: false, campus: false, estate: false },
      recentRps: [24, 29, 32, 88, 95, 42, 25, 36, 92, 98, 69, 28, 34, 86, 40, 29, 94, 62, 27, 35],
      logs: [
        { ts: now, level: 'INFO',  service: 'estate-api',  method: 'POST', endpoint: '/v1/valuation/estimate', status: 200, latencyMs: 39,   msg: 'KMeans(k=3).Decide([55, 2]) => 1 (prices[] not bound)' },
        { ts: now, level: 'WARN',  service: 'campus-s3',   method: 'PUT',  endpoint: '/s3/campus-faces-private/face.jpg', status: 200, latencyMs: 92, msg: 'Object overwritten key="face.jpg" (prev version lost)' },
        { ts: now, level: 'WARN',  service: 'metal-s3',    method: 'PUT',  endpoint: '/s3/factory-defect-photos/PT-14203.jpg', status: 200, latencyMs: 129, msg: 'ACL=S3CannedACL.PublicRead (public internet readable)' },
        { ts: now, level: 'ERROR', service: 'pet-pgdb',    method: 'POST', endpoint: '/v1/petcloud/identify', status: 503, latencyMs: 4820, msg: 'PostgreSQL dog_photos (BYTEA) disk 98.7% — write lock timeout' },
        { ts: now, level: 'WARN',  service: 'cloud-ops',   method: 'SYNC', endpoint: '/ops/runtime/env', status: 200, latencyMs: 112,  msg: 'ENV=PRODUCTION | AZURE_EMULATOR=false | spend=142850 RUB' }
      ]
    };
  }

  const BASE_LISTINGS = [
    { id: 7738, district: 'Академический', area: 46, rooms: 2, pricePerM2: 198, totalMln: 9.1, text: 'Светлая 2-комн. квартира, свежий ремонт, 6 мин пешком до метро', isSpam: false },
    { id: 7739, district: 'Раменки',       area: 54, rooms: 2, pricePerM2: 206, totalMln: 11.1, text: 'Уютная двушка, тихий зелёный двор, рядом школа и парк', isSpam: false },
    { id: 7740, district: 'Хорошёво',      area: 51, rooms: 2, pricePerM2: 192, totalMln: 9.8, text: 'Отличное состояние, застеклённая лоджия, 1 взрослый собственник', isSpam: false },
    { id: 7741, district: 'Академический', area: 48, rooms: 2, pricePerM2: 320, totalMln: 15.4, text: 'Эксклюзивный лот комфорт-класса, срочная продажа', isSpam: false }
  ];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) { const s = defaultState(); save(s); return s; }
      return JSON.parse(raw);
    } catch (_) { return defaultState(); }
  }
  function save(s) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (_) {} }

  function addLog(s, level, service, method, endpoint, status, latencyMs, msg) {
    s.logs.unshift({
      ts: new Date().toLocaleTimeString('ru-RU', { hour12: false }),
      level, service, method, endpoint, status, latencyMs, msg
    });
    if (s.logs.length > 70) s.logs.pop();
    s.totalRequests++;
    if (status >= 400) s.errorRequests++;
  }

  // --- CLOUD PUB/SUB HELPERS ---
  async function publishCloud(payload) {
    try {
      const r = await fetch(NTFY_URL, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return r.ok;
    } catch (_) { return false; }
  }

  function applyCloudMessage(rawMsg, onUpdate) {
    try {
      const msg = JSON.parse(rawMsg);
      if (msg.type === 'incident') {
        const s = load();
        if (msg.reset) {
          s.incidents = { factory: false, campus: false, estate: false };
          addLog(s, 'INFO', 'ops-cloud', 'EVENT', '/ops/incident', 200, 12, 'Все производственные инциденты сняты');
        } else if (msg.all) {
          s.incidents = { factory: true, campus: true, estate: true };
          addLog(s, 'ERROR', 'ops-cloud', 'ALERT', '/ops/incident', 503, 18, 'ЗАФИКСИРОВАНЫ АВАРИИ: Завод (свет), Кампус (λ=10 + сеть), Недвижимость (боты)');
        } else if (msg.target) {
          s.incidents[msg.target] = Boolean(msg.active);
          addLog(s, msg.active ? 'ERROR' : 'INFO', 'ops-cloud', 'ALERT', '/ops/incident', msg.active ? 503 : 200, 14,
            `Инцидент [${msg.target}] -> ${msg.active ? 'АКТИВЕН' : 'СНЯТ'}`);
        }
        save(s);
        if (onUpdate) onUpdate({ kind: 'incident', incidents: s.incidents });
      }
      if (msg.type === 'submission' && msg.team) {
        const subs = loadSubmissions();
        subs[msg.team] = msg;
        saveSubmissions(subs);
        if (onUpdate) onUpdate({ kind: 'submission', submission: msg, all: subs });
      }
    } catch (_) {}
  }

  async function syncHistoryFromCloud(onUpdate) {
    try {
      const r = await fetch(NTFY_URL + '/json?poll=1&since=6h');
      if (!r.ok) return;
      const text = await r.text();
      text.trim().split('\n').forEach(line => {
        if (!line) return;
        try {
          const env = JSON.parse(line);
          if (env.event === 'message' && env.message) applyCloudMessage(env.message, onUpdate);
        } catch (_) {}
      });
    } catch (_) {}
  }

  function subscribeCloud(onUpdate) {
    syncHistoryFromCloud(onUpdate);
    try {
      const es = new EventSource(NTFY_URL + '/sse');
      es.onmessage = ev => {
        try {
          const env = JSON.parse(ev.data);
          if (env.event === 'message' && env.message) applyCloudMessage(env.message, onUpdate);
        } catch (_) {}
      };
      return es;
    } catch (_) { return null; }
  }

  // --- SUBMISSIONS STORE ---
  function loadSubmissions() {
    try { return JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || '{}'); }
    catch (_) { return {}; }
  }
  function saveSubmissions(obj) {
    try { localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(obj)); } catch (_) {}
  }

  async function submitSolution(payload) {
    const entry = {
      type: 'submission',
      submittedAt: new Date().toLocaleTimeString('ru-RU', { hour12: false }),
      ...payload
    };
    const subs = loadSubmissions();
    subs[entry.team] = entry;
    saveSubmissions(subs);
    const cloudOk = await publishCloud(entry);
    return { ok: true, cloudOk, entry };
  }

  // --- PUBLIC SERVICES ---
  function getPublicStatus() {
    const s = load();
    const listings = s.incidents.estate
      ? [
          { id: 9004, district: 'Не указан', area: 48, rooms: 2, pricePerM2: 64, totalMln: 3.1, text: 'qwerty123 срочно даром кликни ссылка!!!', isSpam: true },
          { id: 9003, district: 'Не указан', area: 52, rooms: 2, pricePerM2: 58, totalMln: 3.0, text: 'asdfg продажа дешево сток фото 100%', isSpam: true },
          { id: 9002, district: 'Не указан', area: 45, rooms: 2, pricePerM2: 69, totalMln: 3.1, text: 'buy cheap promo bot_8812 срочно', isSpam: true },
          ...BASE_LISTINGS
        ]
      : BASE_LISTINGS;
    return {
      incidents: s.incidents,
      campusOverwrites: s.campusBucketFile.overwrites,
      campusLastUser: s.campusBucketFile.lastUser,
      factoryInspections: s.factoryInspections,
      estateListings: listings
    };
  }

  function petPredict(photoName) {
    return new Promise(resolve => {
      const delay = 1400 + Math.floor(Math.random() * 1300);
      setTimeout(() => {
        const s = load();
        s.dbUsedGb = Math.min(417.9, +(s.dbUsedGb + 0.08).toFixed(2));
        s.petUploadsCount++;
        s.billingRub += 135;
        if (Math.random() < 0.32) {
          addLog(s, 'ERROR', 'pet-api', 'POST', '/v1/petcloud/identify', 503, delay,
            `503 Service Unavailable: всплеск нагрузки превысил лимит узла (${photoName})`);
          save(s);
          resolve({ status: 503, data: { ok: false, error: '503 Service Unavailable — сервер не справляется с пиковой нагрузкой', latencyMs: delay } });
          return;
        }
        const rawFloat = +(Math.random() * 4.6 - 0.9).toFixed(5);
        addLog(s, 'WARN', 'pet-pgdb', 'POST', '/v1/petcloud/identify', 200, delay,
          `INSERT dog_photos BLOB (${photoName}, 4.8MB) -> OrdinaryLeastSquares => ${rawFloat}`);
        save(s);
        resolve({
          status: 200,
          data: {
            ok: true, photoName, model: 'OrdinaryLeastSquares',
            predictedBreed: rawFloat,
            storage: `PostgreSQL :: dog_photos #${s.petUploadsCount}`,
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
    const isAnom = Math.random() < 0.28;
    const latency = isAnom ? (174 + Math.floor(Math.random() * 25)) : (109 + Math.floor(Math.random() * 26));
    const rawScore = noisy ? +(0.34 + Math.random() * 0.42).toFixed(3) : +(0.62 + Math.random() * 0.24).toFixed(3);
    const verdict = noisy ? (Math.random() < 0.5 ? 'Брак (низкая уверенность)' : 'Норма (возможен пропуск)') : (rawScore > 0.72 ? 'Брак' : 'Норма');
    addLog(s, (noisy || isAnom) ? 'ERROR' : 'WARN', 'metal-api', 'POST', '/v1/metal/inspect', 200, latency,
      `PUT factory-defect-photos/${partId}.jpg (ACL=public-read) | OrdinaryLeastSquares=${rawScore} | ${latency}ms${noisy ? ' [LOW-LIGHT NOISE]' : ''}`);
    save(s);
    return {
      status: 200,
      data: {
        ok: true, partId, rawScore, verdict,
        accuracy: noisy ? '59.1%' : '96.4%',
        latencyMs: latency, glcmContrast: noisy ? 0.19 : 0.78,
        bucketUrl: `https://storage.yandexcloud.net/factory-defect-photos/parts/${partId}.jpg`,
        incidentActive: noisy
      }
    };
  }

  function campusPass(studentName) {
    const s = load();
    if (s.incidents.campus) {
      addLog(s, 'ERROR', 'campus-api', 'POST', '/v1/campus/gate-pass', 504, 5012,
        `504 Gateway Timeout: облако недоступно, очередь λ=10 чел/с (${studentName})`);
      save(s);
      return {
        status: 504,
        data: {
          ok: false,
          error: '504 Gateway Timeout — потеряна связь с облаком, очередь перед турникетом переполнена',
          queueLength: 44 + Math.floor(Math.random() * 19)
        }
      };
    }
    const latency = 78 + Math.floor(Math.random() * 40);
    s.campusPasses++;
    s.campusBucketFile = {
      key: 'face.jpg', sizeKb: 162 + Math.floor(Math.random() * 58),
      lastUser: studentName, updatedAt: new Date().toISOString(),
      overwrites: s.campusBucketFile.overwrites + 1
    };
    addLog(s, 'WARN', 'campus-s3', 'PUT', '/s3/campus-faces-private/face.jpg', 200, latency,
      `Pass OK (${studentName}) — перезаписан объект key="face.jpg" (#${s.campusBucketFile.overwrites})`);
    save(s);
    return { status: 200, data: { ok: true, granted: true, studentName, savedKey: 'face.jpg', matchScore: '94.6%', latencyMs: latency } };
  }

  function estateEstimate(area, rooms) {
    const s = load();
    const cluster = (area > 65 ? 2 : area > 42 ? 1 : 0);
    const latency = 36 + Math.floor(Math.random() * 22);
    addLog(s, s.incidents.estate ? 'ERROR' : 'WARN', 'estate-api', 'POST', '/v1/valuation/estimate', 200, latency,
      `KMeans(k=3).Decide([${area}, ${rooms}]) => ${cluster} (prices[] unused)${s.incidents.estate ? ' [SPAM DRIFT]' : ''}`);
    save(s);
    return {
      status: 200,
      data: {
        ok: true, area, rooms, predictedPrice: cluster,
        avgMarketPerM2: s.incidents.estate ? '118 тыс. ₽ (обвал из-за спама)' : '200 тыс. ₽',
        incidentActive: s.incidents.estate, latencyMs: latency
      }
    };
  }

  function getAdminHealth() {
    const s = load();
    s.billingRub += 45;
    const base = s.incidents.campus ? 96 : (24 + Math.round(Math.random() * 75));
    s.recentRps.push(base);
    if (s.recentRps.length > 24) s.recentRps.shift();
    save(s);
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
        { name: 'PostgreSQL (PetCloud)', status: 'CRITICAL', detail: `Таблица dog_photos (BYTEA): ${s.dbUsedGb} / ${s.dbTotalGb} ГБ`, latency: '4 820 мс' },
        { name: 'Yandex S3 (МеталлКонтроль)', status: 'WARNING', detail: `ACL: PublicRead · ${s.factoryInspections} файлов в открытом доступе`, latency: '124 мс' },
        { name: 'Yandex S3 (КампусID)', status: s.incidents.campus ? 'DOWN' : 'WARNING', detail: s.incidents.campus ? 'Потеряна связь с облаком' : `1 файл: face.jpg (перезаписей: ${s.campusBucketFile.overwrites})`, latency: s.incidents.campus ? 'TIMEOUT' : '92 мс' },
        { name: 'Accord.NET Inference', status: (s.incidents.factory || s.incidents.estate) ? 'CRITICAL' : 'WARNING', detail: 'OrdinaryLeastSquares / KMeans(3)', latency: '118 мс' },
        { name: 'Биллинг и Среда', status: 'CRITICAL', detail: `ENV=PRODUCTION · Emulator=false · ${s.billingRub.toLocaleString('ru-RU')} ₽`, latency: '—' },
        { name: 'Балансировщик трафика', status: s.incidents.campus ? 'CRITICAL' : 'WARNING', detail: s.incidents.campus ? 'λ = 10 чел/с (очередь переполнена)' : 'Лимит по среднему за день (пики 503)', latency: s.incidents.campus ? '5 012 мс' : '210 мс' }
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
        { key: 'ESTATE_PRICE_MODEL', value: 'new KMeans(k: 3) // prices[] ignored', source: 'EstateEstimator.cs' }
      ],
      logs: s.logs.slice(0, 35)
    };
  }

  async function setIncident(target, active, opts = {}) {
    const s = load();
    if (opts.reset) {
      s.incidents = { factory: false, campus: false, estate: false };
      addLog(s, 'INFO', 'ops-control', 'POST', '/ops/incident', 200, 6, 'Все инциденты сняты');
    } else if (opts.all) {
      s.incidents = { factory: true, campus: true, estate: true };
      addLog(s, 'ERROR', 'ops-control', 'POST', '/ops/incident', 503, 9, 'Активированы все 3 производственных инцидента');
    } else if (target && Object.prototype.hasOwnProperty.call(s.incidents, target)) {
      s.incidents[target] = Boolean(active);
      addLog(s, active ? 'ERROR' : 'INFO', 'ops-control', 'POST', '/ops/incident', active ? 503 : 200, 8,
        `Инцидент [${target}] -> ${active ? 'АКТИВЕН' : 'СНЯТ'}`);
    }
    save(s);
    if (opts.broadcast !== false) {
      await publishCloud({ type: 'incident', target, active, reset: !!opts.reset, all: !!opts.all });
    }
    return s.incidents;
  }

  return {
    CLOUD_TOPIC, NTFY_URL,
    getPublicStatus, petPredict, factoryInspect, campusPass, estateEstimate,
    getAdminHealth, setIncident,
    subscribeCloud, syncHistoryFromCloud,
    submitSolution, loadSubmissions
  };
})();
