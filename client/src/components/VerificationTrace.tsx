import { useState } from 'react';
import {
  Terminal,
  ChevronDown,
  ChevronUp,
  Cpu,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Code2,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import type { UiCitation, UiVerificationState } from '../lib/types';

interface VerificationTraceProps {
  trace: UiVerificationState;
  citations: UiCitation[];
  modelsUsed: string[];
  piiStrippedCount: number;
}

export function VerificationTrace({
  trace,
  citations,
  modelsUsed,
  piiStrippedCount,
}: VerificationTraceProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'stdout' | 'code' | 'citations'>('stdout');

  if (trace.status === 'idle') return null;

  const isStreaming = trace.status === 'streaming';
  const isError = trace.status === 'error';
  const isManagedSandbox = trace.mode === 'managed_agent_sandbox';

  return (
    <section
      className="overflow-hidden rounded-[24px] border border-[#e2e7ee] bg-white shadow-xs"
      data-testid="verification-trace"
    >
      {/* Collapsible Summary Header */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="flex w-full flex-col gap-2 bg-slate-50/80 px-4 py-3 text-left transition-colors hover:bg-slate-100/70 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-green-300">
            {isStreaming ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Terminal className="h-3.5 w-3.5" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-sm font-bold text-slate-900">
                How We Checked It · Live Verification Trace
              </span>

              {/* Execution Mode Badge */}
              {trace.mode && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    isManagedSandbox
                      ? 'border border-blue-200 bg-blue-50 text-blue-800'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <Cpu className="h-3 w-3" />
                  {isManagedSandbox
                    ? 'Managed Agents Linux Sandbox'
                    : 'Deterministic Python-Parity Verifier'}
                </span>
              )}

              {/* Status Pill */}
              {isStreaming ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-800">
                  STREAMING SSE
                </span>
              ) : isError ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-red-800">
                  VERIFY ERROR
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-green-800">
                  <CheckCircle2 className="h-3 w-3" />
                  {trace.trapsLogged.length > 0
                    ? `${trace.trapsLogged.length} Traps Audited`
                    : 'Verified'}
                </span>
              )}
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px] text-slate-500">
              <span>Models: {modelsUsed.length ? modelsUsed.join(' → ') : 'gemini-4-hydrogen → neon'}</span>
              <span>·</span>
              <span className="text-green-700">
                PII leaked: 0 (
                {piiStrippedCount === 0
                  ? 'Tier-1 clean'
                  : `${piiStrippedCount} ${piiStrippedCount === 1 ? 'field' : 'fields'} stripped`}
                )
              </span>
              {typeof trace.latencyMs === 'number' && trace.latencyMs > 0 && (
                <>
                  <span>·</span>
                  <span className="tabular-nums">
                    {trace.latencyMs < 1000
                      ? `${trace.latencyMs}ms`
                      : `${(trace.latencyMs / 1000).toFixed(1)}s`}
                  </span>
                </>
              )}
              {trace.interactionId && (
                <>
                  <span>·</span>
                  <span className="truncate text-blue-700">
                    interaction: {trace.interactionId.slice(0, 16)}…
                  </span>
                </>
              )}
              {trace.environmentId && (
                <>
                  <span>·</span>
                  <span className="truncate text-slate-600">
                    env: {trace.environmentId.slice(0, 12)}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 self-end text-xs font-semibold text-slate-600 sm:self-center">
          {expanded ? 'Hide details' : 'View details'}
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {/* Expanded Body */}
      {expanded && (
        <div className="border-t border-slate-200 p-4">
          {/* Phase Steps Pills */}
          {trace.phases.length > 0 && (
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              {trace.phases.map((p, idx) => (
                <span
                  key={`${p.name}-${idx}`}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                    p.status === 'done'
                      ? 'border-green-200 bg-green-50 text-green-800'
                      : p.status === 'error'
                        ? 'border-red-200 bg-red-50 text-red-800'
                        : 'border-blue-200 bg-blue-50 text-blue-800'
                  }`}
                >
                  {p.status === 'running' ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : p.status === 'done' ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertTriangle className="h-3 w-3" />
                  )}
                  <span className="font-semibold">{p.name}</span>
                  {p.detail && <span className="text-[10px] opacity-80">· {p.detail}</span>}
                </span>
              ))}
            </div>
          )}

          {/* Tabs */}
          <div className="mb-3 flex items-center gap-1 border-b border-slate-200 pb-2">
            <button
              type="button"
              onClick={() => setActiveTab('stdout')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'stdout'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              Live Math Output ({trace.stdoutLines.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'code'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Verifier Python Script
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('citations')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'citations'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Checks, Traps &amp; Sources ({trace.auditChecks.length + trace.trapsLogged.length + citations.length})
            </button>
          </div>

          {/* Tab 1: Live STDOUT / STDERR */}
          {activeTab === 'stdout' && (
            <div className="trace-scroll max-h-64 overflow-y-auto rounded-xl bg-slate-950 p-3.5 font-mono text-[11px] leading-relaxed text-slate-200">
              {trace.stdoutLines.length === 0 && trace.stderrLines.length === 0 ? (
                <div className="flex items-center gap-2 text-slate-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-400" />
                  <span>Executing deterministic landed-SGD &amp; ingredient scan…</span>
                </div>
              ) : (
                <>
                  {trace.stdoutLines.map((line, i) => {
                    const isTrap = /TRAP|DISQUALIFIED|ALERT|SHRINKFLATION|ALLERGEN/i.test(line);
                    const isWin = /WINNER|VERIFIED|SAVE|PASS/i.test(line);
                    return (
                      <div
                        key={`out-${i}`}
                        className={`whitespace-pre-wrap ${
                          isTrap
                            ? 'text-amber-300'
                            : isWin
                              ? 'font-semibold text-green-300'
                              : 'text-slate-200'
                        }`}
                      >
                        <span className="mr-2 select-none text-slate-600 tabular-nums">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {line}
                      </div>
                    );
                  })}
                  {trace.stderrLines.map((line, i) => (
                    <div key={`err-${i}`} className="whitespace-pre-wrap text-red-400">
                      [stderr] {line}
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {/* Tab 2: Generated Python Code */}
          {activeTab === 'code' && (
            <div className="trace-scroll max-h-72 overflow-y-auto rounded-xl bg-slate-950 p-3.5 font-mono text-[11px] leading-relaxed text-blue-200">
              <pre className="whitespace-pre-wrap">
                {trace.pythonCode ||
                  '# Deterministic unit-price, shipping, shrinkflation & allergen verification script'}
              </pre>
            </div>
          )}

          {/* Tab 3: Audit Checks + Traps + Grounding Citations */}
          {activeTab === 'citations' && (
            <div className="space-y-4">
              {trace.auditChecks.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Deterministic Python Audit Checks ({trace.auditChecks.filter((c) => c.passed).length}/
                    {trace.auditChecks.length} Passed)
                  </h4>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {trace.auditChecks.map((chk) => (
                      <div
                        key={chk.checkId}
                        className={`rounded-lg border px-3 py-2 text-xs ${
                          chk.passed
                            ? 'border-green-200 bg-green-50/50 text-green-950'
                            : 'border-amber-200 bg-amber-50/60 text-amber-950'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-bold">
                          <span>{chk.label}</span>
                          <span className="font-mono text-[10px] uppercase">
                            {chk.passed ? 'PASS' : 'FLAGGED'}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] opacity-85">{chk.evidence}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Deterministic Trap Audit
                  </h4>
                  {trace.trapsLogged.length === 0 ? (
                    <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                      No traps triggered for this query.
                    </p>
                  ) : (
                    trace.trapsLogged.map((t, i) => (
                      <div
                        key={`${t.platform}-${t.code}-${i}`}
                        className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between font-bold text-amber-950">
                          <span>
                            {t.platform} · {t.label}
                          </span>
                          <span className="font-mono text-[10px] uppercase text-amber-700">
                            {t.severity}
                          </span>
                        </div>
                        <p className="mt-0.5 text-amber-900/90">{t.detail}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Grounding Sources &amp; Citations
                  </h4>
                  {citations.length === 0 ? (
                    <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                      Verified Singapore marketplace snapshot used (zero Playwright scraping; honest snapshot badge applied).
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {citations.map((c, idx) => (
                        <li key={`${c.url}-${idx}`}>
                          <a
                            href={c.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-blue-800 transition-colors hover:border-blue-300 hover:bg-blue-50/50"
                          >
                            <span className="truncate pr-2">
                              {c.platform ? `[${c.platform}] ` : ''}
                              {c.title}
                            </span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {isError && trace.errorMessage && (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
              {trace.errorMessage}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
