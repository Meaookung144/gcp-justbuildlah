import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  FileCode2,
  RotateCcw,
  KeyRound,
  MapPin,
  ExternalLink,
  Cpu,
  Lock,
} from 'lucide-react';
import type { UiAp2Receipt } from '../lib/types';
import type { WebMcpAuditEntry } from '../lib/webmcp';

interface ReceiptViewProps {
  receipt: UiAp2Receipt;
  webMcpAuditLog: WebMcpAuditEntry[];
  onResetScenario: () => void;
}

export function ReceiptView({
  receipt,
  webMcpAuditLog,
  onResetScenario,
}: ReceiptViewProps) {
  const [ucpManifest, setUcpManifest] = useState<Record<string, unknown> | null>(null);
  const [ucpError, setUcpError] = useState<string | null>(null);
  const [showUcp, setShowUcp] = useState(false);

  const fetchUcpManifest = () => {
    setUcpError(null);
    return fetch('/.well-known/ucp')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((json) => {
        if (json) setUcpManifest(json as Record<string, unknown>);
      })
      .catch(() => {
        setUcpError('Unable to load /.well-known/ucp preview right now.');
      });
  };

  useEffect(() => {
    let cancelled = false;
    fetch('/.well-known/ucp')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json) setUcpManifest(json as Record<string, unknown>);
      })
      .catch(() => {
        // optional preview on mount
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      className="motion-page mx-auto max-w-4xl space-y-5"
      data-testid="signed-ap2-receipt"
    >
      {/* Hero Confirmation Banner */}
      <div className="overflow-hidden rounded-2xl border border-green-300 bg-white shadow-md">
        <div className="bg-[#137333] px-5 py-5 text-white sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
                <CheckCircle2 className="h-6 w-6 text-green-200" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-green-400/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-green-100">
                  <ShieldCheck className="h-3 w-3" />
                  Signed test checkout record
                </div>
                <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight">
                  Simulation complete · S${receipt.simulatedTotalSgd.toFixed(2)}
                </h2>
              </div>
            </div>

            <div className="text-left font-mono text-xs sm:text-right">
              <div className="text-green-200">Demo reference</div>
              <div className="font-bold text-white">{receipt.orderId}</div>
            </div>
          </div>
        </div>

        {/* Receipt Body */}
        <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
          {/* Left: Order & Cryptographic Proof */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Test checkout · no charge or retailer order
              </h3>
              <p className="mt-1 text-sm font-bold text-slate-900">{receipt.itemTitle}</p>
              <p className="mt-0.5 text-xs text-slate-600">
                Merchant: <strong>{receipt.merchantName}</strong> ({receipt.platform})
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Test method: <span className="font-mono font-semibold text-slate-900">{receipt.paymentMethodSummary}</span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-950 p-3.5 font-mono text-[11px] text-slate-200">
              <div className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-green-300">
                <KeyRound className="h-3.5 w-3.5" />
                Signed AP2 Receipt Envelope
              </div>
              <div className="space-y-1">
                <div>
                  <span className="text-slate-400">receiptId: </span>
                  <span className="text-white">{receipt.receiptId}</span>
                </div>
                <div>
                  <span className="text-slate-400">mandateId: </span>
                  <span className="text-white">{receipt.mandateId}</span>
                </div>
                <div className="break-all">
                  <span className="text-slate-400">itemsHash: </span>
                  <span className="text-blue-200">{receipt.itemsHash}</span>
                </div>
                <div className="break-all">
                  <span className="text-slate-400">receiptHmac: </span>
                  <span className="text-green-300">{receipt.receiptSignature}</span>
                </div>
                <div>
                  <span className="text-slate-400">timestamp: </span>
                  <span className="text-slate-300">{receipt.timestamp}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Local-only SG Delivery + WebMCP Audit Summary */}
          <div className="space-y-4">
            <div className="rounded-xl border border-green-200 bg-green-50/50 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-green-900">
                  <MapPin className="h-3.5 w-3.5 text-green-700" />
                  SG Delivery (Filled Locally)
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 font-mono text-[10px] font-bold text-green-800">
                  <Lock className="h-2.5 w-2.5" />0 PII in Cloud
                </span>
              </div>
              <div className="mt-2 space-y-0.5 text-xs text-slate-700">
                <div className="font-semibold text-slate-900">
                  {receipt.deliverySummaryLocalOnly.recipientName}
                </div>
                <div>
                  {receipt.deliverySummaryLocalOnly.blockStreet},{' '}
                  {receipt.deliverySummaryLocalOnly.unitNumber}
                </div>
                <div className="font-mono">
                  Singapore {receipt.deliverySummaryLocalOnly.postalCodeSg} ·{' '}
                  {receipt.deliverySummaryLocalOnly.mobileSg}
                </div>
                {receipt.deliverySummaryLocalOnly.deliveryNote && (
                  <div className="pt-1 text-[11px] italic text-slate-500">
                    “{receipt.deliverySummaryLocalOnly.deliveryNote}”
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Cpu className="h-3.5 w-3.5 text-blue-700" />
                  WebMCP Audit Trail ({webMcpAuditLog.length} calls)
                </span>
              </div>
              <ul className="space-y-1.5 font-mono text-[11px] text-slate-700">
                {webMcpAuditLog.slice(-4).map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">
                      ✓ {e.jsonRpcMethod} <strong className="text-slate-900">{e.toolName}</strong>
                    </span>
                    <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">
                      {e.durationMs}ms
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom UCP Manifest & Reset Bar */}
        <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/.well-known/ucp"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-blue-800 hover:bg-blue-50"
              >
                <FileCode2 className="h-3.5 w-3.5" />
                /.well-known/ucp
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                data-testid="preview-ucp-btn"
                onClick={() => {
                  const nextOpen = !showUcp;
                  setShowUcp(nextOpen);
                  if (nextOpen && !ucpManifest) {
                    void fetchUcpManifest();
                  }
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                {showUcp ? 'Hide UCP JSON' : 'Preview UCP Manifest'}
              </button>
            </div>

            <button
              type="button"
              onClick={onResetScenario}
              data-testid="reset-scenario-btn"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-blue-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset / Try Another SG Scenario
            </button>
          </div>

          {showUcp && ucpManifest && (
            <pre className="mt-3 max-h-56 overflow-auto rounded-xl bg-slate-950 p-3.5 font-mono text-[11px] text-blue-200">
              {JSON.stringify(ucpManifest, null, 2)}
            </pre>
          )}
          {showUcp && !ucpManifest && ucpError && (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              {ucpError}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
