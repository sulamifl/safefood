/**
 * Local, privacy-friendly persistence for the allergen profile and scan
 * history. Everything stays in this browser; no data is sent anywhere.
 *
 * Every access is wrapped because localStorage can be unavailable (private
 * mode, disabled cookies, server-side rendering) or contain old/corrupt JSON.
 */

import type { RiskLevel } from './allergen-engine';

export const ALLERGEN_STORAGE_KEY = 'safefood:allergens:v1';
export const HISTORY_STORAGE_KEY = 'safefood:scan-history:v1';
export const HISTORY_LIMIT = 25;
export const HISTORY_TEXT_LIMIT = 6000;

export interface StoredMatch {
  familyLabel: string;
  matchedTerm: string;
  source: 'ingredients' | 'traces' | 'cross-reaction';
  riskLevel: RiskLevel;
  confidence: 'confirmed' | 'possible';
  snippet: string;
}

export interface ScanHistoryEntry {
  id: string;
  createdAt: number;
  fileName: string;
  allergens: string;
  verdict: 'safe' | 'warning' | 'review';
  riskLevel: RiskLevel | null;
  matches: StoredMatch[];
  text: string;
  ingredientSectionFound: boolean;
  unknownTerms: string[];
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRiskLevel(value: unknown): value is RiskLevel {
  return value === 'high' || value === 'medium' || value === 'low';
}

function normalizeEntry(value: unknown): ScanHistoryEntry | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== 'string' || typeof value.createdAt !== 'number') return null;
  if (typeof value.fileName !== 'string' || typeof value.allergens !== 'string') return null;
  if (value.verdict !== 'safe' && value.verdict !== 'warning' && value.verdict !== 'review') return null;

  const matches: StoredMatch[] = Array.isArray(value.matches)
    ? value.matches
        .filter(isRecord)
        .map((match) => {
          const source =
            match.source === 'ingredients' || match.source === 'traces' || match.source === 'cross-reaction'
              ? match.source
              : 'ingredients';
          const risk = isRiskLevel(match.riskLevel) ? match.riskLevel : 'high';
          return {
            familyLabel: typeof match.familyLabel === 'string' ? match.familyLabel : 'Allergen',
            matchedTerm: typeof match.matchedTerm === 'string' ? match.matchedTerm : '',
            source,
            riskLevel: risk,
            confidence: match.confidence === 'possible' ? 'possible' : 'confirmed',
            snippet: typeof match.snippet === 'string' ? match.snippet : '',
          };
        })
    : [];

  return {
    id: value.id,
    createdAt: value.createdAt,
    fileName: value.fileName,
    allergens: value.allergens,
    verdict: value.verdict,
    riskLevel: isRiskLevel(value.riskLevel) ? value.riskLevel : null,
    matches,
    text: typeof value.text === 'string' ? value.text.slice(0, HISTORY_TEXT_LIMIT) : '',
    ingredientSectionFound: value.ingredientSectionFound === true,
    unknownTerms: Array.isArray(value.unknownTerms)
      ? value.unknownTerms.filter((term): term is string => typeof term === 'string')
      : [],
  };
}

export function loadAllergenProfile(): string {
  try {
    const value = getStorage()?.getItem(ALLERGEN_STORAGE_KEY);
    return typeof value === 'string' ? value.slice(0, 2000) : '';
  } catch {
    return '';
  }
}

export function saveAllergenProfile(value: string): void {
  try {
    getStorage()?.setItem(ALLERGEN_STORAGE_KEY, value.slice(0, 2000));
  } catch {
    // Storage is optional; the app still works without persistence.
  }
}

export function clearAllergenProfile(): void {
  try {
    getStorage()?.removeItem(ALLERGEN_STORAGE_KEY);
  } catch {
    // Ignore unavailable storage.
  }
}

export function loadScanHistory(): ScanHistoryEntry[] {
  try {
    const raw = getStorage()?.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeEntry)
      .filter((entry): entry is ScanHistoryEntry => entry !== null)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}

export function saveScanHistory(entries: ScanHistoryEntry[]): ScanHistoryEntry[] {
  const trimmed = entries
    .slice(0, HISTORY_LIMIT)
    .map((entry) => ({ ...entry, text: entry.text.slice(0, HISTORY_TEXT_LIMIT) }));

  try {
    getStorage()?.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore quota errors; history is a convenience, not core functionality.
  }

  return trimmed;
}

export function addScanHistoryEntry(entry: ScanHistoryEntry): ScanHistoryEntry[] {
  const existing = loadScanHistory().filter((item) => item.id !== entry.id);
  return saveScanHistory([entry, ...existing]);
}

export function removeScanHistoryEntry(id: string): ScanHistoryEntry[] {
  return saveScanHistory(loadScanHistory().filter((entry) => entry.id !== id));
}

export function clearScanHistory(): ScanHistoryEntry[] {
  try {
    getStorage()?.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore unavailable storage.
  }
  return [];
}

export function createHistoryId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // Fall back to a timestamp-based identifier.
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
