import { useState, type FormEvent } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import type { ComparisonCriterion, DecisionAnalysis } from '../types/decision';
import { computeComparisonTotals } from '../utils/scoring';

interface ComparisonTableViewProps {
  analysis: DecisionAnalysis;
  onUpdateAnalysis: (updated: DecisionAnalysis) => void;
}

export function ComparisonTableView({
  analysis,
  onUpdateAnalysis,
}: ComparisonTableViewProps) {
  const [addingCriterion, setAddingCriterion] = useState(false);
  const [newCriterionName, setNewCriterionName] = useState('');
  const [newCriterionDesc, setNewCriterionDesc] = useState('');

  const summary = computeComparisonTotals(analysis);

  const updateWeight = (criterionId: string, delta: number) => {
    const updated = analysis.comparison.map((row) =>
      row.id === criterionId
        ? { ...row, weight: Math.max(0, Math.min(5, row.weight + delta)) }
        : row,
    );
    onUpdateAnalysis({
      ...analysis,
      updatedAt: new Date().toISOString(),
      comparison: updated,
    });
  };

  const updateCellScore = (criterionId: string, optionId: string, nextScore: number) => {
    const clamped = Math.max(1, Math.min(10, nextScore));
    const updated = analysis.comparison.map((row) => {
      if (row.id !== criterionId) return row;
      return {
        ...row,
        cells: row.cells.map((cell) =>
          cell.optionId === optionId ? { ...cell, score: clamped } : cell,
        ),
      };
    });
    onUpdateAnalysis({
      ...analysis,
      updatedAt: new Date().toISOString(),
      comparison: updated,
    });
  };

  const handleAddCriterion = (e: FormEvent) => {
    e.preventDefault();
    const name = newCriterionName.trim();
    if (!name) return;

    const newRow: ComparisonCriterion = {
      id: `crit_user_${Date.now()}`,
      criterion: name,
      description: newCriterionDesc.trim() || 'Custom factor added by you.',
      weight: 4,
      cells: analysis.options.map((opt) => ({
        optionId: opt.id,
        assessment: 'Adjust score below based on your preference.',
        score: 5,
      })),
    };

    onUpdateAnalysis({
      ...analysis,
      updatedAt: new Date().toISOString(),
      comparison: [...analysis.comparison, newRow],
    });

    setNewCriterionName('');
    setNewCriterionDesc('');
    setAddingCriterion(false);
  };

  const removeCriterion = (criterionId: string) => {
    onUpdateAnalysis({
      ...analysis,
      updatedAt: new Date().toISOString(),
      comparison: analysis.comparison.filter((c) => c.id !== criterionId),
    });
  };

  return (
    <div className="space-y-4">
      {/* Contextual Guidance Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Tune each criterion’s priority weight (<span className="font-mono tabular-nums">0–5</span>) or adjust option scores (<span className="font-mono tabular-nums">1–10</span>). Totals recalculate immediately.
        </p>

        {!addingCriterion && (
          <button
            type="button"
            onClick={() => setAddingCriterion(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add criterion</span>
          </button>
        )}
      </div>

      {/* Add Custom Criterion Inline Form */}
      {addingCriterion && (
        <form
          onSubmit={handleAddCriterion}
          className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Criterion name
            </label>
            <input
              type="text"
              value={newCriterionName}
              onChange={(e) => setNewCriterionName(e.target.value)}
              placeholder="e.g., Commute time, Team culture, Resale value"
              required
              autoFocus
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-700"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              What it measures (optional)
            </label>
            <input
              type="text"
              value={newCriterionDesc}
              onChange={(e) => setNewCriterionDesc(e.target.value)}
              placeholder="Brief note"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-700"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setAddingCriterion(false);
                setNewCriterionName('');
                setNewCriterionDesc('');
              }}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Add Row
            </button>
          </div>
        </form>
      )}

      {/* High-Density Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th
                  scope="col"
                  className="py-3.5 px-5 text-xs font-semibold text-slate-600 w-[26%]"
                >
                  Criterion
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-4 text-xs font-semibold text-slate-600 w-[130px]"
                >
                  Priority
                </th>
                {analysis.options.map((opt) => (
                  <th
                    key={opt.id}
                    scope="col"
                    className="py-3.5 px-5 text-xs font-semibold text-slate-900"
                  >
                    {opt.name}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {analysis.comparison.map((row) => {
                const isCustom = row.id.startsWith('crit_user_');
                const highestScore = Math.max(...row.cells.map((c) => c.score));
                const allEqual = row.cells.every((c) => c.score === highestScore);

                return (
                  <tr
                    key={row.id}
                    className={`transition-colors hover:bg-slate-50/50 ${
                      row.weight === 0 ? 'opacity-45' : ''
                    }`}
                  >
                    {/* Criterion Label */}
                    <td className="py-4 px-5 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-slate-900">
                            {row.criterion}
                          </div>
                          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                            {row.description}
                          </p>
                        </div>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => removeCriterion(row.id)}
                            aria-label={`Remove ${row.criterion}`}
                            className="p-1 text-slate-400 hover:text-rose-700 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Interactive Weight Control */}
                    <td className="py-4 px-4 align-top">
                      <div className="inline-flex items-center border border-slate-200 rounded-md bg-slate-50">
                        <button
                          type="button"
                          onClick={() => updateWeight(row.id, -1)}
                          disabled={row.weight <= 0}
                          aria-label={`Decrease priority for ${row.criterion}`}
                          className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-35 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-mono font-semibold tabular-nums text-slate-900">
                          {row.weight}/5
                        </span>
                        <button
                          type="button"
                          onClick={() => updateWeight(row.id, 1)}
                          disabled={row.weight >= 5}
                          aria-label={`Increase priority for ${row.criterion}`}
                          className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-35 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      {row.weight === 0 && (
                        <div className="mt-1 text-[11px] text-slate-400">Excluded</div>
                      )}
                    </td>

                    {/* Option Assessment Cells */}
                    {analysis.options.map((opt) => {
                      const cell = row.cells.find((c) => c.optionId === opt.id);
                      const score = cell?.score ?? 5;
                      const isRowLeader = !allEqual && score === highestScore;

                      return (
                        <td key={opt.id} className="py-4 px-5 align-top">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span
                              className={`text-sm font-mono font-semibold tabular-nums ${
                                isRowLeader ? 'text-blue-700' : 'text-slate-800'
                              }`}
                            >
                              {score}
                              <span className="text-slate-400 font-normal">/10</span>
                            </span>
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => updateCellScore(row.id, opt.id, score - 1)}
                                disabled={score <= 1}
                                aria-label={`Lower ${opt.name} score on ${row.criterion}`}
                                className="w-6 h-6 inline-flex items-center justify-center rounded border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => updateCellScore(row.id, opt.id, score + 1)}
                                disabled={score >= 10}
                                aria-label={`Raise ${opt.name} score on ${row.criterion}`}
                                className="w-6 h-6 inline-flex items-center justify-center rounded border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {cell?.assessment ?? '—'}
                          </p>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>

            {/* Live Weighted Totals Footer */}
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50">
                <td colSpan={2} className="py-4 px-5">
                  <div className="text-sm font-semibold text-slate-900">
                    Weighted Score
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {summary.isTie
                      ? 'Current weights result in a statistical tie'
                      : summary.leader
                      ? `${summary.leader.optionName} leads by ${summary.margin.toFixed(1)} pts`
                      : 'Set at least one priority weight above 0'}
                  </div>
                </td>
                {analysis.options.map((opt) => {
                  const total = summary.totals.find((t) => t.optionId === opt.id);
                  const isLeader = summary.leader?.optionId === opt.id;
                  return (
                    <td key={opt.id} className="py-4 px-5">
                      <div className="flex items-baseline gap-2">
                        <span
                          className={`text-xl font-mono font-bold tabular-nums ${
                            isLeader ? 'text-blue-700' : 'text-slate-900'
                          }`}
                        >
                          {total ? total.weightedAverage.toFixed(1) : '0.0'}
                        </span>
                        <span className="text-xs font-mono text-slate-500 tabular-nums">
                          / 10
                        </span>
                        {isLeader && (
                          <span className="text-xs font-semibold text-blue-700">
                            · Leading
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-xs font-mono tabular-nums text-slate-500">
                        {total ? `${total.weightedPoints} of ${total.maxPoints} weighted pts` : '0 pts'}
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
