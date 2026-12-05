import { useEffect, useState } from 'react';
import {
  X,
  ShieldCheck,
  Lock,
  Cloud,
  Smartphone,
  Plus,
  RotateCcw,
  Eye,
  Check,
} from 'lucide-react';
import { type PrivateVaultState, buildCloudSafePayload } from '../lib/vault';

interface VaultDrawerProps {
  open: boolean;
  vault: PrivateVaultState;
  hasActiveOffers?: boolean;
  onChange: (next: PrivateVaultState) => void;
  onReset: () => void;
  onClose: () => void;
}

const QUICK_ALLERGENS = ['lactose', 'dairy', "cow's milk", 'milk powder', 'peanuts', 'gluten', 'soy'];
const QUICK_DIETARY = ['lactose-free', 'low-sugar', 'halal-certified', 'plant-based', 'fragrance-free'];

export function VaultDrawer({
  open,
  vault,
  hasActiveOffers = false,
  onChange,
  onReset,
  onClose,
}: VaultDrawerProps) {
  const [newAllergen, setNewAllergen] = useState('');
  const [newDietary, setNewDietary] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const cloudPreview = buildCloudSafePayload(vault);
  const t1 = vault.tier1CloudSafe;
  const t2 = vault.tier2LocalOnly;

  const toggleAllergen = (item: string) => {
    const normalized = item.trim().toLowerCase();
    if (!normalized) return;
    const exists = t1.allergies.some((a) => a.toLowerCase() === normalized);
    const allergies = exists
      ? t1.allergies.filter((a) => a.toLowerCase() !== normalized)
      : [...t1.allergies, normalized];
    onChange({ ...vault, tier1CloudSafe: { ...t1, allergies } });
  };

  const addCustomAllergen = () => {
    const val = newAllergen.trim().toLowerCase();
    if (!val) return;
    if (!t1.allergies.some((a) => a.toLowerCase() === val)) {
      onChange({
        ...vault,
        tier1CloudSafe: { ...t1, allergies: [...t1.allergies, val] },
      });
    }
    setNewAllergen('');
  };

  const toggleDietary = (item: string) => {
    const normalized = item.trim().toLowerCase();
    if (!normalized) return;
    const exists = t1.dietaryRestrictions.some((d) => d.toLowerCase() === normalized);
    const dietaryRestrictions = exists
      ? t1.dietaryRestrictions.filter((d) => d.toLowerCase() !== normalized)
      : [...t1.dietaryRestrictions, normalized];
    onChange({ ...vault, tier1CloudSafe: { ...t1, dietaryRestrictions } });
  };

  const addCustomDietary = () => {
    const val = newDietary.trim().toLowerCase();
    if (!val) return;
    if (!t1.dietaryRestrictions.some((d) => d.toLowerCase() === val)) {
      onChange({
        ...vault,
        tier1CloudSafe: {
          ...t1,
          dietaryRestrictions: [...t1.dietaryRestrictions, val],
        },
      });
    }
    setNewDietary('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Private Preference Vault"
      data-testid="vault-drawer"
    >
      <button
        type="button"
        aria-label="Close vault drawer"
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      <aside className="animate-drawer-in flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 ring-1 ring-blue-200">
              <Lock className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Private Preference Vault
              </h2>
              <p className="text-xs text-slate-500">
                Stored strictly in browser <code className="font-mono text-[11px]">localStorage</code> · Zero account required
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* TIER 1: CLOUD-SAFE CONSTRAINTS */}
          <section className="rounded-xl border border-blue-200/80 bg-blue-50/30 p-4">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <Cloud className="h-4 w-4 text-blue-700" />
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                    Tier 1 · Cloud-Safe Constraints
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">
                  Sent to Gemini 4 &amp; Sandbox Verifier to catch allergens, budget traps &amp; shrinkflation.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-800">
                CLOUD-SAFE
              </span>
            </div>

            {/* Allergies */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-800">
                Allergens to Block Automatically
              </label>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(new Set([...QUICK_ALLERGENS, ...t1.allergies])).map((item) => {
                  const active = t1.allergies.some(
                    (a) => a.toLowerCase() === item.toLowerCase(),
                  );
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleAllergen(item)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'border-red-300 bg-red-50 text-red-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-red-600" />}
                      {item}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAllergen}
                  onChange={(e) => setNewAllergen(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomAllergen())}
                  placeholder="Add custom allergen (e.g. sesame, fragrance)…"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  onClick={addCustomAllergen}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>

            {/* Dietary Restrictions */}
            <div className="mt-4 space-y-2">
              <label className="block text-xs font-semibold text-slate-800">
                Dietary &amp; Product Restrictions
              </label>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(new Set([...QUICK_DIETARY, ...t1.dietaryRestrictions])).map((item) => {
                  const active = t1.dietaryRestrictions.some(
                    (d) => d.toLowerCase() === item.toLowerCase(),
                  );
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleDietary(item)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'border-blue-300 bg-blue-50 text-blue-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-blue-700" />}
                      {item}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newDietary}
                  onChange={(e) => setNewDietary(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomDietary())}
                  placeholder="Add preference (e.g. organic, BPA-free)…"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  onClick={addCustomDietary}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>

            {/* Budget + Max Delivery Days + Optimization Toggles */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="vault-budget"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Max Budget (SGD)
                </label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-slate-500">
                    S$
                  </span>
                  <input
                    id="vault-budget"
                    type="number"
                    min={5}
                    max={2000}
                    step={1}
                    value={t1.maxBudgetSgd}
                    onChange={(e) =>
                      onChange({
                        ...vault,
                        tier1CloudSafe: {
                          ...t1,
                          maxBudgetSgd: Math.min(2000, Math.max(5, Number(e.target.value) || 5)),
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 font-mono text-xs font-semibold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="vault-days"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Max SG Delivery (Days)
                </label>
                <input
                  id="vault-days"
                  type="number"
                  min={1}
                  max={14}
                  value={t1.maxDeliveryDays}
                  onChange={(e) =>
                    onChange({
                      ...vault,
                      tier1CloudSafe: {
                        ...t1,
                        maxDeliveryDays: Math.max(1, Number(e.target.value) || 1),
                      },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="col-span-2 grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={t1.preferUnitPrice}
                    onChange={(e) =>
                      onChange({
                        ...vault,
                        tier1CloudSafe: { ...t1, preferUnitPrice: e.target.checked },
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-500"
                  />
                  Optimize unit price (S$/100g or L)
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={t1.avoidShrinkflation}
                    onChange={(e) =>
                      onChange({
                        ...vault,
                        tier1CloudSafe: { ...t1, avoidShrinkflation: e.target.checked },
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-500"
                  />
                  Flag shrinkflation traps
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={t1.preferFreeShipping}
                    onChange={(e) =>
                      onChange({
                        ...vault,
                        tier1CloudSafe: { ...t1, preferFreeShipping: e.target.checked },
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-500"
                  />
                  Prefer free SG delivery / flag hidden shipping fees
                </label>
              </div>
            </div>
          </section>

          {/* TIER 2: DEVICE-ONLY PII */}
          <section className="rounded-xl border border-green-200 bg-green-50/35 p-4">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-green-700" />
                  <span className="text-xs font-bold uppercase tracking-wider text-green-900">
                    Tier 2 · Device-Only SG PII
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">
                  <strong>NEVER leaves this browser.</strong> Only injected locally into the 6-field merchant checkout via WebMCP after your AP2 sign-off.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-green-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-green-800">
                0 CLOUD
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  value={t2.fullName}
                  onChange={(e) =>
                    onChange({
                      ...vault,
                      tier2LocalOnly: { ...t2, fullName: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  SG Mobile (+65)
                </label>
                <input
                  type="text"
                  value={t2.mobileSg}
                  onChange={(e) =>
                    onChange({
                      ...vault,
                      tier2LocalOnly: { ...t2, mobileSg: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  6-Digit SG Postal Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={t2.postalCodeSg}
                  onChange={(e) =>
                    onChange({
                      ...vault,
                      tier2LocalOnly: {
                        ...t2,
                        postalCodeSg: e.target.value.replace(/\D/g, '').slice(0, 6),
                      },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Block &amp; Street (HDB / Condo / Landed)
                </label>
                <input
                  type="text"
                  value={t2.blockAndStreet}
                  onChange={(e) =>
                    onChange({
                      ...vault,
                      tier2LocalOnly: { ...t2, blockAndStreet: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Unit #
                </label>
                <input
                  type="text"
                  value={t2.unitNumber}
                  onChange={(e) =>
                    onChange({
                      ...vault,
                      tier2LocalOnly: { ...t2, unitNumber: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Email (Local Only)
                </label>
                <input
                  type="email"
                  value={t2.email}
                  onChange={(e) =>
                    onChange({
                      ...vault,
                      tier2LocalOnly: { ...t2, email: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Delivery Note
                </label>
                <input
                  type="text"
                  value={t2.deliveryNote}
                  onChange={(e) =>
                    onChange({
                      ...vault,
                      tier2LocalOnly: { ...t2, deliveryNote: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>
            </div>
          </section>

          {/* LIVE SANITIZED PAYLOAD PREVIEW */}
          <section
            className="rounded-xl border border-slate-200 bg-slate-950 p-3.5 text-slate-100"
            data-testid="sanitized-payload-preview"
          >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-green-300">
                <Eye className="h-3.5 w-3.5" />
                <span>Live Sanitized Cloud Payload Preview</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded bg-green-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-green-300">
                <ShieldCheck className="h-3 w-3" />
                0 PII SENT
              </span>
            </div>
            <p className="mb-2 text-[11px] text-slate-400">
              Exact JSON transmitted to <code className="text-slate-200">POST /api/shop/search</code> &amp; Gemini 4 — zero name, +65 phone, HDB block/unit, postal code, or email:
            </p>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-2.5 font-mono text-[11px] leading-relaxed text-green-200">
              {JSON.stringify({ safePreferences: cloudPreview }, null, 2)}
            </pre>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset SG Defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-700 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-800"
          >
            {hasActiveOffers ? 'Save & Re-Verify Offers' : 'Save & Close Vault'}
          </button>
        </div>
      </aside>
    </div>
  );
}
