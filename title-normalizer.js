// Нормализация названий фильмов: транслит / английское название -> русское.
//
// Логика normalizeTitle():
//   1. Если название уже содержит кириллицу — оставляем как есть.
//   2. Ищем точное совпадение в словаре KNOWN_TITLES (английское или
//      транслитное написание -> каноническое русское название).
//   3. Если точного совпадения нет, нормализуем строку (мелкий регистр,
//      убираем артикли/пунктуацию) и пробуем найти в словаре снова.
//   4. Если и там нет — делаем «черновой» перевод транслита в кириллицу
//      по общим правилам (translitToRussian()). Это не идеально, но
//      лучше, чем кривой транслит в списке.

// ---------------------------------------------------------------------------
// Словарь известных названий. Ключ — любое встречающееся написание
// (английское или транслит), значение — правильное русское название.
// Регистр и артикли при поиске игнорируются (см. makeLookupKey).
// ---------------------------------------------------------------------------
const KNOWN_TITLES = {
  'Murder on the Orient Express': 'Убийство в «Восточном экспрессе»',

  // Pobeg iz Shawshenka — типичный «русский постер» вариант
  'Pobeg iz Shawshenka': 'Побег из Шоушенка',
  'Shawshank Redemption': 'Побег из Шоушенка',
  'The Shawshank Redemption': 'Побег из Шоушенка',

  'Green Mile': 'Зелёная миля',
  'The Green Mile': 'Зелёная миля',

  'Fortress': 'Форрест Гамп',
  'Forrest Gump': 'Форрест Гамп',

  'Fight Club': 'Бойцовский клуб',

  'Avatar': 'Аватар',
  'Avatara': 'Аватар',

  'Matrix': 'Матрица',
  'Matrixa': 'Матрица',

  'Inception': 'Начало',
  'Begin': 'Начало',

  'Interstellar': 'Интерстеллар',

  'Parasite': 'Паразиты',
  'Parasity': 'Паразиты',

  'Stranger Things': 'Очень странные дела',

  'Viy': 'Вий',

  'Operaciya Pava': 'Операция „Ы“ и другие приключения Шурика',
  'Operacii Pava': 'Операция „Ы“ и другие приключения Шурика',
  'Operation Y': 'Операция „Ы“ и другие приключения Шурика',

  'Brat': 'Брат',
  'Brother': 'Брат',

  'Osobennyak': 'Особенности национальной охоты',

  'Gospozha': 'Госпожа',
  'Gosposha': 'Госпожа',

  '1+1': '1+1',
  'Intouchables': '1+1',
  'The Intouchables': '1+1',

  'Whiplash': 'Одержимость',

  'Titanic': 'Титаник',
  'Titanik': 'Титаник',

  'Gladiator': 'Гладиатор',
  'Grelsa': 'Гладиатор', // частая опечатка/транслит-кривуля

  'Leon': 'Леон',
  'Lion': 'Лев',
  'Simba': 'Король Лев',

  // --- фильмы с реального диска (кривые названия из movies.js) ---
  'Bad Santa': 'Бад Санта',
  'Krepkiy Oreshek': 'Крепкий орешек',
  'Paprika': 'Паприка',
  'Pocelyu Navilet': 'Поцелуй навылет',
  'The Deer Hunter': 'Охотник на оленей', // канонический перевод «The Deer Hunter»

  // --- частые транслитные написания ---
  'Kartsi': 'Сердца',
  'Tancevnye': 'Танцевальные',
  'Komedii': 'Комедии',
  'Uzhastiki': 'Ужастики',
  'Triller': 'Триллер',
  'Detskie': 'Детские',
  'Animaciya': 'Анимация',
  'Fantastika': 'Фантастика',

  // --- исправления черновой транслитерации (после чистки мусора) ---
  'Bad Santa Dexter': 'Бад Санта',       // "Bad Santa GOBLIN 745mb dexter lex"
  'Pocelyu Navilet By': 'Поцелуй навылет', // "Pocelyu Navilet by Scarabey"
};

// ---------------------------------------------------------------------------
// Правила транслитерации латиницы -> кириллица (черновой вариант)
// ---------------------------------------------------------------------------
const TRANSLIT_RULES = [
  // Многосимвольные правила раньше односимвольных!
  ['shch', 'щ'],
  ['sch', 'щ'],
  ['chs', 'чс'],
  ['yeah', 'йа'],
  ['yo', 'ё'],
  ['ya', 'я'],
  ['ye', 'е'],
  ['yu', 'ю'],
  ['y\'', 'й'],
  ['zh', 'ж'],
  ['kh', 'х'],
  ['ts', 'ц'],
  ['ch', 'ч'],
  ['sh', 'ш'],
  ['gg', 'гг'],
  ["'", 'ь'],
  ['`', 'ь'],
  ['aa', 'а'],
  ['ee', 'е'],
  ['oo', 'о'],
  ['yy', 'ы'],
  ['ii', 'и'],
  ['a', 'а'],
  ['b', 'б'],
  ['v', 'в'],
  ['g', 'г'],
  ['d', 'д'],
  ['e', 'е'],
  ['z', 'з'],
  ['i', 'и'],
  ['j', 'дж'],
  ['k', 'к'],
  ['l', 'л'],
  ['m', 'м'],
  ['n', 'н'],
  ['o', 'о'],
  ['p', 'п'],
  ['r', 'р'],
  ['s', 'с'],
  ['t', 'т'],
  ['u', 'у'],
  ['f', 'ф'],
  ['h', 'х'],
  ['c', 'к'],
  ['w', 'у'],
  ['x', 'кс'],
  ['y', 'ы'],
  ['q', 'к'],
];

/**
 * Черновой перевод транслита в кириллицу.
 * Используется только когда фильм не найден в словаре.
 */
function translitToRussian(title) {
  let result = '';
  let rest = title.toLowerCase();

  outer: while (rest.length > 0) {
    for (const [from, to] of TRANSLIT_RULES) {
      if (rest.startsWith(from)) {
        result += to;
        rest = rest.slice(from.length);
        continue outer;
      }
    }
    // Неизвестный символ (цифра, пробел, знак препинания) — оставляем как есть
    result += rest[0];
    rest = rest.slice(1);
  }

  return capitalize(result);
}

/** Поднимает первую букву строки. */
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Ключ для поиска в словаре: без регистра, артиклей и пунктуации.
 * "The Green Mile" и "green mile" дают один и тот же ключ.
 */
function makeLookupKey(title) {
  return title
    .toLowerCase()
    .replace(/[.,!?"'«»;:]/g, '')
    .replace(/\b(the|a|an)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Предзаполняем карту поиска по нормализованным ключам
const LOOKUP = new Map();
for (const [variant, russian] of Object.entries(KNOWN_TITLES)) {
  const key = makeLookupKey(variant);
  if (!LOOKUP.has(key)) LOOKUP.set(key, russian);
}

/**
 * Убирает из названия «технический мусор» релизов: группы (GOBLIN, HQCLUB,
 * New-team), упоминания тегеров/RG (by AVP Studio, dexter lex, scarabey.org),
 * битрейты и объёмы (745mb, XviD, AC3, BDRip, SATRip, dub) и т.п.
 * Чистим только латиницу — кириллические названия сюда и не приходят.
 */
const JUNK_WORDS = /\b(bdr?ip|dvdr?ip|hdt?r?ip|web-?dl|webrip|cam|telesync|sat(?:ri)?p|dvdscr|ppv|hdrip|xvid|divx|h26[45]|hevc|ac3|dts(?:-hd)?|mp4|mkv|avi|multi|unrated|remaster(?:ed)?|extended|dub(?:bed)?|subs?|lossless|complete)\b/gi;
// Известные релиз-группы / топперы (встречаются в названиях как отдельные слова)
const GROUPS = /\b(goblin|hqclub|newteam|new-team|scarabey|avp|lex|rutracker|lostfilm|netlab|chock-n-block|exkino|kinobit|flprog|ubier|gideo|tv-3|mcxen|jaskier)\b/gi;
const JUNK_PATTERNS = [
  JUNK_WORDS,
  GROUPS,
  /\b\d{2,5}\s?(?:mb|gb|kb)\b/gi,          // 745mb, 1.5 GB
  /\bby\s+[a-z0-9._-]+/gi,                 // by AVP Studio, by Scarabey
  /\[[^\]]*\]/g,                           // [New-team]
  /\b[a-z0-9._-]+\.(?:org|net|com|ru|info)\b/gi, // scarabey.org
  /\bRG\b/g,
  /[-–—]\s*[A-Z0-9][A-Za-z0-9]*\b/g,       // "-HQCLUB", ".-NEWTEAM" (тег группы дефисом)
];

function stripReleaseJunk(title) {
  let t = title;
  for (const re of JUNK_PATTERNS) t = t.replace(re, ' ');
  t = t.replace(/[._]/g, ' ')
       .replace(/\s+/g, ' ')
       .replace(/[\s\-–—,]+$/g, '')
       .trim();
  return t;
}

/**
 * Главная функция: приводит название фильма к русскому виду.
 *
 * @param {string} title - исходное название (английский / транслит / кириллица)
 * @returns {string} нормализованное название
 */
function normalizeTitle(title) {
  if (typeof title !== 'string' || title.trim() === '') return title;

  const cleaned = title.trim().replace(/\s+/g, ' ');

  // 1. Уже по-русски — не трогаем
  if (/[а-яёА-ЯЁ]/.test(cleaned)) return cleaned;

  // 1.5 Чистим мусор релиз-групп ("Bad Santa GOBLIN 745mb dexter lex" -> "Bad Santa")
  const stripped = stripReleaseJunk(cleaned);

  // 2. Точное совпадение со словарём (без учёта регистра)
  const exact = Object.keys(KNOWN_TITLES).find(
    (v) => v.toLowerCase() === cleaned.toLowerCase() ||
           v.toLowerCase() === stripped.toLowerCase()
  );
  if (exact) return KNOWN_TITLES[exact];

  // 3. Нечёткое совпадение (артикли, пунктуация, регистр)
  const fuzzy = LOOKUP.get(makeLookupKey(stripped)) || LOOKUP.get(makeLookupKey(cleaned));
  if (fuzzy) return fuzzy;

  // 4. Черновая транслитерация — хотя бы будет похоже на русское
  return translitToRussian(stripped || cleaned);
}

// В браузере (GitHub Pages / file://) экспортируем в глобальную область,
// чтобы index.html мог вызывать normalizeTitle().
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { normalizeTitle, translitToRussian, KNOWN_TITLES };
} else if (typeof window !== 'undefined') {
  window.normalizeTitle = normalizeTitle;
  window.translitToRussian = translitToRussian;
  window.KNOWN_MOVIE_TITLES = KNOWN_TITLES;
}
