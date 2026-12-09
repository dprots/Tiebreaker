import type { DecisionAnalysis } from '../types/decision';
import { computeComparisonTotals, computeProsConsBalance } from '../utils/scoring';

interface VerdictViewProps {
  analysis: DecisionAnalysis;
}

export function VerdictView({ analysis }: VerdictViewProps) {
  const comparisonSummary = computeComparisonTotals(analysis);

  return (
    <div className="space-y-6">
      {/* Live Weighted Standing Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Where your weights currently point
          </h2>
          <span className="text-xs text-slate-500">
            Live synthesis from your Comparison Table &amp; Pros/Cons weights
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {analysis.options.map((opt) => {
            const comp = comparisonSummary.totals.find((t) => t.optionId === opt.id);
            const pc = analysis.prosCons.find((p) => p.optionId === opt.id);
            const bal = pc ? computeProsConsBalance(pc) : null;
            const isLeader = comparisonSummary.leader?.optionId === opt.id;

            return (
              <div key={opt.id} className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-base font-semibold text-slate-900">
                    {opt.name}
                  </span>
                  {isLeader && (
                    <span className="text-xs font-semibold text-blue-700">
                      Leading
                    </span>
                  )}
                  {comparisonSummary.isTie && (
                    <span className="text-xs font-medium text-slate-500">
                      Tied
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-4 text-sm font-mono tabular-nums">
                  <div>
                    <span className="text-2xl font-bold text-slate-900">
                      {comp ? comp.weightedAverage.toFixed(1) : '0.0'}
                    </span>
                    <span className="text-xs text-slate-500 ml-1">/ 10 matrix</span>
                  </div>
                  {bal && (
                    <div className="text-xs text-slate-600">
                      {bal.proSharePercent}% pros share
                    </div>
                  )}
                </div>

                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      isLeader ? 'bg-blue-700' : 'bg-slate-400'
                    }`}
                    style={{ width: `${comp ? comp.percentage : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pivotal Trade-off & Choose-If Rules */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            The Pivotal Trade-off
          </h2>
          <p className="mt-2.5 text-base text-slate-700 leading-relaxed max-w-3xl">
            {analysis.synthesis.pivotalTradeoff}
          </p>
        </div>

        <div className="pt-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {analysis.synthesis.chooseIf.map((rule) => (
            <div key={rule.optionId} className="space-y-2">
              <h3 className="font-display text-base font-bold text-slate-900">
                When to choose {rule.optionName}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {rule.condition}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Blind Spots & Reversibility */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-5">
            Questions to answer before you commit
          </h2>
          <ol className="divide-y divide-slate-100">
            {analysis.synthesis.blindSpots.map((item, idx) => (
              <li key={idx} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-400 mt-0.5 shrink-0">
                    0{idx + 1}.
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900 leading-snug">
                      {item.question}
                    </div>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {item.whyItMatters}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
              Reversibility Check
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {analysis.synthesis.reversibilityNote}
            </p>
          </div>
          <p className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
            If a decision is easy to reverse within a year, optimizing for speed and learning usually beats waiting for certainty.
          </p>
        </section>
      </div>
    </div>
  );
}
