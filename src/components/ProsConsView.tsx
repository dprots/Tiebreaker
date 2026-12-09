import { useState, type FormEvent } from 'react';
import { Minus, Plus, RotateCcw, EyeOff, Eye } from 'lucide-react';
import type { DecisionAnalysis, ImpactLevel, ProConItem } from '../types/decision';
import { computeProsConsBalance } from '../utils/scoring';

interface ProsConsViewProps {
  analysis: DecisionAnalysis;
  onUpdateAnalysis: (updated: DecisionAnalysis) => void;
}

export function ProsConsView({ analysis, onUpdateAnalysis }: ProsConsViewProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    analysis.prosCons[0]?.optionId ?? analysis.options[0]?.id ?? '',
  );
  const [addingSide, setAddingSide] = useState<'pros' | 'cons' | null>(null);
  const [newPoint, setNewPoint] = useState('');
  const [newExplanation, setNewExplanation] = useState('');
  const [newImpact, setNewImpact] = useState<ImpactLevel>('Medium');

  const currentOption =
    analysis.prosCons.find((o) => o.optionId === selectedOptionId) ??
    analysis.prosCons[0];

  if (!currentOption) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-500">
        No pros and cons data available for this decision.
      </div>
    );
  }

  const balance = computeProsConsBalance(currentOption);

  const updateItem = (
    side: 'pros' | 'cons',
    itemId: string,
    updater: (item: ProConItem) => ProConItem,
  ) => {
    const updatedProsCons = analysis.prosCons.map((opt) => {
      if (opt.optionId !== currentOption.optionId) return opt;
      return {
        ...opt,
        [side]: opt[side].map((item) => (item.id === itemId ? updater(item) : item)),
      };
    });

    onUpdateAnalysis({
      ...analysis,
      updatedAt: new Date().toISOString(),
      prosCons: updatedProsCons,
    });
  };

  const handleAddItem = (e: FormEvent, side: 'pros' | 'cons') => {
    e.preventDefault();
    const trimmedPoint = newPoint.trim();
    if (!trimmedPoint) return;

    const defaultWeight = newImpact === 'High' ? 5 : newImpact === 'Low' ? 2 : 3;
    const newItem: ProConItem = {
      id: `${currentOption.optionId}_${side}_user_${Date.now()}`,
      point: trimmedPoint,
      explanation: newExplanation.trim() || 'Added by you.',
      impact: newImpact,
      weight: defaultWeight,
      isUserAdded: true,
    };

    const updatedProsCons = analysis.prosCons.map((opt) => {
      if (opt.optionId !== currentOption.optionId) return opt;
      return {
        ...opt,
        [side]: [...opt[side], newItem],
      };
    });

    onUpdateAnalysis({
      ...analysis,
      updatedAt: new Date().toISOString(),
      prosCons: updatedProsCons,
    });

    setNewPoint('');
    setNewExplanation('');
    setNewImpact('Medium');
    setAddingSide(null);
  };

  const renderColumn = (side: 'pros' | 'cons', items: ProConItem[]) => {
    const isPro = side === 'pros';
    const activeCount = items.filter((i) => !i.dismissed).length;
    const sideTotal = items
      .filter((i) => !i.dismissed)
      .reduce((sum, i) => sum + i.weight, 0);

    return (
      <section className="flex flex-col">
        {/* Column Header */}
        <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-slate-200">
          <div className="flex items-baseline gap-2.5">
            <h3
              className={`font-display text-lg font-semibold ${
                isPro ? 'text-emerald-800' : 'text-rose-800'
              }`}
            >
              {isPro ? 'Pros' : 'Cons'}
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {activeCount} active
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            Weight sum: <strong className="text-slate-900">{sideTotal}</strong>
          </span>
        </div>

        {/* Items List */}
        <div className="divide-y divide-slate-100">
          {items.map((item) => {
            const dismissed = Boolean(item.dismissed);
            return (
              <div
                key={item.id}
                className={`py-4 transition-opacity ${dismissed ? 'opacity-45' : ''}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm font-semibold text-slate-900 leading-snug ${
                        dismissed ? 'line-through' : ''
                      }`}
                    >
                      {item.point}
                    </div>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {item.explanation}
                    </p>
                  </div>
                </div>

                {/* Unboxed metadata + interactive weight controls */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span
                      className={
                        item.impact === 'High'
                          ? 'font-medium text-slate-800'
                          : 'text-slate-500'
                      }
                    >
                      {item.impact} impact
                    </span>
                    {item.isUserAdded && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Your note</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {!dismissed && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-500">Weight</span>
                        <div className="inline-flex items-center border border-slate-200 rounded-md bg-slate-50">
                          <button
                            type="button"
                            onClick={() =>
                              updateItem(side, item.id, (prev) => ({
                                ...prev,
                                weight: Math.max(1, prev.weight - 1),
                              }))
                            }
                            disabled={item.weight <= 1}
                            aria-label={`Decrease weight for ${item.point}`}
                            className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-35 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-mono font-medium tabular-nums text-slate-900">
                            {item.weight}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateItem(side, item.id, (prev) => ({
                                ...prev,
                                weight: Math.min(5, prev.weight + 1),
                              }))
                            }
                            disabled={item.weight >= 5}
                            aria-label={`Increase weight for ${item.point}`}
                            className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-35 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        updateItem(side, item.id, (prev) => ({
                          ...prev,
                          dismissed: !prev.dismissed,
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                    >
                      {dismissed ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Restore</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Dismiss</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Custom Pro / Con */}
        <div className="pt-3 mt-1 border-t border-slate-100">
          {addingSide === side ? (
            <form
              onSubmit={(e) => handleAddItem(e, side)}
              className="space-y-3 py-2"
            >
              <input
                type="text"
                value={newPoint}
                onChange={(e) => setNewPoint(e.target.value)}
                placeholder={isPro ? 'Add your own advantage...' : 'Add your own concern...'}
                autoFocus
                required
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-700"
              />
              <input
                type="text"
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
                placeholder="Brief detail or reasoning (optional)"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-700"
              />
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500">Impact:</span>
                  {(['Low', 'Medium', 'High'] as ImpactLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setNewImpact(lvl)}
                      className={`px-2 py-1 rounded text-xs font-medium cursor-pointer ${
                        newImpact === lvl
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAddingSide(null);
                      setNewPoint('');
                      setNewExplanation('');
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAddingSide(side);
                setNewPoint('');
                setNewExplanation('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700 transition-colors cursor-pointer py-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isPro ? 'Add a pro' : 'Add a con'}</span>
            </button>
          )}
        </div>
      </section>
    );
  };

  const hasDismissedOrEdited =
    currentOption.pros.some((i) => i.dismissed) ||
    currentOption.cons.some((i) => i.dismissed);

  const restoreAllDismissed = () => {
    const updatedProsCons = analysis.prosCons.map((opt) => {
      if (opt.optionId !== currentOption.optionId) return opt;
      return {
        ...opt,
        pros: opt.pros.map((i) => ({ ...i, dismissed: false })),
        cons: opt.cons.map((i) => ({ ...i, dismissed: false })),
      };
    });
    onUpdateAnalysis({
      ...analysis,
      updatedAt: new Date().toISOString(),
      prosCons: updatedProsCons,
    });
  };

  return (
    <div className="space-y-6">
      {/* Option Selector Strip */}
      {analysis.prosCons.length > 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {analysis.prosCons.map((opt) => {
            const optBalance = computeProsConsBalance(opt);
            const active = opt.optionId === currentOption.optionId;
            return (
              <button
                key={opt.optionId}
                type="button"
                onClick={() => {
                  setSelectedOptionId(opt.optionId);
                  setAddingSide(null);
                }}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  active
                    ? 'bg-white border-blue-700 ring-1 ring-blue-700/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-slate-900 truncate">
                    {opt.optionName}
                  </span>
                  <span
                    className={`text-xs font-mono font-medium tabular-nums shrink-0 ${
                      optBalance.netScore > 0
                        ? 'text-emerald-700'
                        : optBalance.netScore < 0
                        ? 'text-rose-700'
                        : 'text-slate-500'
                    }`}
                  >
                    {optBalance.netScore > 0 ? `+${optBalance.netScore}` : optBalance.netScore} net
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full bg-rose-100 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-200"
                    style={{ width: `${optBalance.proSharePercent}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span>Pros {optBalance.proScore}</span>
                  <span>Cons {optBalance.conScore}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Pros & Cons Surface */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        {/* Option Summary & Balance Bar */}
        <div className="pb-6 mb-6 border-b border-slate-200 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {currentOption.optionName}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {currentOption.summary}
            </p>
          </div>

          <div className="md:w-64 shrink-0 space-y-2">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-medium text-emerald-800">
                Pros {balance.proSharePercent}%
              </span>
              <span className="font-medium text-rose-800">
                Cons {100 - balance.proSharePercent}%
              </span>
            </div>
            <div
              className="h-2 w-full bg-rose-100 rounded-full overflow-hidden flex"
              role="img"
              aria-label={`Weighted balance: ${balance.proSharePercent}% pros versus ${100 - balance.proSharePercent}% cons`}
            >
              <div
                className="h-full bg-emerald-600 transition-all duration-200"
                style={{ width: `${balance.proSharePercent}%` }}
              />
            </div>
            {hasDismissedOrEdited && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={restoreAllDismissed}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-700 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restore dismissed items</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 2-Column Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          {renderColumn('pros', currentOption.pros)}
          {renderColumn('cons', currentOption.cons)}
        </div>
      </div>
    </div>
  );
}
