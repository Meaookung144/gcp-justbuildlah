import { useEffect, useState } from 'react';
import {
  X,
  FileSignature,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Hash,
  KeyRound,
  AlertOctagon,
  ArrowRight,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import type { UiAp2Mandate, UiTamperRejection } from '../lib/types';

interface AP2MandateModalProps {
  open: boolean;
  mandate: UiAp2Mandate | null;
  tamperRejection: UiTamperRejection | null;
  isTestingTamper: boolean;
  onSimulateTamper: (driftSgd: number) => void;
  onProceedToCheckout: () => void;
  onClose: () => void;
}

function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function AP2MandateModal({
  open,
  mandate,
  tamperRejection,
  isTestingTamper,
  onSimulateTamper,
  onProceedToCheckout,
  onClose,
}: AP2MandateModalProps) {
  const [msLeft, setMsLeft] = useState<number>(5 * 60 * 1000);

  useEffect(() => {
    if (!open || !mandate) return;
    const expiryMs = new Date(mandate.expiresAt).getTime();
    const tick = () => {
      const remaining = Math.max(0, expiryMs - Date.now());
      setMsLeft(remaining);
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [open, mandate]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isTestingTamper) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isTestingTamper, onClose]);

  if (!open || !mandate) return null;

  const isExpired = msLeft <= 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="AP2 Cryptographic Cart Mandate"
      data-testid="ap2-mandate-modal"
    >
      <div className="animate-chat-modal flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-2xl">
        {/* Top Banner */}
        <div className="flex shrink-0 items-start justify-between border-b border-slate-200 bg-[#1a73e8] px-4 py-4 text-white sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/20 text-green-300 ring-1 ring-green-400/30">
              <FileSignature className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-bold tracking-tight">
                  AP2 Cryptographic Cart Mandate
                </h2>
                <span className="hidden rounded-full bg-white/15 px-2 py-0.5 font-mono text-[10px] font-bold text-white sm:inline-flex">
                  {mandate.algorithm || 'HMAC-SHA256'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-blue-100">
                Test checkout simulation · Approved total locked for 5 minutes (no real charge).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close AP2 modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 space-y-4 overflow-y-auto p-4 sm:p-5">
          {/* Locked Merchant + Price + Live 5:00 Countdown */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:col-span-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Locked Merchant &amp; Item
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                  {mandate.platform}
                </span>
                <span className="truncate text-xs font-semibold text-slate-700">
                  {mandate.merchantName}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-900">{mandate.itemTitle}</p>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-green-200 bg-green-50/70 p-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-green-800">
                  Locked SGD Cap
                </div>
                <div className="mt-0.5 font-mono text-2xl font-extrabold text-green-900 tabular-nums">
                  S${mandate.lockedTotalSgd.toFixed(2)}
                </div>
              </div>
              <div
                className={`mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums ${
                  isExpired ? 'text-red-700' : 'text-green-800'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{isExpired ? 'EXPIRED' : `Expires in ${formatCountdown(msLeft)}`}</span>
              </div>
            </div>
          </div>

          <details open className="rounded-2xl border border-[#e2e7ee] bg-[#f8fafd] p-3.5">
            <summary className="cursor-pointer text-sm font-semibold text-[#174ea6]">Security details and price-change test</summary>
          {/* Cryptographic Proofs (Items Hash + HMAC Signature + Nonce) */}
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-950 p-3.5 font-mono text-[11px] text-slate-200">
            <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400">
              <span>AP2 Signed Envelope</span>
              <span className="text-green-300">Single-Use Nonce Protected</span>
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                <span className="inline-flex w-36 shrink-0 items-center gap-1 text-slate-400">
                  <Hash className="h-3 w-3 text-blue-400" />
                  SHA-256 Items Hash
                </span>
                <span className="break-all text-blue-200">{mandate.itemsHash}</span>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                <span className="inline-flex w-36 shrink-0 items-center gap-1 text-slate-400">
                  <KeyRound className="h-3 w-3 text-green-400" />
                  HMAC Signature
                </span>
                <span className="break-all text-green-300">{mandate.signature}</span>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                <span className="inline-flex w-36 shrink-0 items-center gap-1 text-slate-400">
                  <ShieldCheck className="h-3 w-3 text-slate-400" />
                  Mandate ID / Nonce
                </span>
                <span className="break-all text-slate-300">
                  {mandate.mandateId} · {mandate.nonce}
                </span>
              </div>
            </div>
          </div>

          {/* 1-CLICK TAMPER PROOF DEMO BOX */}
          <div className="mt-3 rounded-xl border border-amber-300/90 bg-amber-50/70 p-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-950">
                  <ShieldAlert className="h-4 w-4 text-amber-600" />
                  <span>Live Security Proof: Test Checkout Price-Drift Tamper</span>
                </div>
                <p className="mt-0.5 text-xs text-amber-900/90">
                  Simulate a merchant sneaking <strong>+S$5.00</strong> onto checkout after you approve (S$
                  {mandate.lockedTotalSgd.toFixed(2)} → S${(mandate.lockedTotalSgd + 5).toFixed(2)}). AP2 blocks payment with HTTP 409.
                </p>
              </div>
              <button
                type="button"
                disabled={isTestingTamper}
                onClick={() => onSimulateTamper(5)}
                data-testid="simulate-tamper-btn"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-red-600 bg-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-red-700 active:scale-[0.98] disabled:opacity-60"
              >
                {isTestingTamper ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <AlertOctagon className="h-3.5 w-3.5" />
                )}
                <span>Simulate +S$5.00 Merchant Tamper</span>
              </button>
            </div>

            {/* Dramatic Red HTTP 409 Rejection Audit Card */}
            {tamperRejection && (
              <div
                className="animate-tamper-ring mt-3 rounded-xl border-2 border-red-600 bg-red-950 p-3.5 text-white"
                data-testid="tamper-409-audit-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertOctagon className="h-5 w-5 text-red-400" />
                    <span className="font-display text-sm font-extrabold tracking-tight text-red-200">
                      HTTP {tamperRejection.httpStatus} PAYMENT BLOCKED — Cryptographic Price Drift Detected (+S$
                      {tamperRejection.deltaSgd.toFixed(2)})
                    </span>
                  </div>
                  <span className="rounded bg-red-600 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                    {tamperRejection.verdict}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-lg bg-red-900/50 p-2.5 font-mono text-xs tabular-nums">
                  <div>
                    <div className="text-[10px] text-red-300">AP2 Locked Total</div>
                    <div className="font-bold text-green-300">
                      S${tamperRejection.lockedTotalSgd.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-red-300">Tampered Total</div>
                    <div className="font-bold text-red-300">
                      S${tamperRejection.presentedTotalSgd.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-red-300">Rejected Drift</div>
                    <div className="font-bold text-amber-300">
                      +S${tamperRejection.deltaSgd.toFixed(2)}
                    </div>
                  </div>
                </div>

                <p className="mt-2 font-mono text-[11px] text-red-200">
                  [{tamperRejection.error}] {tamperRejection.reason} · Nonce preserved for legitimate checkout.
                </p>
              </div>
            )}
          </div>
          </details>
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 flex-col-reverse items-stretch justify-between gap-2.5 border-t border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:px-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cancel &amp; Review Offers
          </button>

          <button
            type="button"
            disabled={isExpired}
            onClick={onProceedToCheckout}
            data-testid="confirm-ap2-mandate-btn"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#1a73e8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#174ea6] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <CheckCircle2 className="h-4 w-4 text-green-200" />
            <span>Sign AP2 Mandate &amp; Auto-Fill via WebMCP</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
