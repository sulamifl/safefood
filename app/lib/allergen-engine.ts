/**
 * SafeFood allergen engine.
 *
 * Pure, deterministic functions used by the UI. The engine:
 *  - resolves a user's allergen term to a known allergen family,
 *  - expands that family with synonyms and cross-reactive foods,
 *  - matches the recognised label text word-by-word (with English and Russian
 *    plural handling, so "peanuts" / "яйца" are recognised),
 *  - distinguishes ingredients from "may contain" statements,
 *  - understands "free from" / "без" negations,
 *  - and refuses to call an incomplete reading "safe".
 *
 * The module has no React or browser dependencies, so it can be unit-tested.
 */

export type RiskLevel = 'high' | 'medium' | 'low';

export type ResolutionKind = 'name' | 'synonym' | 'plural' | 'fuzzy' | 'literal';

export type MatchSource = 'ingredients' | 'traces' | 'cross-reaction';

export interface AllergenFamily {
  key: string;
  label: string;
  /** Names of the allergen itself, including derived ingredients, EN + RU. */
  aliases: string[];
  /** Foods that may cross-react; these are never treated as the same allergen. */
  crossReactive: string[];
}

export interface AllergenResolution {
  input: string;
  familyKey: string;
  familyLabel: string;
  matchedVia: ResolutionKind;
  /** Cross-reactive foods considered for this family (for transparency in the UI). */
  crossReactive: string[];
}

export interface AllergenMatch {
  familyKey: string;
  familyLabel: string;
  userTerm: string;
  matchedTerm: string;
  source: MatchSource;
  riskLevel: RiskLevel;
  confidence: 'confirmed' | 'possible';
  /** Short piece of the label around the match, useful for verification. */
  snippet: string;
  negated: boolean;
}

export type AnalysisStatus = 'match' | 'no-match' | 'insufficient';

export interface LabelAnalysis {
  status: AnalysisStatus;
  riskLevel: RiskLevel | null;
  matches: AllergenMatch[];
  negatedMatches: AllergenMatch[];
  resolutions: AllergenResolution[];
  unknownTerms: string[];
  ingredientSectionFound: boolean;
  traceSectionFound: boolean;
  coverage: 'full' | 'partial';
  checkedAllergens: number;
}

/**
 * Common food allergens and their declared/derived names.
 *
 * The aliases are deliberately ingredient-level (whey, caseinate, tahini…)
 * because labels rarely use the plain family name. Russian names are included
 * for the `rus` OCR language.
 */
export const ALLERGEN_FAMILIES: AllergenFamily[] = [
  {
    key: 'milk',
    label: 'Milk / dairy',
    aliases: [
      'milk', 'cow milk', 'cows milk', 'dairy', 'dairy product', 'whey', 'casein',
      'caseinate', 'sodium caseinate', 'butter', 'buttermilk', 'cream', 'sour cream',
      'cheese', 'yogurt', 'yoghurt', 'ghee', 'milk powder', 'milk solids',
      'condensed milk', 'evaporated milk', 'milk protein', 'milk chocolate',
      'lactose', 'milk sugar', 'curd', 'kefir', 'quark', 'custard', 'ice cream',
      'молоко', 'коровье молоко', 'молочный', 'молочная', 'молочные', 'молочные продукты',
      'сливки', 'сметана', 'сыворотка', 'казеин', 'казеинат', 'сливочное масло',
      'масло сливочное', 'сыр', 'творог', 'йогурт', 'кефир', 'сгущенное молоко',
      'сухое молоко', 'молочный порошок', 'лактоза', 'молочный сахар', 'мороженое',
      'ряженка', 'простокваша', 'кумыс', 'ацидофилин',
    ],
    crossReactive: [
      'beef', 'veal', 'goat milk', 'sheep milk', 'говядина', 'телятина',
      'козье молоко', 'овечье молоко',
    ],
  },
  {
    key: 'egg',
    label: 'Egg',
    aliases: [
      'egg', 'egg white', 'egg yolk', 'albumen', 'albumin', 'yolk', 'lysozyme',
      'mayonnaise', 'mayo', 'meringue', 'egg powder', 'egg protein', 'ovalbumin',
      'ovomucoid', 'whole egg',
      'яйцо', 'яйца', 'яиц', 'яичный', 'яичная', 'яичные', 'яичный белок',
      'яичного белка', 'яичном белке', 'белок яйца', 'белка яйца',
      'яичный желток', 'яичного желтка', 'желток', 'майонез', 'безе',
      'яичный порошок', 'овомукоид', 'альбумин',
    ],
    crossReactive: [],
  },
  {
    key: 'peanut',
    label: 'Peanut',
    aliases: [
      'peanut', 'groundnut', 'arachis', 'arachis oil', 'peanut butter',
      'peanut flour', 'peanut protein', 'monkey nut',
      'арахис', 'земляной орех', 'арахисовое масло', 'арахисовая паста',
      'арахисовый',
    ],
    crossReactive: [
      'lupin', 'soy', 'pea', 'green pea', 'lentil', 'chickpea', 'bean', 'legume',
      'люпин', 'соя', 'горох', 'чечевица', 'нут', 'фасоль', 'бобовые', 'бобовых',
    ],
  },
  {
    key: 'tree-nuts',
    label: 'Tree nuts',
    aliases: [
      'nut', 'nuts', 'tree nut', 'almond', 'hazelnut', 'filbert', 'walnut', 'cashew', 'pecan',
      'pistachio', 'macadamia', 'brazil nut', 'pine nut', 'praline', 'marzipan',
      'frangipane', 'nut butter', 'mixed nuts',
      'орех', 'орехи', 'миндаль', 'фундук', 'лесной орех', 'грецкий орех',
      'кешью', 'пекан', 'фисташка', 'фисташки', 'макадамия', 'бразильский орех',
      'кедровый орех', 'марципан', 'пралине', 'ореховая паста', 'орехи ассорти',
    ],
    crossReactive: [],
  },
  {
    key: 'gluten',
    label: 'Gluten / wheat',
    aliases: [
      'gluten', 'wheat', 'wheat flour', 'wheat starch', 'wheat bran', 'wheat germ',
      'spelt', 'durum', 'semolina', 'bulgur', 'couscous', 'barley', 'rye',
      'triticale', 'kamut', 'farro', 'malt', 'malt extract', 'malt vinegar',
      'hydrolyzed wheat protein',
      'глютен', 'клейковина', 'пшеница', 'пшеничный', 'пшеничная', 'пшеничные',
      'пшеничная мука', 'пшеничный крахмал', 'пшеничные отруби', 'спельта',
      'полба', 'дурум', 'семолина', 'булгур', 'кускус', 'ячмень', 'ячменный',
      'ячменная', 'рожь', 'ржаной', 'ржаная', 'солод', 'солодовый экстракт',
    ],
    crossReactive: ['oat', 'oats', 'овес', 'овсяный', 'овсяная'],
  },
  {
    key: 'soy',
    label: 'Soy',
    aliases: [
      'soy', 'soya', 'soybean', 'soy bean', 'soy protein', 'soy lecithin',
      'tofu', 'edamame', 'miso', 'tempeh', 'natto', 'tamari', 'soy sauce',
      'soy milk', 'soy flour',
      'соя', 'сои', 'соей', 'соевый', 'соевая', 'соевые', 'соевый лецитин', 'соевая мука',
      'соевое молоко', 'тофу', 'эдамаме', 'мисо', 'темпе', 'натто', 'соевый соус',
    ],
    crossReactive: [
      'pea', 'green pea', 'lentil', 'chickpea', 'bean', 'legume', 'горох',
      'чечевица', 'нут', 'фасоль', 'бобовые',
    ],
  },
  {
    key: 'fish',
    label: 'Fish',
    aliases: [
      'fish', 'cod', 'salmon', 'tuna', 'anchovy', 'anchovies', 'sardine',
      'sardines', 'mackerel', 'herring', 'trout', 'halibut', 'bass', 'tilapia',
      'fish sauce', 'fish oil', 'fish protein', 'worcestershire sauce',
      'рыба', 'рыбный', 'рыбная', 'рыбные', 'треска', 'лосось', 'тунец',
      'анчоус', 'анчоусы', 'сардина', 'сардины', 'сельдь', 'скумбрия', 'форель',
      'камбала', 'рыбный соус', 'рыбий жир', 'рыбный белок',
    ],
    crossReactive: [],
  },
  {
    key: 'shellfish',
    label: 'Shellfish',
    aliases: [
      'shellfish', 'crustacean', 'shrimp', 'prawn', 'crab', 'lobster',
      'crayfish', 'langoustine', 'mollusc', 'mollusk', 'clam', 'mussel',
      'oyster', 'scallop', 'squid', 'octopus', 'snail', 'abalone',
      'морепродукты', 'ракообразные', 'моллюск', 'моллюски', 'креветка',
      'креветки', 'краб', 'крабы', 'лобстер', 'омар', 'мидия', 'мидии',
      'устрица', 'устрицы', 'гребешок', 'кальмар', 'осьминог', 'улитка',
    ],
    crossReactive: [],
  },
  {
    key: 'sesame',
    label: 'Sesame',
    aliases: [
      'sesame', 'sesame seed', 'sesame oil', 'tahini', 'benne', 'halva',
      'кунжут', 'кунжутное семя', 'кунжутное масло', 'сезам', 'тахини', 'халва',
    ],
    crossReactive: [],
  },
  {
    key: 'mustard',
    label: 'Mustard',
    aliases: [
      'mustard', 'mustard seed', 'mustard powder', 'mustard oil',
      'горчица', 'горчичный', 'горчичное семя', 'горчичный порошок',
    ],
    crossReactive: [],
  },
  {
    key: 'celery',
    label: 'Celery / celeriac',
    aliases: [
      'celery', 'celeriac', 'celery seed', 'celery salt',
      'сельдерей', 'сельдерея', 'сельдерейный', 'корень сельдерея',
    ],
    crossReactive: [
      'mugwort', 'anise', 'coriander', 'fennel', 'cumin',
      'полынь', 'анис', 'кориандр', 'фенхель', 'тмин',
    ],
  },
  {
    key: 'lupin',
    label: 'Lupin',
    aliases: [
      'lupin', 'lupine', 'lupin flour', 'lupin seed', 'lupine flour',
      'люпин', 'люпиновая мука',
    ],
    crossReactive: [],
  },
  {
    key: 'sulphites',
    label: 'Sulphites',
    aliases: [
      'sulphite', 'sulfite', 'sulphites', 'sulfites', 'sulfur dioxide',
      'sulphur dioxide', 'metabisulphite', 'metabisulfite', 'sodium metabisulphite',
      'sodium metabisulfite', 'potassium metabisulphite', 'e220', 'e221', 'e222',
      'e223', 'e224', 'e225', 'e226', 'e227', 'e228',
      'сульфит', 'сульфиты', 'диоксид серы', 'сернистый ангидрид',
      'метабисульфит', 'пиросульфит',
    ],
    crossReactive: [],
  },
  {
    key: 'corn',
    label: 'Corn / maize',
    aliases: [
      'corn', 'maize', 'cornstarch', 'corn starch', 'corn syrup', 'corn flour',
      'cornmeal', 'polenta', 'dextrose', 'maltodextrin',
      'кукуруза', 'кукурузный', 'кукурузная', 'кукурузные', 'кукурузный крахмал',
      'кукурузная мука', 'кукурузный сироп', 'декстроза', 'мальтодекстрин',
    ],
    crossReactive: [],
  },
  {
    key: 'oats',
    label: 'Oats',
    aliases: [
      'oat', 'oats', 'oatmeal', 'oat flour', 'oat bran', 'rolled oats',
      'овес', 'овсяный', 'овсяная', 'овсяные', 'овсяная мука', 'овсяные хлопья',
      'овсяные отруби',
    ],
    crossReactive: [],
  },
  {
    key: 'coconut',
    label: 'Coconut',
    aliases: [
      'coconut', 'coconut milk', 'coconut oil', 'coconut flour', 'desiccated coconut',
      'кокос', 'кокосовый', 'кокосовая', 'кокосовое молоко', 'кокосовое масло',
      'кокосовая стружка',
    ],
    crossReactive: [],
  },
  {
    key: 'latex',
    label: 'Latex (rubber)',
    aliases: [
      'latex', 'natural rubber latex', 'rubber latex',
      'латекс', 'натуральный латекс', 'каучук',
    ],
    crossReactive: [
      'banana', 'avocado', 'kiwi', 'chestnut', 'potato', 'tomato', 'papaya',
      'bell pepper', 'банан', 'авокадо', 'киви', 'каштан', 'картофель', 'томат',
      'папайя', 'болгарский перец',
    ],
  },
  {
    key: 'birch-pollen',
    label: 'Birch pollen (oral allergy syndrome)',
    aliases: [
      'birch', 'birch pollen', 'pollen allergy', 'oral allergy syndrome',
      'береза', 'пыльца березы', 'березовая пыльца', 'пыльцевая аллергия',
    ],
    crossReactive: [
      'apple', 'pear', 'cherry', 'peach', 'plum', 'apricot', 'carrot', 'celery',
      'hazelnut', 'kiwi', 'potato', 'tomato',
      'яблоко', 'груша', 'вишня', 'черешня', 'персик', 'слива', 'абрикос',
      'морковь', 'сельдерей', 'фундук', 'киви', 'картофель', 'томат',
    ],
  },
];

// ─── Text normalisation ───────────────────────────────────────────────────────

const RU_ENDINGS = [
  'иями', 'ями', 'ами', 'ыми', 'ими', 'ого', 'его', 'ому', 'ему',
  'ов', 'ев', 'ей', 'ой', 'ый', 'ий', 'ых', 'их', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие',
  'ом', 'ем', 'ок', 'ек', 'а', 'я', 'ы', 'и', 'у', 'ю', 'е', 'о',
];

function stemRu(word: string): string {
  if (word.length <= 4) return word;

  for (const ending of RU_ENDINGS) {
    if (word.endsWith(ending) && word.length - ending.length >= 3) {
      return word.slice(0, -ending.length);
    }
  }

  return word;
}

function singularEn(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (/(ches|shes|xes|zes|ses|oes)$/.test(word)) return word.slice(0, -2);
  if (word.endsWith('s') && !/(ss|us|is)$/.test(word)) return word.slice(0, -1);
  return word;
}

/**
 * Lowercase, remove apostrophes, fold ё → е and reduce English/Russian words
 * to a comparable singular/stem form. Exported for tests and diagnostics.
 */
export function normalizeWord(raw: string): string {
  const word = raw.toLowerCase().replace(/ё/g, 'е').replace(/['’]/g, '');
  if (!word) return '';
  if (/[а-я]/.test(word)) return stemRu(word);
  return singularEn(word);
}

const WORD_RE = /[a-z0-9]+(?:['’][a-z0-9]+)*|[а-яё0-9]+/gi;

export function tokenize(text: string): string[] {
  return text.match(WORD_RE) ?? [];
}

function normalizePhrase(text: string): string {
  return tokenize(text).map(normalizeWord).filter(Boolean).join(' ');
}

interface TextToken {
  raw: string;
  norm: string;
  start: number;
  end: number;
}

function tokenizeWithOffsets(text: string): TextToken[] {
  const tokens: TextToken[] = [];
  const re = new RegExp(WORD_RE.source, 'gi');
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    tokens.push({
      raw: match[0],
      norm: normalizeWord(match[0]),
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  return tokens;
}

/**
 * Compare two already-normalised tokens. Handles regular plural/inflection
 * differences that the stemmer cannot fully cover, while avoiding substring
 * false positives such as "nut" inside "nutrition".
 */
function tokensMatch(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a === b) return true;

  if (a.length >= 4 && b.length >= 4 && (a.startsWith(b) || b.startsWith(a))) {
    return Math.abs(a.length - b.length) <= 1;
  }

  return false;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + cost,
      );
    }
    previous = current;
  }

  return previous[b.length];
}

// ─── Allergen resolution ──────────────────────────────────────────────────────

interface ResolvedTarget {
  family: AllergenFamily;
  input: string;
  via: ResolutionKind;
}

interface Candidate {
  term: string;
  kind: 'name' | 'alias';
}

function scoreCandidate(input: string, candidate: Candidate): { score: number; via: ResolutionKind } | null {
  const inputNorm = normalizePhrase(input);
  const candidateNorm = normalizePhrase(candidate.term);
  if (!inputNorm || !candidateNorm) return null;

  if (inputNorm === candidateNorm) {
    const rawSame = input.trim().toLowerCase() === candidate.term.trim().toLowerCase();
    return {
      score: 100,
      via: candidate.kind === 'name' ? 'name' : rawSame ? 'synonym' : 'plural',
    };
  }

  const inputTokens = inputNorm.split(' ');
  const candidateTokens = candidateNorm.split(' ');
  const inputInsideCandidate = inputTokens.every((token) =>
    candidateTokens.some((candidateToken) => tokensMatch(token, candidateToken)),
  );
  const candidateInsideInput = candidateTokens.every((token) =>
    inputTokens.some((inputToken) => tokensMatch(token, inputToken)),
  );

  if (inputInsideCandidate) return { score: 92, via: 'synonym' };
  if (candidateInsideInput) return { score: 90, via: 'synonym' };

  if (inputNorm.length >= 5) {
    const distance = levenshtein(inputNorm, candidateNorm);
    const allowed = inputNorm.length >= 8 ? 2 : 1;
    if (distance <= allowed) {
      return { score: 74 - distance * 5, via: 'fuzzy' };
    }
  }

  return null;
}

function resolveTerm(input: string): ResolvedTarget | null {
  let best: { family: AllergenFamily; input: string; via: ResolutionKind; score: number } | null = null;

  for (const family of ALLERGEN_FAMILIES) {
    const candidates: Candidate[] = [
      { term: family.key, kind: 'name' },
      { term: family.label, kind: 'name' },
      ...family.aliases.map((alias) => ({ term: alias, kind: 'alias' as const })),
    ];

    for (const candidate of candidates) {
      const result = scoreCandidate(input, candidate);
      if (result && (!best || result.score > best.score)) {
        best = { family, input, via: result.via, score: result.score };
      }
    }
  }

  if (!best) return null;
  return { family: best.family, input, via: best.via };
}

interface ResolvedTerms {
  targets: ResolvedTarget[];
  resolutions: AllergenResolution[];
  unknownTerms: string[];
}

function resolveAllergens(allergenInput: string): ResolvedTerms {
  const rawTerms = allergenInput
    .split(/[,;\n]+|\s+(?:and|&|и)\s+/i)
    .map((term) => term.trim())
    .filter(Boolean);

  const targets: ResolvedTarget[] = [];
  const resolutions: AllergenResolution[] = [];
  const unknownTerms: string[] = [];
  const seenFamilies = new Set<string>();

  for (const term of rawTerms) {
    const resolved = resolveTerm(term);

    if (resolved) {
      if (!seenFamilies.has(resolved.family.key)) {
        seenFamilies.add(resolved.family.key);
        targets.push(resolved);
        resolutions.push({
          input: term,
          familyKey: resolved.family.key,
          familyLabel: resolved.family.label,
          matchedVia: resolved.via,
          crossReactive: resolved.family.crossReactive,
        });
      }
      continue;
    }

    // A term outside the dictionary is still searched for literally. It never
    // silently disappears, and it is reported as unexpanded.
    const literal: AllergenFamily = {
      key: `custom:${normalizePhrase(term) || term.toLowerCase()}`,
      label: term,
      aliases: [term],
      crossReactive: [],
    };

    targets.push({ family: literal, input: term, via: 'literal' });
    resolutions.push({
      input: term,
      familyKey: literal.key,
      familyLabel: term,
      matchedVia: 'literal',
      crossReactive: [],
    });
    unknownTerms.push(term);
  }

  return { targets, resolutions, unknownTerms };
}

// ─── Label analysis ──────────────────────────────────────────────────────────

/*
 * Only a real ingredient list counts as full coverage. Statements such as
 * "Contains: milk" or "Allergen information" declare specific allergens but do
 * not prove that the rest of the list was captured, so they must not turn an
 * absence of matches into a green result.
 */
const INGREDIENT_MARKERS = /(?:^|[\n.;•|])\s*(?:ingredients?|ingredient\s+list|composition|состав|ингредиенты|компоненты)(?=\s|[:：\-]|$)/i;

const TRACE_MARKERS = /(?:may|might|can)\s+(?:also\s+)?contain|traces?\s+of|trace\s+amounts?|produced\s+(?:in|on|at)\s+(?:a\s+)?(?:facility|factory|plant|equipment)|made\s+in\s+(?:a\s+)?(?:facility|factory|plant)|shared\s+(?:equipment|facility|production)|may\s+be\s+present|может\s+содержать|следы|произведен[оа]?\s+на\s+предприятии|общ(?:ем|им)\s+оборудовани|может\s+присутствовать/i;

interface Segment {
  text: string;
  /** Index of the first trace marker in this segment, or -1. */
  traceAt: number;
}

function splitSegments(text: string): Segment[] {
  const segments: Segment[] = [];
  const re = /[^.;!?\n\r]+[.;!?]?/g;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    const raw = match[0];
    if (!raw.trim()) continue;
    const trace = TRACE_MARKERS.exec(raw);
    segments.push({ text: raw, traceAt: trace ? trace.index : -1 });
  }

  if (segments.length === 0) {
    const trace = TRACE_MARKERS.exec(text);
    segments.push({ text, traceAt: trace ? trace.index : -1 });
  }

  return segments;
}

interface PhraseMatch {
  start: number;
  end: number;
}

function findPhraseMatches(text: string, phrase: string): PhraseMatch[] {
  const textTokens = tokenizeWithOffsets(text);
  const phraseTokens = tokenize(phrase).map(normalizeWord).filter(Boolean);
  if (phraseTokens.length === 0 || textTokens.length < phraseTokens.length) return [];

  const matches: PhraseMatch[] = [];

  for (let i = 0; i <= textTokens.length - phraseTokens.length; i += 1) {
    let matched = true;
    for (let j = 0; j < phraseTokens.length; j += 1) {
      if (!tokensMatch(phraseTokens[j], textTokens[i + j].norm)) {
        matched = false;
        break;
      }
    }

    if (matched) {
      matches.push({
        start: textTokens[i].start,
        end: textTokens[i + phraseTokens.length - 1].end,
      });
    }
  }

  return matches;
}

function isNegated(segmentText: string, matchStart: number, matchEnd: number): boolean {
  const before = segmentText.slice(Math.max(0, matchStart - 40), matchStart).toLowerCase();
  const after = segmentText.slice(matchEnd, Math.min(segmentText.length, matchEnd + 18)).toLowerCase();

  if (/^\s*[- ]?free\b/.test(after)) return true;
  if (/^\s*(?:не\s+содержится|отсутствует)\b/.test(after)) return true;

  if (/(?:^|[^a-zа-яё])(?:free\s+(?:from|of)|without|no|contains?\s+no|with\s+no|без|свободн[а-яё]*\s+от|не\s+содержит(?:ся)?)\s+(?:added\s+|добавления\s+)?$/.test(before)) {
    return true;
  }

  if (/^\s+added\b/.test(after) && /(?:^|\b)(?:no|without)\s+$/.test(before)) return true;

  return false;
}

const PLANT_MILK_QUALIFIERS = new Set([
  'plant', 'vegan', 'nondairy', 'coconut', 'soy', 'soya', 'almond', 'oat', 'rice',
  'hemp', 'pea', 'cashew', 'hazelnut', 'walnut', 'macadamia', 'flax', 'spelt',
]);

/**
 * Avoid alarming false positives such as "coconut milk", "milk thistle",
 * "cocoa butter" or "cream of tartar", which are not dairy.
 */
function isDairyFalsePositive(segmentText: string, matchStart: number, alias: string): boolean {
  const aliasNorm = normalizePhrase(alias);
  const tokens = tokenizeWithOffsets(segmentText);
  const index = tokens.findIndex((token) => token.start === matchStart);
  if (index === -1) return false;

  const previous = tokens[index - 1]?.norm;
  const previousTwo = tokens[index - 2]?.norm;
  const next = tokens[index + 1]?.norm;
  const nextTwo = tokens[index + 2]?.norm;

  if (previous && (previous === 'vegan' || previous === 'nondairy')) return true;
  if (previous === 'based' && previousTwo === 'plant') return true;
  if (previous === 'dairy' && (previousTwo === 'non' || previousTwo === 'nondairy')) return true;
  if (previous === 'free' && (previousTwo === 'dairy' || previousTwo === 'nondairy')) return true;

  if (aliasNorm === 'dairy' && previous === 'non') return true;

  if (aliasNorm === 'milk') {
    if (previous && PLANT_MILK_QUALIFIERS.has(previous)) return true;
    if (next === 'thistle') return true;
  }

  if (aliasNorm === 'butter') {
    if (previous && ['cocoa', 'shea', 'peanut', 'almond', 'cashew', 'sunflower', 'apple', 'maple'].includes(previous)) {
      return true;
    }
    if (next === 'bean' || next === 'beans') return true;
  }

  if (aliasNorm === 'cream') {
    if (previous && PLANT_MILK_QUALIFIERS.has(previous)) return true;
    if (next === 'of' && nextTwo === 'tartar') return true;
  }

  if (aliasNorm === 'cheese' || aliasNorm === 'yogurt' || aliasNorm === 'yoghurt') {
    if (previous && PLANT_MILK_QUALIFIERS.has(previous)) return true;
  }

  return false;
}

function makeSnippet(segmentText: string, start: number, end: number): string {
  const from = Math.max(0, start - 60);
  const to = Math.min(segmentText.length, end + 90);
  const content = segmentText.slice(from, to).replace(/\s+/g, ' ').trim();
  return `${from > 0 ? '…' : ''}${content}${to < segmentText.length ? '…' : ''}`;
}

function riskForSource(source: MatchSource): RiskLevel {
  if (source === 'ingredients') return 'high';
  if (source === 'traces') return 'medium';
  return 'low';
}

const RISK_WEIGHT: Record<RiskLevel, number> = { high: 3, medium: 2, low: 1 };

interface RawMatch extends AllergenMatch {
  segmentIndex: number;
  phraseLength: number;
}

/**
 * Analyse recognised label text against the user's allergen list.
 *
 * Safety rules:
 *  - only a successfully recognised, non-empty label reaches this function;
 *  - a missing ingredient heading or an unexpandable allergen yields
 *    `insufficient` instead of a green "safe" verdict;
 *  - "free from" / "без" statements are excluded from matches but reported;
 *  - cross-reactive foods are always marked as `possible`, never confirmed.
 */
export function analyzeLabel(text: string, allergenInput: string): LabelAnalysis {
  const { targets, resolutions, unknownTerms } = resolveAllergens(allergenInput);
  const segments = splitSegments(text);
  const ingredientSectionFound = INGREDIENT_MARKERS.test(text);
  const traceSectionFound = TRACE_MARKERS.test(text);

  if (targets.length === 0) {
    return {
      status: 'insufficient',
      riskLevel: null,
      matches: [],
      negatedMatches: [],
      resolutions,
      unknownTerms,
      ingredientSectionFound,
      traceSectionFound,
      coverage: ingredientSectionFound ? 'full' : 'partial',
      checkedAllergens: 0,
    };
  }

  const rawMatches: RawMatch[] = [];
  const negatedMatches: AllergenMatch[] = [];

  segments.forEach((segment, segmentIndex) => {
    for (const target of targets) {
      const directAliases = target.family.aliases;
      const crossAliases = target.family.crossReactive;

      for (const alias of directAliases) {
        for (const phrase of findPhraseMatches(segment.text, alias)) {
          if (target.family.key === 'milk' && isDairyFalsePositive(segment.text, phrase.start, alias)) {
            continue;
          }

          const negated = isNegated(segment.text, phrase.start, phrase.end);
          const source: MatchSource =
            segment.traceAt >= 0 && phrase.start > segment.traceAt ? 'traces' : 'ingredients';

          const match: RawMatch = {
            familyKey: target.family.key,
            familyLabel: target.family.label,
            userTerm: target.input,
            matchedTerm: segment.text.slice(phrase.start, phrase.end).trim(),
            source,
            riskLevel: riskForSource(source),
            confidence: 'confirmed',
            snippet: makeSnippet(segment.text, phrase.start, phrase.end),
            negated,
            segmentIndex,
            phraseLength: tokenize(alias).length,
          };

          if (negated) {
            if (!negatedMatches.some((entry) => entry.familyKey === match.familyKey && entry.matchedTerm === match.matchedTerm)) {
              negatedMatches.push(match);
            }
          } else {
            rawMatches.push(match);
          }
        }
      }

      for (const alias of crossAliases) {
        for (const phrase of findPhraseMatches(segment.text, alias)) {
          const negated = isNegated(segment.text, phrase.start, phrase.end);
          if (negated) continue;

          rawMatches.push({
            familyKey: target.family.key,
            familyLabel: target.family.label,
            userTerm: target.input,
            matchedTerm: segment.text.slice(phrase.start, phrase.end).trim(),
            source: 'cross-reaction',
            riskLevel: 'low',
            confidence: 'possible',
            snippet: makeSnippet(segment.text, phrase.start, phrase.end),
            negated: false,
            segmentIndex,
            phraseLength: tokenize(alias).length,
          });
        }
      }
    }
  });

  // Keep the most informative match per family + segment + source.
  const deduped = new Map<string, RawMatch>();
  for (const match of rawMatches) {
    const key = `${match.familyKey}|${match.segmentIndex}|${match.source}`;
    const existing = deduped.get(key);
    if (!existing || match.phraseLength > existing.phraseLength) {
      deduped.set(key, match);
    }
  }

  let matches = Array.from(deduped.values());

  // If the allergen itself is declared, do not also show a speculative
  // cross-reaction for the same family.
  const confirmedFamilies = new Set(
    matches.filter((match) => match.confidence === 'confirmed').map((match) => match.familyKey),
  );
  matches = matches.filter(
    (match) => match.confidence === 'confirmed' || !confirmedFamilies.has(match.familyKey),
  );

  const uniqueMatches = new Map<string, RawMatch>();
  for (const match of matches) {
    const key = `${match.familyKey}|${match.source}|${match.matchedTerm.toLowerCase()}`;
    if (!uniqueMatches.has(key)) uniqueMatches.set(key, match);
  }

  const finalMatches: AllergenMatch[] = Array.from(uniqueMatches.values())
    .map((match) => ({
      familyKey: match.familyKey,
      familyLabel: match.familyLabel,
      userTerm: match.userTerm,
      matchedTerm: match.matchedTerm,
      source: match.source,
      riskLevel: match.riskLevel,
      confidence: match.confidence,
      snippet: match.snippet,
      negated: match.negated,
    }))
    .sort((a, b) => {
      const risk = RISK_WEIGHT[b.riskLevel] - RISK_WEIGHT[a.riskLevel];
      if (risk !== 0) return risk;
      const sourceOrder: Record<MatchSource, number> = { ingredients: 0, traces: 1, 'cross-reaction': 2 };
      return sourceOrder[a.source] - sourceOrder[b.source];
    });

  const riskLevel = finalMatches.reduce<RiskLevel | null>((highest, match) => {
    if (!highest || RISK_WEIGHT[match.riskLevel] > RISK_WEIGHT[highest]) return match.riskLevel;
    return highest;
  }, null);

  const coverage: LabelAnalysis['coverage'] = ingredientSectionFound ? 'full' : 'partial';

  let status: AnalysisStatus;
  if (finalMatches.length > 0) {
    status = 'match';
  } else if (unknownTerms.length > 0) {
    // We could not expand an unknown term, so absence of a match is not proof.
    status = 'insufficient';
  } else if (!ingredientSectionFound) {
    // No recognisable ingredient heading: the OCR may have missed part of the list.
    status = 'insufficient';
  } else {
    status = 'no-match';
  }

  return {
    status,
    riskLevel,
    matches: finalMatches,
    negatedMatches,
    resolutions,
    unknownTerms,
    ingredientSectionFound,
    traceSectionFound,
    coverage,
    checkedAllergens: resolutions.length,
  };
}

