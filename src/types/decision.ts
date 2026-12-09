export type FrameworkView = 'pros-cons' | 'comparison' | 'swot' | 'verdict';

export type ImpactLevel = 'High' | 'Medium' | 'Low';

export interface ProConItem {
  id: string;
  point: string;
  explanation: string;
  impact: ImpactLevel;
  weight: number; // 1 to 5
  dismissed?: boolean;
  isUserAdded?: boolean;
}

export interface OptionProsCons {
  optionId: string;
  optionName: string;
  summary: string;
  pros: ProConItem[];
  cons: ProConItem[];
}

export interface ComparisonCell {
  optionId: string;
  assessment: string;
  score: number; // 1 to 10
}

export interface ComparisonCriterion {
  id: string;
  criterion: string;
  description: string;
  weight: number; // 1 to 5
  cells: ComparisonCell[];
}

export interface SwotItem {
  id: string;
  point: string;
  detail: string;
  isUserAdded?: boolean;
}

export interface OptionSwot {
  optionId: string;
  optionName: string;
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
}

export interface DecisionOption {
  id: string;
  name: string;
  tagline: string;
}

export interface TiebreakerCondition {
  optionId: string;
  optionName: string;
  condition: string;
}

export interface BlindSpotItem {
  question: string;
  whyItMatters: string;
}

export interface TiebreakerSynthesis {
  pivotalTradeoff: string;
  chooseIf: TiebreakerCondition[];
  blindSpots: BlindSpotItem[];
  reversibilityNote: string;
}

export interface DecisionAnalysis {
  id: string;
  createdAt: string;
  updatedAt: string;
  title: string;
  prompt: string;
  context: string;
  framingSummary: string;
  options: DecisionOption[];
  prosCons: OptionProsCons[];
  comparison: ComparisonCriterion[];
  swot: OptionSwot[];
  synthesis: TiebreakerSynthesis;
  refinements: string[];
}

export interface AnalyzeRequestPayload {
  decision: string;
  options?: string[];
  context?: string;
  refinement?: string;
  previousTitle?: string;
}
