import test from 'node:test';
import assert from 'node:assert/strict';

class MemoryStorage {
  private map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }
}

const memoryStorage = new MemoryStorage();
(globalThis as unknown as { window: { localStorage: Storage } }).window = {
  localStorage: memoryStorage as unknown as Storage,
};

const storage = await import('../app/lib/scan-storage.ts');

test('allergen profile starts empty and round-trips', () => {
  assert.equal(storage.loadAllergenProfile(), '');
  storage.saveAllergenProfile('milk, peanut');
  assert.equal(storage.loadAllergenProfile(), 'milk, peanut');
  storage.clearAllergenProfile();
  assert.equal(storage.loadAllergenProfile(), '');
});

test('allergen profile is capped', () => {
  memoryStorage.setItem(storage.ALLERGEN_STORAGE_KEY, 'x'.repeat(5000));
  assert.equal(storage.loadAllergenProfile().length, 2000);
});

test('corrupt history is ignored', () => {
  memoryStorage.setItem(storage.HISTORY_STORAGE_KEY, '{not json');
  assert.deepEqual(storage.loadScanHistory(), []);
});

test('invalid history entries are filtered out', () => {
  memoryStorage.setItem(
    storage.HISTORY_STORAGE_KEY,
    JSON.stringify([
      {
        id: 'valid',
        createdAt: 1000,
        fileName: 'label.png',
        allergens: 'milk',
        verdict: 'warning',
        riskLevel: 'high',
        matches: [],
        text: 'Ingredients: milk',
        ingredientSectionFound: true,
        unknownTerms: [],
      },
      { nope: true },
      { id: 'bad-verdict', createdAt: 2, fileName: 'x', allergens: '', verdict: 'safe?', matches: [] },
    ]),
  );

  const parsed = storage.loadScanHistory();
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].id, 'valid');
});

test('history is capped, newest first, and supports removal', () => {
  for (let index = 0; index < 30; index += 1) {
    storage.addScanHistoryEntry({
      id: `id-${index}`,
      createdAt: 1000 + index,
      fileName: `label-${index}.png`,
      allergens: 'milk',
      verdict: 'safe',
      riskLevel: null,
      matches: [],
      text: 'Ingredients: sugar',
      ingredientSectionFound: true,
      unknownTerms: [],
    });
  }

  const entries = storage.loadScanHistory();
  assert.equal(entries.length, storage.HISTORY_LIMIT);
  assert.equal(entries[0].id, 'id-29');

  const afterRemoval = storage.removeScanHistoryEntry('id-29');
  assert.equal(afterRemoval[0].id, 'id-28');
  assert.equal(storage.loadScanHistory().length, storage.HISTORY_LIMIT - 1);

  assert.deepEqual(storage.clearScanHistory(), []);
  assert.deepEqual(storage.loadScanHistory(), []);
});

test('history text is capped', () => {
  const entries = storage.addScanHistoryEntry({
    id: 'long',
    createdAt: 1,
    fileName: 'x.png',
    allergens: 'milk',
    verdict: 'safe',
    riskLevel: null,
    matches: [],
    text: 'a'.repeat(storage.HISTORY_TEXT_LIMIT + 100),
    ingredientSectionFound: true,
    unknownTerms: [],
  });

  assert.equal(entries[0].text.length, storage.HISTORY_TEXT_LIMIT);
});

test('unavailable storage never throws', async () => {
  (globalThis as unknown as { window: unknown }).window = {
    get localStorage(): Storage {
      throw new Error('denied');
    },
  };

  assert.equal(storage.loadAllergenProfile(), '');
  storage.saveAllergenProfile('milk');
  assert.deepEqual(storage.loadScanHistory(), []);
  assert.deepEqual(storage.saveScanHistory([]), []);
});
