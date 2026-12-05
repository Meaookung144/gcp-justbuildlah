import { AlertCircle, Check, ChevronDown, ExternalLink, Loader2 } from 'lucide-react';
import type { UiCitation, UiVerificationState } from '../lib/types';
import { checkCopy, trapTitle } from '../lib/humanize';

type StepState = 'waiting' | 'working' | 'done';

export function ProgressSteps({ searching, checking }: { searching: boolean; checking: boolean }) {
  const steps: Array<{ label: string; state: StepState }> = [
    { label: 'Searching Singapore stores', state: searching ? 'working' : 'done' },
    { label: 'Adding up delivery and fees', state: searching ? 'waiting' : checking ? 'working' : 'done' },
    { label: 'Checking ingredients and pack sizes', state: searching ? 'waiting' : checking ? 'working' : 'done' },
  ];
  return (
    <ol className="space-y-2.5" aria-live="polite">
      {steps.map((step) => (
        <li key={step.label} className={`flex items-center gap-3 text-sm ${step.state === 'waiting' ? 'text-[#9aa0a6]' : 'text-[#1f1f1f]'}`}>
          <span className="flex h-5 w-5 items-center justify-center">
            {step.state === 'working' ? <Loader2 className="h-4 w-4 animate-spin text-[#0b57d0]" />
              : step.state === 'done' ? <Check className="h-4 w-4 text-[#0d652d]" />
              : <span className="h-1.5 w-1.5 rounded-full bg-[#c4c7c5]" />}
          </span>
          {step.label}
        </li>
      ))}
    </ol>
  );
}

interface HowWeCheckedProps {
  trace: UiVerificationState;
  citations: UiCitation[];
  offers: Array<{ platform: string; trapsCaught: Parameters<typeof trapTitle>[0][] }>;
}

export function HowWeChecked({ trace, citations, offers }: HowWeCheckedProps) {
  if (trace.status !== 'done' && trace.status !== 'error') return null;
  const caught = offers.flatMap((o) => o.trapsCaught.map((t) => ({ platform: o.platform, title: trapTitle(t) })));

  return (
    <details className="group rounded-3xl border border-[#e3e3e3] bg-white" data-testid="verification-trace">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-sm font-medium text-[#1f1f1f]">How we checked these offers</span>
          <span className="block text-xs text-[#5f6368]">
            {caught.length > 0 ? `${caught.length} ${caught.length === 1 ? 'catch' : 'catches'} found` : 'No catches found'}
            {citations.length > 0 ? ` · ${citations.length} sources` : ''}
          </span>
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 text-[#444746] transition-transform group-open:rotate-180" />
      </summary>

      <div className="space-y-6 border-t border-[#eef0f3] px-5 py-5">
        {trace.status === 'error' && (
          <p className="flex items-center gap-2 text-sm text-[#a50e0e]"><AlertCircle className="h-4 w-4" /> Some checks couldn’t finish. Prices shown may not include every fee.</p>
        )}

        {trace.auditChecks.length > 0 && (
          <section>
            <h3 className="text-xs font-medium text-[#5f6368]">What we did</h3>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {trace.auditChecks.map((check) => {
                const copy = checkCopy(check);
                return (
                  <li key={check.checkId} className="flex gap-3">
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${check.passed ? 'bg-[#c4eed0] text-[#0d652d]' : 'bg-[#ffe7c2] text-[#8a4b00]'}`}>
                      {check.passed ? <Check className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                    </span>
                    <span>
                      <span className="block text-sm text-[#1f1f1f]">{copy.title}</span>
                      {copy.body && <span className="block text-xs leading-5 text-[#5f6368]">{copy.body}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {caught.length > 0 && (
          <section>
            <h3 className="text-xs font-medium text-[#5f6368]">Catches we found</h3>
            <ul className="mt-3 space-y-2">
              {caught.map((c, i) => (
                <li key={`${c.platform}-${i}`} className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-[#1f1f1f]">{c.title}</span>
                  <span className="shrink-0 text-xs text-[#5f6368]">{c.platform}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <h3 className="text-xs font-medium text-[#5f6368]">Sources</h3>
          {citations.length === 0 ? (
            <p className="mt-2 text-sm text-[#5f6368]">These are example listings for the demo, not live store prices.</p>
          ) : (
            <ul className="mt-2 space-y-1">
              {citations.map((c, i) => (
                <li key={`${c.url}-${i}`}>
                  <a href={c.url} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 text-sm text-[#0b57d0] hover:bg-[#f0f4f9]">
                    <span className="truncate">{c.title}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </details>
  );
}
