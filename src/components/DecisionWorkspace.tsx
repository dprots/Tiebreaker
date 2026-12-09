import { useState, type FormEvent } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, AlertCircle, X } from 'lucide-react';
import type { DecisionAnalysis, FrameworkView } from '../types/decision';
import { formatShortDate } from '../utils/scoring';
import { ProsConsView } from './ProsConsView';
import { ComparisonTableView } from './ComparisonTableView';
import { SwotView } from './SwotView';
import { VerdictView } from './VerdictView';

interface DecisionWorkspaceProps {
  analysis: DecisionAnalysis;
  activeView: FrameworkView;
  onChangeView: (view: FrameworkView) => void;
  onUpdateAnalysis: (updated: DecisionAnalysis) => void;
  onRefineAnalysis: (refinement: string) => Promise<void>;
  isRefining: boolean;
  error: string | null;
  onDismissError: () => void;
}

const FRAMEWORK_TABS: Array<{ id: FrameworkView; label: string }> = [
  { id: 'pros-cons', label: 'Pros & Cons' },
  { id: 'comparison', label: 'Comparison Table' },
  { id: 'swot', label: 'SWOT Analysis' },
  { id: 'verdict', label: 'Tiebreaker Verdict' },
];

export function DecisionWorkspace({
  analysis,
  activeView,
  onChangeView,
  onUpdateAnalysis,
  onRefineAnalysis,
  isRefining,
  error,
  onDismissError,
}: DecisionWorkspaceProps) {
  const [showPromptDetails, setShowPromptDetails] = useState(false);
  const [refinementInput, setRefinementInput] = useState('');

  const handleRefineSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = refinementInput.trim();
    if (!trimmed || isRefining) return;
    await onRefineAnalysis(trimmed);
    setRefinementInput('');
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-6 py-8 lg:py-10 space-y-8">
      {/* Decision Framing Header */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
          <span>{analysis.options.length} options</span>
          <span aria-hidden="true">·</span>
          <span>{analysis.comparison.length} criteria</span>
          <span aria-hidden="true">·</span>
          <span>Updated {formatShortDate(analysis.updatedAt)}</span>
          {analysis.refinements.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {analysis.refinements.length}{' '}
                {analysis.refinements.length === 1 ? 'refinement' : 'refinements'}
              </span>
            </>
          )}
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 max-w-4xl">
          {analysis.title}
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
          {analysis.framingSummary}
        </p>

        <div>
          <button
            type="button"
            onClick={() => setShowPromptDetails((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <span>{showPromptDetails ? 'Hide original prompt' : 'View original prompt & context'}</span>
            {showPromptDetails ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showPromptDetails && (
            <div className="mt-3 p-4 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 space-y-2 max-w-3xl">
              <div>
                <span className="font-semibold text-slate-900">Decision: </span>
                <span>{analysis.prompt}</span>
              </div>
              {analysis.context && (
                <div>
                  <span className="font-semibold text-slate-900">Context: </span>
                  <span>{analysis.context}</span>
                </div>
              )}
              {analysis.refinements.length > 0 && (
                <div>
                  <span className="font-semibold text-slate-900">Refinements applied: </span>
                  <span>{analysis.refinements.join(' / ')}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 p-4 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss error"
            className="text-rose-600 hover:text-rose-900 p-0.5 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Framework Segmented Navigation */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4 overflow-x-auto">
        <div
          role="tablist"
          aria-label="Decision frameworks"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0"
        >
          {FRAMEWORK_TABS.map((tab) => {
            const isSelected = activeView === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => onChangeView(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Framework Panel */}
      <div role="tabpanel" key={analysis.id}>
        {activeView === 'pros-cons' && (
          <ProsConsView
            analysis={analysis}
            onUpdateAnalysis={onUpdateAnalysis}
          />
        )}
        {activeView === 'comparison' && (
          <ComparisonTableView
            analysis={analysis}
            onUpdateAnalysis={onUpdateAnalysis}
          />
        )}
        {activeView === 'swot' && (
          <SwotView
            analysis={analysis}
            onUpdateAnalysis={onUpdateAnalysis}
          />
        )}
        {activeView === 'verdict' && <VerdictView analysis={analysis} />}
      </div>

      {/* Contextual What-If Refinement Bar */}
      <section className="pt-4 border-t border-slate-200">
        <form
          onSubmit={handleRefineSubmit}
          className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-3"
        >
          <div className="flex-1">
            <label htmlFor="refine-decision-input" className="sr-only">
              Test a new constraint or scenario
            </label>
            <input
              id="refine-decision-input"
              type="text"
              value={refinementInput}
              onChange={(e) => setRefinementInput(e.target.value)}
              disabled={isRefining}
              placeholder="Test a what-if or add context (e.g., “What if I negotiate 10% more pay?” or “Add a third option”)..."
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-700 transition-colors disabled:opacity-60"
            />
          </div>
          <button
            type="submit"
            disabled={!refinementInput.trim() || isRefining}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <span>{isRefining ? 'Refining...' : 'Refine Analysis'}</span>
            {!isRefining && <ArrowRight className="w-4 h-4 shrink-0" />}
          </button>
        </form>
      </section>
    </div>
  );
}
