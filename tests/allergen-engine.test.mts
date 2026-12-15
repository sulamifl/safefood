import test from 'node:test';
import assert from 'node:assert/strict';

import { analyzeLabel } from '../app/lib/allergen-engine.ts';

interface EngineCase {
  name: string;
  text: string;
  allergens: string;
  expect: {
    status: 'match' | 'no-match' | 'insufficient';
    risk?: 'high' | 'medium' | 'low';
    heading?: boolean;
    matchCount?: number;
    negated?: number;
    term?: string;
    family?: string;
    source?: 'ingredients' | 'traces' | 'cross-reaction';
    confidence?: 'confirmed' | 'possible';
    unknown?: string[];
    noCross?: boolean;
  };
}

/*
 * These cases pin down the safety-relevant behaviour of the matcher:
 * plurals, multilingual synonyms, traces, negations, cross-reactions, and
 * the cases where the engine must refuse to return a green result.
 */
const cases: EngineCase[] = [
  {
    name: 'peanut in traces',
    text: 'Ingredients: sugar, milk, cocoa butter. May contain traces of peanuts.',
    allergens: 'peanut',
    expect: { status: 'match', risk: 'medium', term: 'peanuts', source: 'traces' },
  },
  {
    name: 'milk declared',
    text: 'Ingredients: sugar, milk, cocoa butter. May contain traces of peanuts.',
    allergens: 'milk',
    expect: { status: 'match', risk: 'high', term: 'milk', source: 'ingredients' },
  },
  {
    name: 'dairy synonym resolution',
    text: 'Ingredients: sugar, whey powder, salt',
    allergens: 'dairy',
    expect: { status: 'match', risk: 'high', family: 'Milk / dairy', term: 'whey' },
  },
  {
    name: 'egg plural',
    text: 'Ingredients: sugar, eggs, salt',
    allergens: 'egg',
    expect: { status: 'match', risk: 'high', term: 'eggs' },
  },
  {
    name: 'peanut plural',
    text: 'Ingredients: sugar, peanuts',
    allergens: 'peanut',
    expect: { status: 'match', risk: 'high', term: 'peanuts' },
  },
  {
    name: 'nuts plural resolves tree nuts',
    text: 'Ingredients: sugar, almonds',
    allergens: 'nuts',
    expect: { status: 'match', risk: 'high', family: 'Tree nuts', term: 'almonds' },
  },
  {
    name: 'milk-free is negated',
    text: 'Ingredients: sugar, milk-free cocoa',
    allergens: 'milk',
    expect: { status: 'no-match', negated: 1 },
  },
  {
    name: 'gluten free heading',
    text: 'Gluten free. Ingredients: rice flour, sugar',
    allergens: 'gluten',
    expect: { status: 'no-match', negated: 1, heading: true },
  },
  {
    name: 'safe requires no match and heading',
    text: 'Ingredients: sugar, salt',
    allergens: 'peanut',
    expect: { status: 'no-match' },
  },
  {
    name: 'missing heading is not safe',
    text: 'Sugar, salt, vanilla extract',
    allergens: 'peanut',
    expect: { status: 'insufficient', heading: false },
  },
  {
    name: 'token containment resolves dairy in blue cheese',
    text: 'Ingredients: sugar, blue cheese',
    allergens: 'milk',
    expect: { status: 'match', risk: 'high', family: 'Milk / dairy' },
  },
  {
    name: 'fuzzy user spelling resolves shellfish',
    text: 'Ingredients: sugar, shrimp',
    allergens: 'shelfish',
    expect: { status: 'match', risk: 'high', family: 'Shellfish' },
  },
  {
    name: 'unknown term found literally',
    text: 'Ingredients: sugar, blueberries',
    allergens: 'blueberries',
    expect: { status: 'match', risk: 'high', family: 'blueberries', unknown: ['blueberries'] },
  },
  {
    name: 'unknown term absent is not safe',
    text: 'Ingredients: sugar',
    allergens: 'blueberries',
    expect: { status: 'insufficient', unknown: ['blueberries'] },
  },
  {
    name: 'two allergens, different sources',
    text: 'Ingredients: sugar, milk. May contain peanuts.',
    allergens: 'milk, peanut',
    expect: { status: 'match', risk: 'high', matchCount: 2 },
  },
  {
    name: 'beef cross reaction is possible low risk',
    text: 'Ingredients: beef broth, salt',
    allergens: 'milk',
    expect: { status: 'match', risk: 'low', source: 'cross-reaction', confidence: 'possible' },
  },
  {
    name: 'coconut is not a tree nut match',
    text: 'Ingredients: sugar, coconut oil',
    allergens: 'tree nuts',
    expect: { status: 'no-match' },
  },
  {
    name: 'russian milk declared',
    text: 'Состав: сахар, молоко, соль. Может содержать следы арахиса.',
    allergens: 'молоко',
    expect: { status: 'match', risk: 'high', heading: true },
  },
  {
    name: 'russian peanut traces',
    text: 'Состав: сахар, молоко, соль. Может содержать следы арахиса.',
    allergens: 'арахис',
    expect: { status: 'match', risk: 'medium', source: 'traces' },
  },
  {
    name: 'russian egg plural',
    text: 'Состав: сахар, яйца, соль',
    allergens: 'яйцо',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'russian negation',
    text: 'Состав: сахар, без молока',
    allergens: 'молоко',
    expect: { status: 'no-match', negated: 1 },
  },
  {
    name: 'russian soy adjective',
    text: 'Состав: сахар, соевый лецитин',
    allergens: 'соя',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'russian cross reaction',
    text: 'Состав: говядина, соль',
    allergens: 'молоко',
    expect: { status: 'match', risk: 'low', source: 'cross-reaction' },
  },
  {
    name: 'tahini is sesame',
    text: 'Ingredients: sugar, tahini',
    allergens: 'sesame',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'caseinate is milk',
    text: 'Ingredients: sugar, sodium caseinate',
    allergens: 'milk',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'contains statement still declares the allergen',
    text: 'Contains: milk. May contain: peanuts.',
    allergens: 'milk',
    expect: { status: 'match', risk: 'high', heading: false },
  },
  {
    name: 'contains statement alone does not prove another allergen absent',
    text: 'Contains: milk.',
    allergens: 'peanut',
    expect: { status: 'insufficient', heading: false },
  },
  {
    name: 'empty allergen input cannot be safe',
    text: 'Ingredients: sugar, salt',
    allergens: ' , ; ',
    expect: { status: 'insufficient' },
  },
  {
    name: 'may contain only is trace and partial',
    text: 'May contain milk',
    allergens: 'milk',
    expect: { status: 'match', risk: 'medium', source: 'traces', heading: false },
  },
  {
    name: 'lactose resolves to milk family',
    text: 'Ingredients: sugar, lactose',
    allergens: 'lactose',
    expect: { status: 'match', risk: 'high', family: 'Milk / dairy' },
  },
  {
    name: 'nutmeg is not a nut',
    text: 'Ingredients: sugar, nutmeg',
    allergens: 'nuts',
    expect: { status: 'no-match' },
  },
  {
    name: 'milk thistle is not milk',
    text: 'Ingredients: sugar, milk thistle',
    allergens: 'milk',
    expect: { status: 'no-match' },
  },
  {
    name: 'buttermilk is milk',
    text: 'Ingredients: sugar, buttermilk',
    allergens: 'milk',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'soybean oil is soy',
    text: 'Ingredients: sugar, soybean oil',
    allergens: 'soy',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'prawns are shellfish',
    text: 'Ingredients: sugar, prawns',
    allergens: 'shellfish',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'sesame seeds',
    text: 'Ingredients: sugar, sesame seeds',
    allergens: 'sesame',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'sulphites E220',
    text: 'Ingredients: sugar, E220',
    allergens: 'sulfites',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'corn syrup',
    text: 'Ingredients: sugar, corn syrup',
    allergens: 'corn',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'oat flour',
    text: 'Ingredients: sugar, oat flour',
    allergens: 'oats',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'banana cross reacts with latex',
    text: 'Ingredients: sugar, banana',
    allergens: 'latex',
    expect: { status: 'match', risk: 'low', source: 'cross-reaction' },
  },
  {
    name: 'apple cross reacts with birch pollen',
    text: 'Ingredients: sugar, apple',
    allergens: 'birch',
    expect: { status: 'match', risk: 'low', source: 'cross-reaction' },
  },
  {
    name: 'marzipan is tree nuts',
    text: 'Ingredients: sugar, marzipan',
    allergens: 'nuts',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'user adds allergy word',
    text: 'Ingredients: sugar, milk',
    allergens: 'milk allergy',
    expect: { status: 'match', risk: 'high', family: 'Milk / dairy' },
  },
  {
    name: 'no milk negation',
    text: 'Ingredients: sugar. No milk.',
    allergens: 'milk',
    expect: { status: 'no-match', negated: 1 },
  },
  {
    name: 'russian ingredient heading without colon',
    text: 'Состав сахар молоко соль',
    allergens: 'молоко',
    expect: { status: 'match', risk: 'high', heading: true },
  },
  {
    name: 'russian plural adjectives',
    text: 'Состав: сахар, молочные продукты',
    allergens: 'молоко',
    expect: { status: 'match', risk: 'high' },
  },
  {
    name: 'cross not shown when direct match exists',
    text: 'Ingredients: milk, beef broth',
    allergens: 'milk',
    expect: { status: 'match', source: 'ingredients', noCross: true },
  },
  {
    name: 'free from phrase',
    text: 'Ingredients: sugar. Free from milk.',
    allergens: 'milk',
    expect: { status: 'no-match', negated: 1 },
  },
  {
    name: 'russian free from phrase',
    text: 'Состав: сахар. Свободно от молока.',
    allergens: 'молоко',
    expect: { status: 'no-match', negated: 1 },
  },
  {
    name: 'coconut milk is not dairy',
    text: 'Ingredients: sugar, coconut milk',
    allergens: 'milk',
    expect: { status: 'no-match' },
  },
  {
    name: 'soy milk is not dairy',
    text: 'Ingredients: sugar, soy milk',
    allergens: 'milk',
    expect: { status: 'no-match' },
  },
  {
    name: 'oat milk is not dairy',
    text: 'Ingredients: sugar, oat milk',
    allergens: 'milk',
    expect: { status: 'no-match' },
  },
  {
    name: 'non-dairy milk is not dairy',
    text: 'Ingredients: sugar, non-dairy milk',
    allergens: 'milk',
    expect: { status: 'no-match' },
  },
  {
    name: 'cocoa butter is not dairy',
    text: 'Ingredients: sugar, cocoa butter',
    allergens: 'milk',
    expect: { status: 'no-match' },
  },
  {
    name: 'cream of tartar is not dairy',
    text: 'Ingredients: sugar, cream of tartar',
    allergens: 'milk',
    expect: { status: 'no-match' },
  },
  {
    name: 'butter beans are not dairy',
    text: 'Ingredients: sugar, butter beans',
    allergens: 'milk',
    expect: { status: 'no-match' },
  },
  {
    name: 'vegan butter is not dairy',
    text: 'Ingredients: sugar, vegan butter',
    allergens: 'milk',
    expect: { status: 'no-match' },
  },
  {
    name: 'plain butter is still dairy',
    text: 'Ingredients: sugar, butter',
    allergens: 'milk',
    expect: { status: 'match', risk: 'high' },
  },
];

for (const testCase of cases) {
  test(testCase.name, () => {
    const analysis = analyzeLabel(testCase.text, testCase.allergens);
    const expected = testCase.expect;

    assert.equal(analysis.status, expected.status, 'status');

    if (expected.risk) assert.equal(analysis.riskLevel, expected.risk, 'risk level');
    if (expected.heading !== undefined) {
      assert.equal(analysis.ingredientSectionFound, expected.heading, 'ingredient heading detection');
    }
    if (expected.matchCount) {
      assert.equal(analysis.matches.length, expected.matchCount, 'number of matches');
    }
    if (expected.negated) {
      assert.equal(analysis.negatedMatches.length, expected.negated, 'number of negated mentions');
    }
    if (expected.term) {
      assert.ok(
        analysis.matches.some((match) => match.matchedTerm.toLowerCase() === expected.term),
        `expected matched term "${expected.term}" in ${analysis.matches.map((match) => match.matchedTerm).join(', ')}`,
      );
    }
    if (expected.family) {
      assert.ok(
        analysis.matches.some((match) => match.familyLabel === expected.family),
        `expected family "${expected.family}" in ${analysis.matches.map((match) => match.familyLabel).join(', ')}`,
      );
    }
    if (expected.source) {
      assert.ok(
        analysis.matches.some((match) => match.source === expected.source),
        `expected source "${expected.source}" in ${analysis.matches.map((match) => match.source).join(', ')}`,
      );
    }
    if (expected.confidence) {
      assert.ok(
        analysis.matches.some((match) => match.confidence === expected.confidence),
        `expected confidence "${expected.confidence}"`,
      );
    }
    if (expected.unknown) {
      assert.deepEqual(analysis.unknownTerms, expected.unknown, 'unknown terms');
    }
    if (expected.noCross) {
      assert.equal(
        analysis.matches.some((match) => match.source === 'cross-reaction'),
        false,
        'unexpected cross-reaction match',
      );
    }
  });
}
