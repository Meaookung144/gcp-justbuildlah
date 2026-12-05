import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp, Lightbulb, X } from 'lucide-react';

interface QuestionModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (question: string) => void;
  isBusy: boolean;
  initialQuestion?: string;
}

const EXAMPLE_QUESTIONS = [
  'Which oat milk is cheapest after delivery?',
  'Find a fragrance-free laundry refill',
  'Compare dairy-free protein powder',
];

export function QuestionModal({
  open,
  onClose,
  onSubmit,
  isBusy,
  initialQuestion = '',
}: QuestionModalProps) {
  const [question, setQuestion] = useState(initialQuestion);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setQuestion(initialQuestion);
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const id = window.setTimeout(() => inputRef.current?.focus(), 0);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
      }
      if (event.key !== 'Tab') return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), textarea:not([disabled])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(id);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [open, initialQuestion]);

  if (!open) return null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || isBusy) return;
    onSubmit(trimmed);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[#202124]/35 sm:items-center sm:p-5" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="question-modal-title"
        className="animate-chat-modal max-h-[calc(100dvh-1rem)] w-full max-w-xl overflow-y-auto rounded-t-[28px] border border-[#e3e7ee] bg-white p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] shadow-[0_20px_70px_rgba(32,33,36,.18)] sm:rounded-[28px] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#5f6368]">Ask CartLah</p>
            <h2 id="question-modal-title" className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#202124]">
              What would you like to find?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5f6368]">
              Ask in your own words. We’ll compare the full cost and check your preferences.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close question" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#5f6368] hover:bg-[#f1f3f4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a73e8]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submit} className="mt-6">
          <div className="rounded-[22px] border border-[#dadce0] bg-[#f8fafd] p-3 focus-within:border-[#1a73e8] focus-within:ring-2 focus-within:ring-[#1a73e8]/15">
            <textarea
              ref={inputRef}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              rows={3}
              maxLength={500}
              placeholder="e.g. Find lactose-free oat milk under S$35"
              aria-label="Your shopping question"
              className="w-full resize-none bg-transparent px-1 py-1 text-base leading-relaxed text-[#202124] outline-none placeholder:text-[#80868b]"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="px-1 text-xs text-[#80868b]">Enter to ask · Shift+Enter for a new line</span>
              <button type="submit" disabled={!question.trim() || isBusy} aria-label="Ask question" className="flex h-11 w-11 min-w-11 items-center justify-center rounded-full bg-[#1a73e8] text-white transition-transform hover:scale-105 hover:bg-[#1765c1] active:scale-95 disabled:cursor-not-allowed disabled:bg-[#dadce0] disabled:text-[#5f6368] disabled:hover:scale-100">
                <ArrowUp className="h-5 w-5" />
              </button>
            </div>
          </div>
        </form>

        <div className="mt-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5f6368]">
            <Lightbulb className="h-4 w-4" /> Try a question
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {EXAMPLE_QUESTIONS.map((example) => (
              <button key={example} type="button" onClick={() => { setQuestion(example); inputRef.current?.focus(); }} className="rounded-full border border-[#dadce0] px-3 py-2 text-left text-xs text-[#3c4043] hover:border-[#a8c7fa] hover:bg-[#f1f6ff]">
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
