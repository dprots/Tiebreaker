import { useEffect, useState } from 'react';
import { Check, Copy, Menu } from 'lucide-react';
import type { DecisionAnalysis, FrameworkView } from './types/decision';
import { INITIAL_SAMPLE_DECISION } from './data/sampleDecisions';
import { exportAnalysisToMarkdown } from './utils/scoring';
import { Sidebar } from './components/Sidebar';
import { DecisionComposer } from './components/DecisionComposer';
import { DecisionWorkspace } from './components/DecisionWorkspace';
import { AnalysisSkeleton } from './components/AnalysisSkeleton';

const STORAGE_KEY = 'the_tiebreaker_decisions_v1';

function loadInitialDecisions(): DecisionAnalysis[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [INITIAL_SAMPLE_DECISION];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as DecisionAnalysis[];
    }
  } catch {
    // Fallback to initial sample if storage is unreadable
  }
  return [INITIAL_SAMPLE_DECISION];
}

export default function App() {
  const [decisions, setDecisions] = useState<DecisionAnalysis[]>(loadInitialDecisions);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<FrameworkView>('pros-cons');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [decisions]);

  const activeDecision = decisions.find((d) => d.id === activeId) ?? null;

  const handleAnalyzeNew = async (payload: {
    decision: string;
    options: string[];
    context: string;
    initialView: FrameworkView;
  }) => {
    setError(null);
    setPendingPrompt(payload.decision);
    setActiveView(payload.initialView);
    setIsLoading(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision: payload.decision,
          options: payload.options,
          context: payload.context,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not complete the decision analysis.');
      }

      const created = data as DecisionAnalysis;
      setDecisions((prev) => [created, ...prev]);
      setActiveId(created.id);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong while analyzing your decision.';
      setError(message);
    } finally {
      setIsLoading(false);
      setPendingPrompt('');
    }
  };

  const handleRefineActive = async (refinement: string) => {
    if (!activeDecision) return;
    setError(null);
    setIsRefining(true);

    try {
      const combinedRefinements = [...activeDecision.refinements, refinement];
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision: activeDecision.prompt,
          options: activeDecision.options.map((o) => o.name),
          context: activeDecision.context,
          refinement: combinedRefinements.join('\n'),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not refine this analysis.');
      }

      const refreshed = data as DecisionAnalysis;
      const merged: DecisionAnalysis = {
        ...refreshed,
        id: activeDecision.id,
        createdAt: activeDecision.createdAt,
        refinements: combinedRefinements,
      };

      setDecisions((prev) =>
        prev.map((item) => (item.id === activeDecision.id ? merged : item)),
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Could not refine the analysis right now.';
      setError(message);
    } finally {
      setIsRefining(false);
    }
  };

  const handleUpdateAnalysis = (updated: DecisionAnalysis) => {
    setDecisions((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleDeleteDecision = (id: string) => {
    setDecisions((prev) => prev.filter((d) => d.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setError(null);
    }
  };

  const handleCopyMarkdown = async () => {
    if (!activeDecision) return;
    const markdown = exportAnalysisToMarkdown(activeDecision);
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Unable to copy to clipboard in this browser context.');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f8fafc] text-slate-900">
      <Sidebar
        decisions={decisions}
        activeId={activeId}
        onSelectDecision={(id) => {
          setActiveId(id);
          setError(null);
        }}
        onNewDecision={() => {
          setActiveId(null);
          setError(null);
        }}
        onDeleteDecision={handleDeleteDecision}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Workspace Bar — clean single-row SaaS contract */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-6 sticky top-0 z-20 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open saved decisions sidebar"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => {
                  setActiveId(null);
                  setError(null);
                }}
                className="text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Decisions
              </button>
              <span className="text-slate-300 shrink-0" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {isLoading
                  ? 'Analyzing...'
                  : activeDecision
                  ? activeDecision.title
                  : 'New Decision'}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeDecision && !isLoading && (
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span>Copy Summary</span>
                  </>
                )}
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1">
          {isLoading ? (
            <AnalysisSkeleton prompt={pendingPrompt} />
          ) : activeDecision ? (
            <DecisionWorkspace
              analysis={activeDecision}
              activeView={activeView}
              onChangeView={setActiveView}
              onUpdateAnalysis={handleUpdateAnalysis}
              onRefineAnalysis={handleRefineActive}
              isRefining={isRefining}
              error={error}
              onDismissError={() => setError(null)}
            />
          ) : (
            <DecisionComposer
              onSubmit={handleAnalyzeNew}
              isLoading={isLoading}
              error={error}
              onDismissError={() => setError(null)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
