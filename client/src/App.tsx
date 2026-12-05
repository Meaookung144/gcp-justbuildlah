import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import type { SafePreferences, VerificationEvent } from '@shared/types';
import { Navbar } from './components/Navbar';
import { PipelineStrip, type PipelineStageState } from './components/PipelineStrip';
import { ActionDeck, DEFAULT_SG_SCENARIOS } from './components/ActionDeck';
import { QuestionModal } from './components/QuestionModal';
import { VaultDrawer } from './components/VaultDrawer';
import { HistorySidebar } from './components/HistorySidebar';
import { ComparisonMatrix } from './components/ComparisonMatrix';
import { VerificationTrace } from './components/VerificationTrace';
import { AP2MandateModal } from './components/AP2MandateModal';
import { WebMcpCheckoutStage } from './components/WebMcpCheckoutStage';
import { ReceiptView } from './components/ReceiptView';
import { Footer } from './components/Footer';
import {
  type PrivateVaultState,
  buildCloudSafePayload,
  countActiveConstraints,
  loadVaultFromStorage,
  resetVaultStorage,
  saveVaultToStorage,
} from './lib/vault';
import {
  type UiAp2Mandate,
  type UiAp2Receipt,
  type UiProductOffer,
  type UiScenarioPreset,
  type UiSearchResponse,
  type UiTamperRejection,
  type UiVerificationState,
} from './lib/types';
import {
  completeAp2Checkout,
  mapOfferToUi,
  requestAp2Mandate,
  searchShopOffers,
  streamShopVerification,
} from './lib/api';
import {
  type GooglePayTokenPayload,
  createIncognitoTestWalletToken,
} from './lib/gpay';
import {
  type SgCheckoutFormFields,
  type WebMcpAuditEntry,
  detectWebMcpMode,
} from './lib/webmcp';
import { listChatHistory, loadChatHistory, saveChatHistory, type HistoryItem } from './lib/history';

type ActiveView = 'discover' | 'checkout' | 'receipt';

const INITIAL_TRACE: UiVerificationState = {
  status: 'idle',
  phases: [],
  pythonCode: '',
  stdoutLines: [],
  stderrLines: [],
  trapsLogged: [],
  auditChecks: [],
};

export default function App() {
  // Stage 1: Private Preference Vault (localStorage only)
  const [vault, setVault] = useState<PrivateVaultState>(() => loadVaultFromStorage());
  const [vaultOpen, setVaultOpen] = useState(false);
  const [questionOpen, setQuestionOpen] = useState(false);
  const [questionDraft, setQuestionDraft] = useState('');

  // Scenarios + Query state
  const [scenarios, setScenarios] = useState<UiScenarioPreset[]>(DEFAULT_SG_SCENARIOS);
  const [activeScenarioId, setActiveScenarioId] = useState<string | undefined>(undefined);
  const [query, setQuery] = useState('');

  // Stage 2: Search state
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<UiSearchResponse | null>(null);
  const [offers, setOffers] = useState<UiProductOffer[]>([]);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Stage 3: Verification SSE Trace
  const [trace, setTrace] = useState<UiVerificationState>(INITIAL_TRACE);

  // Stage 4: AP2 Cryptographic Mandate Modal + Tamper Demo
  const [selectedOffer, setSelectedOffer] = useState<UiProductOffer | null>(null);
  const [creatingMandateOfferId, setCreatingMandateOfferId] = useState<string | null>(null);
  const [mandate, setMandate] = useState<UiAp2Mandate | null>(null);
  const [ap2ModalOpen, setAp2ModalOpen] = useState(false);
  const [isTestingTamper, setIsTestingTamper] = useState(false);
  const [tamperRejection, setTamperRejection] = useState<UiTamperRejection | null>(null);

  // Stage 5: WebMCP Auto-Fill + Google Pay TEST + Receipt
  const [activeView, setActiveView] = useState<ActiveView>('discover');
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [receipt, setReceipt] = useState<UiAp2Receipt | null>(null);
  const [finalAuditLog, setFinalAuditLog] = useState<WebMcpAuditEntry[]>([]);

  // Abort controller & generation counters for in-flight search/verify SSE & mandate requests
  const runAbortRef = useRef<AbortController | null>(null);
  const searchRunIdRef = useRef(0);
  const mandateReqIdRef = useRef(0);
  const historyIdRef = useRef<string | null>(null);
  const savedVerificationRef = useRef<string | null>(null);
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const refreshHistory = async () => {
    try {
      setHistoryItems(await listChatHistory());
      setHistoryError(null);
    } catch (error) {
      setHistoryError(error instanceof Error ? error.message : 'Could not load chat history.');
    }
  };

  useEffect(() => { void refreshHistory(); }, []);

  useEffect(() => {
    if (!historyIdRef.current || !searchResult || trace.status !== 'done' ||
      savedVerificationRef.current === trace.verificationId) return;
    savedVerificationRef.current = trace.verificationId ?? historyIdRef.current;
    void saveChatHistory(historyIdRef.current, searchResult.query, searchResult.scenarioId,
      { searchResult, offers, trace }).then(refreshHistory).catch((error: unknown) => {
        setHistoryError(error instanceof Error ? error.message : 'Could not save chat history.');
    });
  }, [searchResult, offers, trace]);

  useEffect(() => {
    return () => {
      runAbortRef.current?.abort();
    };
  }, []);

  const lastVerifiedPrefsJsonRef = useRef<string>(JSON.stringify(buildCloudSafePayload(vault)));

  const handleVaultChange = (next: PrivateVaultState) => {
    const saved = saveVaultToStorage(next);
    setVault(saved);
  };

  const handleVaultReset = () => {
    setVault(resetVaultStorage());
  };

  // Re-runs deterministic SSE verification on currently displayed offers when Tier-1 Vault constraints change
  const reverifyExistingOffers = async (nextSafePrefs: SafePreferences) => {
    if (offers.length === 0 || searchLoading) return;
    runAbortRef.current?.abort();
    const controller = new AbortController();
    runAbortRef.current = controller;
    const currentRunId = ++searchRunIdRef.current;
    lastVerifiedPrefsJsonRef.current = JSON.stringify(nextSafePrefs);

    const isStale = () => controller.signal.aborted || searchRunIdRef.current !== currentRunId;
    setTrace({
      ...INITIAL_TRACE,
      status: 'streaming',
      phases: [
        {
          name: 'sanitize',
          status: 'running',
          detail: 'Re-checking updated Vault rules (0 PII)',
          timestamp: new Date().toISOString(),
        },
      ],
    });

    try {
      await streamShopVerification(
        {
          searchId: searchResult?.runId,
          query,
          scenarioId: searchResult?.scenarioId ?? activeScenarioId,
          offers,
          safePreferences: nextSafePrefs,
        },
        (evt: VerificationEvent) => {
          if (isStale()) return;
          handleVerificationEvent(evt);
        },
        controller.signal,
      );
      if (!isStale()) {
        setTrace((prev) => (prev.status === 'streaming' ? { ...prev, status: 'done' } : prev));
      }
    } catch (err) {
      if (isStale()) return;
      const msg = err instanceof Error ? err.message : 'Re-verification failed';
      setErrorBanner(msg);
      setTrace((prev) =>
        prev.status === 'streaming' ? { ...prev, status: 'error', errorMessage: msg } : prev,
      );
    }
  };

  const handleCloseVault = () => {
    setVaultOpen(false);
    const currentSafePrefs = buildCloudSafePayload(vault);
    const serialized = JSON.stringify(currentSafePrefs);
    if (offers.length > 0 && !searchLoading && serialized !== lastVerifiedPrefsJsonRef.current) {
      void reverifyExistingOffers(currentSafePrefs);
    }
  };

  // Executes Stage 2 (Search) -> Stage 3 (SSE Verify) immediately
  const runSearchAndVerify = async (
    targetQuery: string,
    scenarioId?: string,
    overrideSafePrefs?: SafePreferences,
  ) => {
    runAbortRef.current?.abort();
    const controller = new AbortController();
    runAbortRef.current = controller;
    const currentRunId = ++searchRunIdRef.current;
    const historyId = crypto.randomUUID();
    historyIdRef.current = historyId;
    setActiveHistoryId(historyIdRef.current);
    savedVerificationRef.current = null;
    mandateReqIdRef.current += 1;

    setActiveView('discover');
    setErrorBanner(null);
    setQuery(targetQuery);
    setActiveScenarioId(scenarioId);
    setSearchLoading(true);
    setOffers([]);
    setSearchResult(null);
    setTrace(INITIAL_TRACE);
    setSelectedOffer(null);
    setCreatingMandateOfferId(null);
    setMandate(null);
    setAp2ModalOpen(false);
    setTamperRejection(null);
    setReceipt(null);
    setFinalAuditLog([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const safePreferences = overrideSafePrefs ?? buildCloudSafePayload(vault);
    lastVerifiedPrefsJsonRef.current = JSON.stringify(safePreferences);
    const isStale = () => controller.signal.aborted || searchRunIdRef.current !== currentRunId;

    try {
      // STAGE 2: Gemini 4 Grounded / Bot-Proof SG Discovery
      const searchRes = await searchShopOffers(
        targetQuery,
        safePreferences,
        scenarioId,
        controller.signal,
      );

      if (isStale()) return;

      setSearchResult(searchRes);
      setQuery(searchRes.query);
      setOffers(searchRes.offers);
      void saveChatHistory(historyId, searchRes.query, searchRes.scenarioId,
        { searchResult: searchRes, offers: searchRes.offers, trace: INITIAL_TRACE })
        .then(refreshHistory).catch((error: unknown) => {
          setHistoryError(error instanceof Error ? error.message : 'Could not save chat history.');
        });
      if (searchRes.scenarios && searchRes.scenarios.length > 0) {
        setScenarios(searchRes.scenarios);
      }
      setSearchLoading(false);

      if (searchRes.offers.length === 0) {
        setTrace({ ...INITIAL_TRACE, status: 'idle' });
        return;
      }

      // STAGE 3: Live Streaming SSE Sandbox Verification
      setTrace({
        ...INITIAL_TRACE,
        status: 'streaming',
        phases: [
          {
            name: 'sanitize',
            status: 'running',
            detail: 'Checking 0-PII boundary',
            timestamp: new Date().toISOString(),
          },
        ],
      });

      await streamShopVerification(
        {
          searchId: searchRes.runId,
          query: searchRes.query,
          scenarioId: searchRes.scenarioId ?? scenarioId,
          offers: searchRes.offers,
          safePreferences,
        },
        (evt: VerificationEvent) => {
          if (isStale()) return;
          handleVerificationEvent(evt);
        },
        controller.signal,
      );

      if (isStale()) return;

      setTrace((prev) =>
        prev.status === 'streaming' ? { ...prev, status: 'done' } : prev,
      );
    } catch (err) {
      if (isStale()) return;
      const msg = err instanceof Error ? err.message : 'Unexpected network error';
      setSearchLoading(false);
      setErrorBanner(msg);
      setTrace((prev) =>
        prev.status === 'streaming'
          ? { ...prev, status: 'error', errorMessage: msg }
          : prev,
      );
    }
  };

  const handleVerificationEvent = (evt: VerificationEvent) => {
    if (
      evt.type === 'result' &&
      evt.result &&
      Array.isArray(evt.result.verifiedOffers) &&
      evt.result.verifiedOffers.length > 0
    ) {
      setOffers(evt.result.verifiedOffers.map(mapOfferToUi));
    }

    setTrace((prev) => {
      const next: UiVerificationState = {
        ...prev,
        mode: evt.mode ?? prev.mode,
        interactionId: evt.interactionId ?? prev.interactionId,
        environmentId: evt.environmentId ?? prev.environmentId,
      };

      switch (evt.type) {
        case 'phase': {
          const name = evt.title || evt.phase || 'step';
          const updatedPhases = prev.phases.map((p) =>
            p.status === 'running' ? { ...p, status: 'done' as const } : p,
          );
          const alreadyExists = updatedPhases.some((p) => p.name === name);
          next.phases = alreadyExists
            ? updatedPhases.map((p) =>
                p.name === name
                  ? { ...p, status: 'running' as const, detail: evt.message ?? p.detail }
                  : p,
              )
            : [
                ...updatedPhases,
                {
                  name,
                  status: 'running',
                  detail: evt.message,
                  timestamp: evt.timestamp,
                },
              ];
          return next;
        }
        case 'code': {
          next.pythonCode = evt.code ?? prev.pythonCode;
          return next;
        }
        case 'stdout': {
          if (evt.line) {
            next.stdoutLines = [...prev.stdoutLines, evt.line];
          }
          return next;
        }
        case 'stderr': {
          if (evt.line) {
            next.stderrLines = [...prev.stderrLines, evt.line];
          }
          return next;
        }
        case 'trap': {
          if (evt.trap) {
            next.trapsLogged = [
              ...prev.trapsLogged,
              {
                platform: evt.platform ?? 'SG Marketplace',
                code: evt.trap.type,
                label: evt.trap.badge,
                severity:
                  evt.trap.severity === 'critical'
                    ? 'critical'
                    : evt.trap.severity === 'high'
                      ? 'warning'
                      : 'info',
                detail: evt.trap.detail,
              },
            ];
          }
          return next;
        }
        case 'result': {
          if (evt.result) {
            const res = evt.result;
            next.status = 'done';
            next.verificationId = res.verificationId;
            next.mode = res.mode;
            next.agentModel = res.agentModel;
            next.interactionId = res.interactionId ?? next.interactionId;
            next.environmentId = res.environmentId ?? next.environmentId;
            next.winnerOfferId = res.winnerOfferId;
            next.winnerReasoning = res.savingsExplanation;
            next.totalSavingsSgd = res.savingsVsCheapestHeadlineSgd;
            next.auditChecks = res.pythonAuditChecks ?? [];
            next.latencyMs = res.latencyMs;
            next.phases = prev.phases.map((p) => ({ ...p, status: 'done' as const }));
          }
          return next;
        }
        case 'done': {
          next.status = 'done';
          next.phases = prev.phases.map((p) => ({ ...p, status: 'done' as const }));
          return next;
        }
        default:
          return next;
      }
    });
  };

  // Stage 4: Create Cryptographic AP2 Mandate and open sign-off modal
  const handleApproveOffer = async (offer: UiProductOffer) => {
    const reqId = ++mandateReqIdRef.current;
    setErrorBanner(null);
    setTamperRejection(null);
    setSelectedOffer(offer);
    setCreatingMandateOfferId(offer.id);

    try {
      const signedMandate = await requestAp2Mandate(offer, trace.verificationId);
      if (mandateReqIdRef.current !== reqId) return;
      setMandate(signedMandate);
      setAp2ModalOpen(true);
    } catch (err) {
      if (mandateReqIdRef.current !== reqId) return;
      setErrorBanner(err instanceof Error ? err.message : 'Failed to create AP2 Mandate');
    } finally {
      if (mandateReqIdRef.current === reqId) {
        setCreatingMandateOfferId(null);
      }
    }
  };

  // 1-Click +S$5.00 Tamper Proof inside AP2 Modal
  const handleSimulateTamper = async (driftSgd: number) => {
    if (!mandate) return;
    setIsTestingTamper(true);
    setTamperRejection(null);

    try {
      const tamperedTotal = Number((mandate.lockedTotalSgd + driftSgd).toFixed(2));
      const fakeToken = createIncognitoTestWalletToken(tamperedTotal);
      const outcome = await completeAp2Checkout({
        mandate,
        presentedTotalSgd: tamperedTotal,
        payment: fakeToken,
        webMcpMode: detectWebMcpMode(),
        webMcpAuditLog: [],
        deliveryFields: {
          recipientName: vault.tier2LocalOnly.fullName,
          mobileSg: vault.tier2LocalOnly.mobileSg,
          blockStreet: vault.tier2LocalOnly.blockAndStreet,
          unitNumber: vault.tier2LocalOnly.unitNumber,
          postalCodeSg: vault.tier2LocalOnly.postalCodeSg,
          deliveryNote: vault.tier2LocalOnly.deliveryNote,
        },
      });

      if (!outcome.ok) {
        setTamperRejection(outcome.tamper);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Tamper simulation error');
    } finally {
      setIsTestingTamper(false);
    }
  };

  // Proceed from AP2 Modal into Stage 5 Split-Screen WebMCP + Google Pay TEST
  const handleProceedToCheckout = () => {
    setAp2ModalOpen(false);
    setTamperRejection(null);
    setActiveView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Stage 5: Final Payment Completion -> Signed AP2 Receipt (or HTTP 409 if tamper toggle armed)
  const handleCompletePayment = async (
    paymentToken: GooglePayTokenPayload,
    presentedTotalSgd: number,
    auditLog: WebMcpAuditEntry[],
    deliveryFields: SgCheckoutFormFields,
  ) => {
    if (!mandate) return;
    setIsSubmittingPayment(true);
    setTamperRejection(null);
    setErrorBanner(null);

    try {
      const outcome = await completeAp2Checkout({
        mandate,
        presentedTotalSgd,
        payment: paymentToken,
        webMcpMode: detectWebMcpMode(),
        webMcpAuditLog: auditLog,
        deliveryFields,
      });

      if (!outcome.ok) {
        setTamperRejection(outcome.tamper);
        return;
      }

      setFinalAuditLog(auditLog);
      setReceipt(outcome.receipt);
      setActiveView('receipt');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Payment authorization error');
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  const handleResetHome = () => {
    runAbortRef.current?.abort();
    searchRunIdRef.current += 1;
    mandateReqIdRef.current += 1;
    setActiveView('discover');
    setSearchLoading(false);
    setSearchResult(null);
    setOffers([]);
    setTrace(INITIAL_TRACE);
    setSelectedOffer(null);
    setCreatingMandateOfferId(null);
    setMandate(null);
    setAp2ModalOpen(false);
    setTamperRejection(null);
    setReceipt(null);
    setFinalAuditLog([]);
    setActiveScenarioId(undefined);
    setQuery('');
    setQuestionOpen(false);
    setQuestionDraft('');
    setErrorBanner(null);
    historyIdRef.current = null;
    setActiveHistoryId(historyIdRef.current);
    savedVerificationRef.current = null;
  };

  const handleOpenHistory = async (id: string) => {
    try {
      const item = await loadChatHistory(id);
      handleResetHome();
      historyIdRef.current = item.id;
      setActiveHistoryId(historyIdRef.current);
      savedVerificationRef.current = item.snapshot.trace.verificationId ?? item.id;
      setQuery(item.query);
      setActiveScenarioId(item.scenarioId);
      setSearchResult(item.snapshot.searchResult);
      setOffers(item.snapshot.offers);
      setTrace(item.snapshot.trace);
      setHistoryOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setHistoryError(error instanceof Error ? error.message : 'Could not open chat history.');
    }
  };

  const handleRunScenario = (scenario: UiScenarioPreset) => {
    if (scenario.defaultSafePreferences) {
      const syncedVault = saveVaultToStorage({
        ...vault,
        tier1CloudSafe: { ...scenario.defaultSafePreferences },
      });
      setVault(syncedVault);
    }
    void runSearchAndVerify(scenario.query, scenario.id, scenario.defaultSafePreferences);
  };

  // Compute live 5-Stage Pipeline Strip states
  const pipelineStages: PipelineStageState[] = useMemo(() => {
    const searchDone = Boolean(searchResult) && !searchLoading;
    const zeroSearchOffers = searchDone && (searchResult?.offers.length ?? 0) === 0;
    const verifyDone = trace.status === 'done';
    const verifyActive = trace.status === 'streaming';
    const ap2Done = activeView === 'checkout' || activeView === 'receipt';
    const ap2Active = ap2ModalOpen || Boolean(creatingMandateOfferId);
    const checkoutDone = activeView === 'receipt';
    const checkoutActive = activeView === 'checkout';

    return [
      {
        key: 'vault',
        stepNum: 1,
        label: 'Private Vault',
        actor: 'localStorage · 0 PII',
        status: 'done',
        detail: `${vault.tier1CloudSafe.allergies.length} allergens · ≤S$${vault.tier1CloudSafe.maxBudgetSgd}`,
      },
      {
        key: 'search',
        stepNum: 2,
        label: 'Gemini 4 Search',
        actor: searchResult?.modelsUsed?.[0] ?? 'hydrogen + neon',
        status: searchLoading
          ? 'active'
          : zeroSearchOffers
            ? 'flagged'
            : searchDone
              ? 'done'
              : 'idle',
        latencyMs: searchResult?.latencyMs,
        detail: searchDone
          ? zeroSearchOffers
            ? '0 grounded offers'
            : searchResult?.dataSource === 'live_grounded'
              ? `Live Grounded (${searchResult.offers.length} SG)`
              : 'Sample Scenario Data'
          : '4 SG marketplaces',
      },
      {
        key: 'verify',
        stepNum: 3,
        label: 'Sandbox Verifier',
        actor:
          trace.mode === 'managed_agent_sandbox'
            ? 'Managed Agents'
            : 'Python Verifier',
        status:
          trace.status === 'error'
            ? 'error'
            : verifyActive
              ? 'active'
              : verifyDone
                ? 'done'
                : 'idle',
        latencyMs: trace.latencyMs,
        detail: verifyDone
          ? `${trace.trapsLogged.length} traps caught`
          : verifyActive
            ? 'Streaming SSE…'
            : zeroSearchOffers
              ? 'Skipped (0 offers)'
              : 'Unit & allergen math',
      },
      {
        key: 'ap2',
        stepNum: 4,
        label: 'AP2 Sign-Off',
        actor: 'HMAC-SHA256',
        status: tamperRejection && ap2ModalOpen
          ? 'flagged'
          : ap2Active
            ? 'active'
            : ap2Done
              ? 'done'
              : 'idle',
        detail: mandate
          ? `Locked S$${mandate.lockedTotalSgd.toFixed(2)}`
          : '5-min price cap',
      },
      {
        key: 'checkout',
        stepNum: 5,
        label: 'WebMCP + GPay',
        actor: 'SGD TEST Wallet',
        status: checkoutDone ? 'done' : checkoutActive ? 'active' : 'idle',
        detail: receipt
          ? `Receipt ${receipt.receiptId.slice(-6)}`
          : checkoutActive
            ? '6-field local fill'
            : 'Zero-PII checkout',
      },
    ];
  }, [
    vault,
    searchResult,
    searchLoading,
    trace,
    activeView,
    ap2ModalOpen,
    creatingMandateOfferId,
    tamperRejection,
    mandate,
    receipt,
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        activeView={activeView}
        activeConstraintsCount={countActiveConstraints(vault)}
        historyOpen={historyOpen}
        historyCount={historyItems.length}
        onToggleHistory={() => {
          setHistoryOpen((prev) => !prev);
          if (!historyOpen) void refreshHistory();
        }}
        onOpenVault={() => setVaultOpen(true)}
        onResetHome={handleResetHome}
      />

      <div className="flex flex-1">
      <HistorySidebar
        items={historyItems}
        error={historyError}
        activeId={activeHistoryId}
        mobileOpen={historyOpen}
        onCloseMobile={() => setHistoryOpen(false)}
        onSelect={(id) => void handleOpenHistory(id)}
        onNewChat={handleResetHome}
      />
      <div className="flex min-w-0 flex-1 flex-col">
      <main className={`mx-auto flex w-full max-w-6xl flex-1 flex-col px-3 pt-4 sm:px-6 sm:pt-7 ${activeView === 'discover' ? 'min-h-[calc(100dvh-4rem)] pb-[calc(env(safe-area-inset-bottom)+0.75rem)]' : 'pb-10'}`}>
        {errorBanner && (
          <div role="alert" className="mx-auto mb-5 flex w-full max-w-3xl flex-col items-start justify-between gap-3 rounded-2xl border border-[#f6d5d1] bg-[#fff8f7] px-4 py-3 text-sm text-[#9d2920] sm:flex-row sm:items-center">
            <div className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 shrink-0" /><span>{errorBanner}</span></div>
            <button type="button" onClick={() => {
              if (query || activeScenarioId) void runSearchAndVerify(query, activeScenarioId);
              else setErrorBanner(null);
            }} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-medium hover:bg-[#fce8e6]">
              <RefreshCw className="h-3.5 w-3.5" />{query || activeScenarioId ? 'Retry' : 'Dismiss'}
            </button>
          </div>
        )}

        {activeView === 'discover' && (
          <>
            {!query ? (
              <ActionDeck
                scenarios={scenarios}
                activeScenarioId={activeScenarioId}
                query={query}
                isBusy={searchLoading || trace.status === 'streaming'}
                vault={vault}
                onRunScenario={handleRunScenario}
                onRunCustomQuery={(question) => void runSearchAndVerify(question)}
                onOpenVault={() => setVaultOpen(true)}
                onOpenQuestion={(draft) => { setQuestionDraft(draft); setQuestionOpen(true); }}
              />
            ) : (
              <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-7">
                <div className="animate-chat-reveal flex flex-col items-end gap-1.5">
                  <div className="max-w-[88%] rounded-[24px] bg-[#e8f0fe] px-5 py-3.5 text-sm leading-6 text-[#202124] sm:max-w-[72%] sm:text-base">
                    {query}
                  </div>
                  {(searchResult?.piiStrippedCount ?? 0) > 0 && (
                    <span
                      data-testid="pii-redacted-pill"
                      className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 font-mono text-[11px] font-semibold text-green-800"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
                      Zero-PII Guard stripped {searchResult?.piiStrippedCount} personal detail(s) before calling Gemini
                    </span>
                  )}
                </div>
                <section aria-label="CartLah response" className="animate-chat-reveal w-full" style={{ animationDelay: '70ms' }}>
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef3fd]">
                      <img src="/gemini-mark.svg" alt="" className="h-6 w-6" />
                    </div>
                    <div>
                      <h1 className="font-display text-sm font-semibold text-[#202124]">CartLah</h1>
                      <p aria-live="polite" className="text-xs text-[#6d747c]">
                        {searchLoading ? 'Finding offers…' : trace.status === 'streaming' ? 'Running Managed Agents Python audit…' : 'Verified Singapore shopping comparison'}
                      </p>
                    </div>
                    {(searchLoading || trace.status === 'streaming') && <Sparkles className="ml-auto h-4 w-4 animate-pulse text-[#1a73e8]" />}
                  </div>
                  <div className="space-y-5 pl-0 sm:pl-12">
                    <p className="max-w-3xl text-sm leading-7 text-[#3c4043] sm:text-base">
                      {searchLoading
                        ? 'I’m comparing the full cost and checking the details that matter to you.'
                        : searchResult?.summaryNote || (offers.length ? 'Here are the options I found, with the final cost and important checks.' : 'I could not find a matching offer. Try a more specific product name.')}
                    </p>
                    <PipelineStrip
                      stages={pipelineStages}
                      onStageClick={(key) => {
                        if (key === 'vault') setVaultOpen(true);
                      }}
                    />
                    <ComparisonMatrix
                      offers={offers}
                      loading={searchLoading}
                      verifying={trace.status === 'streaming'}
                      winnerOfferId={trace.winnerOfferId}
                      totalSavingsSgd={trace.totalSavingsSgd}
                      winnerReasoning={trace.winnerReasoning}
                      onApproveOffer={(offer) => void handleApproveOffer(offer)}
                      creatingMandateOfferId={creatingMandateOfferId}
                    />
                    {!searchLoading && searchResult && offers.length === 0 && (
                      <div role="status" className="rounded-2xl bg-[#fff8e1] p-4 text-sm text-[#5f4700]">
                        No sourced offers found. Try a more specific product name or one of the examples.
                      </div>
                    )}
                    {(searchResult || trace.status !== 'idle') && (
                      <VerificationTrace
                        trace={trace}
                        citations={searchResult?.citations ?? []}
                        modelsUsed={searchResult?.modelsUsed ?? []}
                        piiStrippedCount={searchResult?.piiStrippedCount ?? 0}
                      />
                    )}
                  </div>
                </section>
                <div className="sticky bottom-0 z-20 mt-auto -mx-3 bg-gradient-to-t from-[#f8fafd] via-[#f8fafd] to-transparent px-3 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-6 sm:mx-0 sm:px-0">
                  <ActionDeck
                    scenarios={scenarios}
                    activeScenarioId={activeScenarioId}
                    query={query}
                    isBusy={searchLoading || trace.status === 'streaming'}
                    vault={vault}
                    onRunScenario={handleRunScenario}
                    onRunCustomQuery={(question) => void runSearchAndVerify(question)}
                    onOpenVault={() => setVaultOpen(true)}
                    onOpenQuestion={(draft) => { setQuestionDraft(draft); setQuestionOpen(true); }}
                  />
                </div>
              </div>
            )}
          </>
        )}

        {activeView !== 'discover' && (
          <details className="mx-auto mb-5 w-full max-w-5xl rounded-2xl border border-[#e4e8ef] bg-white px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium text-[#3567b7]">View your progress</summary>
            <div className="mt-4"><PipelineStrip stages={pipelineStages} onStageClick={(key) => {
              if (key === 'vault') setVaultOpen(true);
              if (key === 'search' || key === 'verify') setActiveView('discover');
            }} /></div>
          </details>
        )}
        {activeView === 'checkout' && selectedOffer && mandate && (
          <WebMcpCheckoutStage
            offer={selectedOffer}
            mandate={mandate}
            vault={vault}
            isSubmittingPayment={isSubmittingPayment}
            tamperRejection={tamperRejection}
            onCompletePayment={(payment, presentedTotalSgd, auditLog, fields) =>
              void handleCompletePayment(payment, presentedTotalSgd, auditLog, fields)
            }
            onClearTamper={() => setTamperRejection(null)}
            onBackToMatrix={() => {
              setTamperRejection(null);
              setActiveView('discover');
            }}
          />
        )}
        {activeView === 'receipt' && receipt && (
          <ReceiptView receipt={receipt} webMcpAuditLog={finalAuditLog} onResetScenario={handleResetHome} />
        )}
      </main>

      <Footer />
      </div>
      </div>

      {/* Private Preference Vault Drawer */}
      <VaultDrawer
        open={vaultOpen}
        vault={vault}
        hasActiveOffers={offers.length > 0 && !searchLoading}
        onChange={handleVaultChange}
        onReset={handleVaultReset}
        onClose={handleCloseVault}
      />

      <QuestionModal
        open={questionOpen}
        onClose={() => setQuestionOpen(false)}
        initialQuestion={questionDraft}
        onSubmit={(question) => {
          setQuestionOpen(false);
          setQuestionDraft('');
          void runSearchAndVerify(question);
        }}
        isBusy={searchLoading || trace.status === 'streaming'}
      />

      {/* AP2 Cryptographic Cart Mandate Sign-Off Modal + 1-Click +S$5 Tamper Demo */}
      <AP2MandateModal
        open={ap2ModalOpen}
        mandate={mandate}
        tamperRejection={tamperRejection}
        isTestingTamper={isTestingTamper}
        onSimulateTamper={(drift) => void handleSimulateTamper(drift)}
        onProceedToCheckout={handleProceedToCheckout}
        onClose={() => {
          setAp2ModalOpen(false);
          setTamperRejection(null);
        }}
      />
    </div>
  );
}
