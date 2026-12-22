/* VektorCloud Platform Engine v7
 * Real-time MQTT over WSS + 8-question quiz + 3-module parallel team IDE
 * + Live CI attempt feed + Shared visualization payloads for Slide 7 unified launch.
 */
(function (global) {
  'use strict';

  const MQTT_PREFIX = 'vkcloud_23dec2026_v7';
  const PORTAL_URL = 'https://desudekawaii.github.io/cloudai-portal/';

  const QUIZ_QUESTIONS = [
    {
      id: 1, short: 'Вопрос 1',
      q: 'Команде нужно совместно редактировать документы и сделать облачную презентацию в браузере (уровень SaaS). Что из курса подходит?',
      opts: [
        { k: 'A', t: 'Поднять собственный SQL-сервер с нуля' },
        { k: 'B', t: 'Google Docs / облачный Office + Prezi' },
        { k: 'C', t: 'Распределение Пуассона' },
        { k: 'D', t: 'Haralick textural feature extraction' }
      ],
      correct: 'B',
      exp: 'Google Docs, облачный Office и Prezi - это готовые облачные приложения модели SaaS.'
    },
    {
      id: 2, short: 'Вопрос 2',
      q: 'Чем облачная модель SaaS принципиально отличается от IaaS (виртуальные серверы)?',
      opts: [
        { k: 'A', t: 'В SaaS пользователь сам настраивает ОС, сеть и диски' },
        { k: 'B', t: 'В SaaS пользователь получает готовое приложение, не администрируя серверы' },
        { k: 'C', t: 'SaaS работает только без интернета' },
        { k: 'D', t: 'Ничем не отличается' }
      ],
      correct: 'B',
      exp: 'IaaS даёт виртуальную инфраструктуру, а SaaS - полностью готовый программный сервис для конечного пользователя.'
    },
    {
      id: 3, short: 'Вопрос 3',
      q: 'Нужно хранить 500 000 изображений для ИИ-сервиса с быстрым доступом по URL. Какой сервис выбрать?',
      opts: [
        { k: 'A', t: 'Записывать картинки прямо в таблицу SQL (BLOB)' },
        { k: 'B', t: 'Yandex Cloud Object Storage (S3-бакет)' },
        { k: 'C', t: 'Хранить в оперативной памяти браузера' },
        { k: 'D', t: 'Пересылать по электронной почте' }
      ],
      correct: 'B',
      exp: 'Объектное хранилище Yandex Cloud Object Storage создано для масштабируемого хранения файлов и картинок.'
    },
    {
      id: 4, short: 'Вопрос 4',
      q: 'В бакете Yandex Object Storage хранятся фото студентов и заводских деталей (152-ФЗ). Какую политику доступа (ACL) нужно задать?',
      opts: [
        { k: 'A', t: 'PublicReadWrite (открыто на запись всем)' },
        { k: 'B', t: 'PublicRead (чтение без авторизации)' },
        { k: 'C', t: 'Private (закрытый доступ строго по ключам/IAM)' },
        { k: 'D', t: 'Отключить проверку прав доступа' }
      ],
      correct: 'C',
      exp: 'Политика Private защищает персональные и коммерческие данные от утечки и соответствует 152-ФЗ.'
    },
    {
      id: 5, short: 'Вопрос 5',
      q: 'Разработчик отлаживает загрузку файлов в облако, но нельзя тратить бюджет продакшна и ломать боевые данные. Что использовать?',
      opts: [
        { k: 'A', t: 'Тестировать прямо на боевом сервере' },
        { k: 'B', t: 'Локальный Эмулятор Azure (песочница на ПК)' },
        { k: 'C', t: 'Зашить пароль администратора прямо в код' },
        { k: 'D', t: 'Отключить все проверки кода' }
      ],
      correct: 'B',
      exp: 'Эмулятор Azure имитирует облачное хранилище локально - отладка бесплатна и безопасна для продакшна.'
    },
    {
      id: 6, short: 'Вопрос 6',
      q: 'Нужно определить по фотографии, бракованная деталь или годная (выбрать один из конечных классов). Какая это задача в Accord.NET?',
      opts: [
        { k: 'A', t: 'Линейная регрессия' },
        { k: 'B', t: 'Классификация (SVM, KNearestNeighbors, деревья)' },
        { k: 'C', t: 'Распределение Пуассона' },
        { k: 'D', t: 'Облачный редактор презентаций' }
      ],
      correct: 'B',
      exp: 'Классификация относит объект к одной из заранее заданных категорий (например, "Брак" / "Норма").'
    },
    {
      id: 7, short: 'Вопрос 7',
      q: 'Нужно предсказать точное вещественное число (рыночную цену квартиры в рублях) по площади и числу комнат. Какой класс задач Accord.NET это?',
      opts: [
        { k: 'A', t: 'Кластеризация (KMeans)' },
        { k: 'B', t: 'Регрессия (OrdinaryLeastSquares / MultipleLinearRegression)' },
        { k: 'C', t: 'Распознавание лиц (Haar)' },
        { k: 'D', t: 'Объектное хранилище' }
      ],
      correct: 'B',
      exp: 'Регрессия предсказывает непрерывное число (цену, спрос), а не дискретный класс.'
    },
    {
      id: 8, short: 'Вопрос 8',
      q: 'Нужно автоматически разбить клиентов на 5 сегментов, при этом заранее размеченных меток классов НЕТ. Что применим?',
      opts: [
        { k: 'A', t: 'Линейную регрессию' },
        { k: 'B', t: 'Распределение Пуассона' },
        { k: 'C', t: 'Кластеризацию (KMeans - обучение без учителя)' },
        { k: 'D', t: 'Эмулятор Azure' }
      ],
      correct: 'C',
      exp: 'Кластеризация (обучение без учителя) сама находит скрытые группы похожих объектов без меток.'
    },
    {
      id: 9, short: 'Вопрос 9',
      q: 'Зачем при обучении модели Accord.NET данные обязательно делят на обучающую (train) и тестовую (test) выборки?',
      opts: [
        { k: 'A', t: 'Чтобы проверить качество модели на новых данных и выявить переобучение' },
        { k: 'B', t: 'Чтобы уменьшить размер картинок в два раза' },
        { k: 'C', t: 'Чтобы ускорить интернет-соединение' },
        { k: 'D', t: 'Это необязательно - модель всегда проверяют на тех же данных' }
      ],
      correct: 'A',
      exp: 'Проверка на отложенной тестовой выборке показывает реальную точность модели, а не запоминание примеров.'
    },
    {
      id: 10, short: 'Вопрос 10',
      q: 'На фотографиях с камеры сильный цветовой шум и блики. Какой алгоритм обработки образов объединяет похожие пиксели в однородные области?',
      opts: [
        { k: 'A', t: 'Mean Shift (сегментация и сглаживание)' },
        { k: 'B', t: 'Линейная регрессия' },
        { k: 'C', t: 'Анализ текстов' },
        { k: 'D', t: 'Распределение Пуассона' }
      ],
      correct: 'A',
      exp: 'Алгоритм Mean Shift подавляет шум и блики, объединяя близкие пиксели в однородные области.'
    },
    {
      id: 11, short: 'Вопрос 11',
      q: 'Камера контролирует поверхность металла. Какой метод Accord.Imaging вычисляет числовые признаки текстуры (контраст, шероховатость)?',
      opts: [
        { k: 'A', t: 'Линейная регрессия' },
        { k: 'B', t: 'KMeans' },
        { k: 'C', t: 'Haralick textural feature extraction (матрица GLCM)' },
        { k: 'D', t: 'Google Docs' }
      ],
      correct: 'C',
      exp: 'Матрица смежности Харалика (GLCM) переводит текстуру изображения в вектор числовых признаков.'
    },
    {
      id: 12, short: 'Вопрос 12',
      q: 'Через турникет вуза идёт поток студентов. Какой инструмент Accord.Vision находит координаты лиц в кадре камеры?',
      opts: [
        { k: 'A', t: 'HaarObjectDetector (каскад Хаара)' },
        { k: 'B', t: 'OrdinaryLeastSquares' },
        { k: 'C', t: 'Распределение Пуассона' },
        { k: 'D', t: 'Prezi' }
      ],
      correct: 'A',
      exp: 'Каскад Хаара (HaarObjectDetector) в режиме Average быстро находит области всех лиц в кадре.'
    },
    {
      id: 13, short: 'Вопрос 13',
      q: 'Мошенники массово добавляют фейковые объявления со спам-описаниями. Какой раздел курса помогает автоматически отфильтровать спам в тексте?',
      opts: [
        { k: 'A', t: 'Обработка графических образов Mean Shift' },
        { k: 'B', t: 'Анализ текстов (токенизация, ключевые слова, TF-IDF)' },
        { k: 'C', t: 'Эмулятор Azure' },
        { k: 'D', t: 'Текстуры Харалика' }
      ],
      correct: 'B',
      exp: 'Методы анализа текстов выделяют признаки спама, шаблонных фраз и тональности описаний.'
    },
    {
      id: 14, short: 'Вопрос 14',
      q: 'В среднем на API приходит λ = 5 независимых запросов в секунду. Какое распределение описывает вероятность прихода ровно k запросов за секунду?',
      opts: [
        { k: 'A', t: 'Распределение Пуассона' },
        { k: 'B', t: 'Алгоритм KMeans' },
        { k: 'C', t: 'Текстуры Харалика' },
        { k: 'D', t: 'Mean Shift' }
      ],
      correct: 'A',
      exp: 'Распределение Пуассона моделирует поток случайных независимых событий за единицу времени и помогает рассчитать запас серверов.'
    },
    {
      id: 15, short: 'Вопрос 15',
      q: 'Время ответа сервера подчиняется нормальному распределению (μ = 120 мс, σ = 15 мс). Что показывает граница μ + 3σ = 165 мс?',
      opts: [
        { k: 'A', t: 'Среднюю стоимость сервера в рублях' },
        { k: 'B', t: 'Верхнюю границу нормы (99.7% значений) - всё выше 165 мс считается аномалией' },
        { k: 'C', t: 'Количество кластеров в KMeans' },
        { k: 'D', t: 'Число пикселей на фотографии' }
      ],
      correct: 'B',
      exp: 'По правилу трёх сигм в интервале μ ± 3σ лежит 99.7% нормальных наблюдений; выход за границу сигнализирует об аномалии или выбросе.'
    }
  ];

  const TEAMS = {
    '1': {
      id: '1', name: 'МеталлКонтроль', domain: 'Завод · Контроль брака металла',
      bizStory: 'На сталепрокатном заводе за смену выходит 14 000 листов металла. Пропуск даже одной трещины обходится в 420 000 ₽ штрафа от автозавода. Ваша команда строит автоматический облачный ОТК в Yandex Cloud.',
      summary: 'Камера снимает лист металла -> фото идёт в закрытый Yandex S3 -> Mean Shift + GLCM Харалика + Классификатор ищут трещину -> Пуассон и 3σ держат SLA.',
      modA: {
        title: 'Модуль A · Облако и безопасность',
        bizImpact: 'Сейчас фото с линии пишутся в локальную БД (диск забит на 98%), бакет открыт всему интернету (PublicRead), а тесты гоняют в платном облаке (+48 200 ₽/день).',
        fileName: 'cloud.config.json + CloudStorageService.cs',
        brief: [
          '1. Переведите хранение на отечественный "YandexCloudObjectStorage" и закройте доступ на "Private" (утечка заводских фото недопустима).',
          '2. Включите "useAzureEmulator": true, чтобы разработчики тестировали загрузку локально за 0 ₽.',
          '3. В C# уберите секретный ключ YCAJ в Environment.GetEnvironmentVariable("YC_SECRET_KEY") и сделайте уникальные имена файлов (с itemId и timestamp), чтобы фото не затирали друг друга.'
        ],
        starterJson: `{
  "provider": "LocalDatabase",
  "bucket": "metal-defect-otk",
  "acl": "PublicRead",
  "useAzureEmulator": false
}`,
        starterCode: `public class CloudStorageService {
  // TODO 1: уберите ключ в Environment.GetEnvironmentVariable("YC_SECRET_KEY")
  private string secretKey = "YCAJ_HARDCODED_KEY_991";

  public string UploadPhoto(string itemId, byte[] imageBytes) {
    // TODO 2: добавьте itemId и timestamp, чтобы photo.jpg не перезаписывался
    string key = "photo.jpg";
    var acl = S3CannedACL.PublicRead; // TODO 3: поменяйте на Private
    return s3Client.PutObject("metal-defect-otk", key, imageBytes, acl);
  }
}`
      },
      modB: {
        title: 'Модуль B · Зрение и Accord.NET',
        bizImpact: 'Сейчас из-за бликов ламп на металле система орёт "ложный брак", а из-за ошибочной регрессии вместо БРАК/НОРМА печатает бессмысленное число 2.3714.',
        fileName: 'MetalDefectPipeline.cs',
        samples: ['Деталь #1 (Трещина)', 'Деталь #2 (Норма)', 'Деталь #3 (Скрытая царапина)'],
        brief: [
          '1. Подключите фильтр MeanShift - он сразу уберёт блики и шум на кадре справа (исчезнет ложная тревога в углу!).',
          '2. Извлеките текстурные признаки методом Haralick (GLCM) - на 3-й картинке появится красная тепловая карта трещины.',
          '3. Замените OrdinaryLeastSquares на классификатор (KNearestNeighbors или SupportVectorMachine), разделите выборку (Split) и посчитайте Accuracy.'
        ],
        starterCode: `public class MetalDefectPipeline {
  public void Run(Bitmap metalPhoto) {
    // TODO 1: включите предобработку MeanShift (сейчас шум мешает детекту!)
    var cleaned = metalPhoto;

    // TODO 2: извлеките признаки текстуры методом Haralick (GLCM)
    var features = ExtractRawPixels(cleaned);

    // TODO 3: замените регрессию на классификатор (KNearestNeighbors или SupportVectorMachine)
    var model = new OrdinaryLeastSquares();
    model.Learn(trainX, trainY);

    // TODO 4: разделите train/test (Split) и посчитайте точность (Accuracy)
    Console.WriteLine("Done");
  }
}`
      },
      modC: {
        title: 'Модуль C · Статистика и SLA',
        bizImpact: 'Когда конвейер ускоряется до λ = 5 листов/сек, одного сервера не хватает и 73% снимков падают с ошибкой 503. Брак уходит клиенту без проверки!',
        fileName: 'SlaAnalyzer.js',
        peakLambda: 5, capacityPerServer: 3, expectedMinServers: 4,
        brief: [
          '1. Запрограммируйте poissonProb(lambda, k) - слева сразу построится живая гистограмма потока снимков с конвейера.',
          '2. Задайте порог нормального времени обработки anomalyThreshold3Sigma(mu, sigma) = mu + 3 * sigma (165 мс) - посмотрите, как линия на правом графике отделит реальный сбой от нормы.',
          '3. Реализуйте zScore и isOutlier (> 3), затем увеличивайте minServers (1 сервер = 3 req/s), пока красный хвост 503-ошибок слева не станет < 1%.'
        ],
        starterCode: `function factorial(n) {
  let r = 1; for (let i = 2; i <= n; i++) r *= i; return r;
}

function poissonProb(lambda, k) {
  // TODO 1: формула (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k)
  return 0;
}

function anomalyThreshold3Sigma(mu, sigma) {
  // TODO 2: верхний порог нормы mu + 3 * sigma
  return mu;
}

function zScore(x, mu, sigma) {
  // TODO 3: (x - mu) / sigma
  return 0;
}

function isOutlier(x, mu, sigma) {
  // TODO 4: Math.abs(zScore(x, mu, sigma)) > 3
  return false;
}

// TODO 5: увеличьте число серверов (1 сервер = 3 req/s), чтобы отказов 503 при λ=5 было < 1%
const minServers = 1;`
      }
    },
    '2': {
      id: '2', name: 'КампусID', domain: 'Университет · Пропуск по лицу (152-ФЗ)',
      bizStory: 'В 8:55 перед первой парой к турникетам вуза подходит до 8 студентов в секунду. Биометрия ускорит проход в 4 раза, но утечка лиц по закону 152-ФЗ грозит вузу штрафом до 15 млн ₽.',
      summary: 'Камера турникета снимает студентов -> фото закрыто в Yandex S3 (Private, 152-ФЗ) -> Haar Cascade + Классификатор отличают своих от чужих -> Пуассон держит наплыв перед парой.',
      modA: {
        title: 'Модуль A · Облако и 152-ФЗ',
        bizImpact: 'Сейчас лица студентов лежат в открытом бакете PublicRead, ключ доступа зашит в коде, а каждый новый студент затирает файл face.jpg предыдущего.',
        fileName: 'cloud.config.json + CloudStorageService.cs',
        brief: [
          '1. В JSON укажите "provider": "YandexCloudObjectStorage" и "acl": "Private" (защита биометрии по 152-ФЗ).',
          '2. В JSON включите "useAzureEmulator": true для локальной отладки турникета.',
          '3. В C# перенесите ключ в Environment.GetEnvironmentVariable("YC_SECRET_KEY") и сделайте уникальное имя key с studentId и timestamp.'
        ],
        starterJson: `{
  "provider": "PublicShare",
  "bucket": "campus-faces-152fz",
  "acl": "PublicRead",
  "useAzureEmulator": false
}`,
        starterCode: `public class CloudStorageService {
  // TODO 1: вынесите секретный ключ в Environment.GetEnvironmentVariable("YC_SECRET_KEY")
  private string secretKey = "YCAJ_CAMPUS_SECRET_007";

  public string UploadFace(string studentId, byte[] frame) {
    // TODO 2: добавьте studentId и timestamp, чтобы face.jpg не перезаписывался
    string key = "face.jpg";
    var acl = S3CannedACL.PublicRead; // TODO 3: закройте доступ по 152-ФЗ (Private)
    return s3Client.PutObject("campus-faces-152fz", key, frame, acl);
  }
}`
      },
      modB: {
        title: 'Модуль B · Распознавание лиц (Haar)',
        bizImpact: 'В режиме Single камера видит только 1 человека и пропускает постороннего за его спиной, а вместо СВОЙ/ЧУЖОЙ регрессия выдаёт число 1.84.',
        fileName: 'CampusFacePipeline.cs',
        samples: ['Студенты (2 чел.)', 'Тест: Не человек (Пёс)', 'Свой + Чужой'],
        brief: [
          '1. Подключите детектор лиц HaarObjectDetector (Accord.Vision).',
          '2. Замените SearchMode = Single на Average (иначе на камере справа находит только 1 человека из толпы!).',
          '3. Подключите классификатор Свой/Чужой (SupportVectorMachine / KNearestNeighbors), флаг Private (152-ФЗ) и Accuracy.'
        ],
        starterCode: `public class CampusFacePipeline {
  public void ProcessTurnstile(Bitmap frame) {
    // TODO 1: создайте детектор HaarObjectDetector и смените Single на Average (поиск всех лиц!)
    var searchMode = ObjectDetectorSearchMode.Single;
    var boxes = FindManual(frame);

    // TODO 2: подключите классификатор SupportVectorMachine или KNearestNeighbors (Свой/Чужой)
    var classifier = new OrdinaryLeastSquares();

    // TODO 3: защитите биометрию (Private / 152-ФЗ) и выведите Accuracy
    var privacy = "Public";
    Console.WriteLine("Processed");
  }
}`
      },
      modC: {
        title: 'Модуль C · Статистика наплыва (λ=8)',
        bizImpact: 'В 8:55 наплыв студентов вырастает до λ = 8 чел/сек. При нехватке серверов турникеты зависают с 503 и собирается давка в холле!',
        fileName: 'SlaAnalyzer.js',
        peakLambda: 8, capacityPerServer: 3, expectedMinServers: 5,
        brief: [
          '1. Реализуйте poissonProb(lambda, k) = (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k).',
          '2. Реализуйте anomalyThreshold3Sigma(mu, sigma) = mu + 3 * sigma.',
          '3. Реализуйте zScore(x, mu, sigma) и isOutlier(x, mu, sigma).',
          '4. В 8:55 пиковый поток λ = 8 чел/сек! Подберите minServers (1 сервер = 3 чел/сек), чтобы отказов 503 стало < 1%.'
        ],
        starterCode: `function factorial(n) {
  let r = 1; for (let i = 2; i <= n; i++) r *= i; return r;
}

function poissonProb(lambda, k) {
  // TODO 1: (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k)
  return 0;
}

function anomalyThreshold3Sigma(mu, sigma) {
  // TODO 2: mu + 3 * sigma
  return mu;
}

function zScore(x, mu, sigma) {
  // TODO 3: (x - mu) / sigma
  return 0;
}

function isOutlier(x, mu, sigma) {
  // TODO 4: Math.abs(zScore(x, mu, sigma)) > 3
  return false;
}

// TODO 5: при пике λ=8 подберите minServers (1 сервер = 3 чел/с), чтобы отказов было < 1%
const minServers = 1;`
      }
    },
    '3': {
      id: '3', name: 'ДомАналитика', domain: 'Недвижимость · Оценка и антифрод',
      bizStory: 'Портал ежедневно оценивает 35 000 квартир для покупателей и ипотечных банков. Мошенники массово заливают фейки с ценой в 3 раза ниже рынка, чтобы сбить оценку и обмануть людей.',
      summary: 'Объявления грузятся в Yandex S3 -> Регрессия оценивает цену, KMeans(3) делит сегменты, антиспам и zScore отсеивают фейки -> Пуассон держит трафик.',
      modA: {
        title: 'Модуль A · Облако и датасеты',
        bizImpact: 'Датасеты объявлений лежат на локальном ПК без Yandex S3, доступ PublicRead открывает клиентскую базу, а выгрузки перезаписывают data.csv.',
        fileName: 'cloud.config.json + CloudStorageService.cs',
        brief: [
          '1. В JSON задайте "provider": "YandexCloudObjectStorage" и "acl": "Private".',
          '2. В JSON включите "useAzureEmulator": true для локальной проверки выгрузок.',
          '3. В C# уберите секретный ключ в Environment.GetEnvironmentVariable("YC_SECRET_KEY") и сделайте уникальное имя key с listingId и timestamp.'
        ],
        starterJson: `{
  "provider": "CsvOnDesktop",
  "bucket": "estate-analytics-ru",
  "acl": "PublicRead",
  "useAzureEmulator": false
}`,
        starterCode: `public class CloudStorageService {
  // TODO 1: перенесите ключ в Environment.GetEnvironmentVariable("YC_SECRET_KEY")
  private string secretKey = "YCAJ_ESTATE_LEAK_555";

  public string UploadDataset(string listingId, byte[] csv) {
    // TODO 2: добавьте listingId и timestamp, чтобы data.csv не перезаписывался
    string key = "data.csv";
    var acl = S3CannedACL.PublicRead; // TODO 3: смените на Private
    return s3Client.PutObject("estate-analytics-ru", key, csv, acl);
  }
}`
      },
      modB: {
        title: 'Модуль B · Регрессия + KMeans + Антифрод',
        bizImpact: 'Сейчас цену считает KMeans (выдаёт номер 1 вместо рублей), а 5 красных фейков обваливают линию прогноза на 38% (R² = 0.51).',
        fileName: 'EstateAnalyticsPipeline.cs',
        samples: ['Квартира 45 м² (Эконом)', 'Квартира 65 м² (Комфорт)', 'Квартира 85 м² (Бизнес)'],
        brief: [
          '1. Для прогноза цены замените KMeans на регрессию (MultipleLinearRegression или OrdinaryLeastSquares).',
          '2. Для сегментации районов сделайте KMeans(3) (Эконом / Комфорт / Бизнес - смотрите раскраску точек справа!).',
          '3. Включите текстовый антиспам (TFIDF / Tokenize) и фильтр выбросов 3σ (Outlier), чтобы 5 красных фейков не роняли линию цены!'
        ],
        starterCode: `public class EstateAnalyticsPipeline {
  public void PredictAndSegment(double[][] X, double[] prices, string[] texts) {
    // TODO 1: замените KMeans на регрессию (MultipleLinearRegression или OrdinaryLeastSquares)
    var priceModel = new KMeans(1);

    // TODO 2: сделайте 3 сегмента рынка через new KMeans(3)
    var segments = new KMeans(1);

    // TODO 3: добавьте анализ текстов (TFIDF / Tokenize) и фильтр выбросов Outlier (3σ)
    var cleanTexts = texts;

    // TODO 4: посчитайте метрику качества R2 (RSquared)
    Console.WriteLine("Ready");
  }
}`
      },
      modC: {
        title: 'Модуль C · Статистика и выбросы',
        bizImpact: 'В вечерний пик на оценку приходит λ = 5 запросов/сек, а аномальные фейки на +6σ просачиваются в обучение и портят цены.',
        fileName: 'SlaAnalyzer.js',
        peakLambda: 5, capacityPerServer: 3, expectedMinServers: 4,
        brief: [
          '1. Реализуйте poissonProb(lambda, k) = (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k).',
          '2. Реализуйте anomalyThreshold3Sigma(mu, sigma) = mu + 3 * sigma.',
          '3. Реализуйте zScore(x, mu, sigma) и isOutlier(x, mu, sigma) (защита от фейковых цен > 3σ).',
          '4. Подберите minServers (1 сервер = 3 req/s), чтобы при пике λ = 5 отказов 503 стало < 1%.'
        ],
        starterCode: `function factorial(n) {
  let r = 1; for (let i = 2; i <= n; i++) r *= i; return r;
}

function poissonProb(lambda, k) {
  // TODO 1: (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k)
  return 0;
}

function anomalyThreshold3Sigma(mu, sigma) {
  // TODO 2: mu + 3 * sigma
  return mu;
}

function zScore(x, mu, sigma) {
  // TODO 3: (x - mu) / sigma
  return 0;
}

function isOutlier(x, mu, sigma) {
  // TODO 4: Math.abs(zScore(x, mu, sigma)) > 3
  return false;
}

// TODO 5: подберите minServers при λ=5 (1 сервер = 3 req/s), чтобы отказов было < 1%
const minServers = 1;`
      }
    }
  };

  /* ==================== UNIT-TEST RUNNERS (RETURN CHECKS + VIZ PARAMS + FIRST ERROR) ==================== */
  function stripComments(code) {
    return String(code || '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  }

  function runModuleA(teamId, jsonText, csText) {
    let cfg = null, jsonOk = false;
    try { cfg = JSON.parse(jsonText); jsonOk = true; } catch (_) {}
    const cs = stripComments(csText);
    const isYandex = !!(cfg && /yandex/i.test(String(cfg.provider || '')));
    const isPrivate = !!(cfg && /^private$/i.test(String(cfg.acl || ''))) && /Private/i.test(cs) && !/PublicRead/i.test(cs);
    const noHardcode = /GetEnvironmentVariable|Env/i.test(cs) && !/YCAJ_[A-Z0-9_]+/i.test(cs);
    const uniqueKey = /(itemId|studentId|listingId|\$|Guid|timestamp)/i.test(cs) && !/key\s*=\s*"(photo\.jpg|face\.jpg|data\.csv)"/i.test(cs);
    const useEmulator = !!(cfg && cfg.useAzureEmulator === true);

    const checks = [
      { name: 'Валидный JSON + провайдер YandexCloudObjectStorage', ok: jsonOk && isYandex, shortErr: !jsonOk ? 'Синтаксическая ошибка JSON' : 'Неверный провайдер (нужен YandexCloudObjectStorage)' },
      { name: 'Права доступа Private (запрет PublicRead, 152-ФЗ)', ok: isPrivate, shortErr: 'ACL остался PublicRead - риск утечки данных!' },
      { name: 'Секретный ключ вынесен в Environment (ENV)', ok: noHardcode, shortErr: 'Секретный ключ YCAJ зашит прямо в коде!' },
      { name: 'Уникальное имя объекта в бакете (нет перезаписи)', ok: uniqueKey, shortErr: 'Файлы перезаписываются в одно имя (photo/face/data)' },
      { name: 'Включён локальный Эмулятор Azure (useAzureEmulator: true)', ok: useEmulator, shortErr: 'Эмулятор Azure выключен - тесты идут в боевое облако!' }
    ];
    const viz = { jsonOk, isYandex, isPrivate, noHardcode, uniqueKey, useEmulator, team: String(teamId) };
    return summarize(checks, viz);
  }

  function runModuleB(teamId, code) {
    const t = String(teamId);
    const c = stripComments(code);
    let checks = [], viz = {};
    if (t === '1') {
      const hasMeanShift = /MeanShift/i.test(c);
      const hasHaralick = /Haralick|GLCM/i.test(c);
      const hasClassifier = /(KNearestNeighbors|SupportVectorMachine|MulticlassSupportVectorLearning|DecisionTree)/i.test(c) && !/new\s+OrdinaryLeastSquares/i.test(c);
      const hasSplit = /(Split|trainX|testX)/i.test(c) && /Split/i.test(c);
      const hasAccuracy = /(Accuracy|ConfusionMatrix)/i.test(c);
      checks = [
        { name: 'Предобработка изображения: сглаживание шума MeanShift', ok: hasMeanShift, shortErr: 'Не подключён MeanShift - блики дают шум!' },
        { name: 'Извлечение признаков текстуры: Haralick (GLCM)', ok: hasHaralick, shortErr: 'Не подключён метод Haralick (GLCM) для текстур' },
        { name: 'Выбран классификатор Accord.NET (убрана регрессия OLS)', ok: hasClassifier, shortErr: 'Стоит линейная регрессия вместо классификатора!' },
        { name: 'Разделение выборки на обучение и тест (Split)', ok: hasSplit, shortErr: 'Нет разделения выборки train/test (Split)' },
        { name: 'Расчёт метрики качества (Accuracy / ConfusionMatrix)', ok: hasAccuracy, shortErr: 'Не вычисляется точность Accuracy' }
      ];
      viz = { hasMeanShift, hasHaralick, hasClassifier, hasSplit, hasAccuracy };
    } else if (t === '2') {
      const hasHaar = /HaarObjectDetector/i.test(c);
      const hasMultiFace = /Average|Default|Overlap/i.test(c) && !/ObjectDetectorSearchMode\.Single/i.test(c);
      const hasClassifier = /(SupportVectorMachine|KNearestNeighbors|NaiveBayes)/i.test(c) && !/new\s+OrdinaryLeastSquares/i.test(c);
      const hasPrivacy = /Private|152/i.test(c) && !/privacy\s*=\s*"Public"/i.test(c);
      const hasMetric = /(Accuracy|ConfusionMatrix)/i.test(c);
      checks = [
        { name: 'Подключён каскад Хаара: HaarObjectDetector', ok: hasHaar, shortErr: 'Не подключён HaarObjectDetector' },
        { name: 'Поиск нескольких лиц в толпе (Average вместо Single)', ok: hasMultiFace, shortErr: 'SearchMode = Single пропускает людей в толпе!' },
        { name: 'Классификатор Свой/Чужой (убрана регрессия)', ok: hasClassifier, shortErr: 'Стоит регрессия вместо классификатора Свой/Чужой' },
        { name: 'Соблюдение 152-ФЗ (Private доступ к биометрии)', ok: hasPrivacy, shortErr: 'Биометрия открыта как Public (нарушение 152-ФЗ!)' },
        { name: 'Расчёт метрики качества (Accuracy)', ok: hasMetric, shortErr: 'Не считается метрика Accuracy' }
      ];
      viz = { hasHaar, hasMultiFace, hasClassifier, hasPrivacy, hasMetric };
    } else {
      const hasRegression = /(MultipleLinearRegression|OrdinaryLeastSquares)/i.test(c) && !/priceModel\s*=\s*new\s+KMeans/i.test(c);
      const hasKMeans3 = /new\s+KMeans\s*\(\s*3\s*\)/i.test(c);
      const hasTextFilter = /(TFIDF|BagOfWords|Tokenize|Spam)/i.test(c);
      const hasOutlierGuard = /(Outlier|zScore|3\s*\*|sigma)/i.test(c);
      const hasR2 = /(RSquared|R2|CoefficientOfDetermination)/i.test(c);
      checks = [
        { name: 'Прогноз цены через Регрессию (убран KMeans для цены)', ok: hasRegression, shortErr: 'Для цены стоит KMeans вместо линейной регрессии!' },
        { name: 'Сегментация рынка на 3 кластера: new KMeans(3)', ok: hasKMeans3, shortErr: 'В сегментации KMeans(1) вместо 3 кластеров' },
        { name: 'Анализ текстов объявлений (антиспам TFIDF / Tokenize)', ok: hasTextFilter, shortErr: 'Не включён текстовый антиспам (TFIDF/Tokenize)' },
        { name: 'Фильтр ценовых выбросов (Outlier / правило 3σ)', ok: hasOutlierGuard, shortErr: 'Фейковые объявления не отфильтрованы (нет Outlier/3σ)' },
        { name: 'Расчёт коэффициента детерминации R² (RSquared)', ok: hasR2, shortErr: 'Не вычисляется метрика качества R²' }
      ];
      viz = { hasRegression, hasKMeans3, hasTextFilter, hasOutlierGuard, hasR2 };
    }
    return summarize(checks, viz);
  }

  function runModuleC(teamId, jsCode) {
    const t = TEAMS[String(teamId)] || TEAMS['1'];
    const lam = t.modC.peakLambda, capPer = t.modC.capacityPerServer;
    let fn = null, err = null;
    try {
      const wrapped = new Function(
        jsCode + '\nreturn { poissonProb: typeof poissonProb==="function"?poissonProb:null, anomalyThreshold3Sigma: typeof anomalyThreshold3Sigma==="function"?anomalyThreshold3Sigma:null, zScore: typeof zScore==="function"?zScore:null, isOutlier: typeof isOutlier==="function"?isOutlier:null, minServers: typeof minServers!=="undefined"?Number(minServers):NaN };'
      );
      fn = wrapped();
    } catch (e) { err = e.message; }

    if (err || !fn) {
      const checks = [
        { name: 'Синтаксис SlaAnalyzer.js без ошибок: ' + (err || 'ошибка'), ok: false, shortErr: 'Синтаксическая ошибка JS: ' + (err || '') },
        { name: 'Функция poissonProb(lambda, k)', ok: false },
        { name: 'Порог нормального распределения 3σ', ok: false },
        { name: 'Функции zScore и isOutlier', ok: false },
        { name: 'Подбор minServers под SLA < 1%', ok: false }
      ];
      return summarize(checks, { team: String(teamId), lambda: lam, minServers: 1, capacityPerServer: capPer, threshold: 120, ok3Sigma: false, okPois: false, okZ: false });
    }

    let p0 = NaN, p2 = NaN;
    try { p0 = Number(fn.poissonProb(2, 0)); p2 = Number(fn.poissonProb(2, 2)); } catch (_) {}
    const okPois = Math.abs(p0 - 0.1353) < 0.004 && Math.abs(p2 - 0.2707) < 0.004;

    let th = NaN;
    try { th = Number(fn.anomalyThreshold3Sigma(120, 15)); } catch (_) {}
    const ok3 = Math.abs(th - 165) < 0.01;

    let zVal = NaN, out1 = false, out2 = true;
    try { zVal = Number(fn.zScore(320, 200, 20)); out1 = Boolean(fn.isOutlier(320, 200, 20)); out2 = Boolean(fn.isOutlier(215, 200, 20)); } catch (_) {}
    const okZ = Math.abs(zVal - 6) < 0.01 && out1 === true && out2 === false;

    const srv = Number(fn.minServers);
    let overload = 1;
    if (okPois && Number.isFinite(srv) && srv >= 1) {
      let sumOk = 0;
      const cap = Math.floor(srv) * capPer;
      for (let k = 0; k <= cap; k++) sumOk += Number(fn.poissonProb(lam, k));
      overload = Math.max(0, 1 - sumOk);
    }
    const okSla = okPois && Number.isInteger(srv) && srv >= t.modC.expectedMinServers && srv <= t.modC.expectedMinServers + 2 && overload < 0.01;

    const checks = [
      { name: 'Код SlaAnalyzer.js исполняется без ошибок', ok: true },
      { name: `poissonProb(2,0)=${isNaN(p0)?'?':p0.toFixed(4)}, poissonProb(2,2)=${isNaN(p2)?'?':p2.toFixed(4)}`, ok: okPois, shortErr: 'Неверная формула Пуассона poissonProb(lambda, k)' },
      { name: `Порог 3σ: anomalyThreshold3Sigma(120,15)=${isNaN(th)?'?':th} мс (ожид. 165)`, ok: ok3, shortErr: 'Неверный порог 3σ (должно быть mu + 3 * sigma)' },
      { name: `Выбросы: zScore(320,200,20)=${isNaN(zVal)?'?':zVal} и isOutlier корректен`, ok: okZ, shortErr: 'Ошибка в zScore или isOutlier (> 3)' },
      { name: `SLA при λ=${lam}: minServers=${isNaN(srv)?'?':srv} (отказов ${(overload*100).toFixed(2)}% < 1%)`, ok: okSla, shortErr: `minServers=${isNaN(srv)?'?':srv} не держит нагрузку (503: ${(overload*100).toFixed(1)}% > 1%)!` }
    ];
    return summarize(checks, {
      team: String(teamId), lambda: lam, minServers: Number.isFinite(srv) ? srv : 1, capacityPerServer: capPer,
      threshold: Number.isFinite(th) ? th : 120, ok3Sigma: ok3, okPois, okZ,
      poissonFn: okPois ? fn.poissonProb : null,
      overloadPct: Number((overload * 100).toFixed(2))
    });
  }

  function summarize(checks, viz) {
    const passed = checks.filter(c => c.ok).length;
    const firstFail = checks.find(c => !c.ok);
    return { checks, passed, total: checks.length, allPass: passed === checks.length, firstError: firstFail ? (firstFail.shortErr || firstFail.name) : '', viz };
  }

  /* ==================== MQTT CLIENT ==================== */
  const statusListeners = [];
  const teamListeners = [];
  let lastStatus = 'connecting';
  let lastPublished = {};
  const teamCache = { '1': {}, '2': {}, '3': {} };

  const client = global.MqttSync ? global.MqttSync.createClient({
    prefix: MQTT_PREFIX,
    subscribe: MQTT_PREFIX + '/#',
    onStatus: st => { lastStatus = st; statusListeners.forEach(fn => fn(st)); },
    onMessage: (topic, payload) => {
      try {
        const msg = JSON.parse(payload);
        if (msg.type === 'sync_req') {
          Object.entries(lastPublished).forEach(([sub, data]) => client.publish(sub, data));
        } else if (msg.type === 'module_progress' && msg.team && msg.mod) {
          if (!teamCache[String(msg.team)]) teamCache[String(msg.team)] = {};
          teamCache[String(msg.team)][msg.mod] = msg;
          teamListeners.forEach(fn => fn(teamCache));
        }
      } catch (_) {}
    }
  }) : null;

  function pub(subTopic, obj) {
    lastPublished[subTopic] = obj;
    if (client) client.publish(subTopic, obj);
  }

  function nowTime() {
    return new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  function sendQuizProgress(studentId, name, answers) {
    const entry = { type: 'quiz_state', studentId, name: String(name || '').trim(), answers, updatedAt: nowTime() };
    pub('quiz/' + studentId, entry);
    return entry;
  }

  function sendModuleProgress(payload) {
    const cleanViz = Object.assign({}, payload.viz || {});
    delete cleanViz.poissonFn; // functions are not JSON serializable
    const entry = {
      type: 'module_progress',
      team: String(payload.team),
      mod: String(payload.mod),
      author: String(payload.author || 'Студент').trim(),
      attempt: Number(payload.attempt || 1),
      passed: Number(payload.passed || 0),
      total: Number(payload.total || 5),
      firstError: String(payload.firstError || ''),
      checks: (payload.checks || []).map(c => ({ name: c.name, ok: !!c.ok })),
      fileName: payload.fileName || '',
      starterCode: payload.starterCode || '',
      editedCode: payload.editedCode || '',
      viz: cleanViz,
      submitted: !!payload.submitted,
      accepted: !!payload.accepted,
      caseAnswer: String(payload.caseAnswer || '').trim(),
      updatedAt: nowTime()
    };
    if (!teamCache[entry.team]) teamCache[entry.team] = {};
    teamCache[entry.team][entry.mod] = entry;
    teamListeners.forEach(fn => fn(teamCache));
    pub('mod/' + entry.team + '/' + entry.mod, entry);
    return entry;
  }

  function sendReflection(data) {
    const entry = Object.assign({ type: 'reflection', updatedAt: nowTime() }, data);
    pub('refl/' + entry.studentId, entry);
    return { entry };
  }

  /* ==================== PETCLOUD WARMUP SIMULATOR (FOR INDEX.HTML) ==================== */
  let petReqCount = 0;
  const petState = {
    dbUsedGb: 493.5, dbTotalGb: 500, billingRub: 142850,
    rps: [18, 22, 26, 44, 78, 92, 65, 31, 86, 95, 58, 29],
    logs: [
      '[10:11:01] INFO  health.probe: GET /healthz 200 OK (11ms) host=eu-west-2-node01',
      '[10:11:02] ERROR pg.storage: INSERT dog_photos (BLOB 3.1MB) lock=4420ms | disk=98.7% | dc=London-UK (eu-west-2) acl=public-read',
      '[10:11:03] WARN  sec.audit: GET /dog_photos/user_841_exif.jpg -> 200 OK (no-auth, ip=185.220.101.4, dc=London-UK)',
      '[10:11:05] ERROR ml.accord: OrdinaryLeastSquares y=w*x+b -> 2.37148 (float64) | BreedMapper.Parse failed',
      '[10:11:07] INFO  nginx.access: GET /assets/corgi_042.jpg 200 OK (13ms)',
      '[10:11:08] WARN  billing.meter: 84 210 CI/unit-test calls routed to PRODUCTION (local_emulator=false) cost=142 850 RUB',
      '[10:11:10] WARN  waf.rate: bot burst 310 req/min from 91.203.14.22 -> passed to prod pool',
      '[10:11:12] ERROR nginx.gw: HTTP 503 Upstream Queue Full | rate=92 req/s > worker_pool=45 req/s (avg_24h)'
    ]
  };
  function loadState() { return petState; }
  async function petPredict(photoName) {
    petReqCount++;
    await new Promise(r => setTimeout(r, 420));
    const ts = nowTime();
    if (petReqCount % 3 === 0) {
      petState.logs.unshift(`[${ts}] ERROR HTTP 503 - перегрузка потока (сервер рассчитан по среднему)`);
      petState.logs = petState.logs.slice(0, 12);
      return { status: 503, data: { error: 'HTTP 503 Service Unavailable: пиковый поток превысил средний лимит сервера!', latencyMs: 4910 } };
    }
    petState.dbUsedGb = Math.min(499.8, Number((petState.dbUsedGb + 0.4).toFixed(1)));
    petState.billingRub += 1250;
    const num = (2.1 + ((petReqCount * 137) % 89) / 100).toFixed(5);
    petState.logs.unshift(`[${ts}] WARN  pg.storage: BLOB ${photoName} -> dc=London-UK (acl=public-read, 4.4s) | y=w*x+b -> ${num}`);
    petState.logs = petState.logs.slice(0, 18);
    return {
      status: 200,
      data: { predictedBreed: num, photoName, latencyMs: 4380, storage: 'PostgreSQL table dog_photos (BLOB, диск 98.8%)' }
    };
  }

  global.VektorEngine = {
    MQTT_PREFIX, PORTAL_URL, QUIZ_QUESTIONS, TEAMS,
    runModuleA, runModuleB, runModuleC,
    sendQuizProgress, sendModuleProgress, sendReflection,
    loadState, petPredict,
    onSyncStatus: fn => { statusListeners.push(fn); fn(lastStatus); },
    onTeamUpdate: fn => { teamListeners.push(fn); fn(teamCache); },
    getTeamCache: () => teamCache
  };
})(window);
