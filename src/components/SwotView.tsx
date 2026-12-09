import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import type { DecisionAnalysis, OptionSwot, SwotItem } from '../types/decision';

interface SwotViewProps {
  analysis: DecisionAnalysis;
  onUpdateAnalysis: (updated: DecisionAnalysis) => void;
}

type QuadrantKey = 'strengths' | 'weaknesses' | 'opportunities' | 'threats';

const QUADRANTS: Array<{
  key: QuadrantKey;
  title: string;
  axis: string;
  toneClass: string;
  placeholder: string;
}> = [
  {
    key: 'strengths',
    title: 'Strengths',
    axis: 'Internal · Positive',
    toneClass: 'text-emerald-800',
    placeholder: 'Add an internal strength...',
  },
  {
    key: 'weaknesses',
    title: 'Weaknesses',
    axis: 'Internal · Negative',
    toneClass: 'text-rose-800',
    placeholder: 'Add an internal weakness...',
  },
  {
    key: 'opportunities',
    title: 'Opportunities',
    axis: 'External · Positive',
    toneClass: 'text-blue-800',
    placeholder: 'Add an external opportunity...',
  },
  {
    key: 'threats',
    title: 'Threats',
    axis: 'External · Negative',
    toneClass: 'text-amber-800',
    placeholder: 'Add an external threat...',
  },
];

export function SwotView({ analysis, onUpdateAnalysis }: SwotViewProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    analysis.swot[0]?.optionId ?? analysis.options[0]?.id ?? '',
  );
  const [addingQuadrant, setAddingQuadrant] = useState<QuadrantKey | null>(null);
  const [pointInput, setPointInput] = useState('');
  const [detailInput, setDetailInput] = useState('');

  const currentSwot: OptionSwot | undefined =
    analysis.swot.find((s) => s.optionId === selectedOptionId) ?? analysis.swot[0];

  if (!currentSwot) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-500">
        No SWOT analysis available for this decision.
      </div>
    );
  }

  const handleAddSwotItem = (e: FormEvent, key: QuadrantKey) => {
    e.preventDefault();
    const trimmed = pointInput.trim();
    if (!trimmed) return;

    const newItem: SwotItem = {
      id: `${currentSwot.optionId}_${key}_user_${Date.now()}`,
      point: trimmed,
      detail: detailInput.trim() || 'Added by you.',
      isUserAdded: true,
    };

    const updatedSwot = analysis.swot.map((entry) => {
      if (entry.optionId !== currentSwot.optionId) return entry;
      return {
        ...entry,
        [key]: [...entry[key], newItem],
      };
    });

    onUpdateAnalysis({
      ...analysis,
      updatedAt: new Date().toISOString(),
      swot: updatedSwot,
    });

    setPointInput('');
    setDetailInput('');
    setAddingQuadrant(null);
  };

  return (
    <div className="space-y-5">
      {/* Option Selector */}
      {analysis.swot.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Select option for SWOT matrix"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {analysis.swot.map((item) => {
              const active = item.optionId === currentSwot.optionId;
              return (
                <button
                  key={item.optionId}
                  type="button"
                  onClick={() => {
                    setSelectedOptionId(item.optionId);
                    setAddingQuadrant(null);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.optionName}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-slate-500">
            Showing 2×2 SWOT matrix for <strong className="text-slate-800">{currentSwot.optionName}</strong>
          </span>
        </div>
      )}

      {/* Architectural 2x2 SWOT Matrix — Clean Hairline Dividers Only */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {QUADRANTS.map((quad, idx) => {
          const items = currentSwot[quad.key];
          const borderClasses = [
            idx === 0 ? 'md:border-r md:border-b border-b border-slate-200' : '',
            idx === 1 ? 'md:border-b border-b border-slate-200' : '',
            idx === 2 ? 'md:border-r border-b md:border-b-0 border-slate-200' : '',
            idx === 3 ? '' : '',
          ].join(' ');

          return (
            <section
              key={quad.key}
              className={`p-6 sm:p-7 flex flex-col justify-between ${borderClasses}`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-3 pb-3 mb-4 border-b border-slate-100">
                  <h3 className={`font-display text-lg font-bold ${quad.toneClass}`}>
                    {quad.title}
                  </h3>
                  <span className="text-xs text-slate-500">{quad.axis}</span>
                </div>

                <ul className="space-y-4">
                  {items.map((item) => (
                    <li key={item.id}>
                      <div className="text-sm font-semibold text-slate-900 leading-snug">
                        {item.point}
                      </div>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Add item to quadrant */}
              <div className="mt-5 pt-3 border-t border-slate-100">
                {addingQuadrant === quad.key ? (
                  <form
                    onSubmit={(e) => handleAddSwotItem(e, quad.key)}
                    className="space-y-2.5"
                  >
                    <input
                      type="text"
                      value={pointInput}
                      onChange={(e) => setPointInput(e.target.value)}
                      placeholder={quad.placeholder}
                      required
                      autoFocus
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-700"
                    />
                    <input
                      type="text"
                      value={detailInput}
                      onChange={(e) => setDetailInput(e.target.value)}
                      placeholder="Short explanation (optional)"
                      className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-700"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAddingQuadrant(null);
                          setPointInput('');
                          setDetailInput('');
                        }}
                        className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingQuadrant(quad.key);
                      setPointInput('');
                      setDetailInput('');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add {quad.title.slice(0, -1).toLowerCase()}</span>
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
