/* VektorCloud v6 - 8-Question Quiz + 3-Module Parallel Team Project Sync (MQTT over WSS) */
window.VektorEngine = (() => {
  const STORAGE_KEY = 'vektorcloud_state_v6';
  const MQTT_PREFIX = 'vkcloud_23dec2026_v6';

  const QUIZ_QUESTIONS = [
    {
      id: 0, short: 'SaaS',
      q: 'Команде нужно совместно вести документацию проекта и подготовить облачную презентацию для заказчика (уровень SaaS). Что из курса подходит?',
      opts: ['A) Эмулятор Azure + Accord.NET', 'B) Google Docs / Office в облаке + Prezi', 'C) Только локальный WinForms', 'D) Object Storage + Mean Shift'],
      ans: 1,
      exp: 'Google Docs, облачный Office и Prezi относятся к модели SaaS и предназначены для совместной работы и презентаций.'
    },
    {
      id: 1, short: 'Object S3',
      q: 'Нужно хранить 500 000 изображений для ИИ-сервиса с разграничением прав доступа (приватный/публичный). Какой сервис выбрать?',
      opts: ['A) Таблицу PostgreSQL (BYTEA)', 'B) Yandex Cloud Object Storage (S3-бакет)', 'C) Google Презентации', 'D) Распределение Пуассона'],
      ans: 1,
      exp: 'Yandex Cloud Object Storage создан для масштабируемого хранения изображений и файлов с гибкими политиками ACL.'
    },
    {
      id: 2, short: 'Эмулятор',
      q: 'Разработчик отлаживает загрузку файлов в облако, но интернет нестабилен и нельзя тратить бюджет продакшна. Что использовать?',
      opts: ['A) Сразу боевой бакет с PublicRead', 'B) Эмулятор Azure (локальная песочница)', 'C) Алгоритм Mean Shift', 'D) Линейную регрессию'],
      ans: 1,
      exp: 'Эмулятор Azure полностью имитирует облачное хранилище локально на компьютере без затрат и риска для продакшна.'
    },
    {
      id: 3, short: 'Классы vs Регр.',
      q: 'Нужно предсказать точное вещественное число (рыночную цену квартиры в рублях) по площади и числу комнат. Какой класс задач Accord.NET это?',
      opts: ['A) Классификация', 'B) Регрессия (OrdinaryLeastSquares / MultipleLinearRegression)', 'C) Кластеризация (KMeans)', 'D) Сегментация Mean Shift'],
      ans: 1,
      exp: 'Регрессия предсказывает непрерывное число, а классификация - дискретную метку класса.'
    },
    {
      id: 4, short: 'KMeans',
      q: 'Нужно автоматически разбить клиентов на 5 сегментов, при этом заранее размеченных меток классов у нас НЕТ (обучение без учителя). Что применим?',
      opts: ['A) Дерево решений', 'B) Линейную регрессию', 'C) Кластеризацию (KMeans)', 'D) Haralick GLCM'],
      ans: 2,
      exp: 'Кластеризация (обучение без учителя) сама выявляет скрытые группы похожих объектов без меток.'
    },
    {
      id: 5, short: 'Mean Shift',
      q: 'На фотографиях с камеры сильный цветовой шум и пёстрый фон. Какой алгоритм обработки образов объединяет похожие пиксели в однородные области?',
      opts: ['A) Mean Shift (сегментация изображений)', 'B) Распределение Пуассона', 'C) OrdinaryLeastSquares', 'D) Анализ текстов'],
      ans: 0,
      exp: 'Алгоритм Mean Shift сглаживает шум и сегментирует изображение на однородные области перед дальнейшим анализом.'
    },
    {
      id: 6, short: 'Харалик GLCM',
      q: 'Камера контролирует поверхность металла. Какой метод Accord.Imaging вычисляет числовые признаки текстуры (контраст, однородность, шероховатость)?',
      opts: ['A) Распознавание лиц (HaarObjectDetector)', 'B) KMeans', 'C) Haralick textural feature extraction (GLCM)', 'D) Нормальное распределение'],
      ans: 2,
      exp: 'Матрица смежности Харалика (GLCM) переводит текстуру изображения в вектор числовых признаков для классификатора.'
    },
    {
      id: 7, short: 'Пуассон / 3σ',
      q: 'В среднем на API приходит λ = 4 независимых запроса в секунду. Какое распределение описывает вероятность прихода ровно k запросов за секунду?',
      opts: ['A) Распределение Пуассона', 'B) Нормальное распределение', 'C) Многомерное нормальное', 'D) Равномерное распределение'],
      ans: 0,
      exp: 'Распределение Пуассона моделирует поток случайных независимых событий за единицу времени (а правило 3σ нормального распределения - поиск аномалий задержки).'
    }
  ];

  let mqtt = null;
  let lastQuiz = null;
  let lastModule = null;
  let lastRefl = null;
  const statusFns = [];
  const moduleListeners = [];

  function ensureMqtt() {
    if (mqtt || typeof window.MqttSync === 'undefined') return mqtt;
    mqtt = window.MqttSync.createClient({
      prefix: MQTT_PREFIX,
      subscribe: MQTT_PREFIX + '/#',
      onStatus: (st, url) => statusFns.forEach(fn => fn(st, url)),
      onMessage: (topic, payload) => {
        try {
          const m = JSON.parse(payload);
          if (topic.endsWith('/ctrl/sync_req')) {
            if (lastQuiz) mqtt.publish('quiz/' + lastQuiz.studentId, lastQuiz, false);
            if (lastModule) mqtt.publish(`mod/${lastModule.team}/${lastModule.mod}`, lastModule, false);
            if (lastRefl) mqtt.publish('refl/' + lastRefl.studentId, lastRefl, false);
          } else if (m.type === 'module_progress') {
            moduleListeners.forEach(fn => fn(m));
          }
        } catch (_) {}
      }
    });
    return mqtt;
  }

  function onSyncStatus(fn) { statusFns.push(fn); ensureMqtt(); }
  function onTeamModuleUpdate(fn) { moduleListeners.push(fn); ensureMqtt(); }

  function sendQuizState(studentId, name, answersMap) {
    ensureMqtt();
    const payload = { type: 'quiz_state', studentId, name, answers: answersMap, sentAtMs: Date.now() };
    lastQuiz = payload;
    return mqtt ? mqtt.publish('quiz/' + studentId, payload, false) : false;
  }

  function sendModuleProgress(payload) {
    ensureMqtt();
    const entry = {
      type: 'module_progress',
      updatedAt: new Date().toLocaleTimeString('ru-RU', { hour12: false }),
      sentAtMs: Date.now(),
      ...payload
    };
    lastModule = entry;
    return { sentNow: mqtt ? mqtt.publish(`mod/${entry.team}/${entry.mod}`, entry, false) : false, entry };
  }

  function sendReflection(payload) {
    ensureMqtt();
    const entry = {
      type: 'reflection',
      updatedAt: new Date().toLocaleTimeString('ru-RU', { hour12: false }),
      sentAtMs: Date.now(),
      ...payload
    };
    lastRefl = entry;
    return { sentNow: mqtt ? mqtt.publish('refl/' + entry.studentId, entry, false) : false, entry };
  }

  // PetCloud warmup state
  function loadState() {
    try { const r = localStorage.getItem(STORAGE_KEY); if (r) return JSON.parse(r); } catch (_) {}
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
        s.uploads++; s.billingRub += 130;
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
    onSyncStatus, onTeamModuleUpdate,
    sendQuizState, sendModuleProgress, sendReflection,
    loadState, petPredict
  };
})();
