/* VektorCloud - Production Telemetry + Verified MQTT Real-Time Sync Engine */
window.VektorEngine = (() => {
  const STORAGE_KEY = 'vektorcloud_state_v4';
  const MQTT_PREFIX = 'vkcloud_23dec2026_r4';

  const QUIZ_QUESTIONS = [
    {
      id: 0,
      short: 'Хранилище S3',
      q: 'Нужно хранить 500 000 изображений для ИИ и раздавать их по ссылкам с настройкой прав доступа. Что выбрать?',
      opts: ['A) Google Таблицы', 'B) Yandex Cloud Object Storage', 'C) Prezi', 'D) Windows Forms'],
      ans: 1,
      exp: 'Yandex Cloud Object Storage (S3-бакет) создано для хранения больших массивов изображений с настройкой прав доступа (ACL).'
    },
    {
      id: 1,
      short: 'Эмулятор Azure',
      q: 'Нужно отладить работу с облачным хранилищем локально, бесплатно и без стабильного интернета. Ваш выбор?',
      opts: ['A) Сразу боевой публичный бакет', 'B) Эмулятор Azure (локальная песочница)', 'C) Алгоритм Mean Shift', 'D) Распределение Пуассона'],
      ans: 1,
      exp: 'Эмулятор Azure имитирует облачное хранилище локально без затрат и риска сломать рабочий сервис.'
    },
    {
      id: 2,
      short: 'Кластеризация',
      q: 'Нужно разбить клиентов на 5 сегментов, но заранее правильных меток НЕТ (обучение без учителя). Какой метод Accord.NET выберем?',
      opts: ['A) Классификацию', 'B) Регрессию', 'C) Кластеризацию (KMeans)', 'D) Анализ текстур Харалика'],
      ans: 2,
      exp: 'Кластеризация (обучение без учителя) сама находит группы похожих объектов без заранее заданных меток.'
    },
    {
      id: 3,
      short: 'Харалик GLCM',
      q: 'Камера на заводе снимает металл. Нужно математически описать текстуру (шероховатость, царапины, контраст). Что применяем?',
      opts: ['A) Распознавание лиц (Haar)', 'B) Линейную регрессию', 'C) Haralick textural feature extraction (GLCM)', 'D) Распределение Пуассона'],
      ans: 2,
      exp: 'Матрица смежности Харалика (GLCM) переводит текстуру поверхности в числовые признаки для классификатора.'
    },
    {
      id: 4,
      short: 'Пуассон',
      q: 'На облачный сервер приходит в среднем λ = 4 независимых запроса в секунду. Какое распределение описывает вероятность ровно k запросов?',
      opts: ['A) Распределение Пуассона', 'B) Нормальное распределение', 'C) Многомерное нормальное', 'D) Равномерное распределение'],
      ans: 0,
      exp: 'Распределение Пуассона моделирует поток случайных независимых событий за единицу времени.'
    },
    {
      id: 5,
      short: 'Облако SaaS',
      q: 'Команде нужно совместно вести ТЗ, таблицы отчётов и сделать облачную презентацию для заказчика (уровень SaaS). Что подойдёт?',
      opts: ['A) Azure Emulator + Accord.NET', 'B) Google Docs / Office в облаке + Prezi', 'C) Object Storage + Mean Shift', 'D) Только локальный Блокнот'],
      ans: 1,
      exp: 'Google Docs, Office в облаке и Prezi относятся к уровню SaaS и подходят для совместной документации и презентаций.'
    }
  ];

  // Shared MQTT client for student pages (quiz, lab, reflect)
  let mqtt = null;
  let lastQuizPayload = null;
  let lastLabPayload = null;
  let lastReflPayload = null;
  const statusListeners = [];

  function ensureMqtt() {
    if (mqtt || typeof window.MqttSync === 'undefined') return mqtt;
    mqtt = window.MqttSync.createClient({
      prefix: MQTT_PREFIX,
      subscribe: MQTT_PREFIX + '/ctrl/sync_req',
      onStatus: (st, url) => statusListeners.forEach(fn => fn(st, url)),
      onMessage: (topic) => {
        if (topic.endsWith('/ctrl/sync_req')) {
          if (lastQuizPayload) mqtt.publish('quiz/' + lastQuizPayload.studentId, lastQuizPayload, false);
          if (lastLabPayload) mqtt.publish('lab/' + lastLabPayload.team, lastLabPayload, false);
          if (lastReflPayload) mqtt.publish('refl/' + lastReflPayload.studentId, lastReflPayload, false);
        }
      }
    });
    return mqtt;
  }

  function onSyncStatus(fn) {
    statusListeners.push(fn);
    ensureMqtt();
  }

  function sendQuizState(studentId, name, answersMap) {
    ensureMqtt();
    const payload = { type: 'quiz_state', studentId, name, answers: answersMap, sentAtMs: Date.now() };
    lastQuizPayload = payload;
    return mqtt ? mqtt.publish('quiz/' + studentId, payload, false) : false;
  }

  function sendLabSolution(payload) {
    ensureMqtt();
    const entry = {
      type: 'lab_solution',
      submittedAt: new Date().toLocaleTimeString('ru-RU', { hour12: false }),
      sentAtMs: Date.now(),
      ...payload
    };
    lastLabPayload = entry;
    return {
      sentNow: mqtt ? mqtt.publish('lab/' + entry.team, entry, false) : false,
      entry
    };
  }

  function sendReflection(payload) {
    ensureMqtt();
    const entry = {
      type: 'reflection',
      submittedAt: new Date().toLocaleTimeString('ru-RU', { hour12: false }),
      sentAtMs: Date.now(),
      ...payload
    };
    lastReflPayload = entry;
    return {
      sentNow: mqtt ? mqtt.publish('refl/' + entry.studentId, entry, false) : false,
      entry
    };
  }

  // --- PRODUCTION TELEMETRY STATE ---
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
      recentRps: [24, 29, 32, 88, 95, 42, 25, 36, 92, 98, 69, 28, 34, 86, 40, 29, 94, 62, 27, 35],
      logs: [
        { ts: now, level: 'INFO',  service: 'estate-api', method: 'POST', endpoint: '/v1/valuation/estimate', status: 200, latencyMs: 39, msg: 'KMeans(k=3).Decide([55, 2]) => 1 (prices[] not bound)' },
        { ts: now, level: 'WARN',  service: 'campus-s3',  method: 'PUT',  endpoint: '/s3/campus-faces-private/face.jpg', status: 200, latencyMs: 92, msg: 'Object overwritten key="face.jpg" (prev version lost)' },
        { ts: now, level: 'WARN',  service: 'metal-s3',   method: 'PUT',  endpoint: '/s3/factory-defect-photos/PT-14203.jpg', status: 200, latencyMs: 129, msg: 'ACL=S3CannedACL.PublicRead (public internet readable)' },
        { ts: now, level: 'ERROR', service: 'pet-pgdb',   method: 'POST', endpoint: '/v1/petcloud/identify', status: 503, latencyMs: 4820, msg: 'PostgreSQL dog_photos (BYTEA) disk 98.7% - write lock timeout' },
        { ts: now, level: 'WARN',  service: 'cloud-ops',  method: 'SYNC', endpoint: '/ops/runtime/env', status: 200, latencyMs: 112, msg: 'ENV=PRODUCTION | AZURE_EMULATOR=false | spend=142850 RUB' }
      ]
    };
  }

  const BASE_LISTINGS = [
    { id: 7738, district: 'Академический', area: 46, rooms: 2, pricePerM2: 198, totalMln: 9.1, text: 'Светлая 2-комн. квартира, свежий ремонт, 6 мин пешком до метро' },
    { id: 7739, district: 'Раменки',       area: 54, rooms: 2, pricePerM2: 206, totalMln: 11.1, text: 'Уютная двушка, тихий зелёный двор, рядом школа и парк' },
    { id: 7740, district: 'Хорошёво',      area: 51, rooms: 2, pricePerM2: 192, totalMln: 9.8, text: 'Отличное состояние, застеклённая лоджия, 1 взрослый собственник' },
    { id: 7741, district: 'Академический', area: 48, rooms: 2, pricePerM2: 320, totalMln: 15.4, text: 'Эксклюзивный лот комфорт-класса, срочная продажа' }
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

  function getPublicStatus() {
    const s = load();
    return {
      campusOverwrites: s.campusBucketFile.overwrites,
      campusLastUser: s.campusBucketFile.lastUser,
      factoryInspections: s.factoryInspections,
      estateListings: BASE_LISTINGS
    };
  }

  function petPredict(photoName) {
    return new Promise(resolve => {
      const delay = 1350 + Math.floor(Math.random() * 1100);
      setTimeout(() => {
        const s = load();
        s.dbUsedGb = Math.min(417.9, +(s.dbUsedGb + 0.08).toFixed(2));
        s.petUploadsCount++;
        s.billingRub += 135;
        if (Math.random() < 0.3) {
          addLog(s, 'ERROR', 'pet-api', 'POST', '/v1/petcloud/identify', 503, delay,
            `503 Service Unavailable: всплеск нагрузки превысил лимит узла (${photoName})`);
          save(s);
          resolve({ status: 503, data: { ok: false, error: '503 Service Unavailable - сервер не справляется с пиковой нагрузкой', latencyMs: delay } });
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
    const isAnom = Math.random() < 0.28;
    const latency = isAnom ? (174 + Math.floor(Math.random() * 25)) : (109 + Math.floor(Math.random() * 26));
    const rawScore = +(0.62 + Math.random() * 0.24).toFixed(3);
    const verdict = rawScore > 0.72 ? 'Брак' : 'Норма';
    addLog(s, isAnom ? 'ERROR' : 'WARN', 'metal-api', 'POST', '/v1/metal/inspect', 200, latency,
      `PUT factory-defect-photos/${partId}.jpg (ACL=public-read) | OrdinaryLeastSquares=${rawScore} | ${latency}ms`);
    save(s);
    return {
      status: 200,
      data: {
        ok: true, partId, rawScore, verdict,
        accuracy: '96.4%', latencyMs: latency, glcmContrast: 0.78,
        bucketUrl: `https://storage.yandexcloud.net/factory-defect-photos/parts/${partId}.jpg`
      }
    };
  }

  function campusPass(studentName) {
    const s = load();
    const latency = 78 + Math.floor(Math.random() * 40);
    s.campusPasses++;
    s.campusBucketFile = {
      key: 'face.jpg', sizeKb: 162 + Math.floor(Math.random() * 58),
      lastUser: studentName, updatedAt: new Date().toISOString(),
      overwrites: s.campusBucketFile.overwrites + 1
    };
    addLog(s, 'WARN', 'campus-s3', 'PUT', '/s3/campus-faces-private/face.jpg', 200, latency,
      `Pass OK (${studentName}) - перезаписан объект key="face.jpg" (#${s.campusBucketFile.overwrites})`);
    save(s);
    return { status: 200, data: { ok: true, granted: true, studentName, savedKey: 'face.jpg', matchScore: '94.6%', latencyMs: latency } };
  }

  function estateEstimate(area, rooms) {
    const s = load();
    const cluster = (area > 65 ? 2 : area > 42 ? 1 : 0);
    const latency = 36 + Math.floor(Math.random() * 22);
    addLog(s, 'WARN', 'estate-api', 'POST', '/v1/valuation/estimate', 200, latency,
      `KMeans(k=3).Decide([${area}, ${rooms}]) => ${cluster} (prices[] unused)`);
    save(s);
    return { status: 200, data: { ok: true, area, rooms, predictedPrice: cluster, avgMarketPerM2: '200 тыс. ₽', latencyMs: latency } };
  }

  function getAdminHealth() {
    const s = load();
    s.billingRub += 45;
    s.recentRps.push(24 + Math.round(Math.random() * 75));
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
      recentRps: s.recentRps,
      services: [
        { name: 'PostgreSQL (PetCloud)', status: 'CRITICAL', detail: `Таблица dog_photos (BYTEA): ${s.dbUsedGb} / ${s.dbTotalGb} ГБ`, latency: '4 820 мс' },
        { name: 'Yandex S3 (МеталлКонтроль)', status: 'WARNING', detail: `ACL: PublicRead · ${s.factoryInspections} файлов открыто`, latency: '124 мс' },
        { name: 'Yandex S3 (КампусID)', status: 'WARNING', detail: `1 файл: face.jpg (перезаписей: ${s.campusBucketFile.overwrites})`, latency: '92 мс' },
        { name: 'Accord.NET Inference', status: 'WARNING', detail: 'OrdinaryLeastSquares / KMeans(3)', latency: '118 мс' },
        { name: 'Биллинг и Среда', status: 'CRITICAL', detail: `ENV=PRODUCTION · Emulator=false · ${s.billingRub.toLocaleString('ru-RU')} ₽`, latency: '-' },
        { name: 'Балансировщик трафика', status: 'WARNING', detail: 'Лимит по среднему за день (пики 503)', latency: '210 мс' }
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

  return {
    MQTT_PREFIX, QUIZ_QUESTIONS,
    onSyncStatus, sendQuizState, sendLabSolution, sendReflection,
    getPublicStatus, petPredict, factoryInspect, campusPass, estateEstimate, getAdminHealth
  };
})();
