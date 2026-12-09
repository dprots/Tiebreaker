import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowRight, Plus, X, AlertCircle } from 'lucide-react';
import type { FrameworkView } from '../types/decision';
import { QUICK_START_TEMPLATES } from '../data/sampleDecisions';

interface DecisionComposerProps {
  onSubmit: (payload: {
    decision: string;
    options: string[];
    context: string;
    initialView: FrameworkView;
  }) => void;
  isLoading: boolean;
  error: string | null;
  onDismissError: () => void;
}

const VIEW_OPTIONS: Array<{ id: FrameworkView; label: string }> = [
  { id: 'pros-cons', label: 'Pros & Cons' },
  { id: 'comparison', label: 'Comparison Table' },
  { id: 'swot', label: 'SWOT Analysis' },
];

export function DecisionComposer({
  onSubmit,
  isLoading,
  error,
  onDismissError,
}: DecisionComposerProps) {
  const [decision, setDecision] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [context, setContext] = useState('');
  const [initialView, setInitialView] = useState<FrameworkView>('pros-cons');

  const handleOptionChange = (index: number, value: string) => {
    setOptions((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const handleAddOption = () => {
    if (options.length < 4) {
      setOptions((prev) => [...prev, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions((prev) => prev.filter((_, i) => i !== index));
    } else {
      handleOptionChange(index, '');
    }
  };

  const applyTemplate = (templateId: string) => {
    const found = QUICK_START_TEMPLATES.find((t) => t.id === templateId);
    if (!found) return;
    setDecision(found.decision);
    setOptions(found.options.length >= 2 ? [...found.options] : ['', '']);
    setContext(found.context);
    if (error) onDismissError();
  };

  const triggerSubmit = () => {
    const trimmed = decision.trim();
    if (!trimmed || isLoading) return;
    const cleanedOptions = options.map((o) => o.trim()).filter(Boolean);
    onSubmit({
      decision: trimmed,
      options: cleanedOptions,
      context: context.trim(),
      initialView,
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    triggerSubmit();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      triggerSubmit();
    }
  };

  return (
    <div className="max-w-3xl mx-auto w-full px-6 py-10 lg:py-14">
      {/* Editorial Intro */}
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          What decision are you trying to make?
        </h1>
        <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-2xl">
          Describe your dilemma below. We’ll break it down into an interactive Pros &amp; Cons
          balance, a weighted Comparison Table, and a full SWOT Analysis so you can weigh every
          trade-off clearly.
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start justify-between gap-3 p-4 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-900"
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

      {/* Main Decision Form Surface */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
      >
        {/* Decision Prompt */}
        <div>
          <label
            htmlFor="decision-prompt"
            className="block text-sm font-semibold text-slate-900 mb-2"
          >
            Your decision
          </label>
          <textarea
            id="decision-prompt"
            rows={3}
            value={decision}
            onChange={(e) => setDecision(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g., Should I accept a product lead role at a 30-person startup or stay on my current team for another year?"
            required
            className="w-full px-3.5 py-3 text-sm sm:text-base text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 transition-colors resize-y leading-relaxed"
          />
        </div>

        {/* Options to Compare */}
        <div>
          <div className="flex items-baseline justify-between gap-4 mb-2">
            <label className="text-sm font-semibold text-slate-900">
              Options to compare
            </label>
            <span className="text-xs text-slate-500">
              Optional — leave blank to infer options automatically
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {options.map((opt, idx) => (
              <div key={idx} className="relative flex items-center">
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => handleOptionChange(idx, e.target.value)}
                  placeholder={`Option ${idx + 1}`}
                  aria-label={`Option ${idx + 1}`}
                  className="w-full pl-3.5 pr-9 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 transition-colors"
                />
                {(options.length > 2 || opt.length > 0) && (
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(idx)}
                    aria-label={options.length > 2 ? `Remove option ${idx + 1}` : `Clear option ${idx + 1}`}
                    className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {options.length < 4 && (
            <button
              type="button"
              onClick={handleAddOption}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add another option (up to 4)</span>
            </button>
          )}
        </div>

        {/* Context & Constraints */}
        <div>
          <div className="flex items-baseline justify-between gap-4 mb-2">
            <label
              htmlFor="decision-context"
              className="text-sm font-semibold text-slate-900"
            >
              Context, constraints, or priorities
            </label>
            <span className="text-xs text-slate-500">Optional</span>
          </div>
          <textarea
            id="decision-context"
            rows={2}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g., Budget ceiling, timeline, risk tolerance, family priorities, or dealbreakers..."
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 transition-colors resize-y leading-relaxed"
          />
        </div>

        {/* Starting View & Submit Bar */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-500">
              Open first in
            </span>
            <div
              role="group"
              aria-label="Preferred starting framework"
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg w-fit"
            >
              {VIEW_OPTIONS.map((item) => {
                const active = initialView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setInitialView(item.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={!decision.trim() || isLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 sm:self-end"
          >
            <span>Analyze Decision</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </form>

      {/* Quick-Start Examples */}
      <div className="mt-8 pt-6 border-t border-slate-200">
        <p className="text-xs font-semibold text-slate-500 mb-3">
          Or load an example prompt
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {QUICK_START_TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => applyTemplate(template.id)}
              className="text-left p-3.5 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <div className="text-sm font-semibold text-slate-900">
                {template.label}
              </div>
              <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {template.decision}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
