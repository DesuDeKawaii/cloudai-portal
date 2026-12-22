/* VektorCloud - Clean Production Telemetry + Verified MQTT Real-Time Sync Engine */
window.VektorEngine = (() => {
  const STORAGE_KEY = 'vektorcloud_state_v5';
  const MQTT_PREFIX = 'vkcloud_23dec2026_v5';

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

  function sendLabProgress(payload) {
    ensureMqtt();
    const entry = {
      type: 'lab_solution',
      updatedAt: new Date().toLocaleTimeString('ru-RU', { hour12: false }),
      sentAtMs: Date.now(),
      ...payload
    };
    lastLabPayload = entry;
    return { sentNow: mqtt ? mqtt.publish('lab/' + entry.team, entry, false) : false, entry };
  }

  function sendReflection(payload) {
    ensureMqtt();
    const entry = {
      type: 'reflection',
      updatedAt: new Date().toLocaleTimeString('ru-RU', { hour12: false }),
      sentAtMs: Date.now(),
      ...payload
    };
    lastReflPayload = entry;
    return { sentNow: mqtt ? mqtt.publish('refl/' + entry.studentId, entry, false) : false, entry };
  }

  // PetCloud realistic warmup simulator
  function loadState() {
    try {
      const r = localStorage.getItem(STORAGE_KEY);
      if (r) return JSON.parse(r);
    } catch (_) {}
    return {
      dbUsedGb: 412.6, dbTotalGb: 418.0, billingRub: 142850, uploads: 8412,
      rps: [24, 28, 34, 88, 95, 42, 26, 35, 92, 97, 68, 29, 36, 86, 40, 30, 94, 61, 28, 35],
      logs: [
        '[ERROR] PostgreSQL dog_photos (BYTEA): диск заполнен на 98.7%, запись 4820 мс',
        '[WARN]  PetModel.cs: используется OrdinaryLeastSquares -> выход 2.37148',
        '[WARN]  deploy.env: ENVIRONMENT=PRODUCTION, USE_AZURE_EMULATOR=false (142 850 ₽)',
        '[ERROR] Gateway: 503 Service Unavailable - всплеск трафика превысил средний лимит'
      ]
    };
  }
  function saveState(s) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (_) {} }

  function petPredict(photoName) {
    return new Promise(resolve => {
      const delay = 1300 + Math.floor(Math.random() * 1000);
      setTimeout(() => {
        const s = loadState();
        s.dbUsedGb = Math.min(417.9, +(s.dbUsedGb + 0.09).toFixed(2));
        s.uploads++;
        s.billingRub += 130;
        const ts = new Date().toLocaleTimeString('ru-RU', { hour12: false });
        if (Math.random() < 0.3) {
          s.logs.unshift(`[${ts}] [ERROR] 503 Service Unavailable (${photoName}, ${delay} мс)`);
          if (s.logs.length > 20) s.logs.pop();
          saveState(s);
          resolve({ status: 503, data: { error: '503 Service Unavailable - сервер не выдержал всплеск запросов', latencyMs: delay } });
          return;
        }
        const val = +(Math.random() * 4.5 - 0.8).toFixed(5);
        s.logs.unshift(`[${ts}] [WARN]  INSERT dog_photos (${photoName}) -> OrdinaryLeastSquares => ${val} (${delay} мс)`);
        if (s.logs.length > 20) s.logs.pop();
        saveState(s);
        resolve({ status: 200, data: { photoName, predictedBreed: val, storage: `PostgreSQL :: dog_photos #${s.uploads}`, latencyMs: delay } });
      }, delay);
    });
  }

  return {
    MQTT_PREFIX, QUIZ_QUESTIONS,
    onSyncStatus, sendQuizState, sendLabProgress, sendReflection,
    loadState, petPredict
  };
})();
