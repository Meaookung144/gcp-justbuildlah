import {
  CheckCircle2,
  Circle,
  Loader2,
  AlertTriangle,
  Lock,
  Search,
  Terminal,
  FileSignature,
  Wallet,
} from 'lucide-react';

export type PipelineStageKey = 'vault' | 'search' | 'verify' | 'ap2' | 'checkout';
export type StageVisualState = 'idle' | 'active' | 'done' | 'flagged' | 'error';

export interface PipelineStageState {
  key: PipelineStageKey;
  stepNum: number;
  label: string;
  actor: string;
  status: StageVisualState;
  detail?: string;
  latencyMs?: number;
}

interface PipelineStripProps {
  stages: PipelineStageState[];
  onStageClick?: (key: PipelineStageKey) => void;
}

const STAGE_ICONS: Record<PipelineStageKey, typeof Lock> = {
  vault: Lock,
  search: Search,
  verify: Terminal,
  ap2: FileSignature,
  checkout: Wallet,
};

export function PipelineStrip({ stages, onStageClick }: PipelineStripProps) {
  return (
    <section
      aria-label="CartLah 5-stage verification pipeline"
      className="rounded-[24px] border border-[#e2e7ee] bg-white p-3 shadow-xs sm:p-4"
    >
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Your shopping journey
        </span>
        <span className="hidden font-mono text-[11px] text-slate-400 sm:inline">
          Zero-PII Cloud Boundary → Deterministic Sandbox → AP2 Sign-Off → WebMCP Local Fill
        </span>
      </div>

      <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0">
        {stages.map((stage) => {
          const Icon = STAGE_ICONS[stage.key];
          const isClickable =
            Boolean(onStageClick) && (stage.key === 'vault' || stage.status === 'done');

          const stateStyles: Record<StageVisualState, string> = {
            idle: 'border-[#e8eaed] bg-[#f8fafd] text-slate-500',
            active: 'border-[#1a73e8] bg-[#e8f0fe] text-blue-950 ring-2 ring-blue-500/15',
            done: 'border-[#ceead6] bg-[#e6f4ea] text-slate-900',
            flagged: 'border-amber-300 bg-amber-50/70 text-amber-950',
            error: 'border-red-300 bg-red-50/70 text-red-950',
          };

          return (
            <button
              key={stage.key}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onStageClick?.(stage.key)}
              className={`flex min-h-[104px] min-w-[142px] snap-start flex-col justify-between rounded-2xl border px-3 py-2.5 text-left transition-all sm:min-w-0 ${stateStyles[stage.status]} ${
                isClickable ? 'cursor-pointer hover:border-blue-400' : 'cursor-default'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-4.5 w-4.5 items-center justify-center rounded bg-white/80 font-mono text-[10px] font-bold text-slate-700 shadow-2xs">
                    {stage.stepNum}
                  </span>
                  <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" />
                </div>

                {stage.status === 'active' && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                )}
                {stage.status === 'done' && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                )}
                {stage.status === 'flagged' && (
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                )}
                {stage.status === 'error' && (
                  <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
                )}
                {stage.status === 'idle' && (
                  <Circle className="h-3 w-3 text-slate-300" />
                )}
              </div>

              <div className="mt-1.5">
                <div className="truncate text-xs font-semibold leading-tight text-slate-900">
                  {stage.label}
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-1 font-mono text-[10px] text-slate-500">
                  <span className="truncate">{stage.actor}</span>
                  {typeof stage.latencyMs === 'number' && stage.latencyMs > 0 && (
                    <span className="shrink-0 font-semibold text-green-700 tabular-nums">
                      {stage.latencyMs < 1000
                        ? `${stage.latencyMs}ms`
                        : `${(stage.latencyMs / 1000).toFixed(1)}s`}
                    </span>
                  )}
                </div>
                {stage.detail && (
                  <div className="mt-0.5 truncate text-[10px] font-medium text-slate-600">
                    {stage.detail}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
