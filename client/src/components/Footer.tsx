import { ExternalLink, FileCode2 } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-10 border-t border-[#e8eaed] bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-[#5f6368] sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-display font-semibold text-[#202124]">CartLah</span>
          <span className="inline-flex items-center gap-1.5">
            <img src="/google-g.png" alt="Google" className="h-4 w-4" />
            Built with Gemini
          </span>
          <span>Independent test demo · No purchase or charge</span>
        </div>

        <div className="flex items-center gap-4">
          <details className="relative">
            <summary className="cursor-pointer font-medium text-[#5f6368]">Developer links</summary>
            <div className="absolute bottom-full left-0 z-10 mb-2 flex min-w-36 flex-col gap-3 rounded-xl border border-[#e8eaed] bg-white p-3 shadow-lg sm:left-auto sm:right-0">
              <a
                href="/.well-known/ucp"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-blue-700 hover:text-blue-900 hover:underline"
              >
                <FileCode2 className="h-3.5 w-3.5" />
                /.well-known/ucp
              </a>
              <a
                href="/api/health"
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:underline"
              >
                /api/health
              </a>
            </div>
          </details>
          <a
            href="https://github.com/Meaookung144/gcp-justbuildlah"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-slate-950 hover:underline"
          >
            GitHub
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
