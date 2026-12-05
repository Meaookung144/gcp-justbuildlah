// 3-Tier Private Preference Vault stored exclusively in browser localStorage.
// Aligns 100% with shared/types.ts PrivatePreferences contract.

import {
  DEFAULT_LOCAL_PII_VAULT,
  DEFAULT_PRIVATE_PREFERENCES,
  DEFAULT_SAFE_PREFERENCES,
  type LocalPiiVault,
  type PrivatePreferences,
  type SafePreferences,
} from '@shared/types';

export type { LocalPiiVault, PrivatePreferences, SafePreferences };

export interface PrivateVaultState extends PrivatePreferences {
  updatedAt: string;
}

const VAULT_STORAGE_KEY = 'cartlah_private_vault_v1';

export const DEFAULT_VAULT_STATE: PrivateVaultState = {
  tier1CloudSafe: { ...DEFAULT_SAFE_PREFERENCES },
  tier2LocalOnly: { ...DEFAULT_LOCAL_PII_VAULT },
  updatedAt: new Date().toISOString(),
};

function sanitizeStringList(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().toLowerCase().slice(0, 48))
    .filter((item) => item.length > 0)
    .slice(0, 16);
}

function clampBudgetSgd(value: unknown, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return fallback;
  return Math.min(2000, Math.max(5, Math.round(num * 100) / 100));
}

function clampDeliveryDays(value: unknown, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return fallback;
  return Math.min(30, Math.max(1, Math.round(num)));
}

function safeString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

export function loadVaultFromStorage(): PrivateVaultState {
  if (typeof window === 'undefined') return DEFAULT_VAULT_STATE;
  try {
    const raw = window.localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return DEFAULT_VAULT_STATE;
    const parsedUnknown: unknown = JSON.parse(raw);
    if (!parsedUnknown || typeof parsedUnknown !== 'object' || Array.isArray(parsedUnknown)) {
      return resetVaultStorage();
    }
    const parsed = parsedUnknown as Record<string, unknown>;
    const rawT1 =
      parsed.tier1CloudSafe &&
      typeof parsed.tier1CloudSafe === 'object' &&
      !Array.isArray(parsed.tier1CloudSafe)
        ? (parsed.tier1CloudSafe as Record<string, unknown>)
        : {};
    const rawT2 =
      parsed.tier2LocalOnly &&
      typeof parsed.tier2LocalOnly === 'object' &&
      !Array.isArray(parsed.tier2LocalOnly)
        ? (parsed.tier2LocalOnly as Record<string, unknown>)
        : {};

    const d1 = DEFAULT_PRIVATE_PREFERENCES.tier1CloudSafe;
    const d2 = DEFAULT_PRIVATE_PREFERENCES.tier2LocalOnly;

    return {
      tier1CloudSafe: {
        allergies: sanitizeStringList(rawT1.allergies, d1.allergies),
        dietaryRestrictions: sanitizeStringList(rawT1.dietaryRestrictions, d1.dietaryRestrictions),
        maxBudgetSgd: clampBudgetSgd(rawT1.maxBudgetSgd, d1.maxBudgetSgd),
        preferUnitPrice:
          typeof rawT1.preferUnitPrice === 'boolean' ? rawT1.preferUnitPrice : d1.preferUnitPrice,
        maxDeliveryDays: clampDeliveryDays(rawT1.maxDeliveryDays, d1.maxDeliveryDays),
        preferFreeShipping:
          typeof rawT1.preferFreeShipping === 'boolean'
            ? rawT1.preferFreeShipping
            : d1.preferFreeShipping,
        avoidShrinkflation:
          typeof rawT1.avoidShrinkflation === 'boolean'
            ? rawT1.avoidShrinkflation
            : d1.avoidShrinkflation,
      },
      tier2LocalOnly: {
        fullName: safeString(rawT2.fullName, d2.fullName),
        mobileSg: safeString(rawT2.mobileSg, d2.mobileSg),
        blockAndStreet: safeString(rawT2.blockAndStreet, d2.blockAndStreet),
        unitNumber: safeString(rawT2.unitNumber, d2.unitNumber),
        postalCodeSg: safeString(rawT2.postalCodeSg, d2.postalCodeSg),
        email: safeString(rawT2.email, d2.email),
        deliveryNote: safeString(rawT2.deliveryNote, d2.deliveryNote),
      },
      updatedAt:
        typeof parsed.updatedAt === 'string' && parsed.updatedAt
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return resetVaultStorage();
  }
}

export function saveVaultToStorage(vault: PrivateVaultState): PrivateVaultState {
  const next: PrivateVaultState = {
    ...vault,
    tier1CloudSafe: buildCloudSafePayload(vault),
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / private-mode restrictions gracefully
    }
  }
  return next;
}

export function resetVaultStorage(): PrivateVaultState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(VAULT_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  return saveVaultToStorage({
    tier1CloudSafe: { ...DEFAULT_SAFE_PREFERENCES },
    tier2LocalOnly: { ...DEFAULT_LOCAL_PII_VAULT },
    updatedAt: new Date().toISOString(),
  });
}

/**
 * Strictly extracts ONLY Tier-1 cloud-safe constraints.
 * Tier-2 PII is structurally excluded from every network payload.
 */
export function buildCloudSafePayload(vault: PrivateVaultState): SafePreferences {
  return {
    allergies: sanitizeStringList(vault.tier1CloudSafe.allergies, []),
    dietaryRestrictions: sanitizeStringList(vault.tier1CloudSafe.dietaryRestrictions, []),
    maxBudgetSgd: clampBudgetSgd(vault.tier1CloudSafe.maxBudgetSgd, DEFAULT_SAFE_PREFERENCES.maxBudgetSgd),
    preferUnitPrice: Boolean(vault.tier1CloudSafe.preferUnitPrice),
    maxDeliveryDays: clampDeliveryDays(
      vault.tier1CloudSafe.maxDeliveryDays,
      DEFAULT_SAFE_PREFERENCES.maxDeliveryDays,
    ),
    preferFreeShipping: Boolean(vault.tier1CloudSafe.preferFreeShipping),
    avoidShrinkflation: Boolean(vault.tier1CloudSafe.avoidShrinkflation),
  };
}

export function countActiveConstraints(vault: PrivateVaultState): number {
  let count =
    vault.tier1CloudSafe.allergies.length + vault.tier1CloudSafe.dietaryRestrictions.length;
  if (vault.tier1CloudSafe.maxBudgetSgd > 0) count += 1;
  if (vault.tier1CloudSafe.preferUnitPrice) count += 1;
  if (vault.tier1CloudSafe.avoidShrinkflation) count += 1;
  if (vault.tier1CloudSafe.preferFreeShipping) count += 1;
  return count;
}
