import type { DecisionAnalysis, OptionProsCons } from '../types/decision';

export interface OptionScoreSummary {
  optionId: string;
  optionName: string;
  weightedAverage: number; // 0 to 10
  weightedPoints: number;
  maxPoints: number;
  percentage: number; // 0 to 100
}

export interface ComparisonSummary {
  totals: OptionScoreSummary[];
  leader: OptionScoreSummary | null;
  isTie: boolean;
  margin: number;
}

export function computeComparisonTotals(analysis: DecisionAnalysis): ComparisonSummary {
  const activeCriteria = analysis.comparison.filter((c) => c.weight > 0);
  const totalWeight = activeCriteria.reduce((sum, c) => sum + c.weight, 0);

  const totals: OptionScoreSummary[] = analysis.options.map((opt) => {
    let weightedSum = 0;
    for (const row of activeCriteria) {
      const cell = row.cells.find((c) => c.optionId === opt.id);
      const score = cell ? cell.score : 0;
      weightedSum += score * row.weight;
    }

    const weightedAverage = totalWeight > 0 ? weightedSum / totalWeight : 0;
    const maxPoints = totalWeight * 10;
    const percentage = maxPoints > 0 ? (weightedSum / maxPoints) * 100 : 0;

    return {
      optionId: opt.id,
      optionName: opt.name,
      weightedAverage,
      weightedPoints: weightedSum,
      maxPoints,
      percentage,
    };
  });

  const sorted = [...totals].sort((a, b) => b.weightedAverage - a.weightedAverage);
  const top = sorted[0] ?? null;
  const second = sorted[1] ?? null;
  const margin = top && second ? top.weightedAverage - second.weightedAverage : 0;
  const isTie = Boolean(top && second && margin < 0.15);

  return {
    totals,
    leader: isTie ? null : top,
    isTie,
    margin,
  };
}

export interface ProsConsBalance {
  proScore: number;
  conScore: number;
  activeProsCount: number;
  activeConsCount: number;
  proSharePercent: number;
  netScore: number;
}

export function computeProsConsBalance(option: OptionProsCons): ProsConsBalance {
  const activePros = option.pros.filter((item) => !item.dismissed);
  const activeCons = option.cons.filter((item) => !item.dismissed);

  const proScore = activePros.reduce((sum, item) => sum + item.weight, 0);
  const conScore = activeCons.reduce((sum, item) => sum + item.weight, 0);
  const combined = proScore + conScore;
  const proSharePercent = combined > 0 ? Math.round((proScore / combined) * 100) : 50;

  return {
    proScore,
    conScore,
    activeProsCount: activePros.length,
    activeConsCount: activeCons.length,
    proSharePercent,
    netScore: proScore - conScore,
  };
}

export function formatShortDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

export function exportAnalysisToMarkdown(analysis: DecisionAnalysis): string {
  const lines: string[] = [];
  const summary = computeComparisonTotals(analysis);

  lines.push(`# ${analysis.title}`);
  lines.push('');
  lines.push(`**Decision:** ${analysis.prompt}`);
  if (analysis.context) {
    lines.push(`**Context:** ${analysis.context}`);
  }
  lines.push('');
  lines.push(analysis.framingSummary);
  lines.push('');

  lines.push('## Pros & Cons');
  lines.push('');
  for (const opt of analysis.prosCons) {
    const bal = computeProsConsBalance(opt);
    lines.push(`### ${opt.optionName} (Weighted Pros: ${bal.proScore} · Weighted Cons: ${bal.conScore})`);
    lines.push(opt.summary);
    lines.push('');
    lines.push('**Pros**');
    for (const pro of opt.pros.filter((p) => !p.dismissed)) {
      lines.push(`- **${pro.point}** (${pro.impact} impact, weight ${pro.weight}/5): ${pro.explanation}`);
    }
    lines.push('');
    lines.push('**Cons**');
    for (const con of opt.cons.filter((c) => !c.dismissed)) {
      lines.push(`- **${con.point}** (${con.impact} impact, weight ${con.weight}/5): ${con.explanation}`);
    }
    lines.push('');
  }

  lines.push('## Weighted Comparison Table');
  lines.push('');
  const headerCols = ['Criterion', 'Weight', ...analysis.options.map((o) => o.name)];
  lines.push(`| ${headerCols.join(' | ')} |`);
  lines.push(`| ${headerCols.map(() => '---').join(' | ')} |`);

  for (const row of analysis.comparison) {
    const cells = analysis.options.map((opt) => {
      const cell = row.cells.find((c) => c.optionId === opt.id);
      return cell ? `${cell.score}/10 — ${cell.assessment.replace(/\|/g, '/')}` : '—';
    });
    lines.push(`| ${row.criterion} | ${row.weight}/5 | ${cells.join(' | ')} |`);
  }

  const totalCells = summary.totals.map((t) => `**${t.weightedAverage.toFixed(1)}/10**`);
  lines.push(`| **Weighted Average** | — | ${totalCells.join(' | ')} |`);
  lines.push('');

  lines.push('## SWOT Analysis');
  lines.push('');
  for (const swot of analysis.swot) {
    lines.push(`### ${swot.optionName}`);
    lines.push('');
    lines.push('**Strengths**');
    for (const item of swot.strengths) {
      lines.push(`- **${item.point}:** ${item.detail}`);
    }
    lines.push('');
    lines.push('**Weaknesses**');
    for (const item of swot.weaknesses) {
      lines.push(`- **${item.point}:** ${item.detail}`);
    }
    lines.push('');
    lines.push('**Opportunities**');
    for (const item of swot.opportunities) {
      lines.push(`- **${item.point}:** ${item.detail}`);
    }
    lines.push('');
    lines.push('**Threats**');
    for (const item of swot.threats) {
      lines.push(`- **${item.point}:** ${item.detail}`);
    }
    lines.push('');
  }

  lines.push('## Tiebreaker Synthesis');
  lines.push('');
  lines.push(`**Pivotal Trade-off:** ${analysis.synthesis.pivotalTradeoff}`);
  lines.push('');
  for (const rule of analysis.synthesis.chooseIf) {
    lines.push(`- **${rule.optionName}:** ${rule.condition}`);
  }
  lines.push('');
  lines.push('**Questions to Ask Yourself**');
  for (const item of analysis.synthesis.blindSpots) {
    lines.push(`- **${item.question}** ${item.whyItMatters}`);
  }
  lines.push('');
  lines.push(`**Reversibility:** ${analysis.synthesis.reversibilityNote}`);

  return lines.join('\n');
}
