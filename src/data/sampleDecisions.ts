import type { DecisionAnalysis } from '../types/decision';

export interface QuickStartTemplate {
  id: string;
  label: string;
  decision: string;
  options: string[];
  context: string;
}

export const QUICK_START_TEMPLATES: QuickStartTemplate[] = [
  {
    id: 'career-move',
    label: 'Startup offer vs. current role',
    decision: 'Should I leave my stable senior role at an established company to join a 25-person Series A startup as a founding lead?',
    options: ['Join the Series A Startup', 'Stay at Current Company'],
    context: 'I have 14 months of savings, want faster leadership growth over the next 2 years, and value predictable evenings.',
  },
  {
    id: 'car-purchase',
    label: 'Buy an EV vs. keep paid-off car',
    decision: 'Should I buy a $38,000 used electric SUV now or keep driving my paid-off 2017 gas sedan for three more years?',
    options: ['Buy Used Electric SUV', 'Keep Paid-Off Sedan'],
    context: 'I drive about 11,000 miles per year, can install a Level 2 charger at home, and am also saving for a home remodel.',
  },
  {
    id: 'freelance-leap',
    label: 'Go independent vs. join agency',
    decision: 'Should I launch my own independent design consultancy or accept a director position at a boutique digital agency?',
    options: ['Launch Independent Consultancy', 'Join Boutique Agency'],
    context: 'I already have two warm retainer leads covering 55% of my monthly expenses, but I dislike business development.',
  },
];

export const INITIAL_SAMPLE_DECISION: DecisionAnalysis = {
  id: 'sample_austin_vs_chicago',
  createdAt: '2026-12-08T16:20:00.000Z',
  updatedAt: '2026-12-08T16:20:00.000Z',
  title: 'Relocate to Austin vs. Stay in Chicago',
  prompt: 'Should I relocate to Austin for a hybrid leadership role or stay in Chicago and remain fully remote with my current team?',
  context: 'Close friends and extended family live within an hour of Chicago. The Austin role pays 18% more with no state income tax, but requires 3 days per week in office.',
  framingSummary:
    'This decision weighs higher immediate financial velocity and in-person career visibility in Austin against deep social roots, lower logistical friction, and full remote autonomy in Chicago.',
  options: [
    {
      id: 'opt_1',
      name: 'Relocate to Austin',
      tagline: 'Higher take-home pay and in-person executive visibility, paired with rebuilding local roots.',
    },
    {
      id: 'opt_2',
      name: 'Stay in Chicago',
      tagline: 'Preserve established friendships, family proximity, and remote flexibility with slower near-term comp growth.',
    },
  ],
  prosCons: [
    {
      optionId: 'opt_1',
      optionName: 'Relocate to Austin',
      summary: 'Accelerates net income and leadership visibility, at the cost of commuting and leaving your support network.',
      pros: [
        {
          id: 'opt_1_pro_1',
          point: 'Substantial jump in net take-home pay',
          explanation: 'An 18% salary raise combined with zero state income tax meaningfully increases annual savings and investing capacity.',
          impact: 'High',
          weight: 5,
        },
        {
          id: 'opt_1_pro_2',
          point: 'Stronger executive visibility and promotion velocity',
          explanation: 'Being in the room three days a week builds informal trust with senior leadership that is harder to replicate remotely.',
          impact: 'High',
          weight: 4,
        },
        {
          id: 'opt_1_pro_3',
          point: 'Mild winters and year-round outdoor access',
          explanation: 'Escaping harsh Midwestern winters can improve day-to-day energy and outdoor routines from November through April.',
          impact: 'Medium',
          weight: 3,
        },
        {
          id: 'opt_1_pro_4',
          point: 'Dense local tech and startup ecosystem',
          explanation: 'Broadens your future local job options if you decide to change companies two or three years from now.',
          impact: 'Medium',
          weight: 3,
        },
      ],
      cons: [
        {
          id: 'opt_1_con_1',
          point: 'Rebuilding your social network from scratch',
          explanation: 'Moving away from family and close friends introduces a real 12-to-18 month social lag that money rarely offsets.',
          impact: 'High',
          weight: 5,
        },
        {
          id: 'opt_1_con_2',
          point: 'Loss of full remote schedule flexibility',
          explanation: 'Three days of Austin traffic and office routines reduce weekday autonomy and add commute fatigue.',
          impact: 'High',
          weight: 4,
        },
        {
          id: 'opt_1_con_3',
          point: 'Intense summer heat and moving costs',
          explanation: 'Four months of triple-digit heat plus relocation, lease turnover, and frequent flights back to Chicago erode part of the raise.',
          impact: 'Medium',
          weight: 3,
        },
      ],
    },
    {
      optionId: 'opt_2',
      optionName: 'Stay in Chicago',
      summary: 'Protects quality of life, family proximity, and daily autonomy, while accepting slower short-term compensation upside.',
      pros: [
        {
          id: 'opt_2_pro_1',
          point: 'Immediate proximity to family and close friends',
          explanation: 'Staying preserves effortless weekend dinners, emergency support, and long-standing relationships that compound over decades.',
          impact: 'High',
          weight: 5,
        },
        {
          id: 'opt_2_pro_2',
          point: 'Full remote autonomy and zero commute',
          explanation: 'Reclaiming 6 to 8 hours per week from commuting supports better health habits, focused deep work, and travel flexibility.',
          impact: 'High',
          weight: 5,
        },
        {
          id: 'opt_2_pro_3',
          point: 'Zero relocation disruption or upfront cost',
          explanation: 'Avoids moving expenses, housing search stress, and the productivity dip of settling into a new city.',
          impact: 'Medium',
          weight: 3,
        },
      ],
      cons: [
        {
          id: 'opt_2_con_1',
          point: 'Foregone compensation and tax advantage',
          explanation: 'Passing on an 18% raise plus lower income tax leaves tens of thousands of dollars on the table over three years.',
          impact: 'High',
          weight: 4,
        },
        {
          id: 'opt_2_con_2',
          point: 'Proximity bias in remote career advancement',
          explanation: 'Fully remote leads often have to work harder to stay top-of-mind when senior scope or director roles open up.',
          impact: 'Medium',
          weight: 4,
        },
        {
          id: 'opt_2_con_3',
          point: 'Risk of comfort-zone stagnation',
          explanation: 'Staying in familiar routines can quietly delay the stretch assignments that accelerate your next career chapter.',
          impact: 'Medium',
          weight: 3,
        },
      ],
    },
  ],
  comparison: [
    {
      id: 'crit_1',
      criterion: 'Net Financial Upside',
      description: 'After-tax income minus relocation, flights home, and housing delta.',
      weight: 4,
      cells: [
        {
          optionId: 'opt_1',
          assessment: '18% higher base and no state income tax deliver a clear surplus even after extra flights.',
          score: 9,
        },
        {
          optionId: 'opt_2',
          assessment: 'Predictable costs and no moving spend, but meaningfully slower savings rate.',
          score: 6,
        },
      ],
    },
    {
      id: 'crit_2',
      criterion: 'Career & Leadership Growth',
      description: 'Scope expansion, executive mentorship, and 2-year promotion trajectory.',
      weight: 4,
      cells: [
        {
          optionId: 'opt_1',
          assessment: 'In-person leadership seat accelerates visibility and high-trust sponsorship.',
          score: 8,
        },
        {
          optionId: 'opt_2',
          assessment: 'Solid current team, though remote visibility requires deliberate extra effort.',
          score: 6,
        },
      ],
    },
    {
      id: 'crit_3',
      criterion: 'Relationships & Belonging',
      description: 'Day-to-day closeness to family, close friends, and community.',
      weight: 5,
      cells: [
        {
          optionId: 'opt_1',
          assessment: 'Requires building a new social circle from zero and flying back for milestones.',
          score: 4,
        },
        {
          optionId: 'opt_2',
          assessment: 'Deep, established personal network already within an hour’s drive.',
          score: 9,
        },
      ],
    },
    {
      id: 'crit_4',
      criterion: 'Weekly Time & Autonomy',
      description: 'Control over schedule, commute load, and energy outside work hours.',
      weight: 4,
      cells: [
        {
          optionId: 'opt_1',
          assessment: '3 days in-office adds commute friction and fixed midday structure.',
          score: 5,
        },
        {
          optionId: 'opt_2',
          assessment: 'Full remote setup maximizes weekly flexibility and eliminates commuting.',
          score: 9,
        },
      ],
    },
    {
      id: 'crit_5',
      criterion: 'Reversibility & Safety Net',
      description: 'How easily you can unwind the decision in 12 to 18 months if unhappy.',
      weight: 3,
      cells: [
        {
          optionId: 'opt_1',
          assessment: 'Moving back is feasible after a 1-year lease, though costly in energy and logistics.',
          score: 6,
        },
        {
          optionId: 'opt_2',
          assessment: 'Low switching cost; you can still explore other remote or local leadership roles anytime.',
          score: 8,
        },
      ],
    },
  ],
  swot: [
    {
      optionId: 'opt_1',
      optionName: 'Relocate to Austin',
      strengths: [
        {
          id: 'opt_1_str_1',
          point: 'Immediate compensation step-change',
          detail: 'Salary lift plus zero state tax compounds quickly into savings or debt payoff.',
        },
        {
          id: 'opt_1_str_2',
          point: 'High-context leadership access',
          detail: 'In-office collaboration accelerates trust with peers and decision-makers.',
        },
        {
          id: 'opt_1_str_3',
          point: 'Fresh personal momentum',
          detail: 'A new environment often sparks deliberate habits, networking, and reinvention.',
        },
      ],
      weaknesses: [
        {
          id: 'opt_1_wk_1',
          point: 'Loss of effortless social safety net',
          detail: 'Every visit with close friends or family becomes a planned flight.',
        },
        {
          id: 'opt_1_wk_2',
          point: 'Hybrid commute drag',
          detail: 'Three office days per week compress personal errands and morning routines.',
        },
        {
          id: 'opt_1_wk_3',
          point: 'Upfront relocation overhead',
          detail: 'Deposits, moving trucks, and settling in consume both cash and mental bandwidth.',
        },
      ],
      opportunities: [
        {
          id: 'opt_1_opp_1',
          point: 'Broader regional career network',
          detail: 'Austin hosts a high concentration of growth-stage teams for future moves.',
        },
        {
          id: 'opt_1_opp_2',
          point: 'Faster path to director or VP scope',
          detail: 'Delivering visibly in-person can pull your next title bump forward by 12–18 months.',
        },
        {
          id: 'opt_1_opp_3',
          point: 'Negotiable relocation package',
          detail: 'You may be able to request a signing bonus or quarterly travel stipend back to Chicago.',
        },
      ],
      threats: [
        {
          id: 'opt_1_thr_1',
          point: 'Return-to-office creep',
          detail: 'A 3-day hybrid mandate can tighten to 4 or 5 days if company leadership shifts.',
        },
        {
          id: 'opt_1_thr_2',
          point: 'Rising property taxes and insurance',
          detail: 'Texas property taxes and utility costs can quietly offset state income tax savings if you buy.',
        },
        {
          id: 'opt_1_thr_3',
          point: 'Loneliness during the first year',
          detail: 'If work becomes stressful before you build local friendships, burnout hits harder.',
        },
      ],
    },
    {
      optionId: 'opt_2',
      optionName: 'Stay in Chicago',
      strengths: [
        {
          id: 'opt_2_str_1',
          point: 'Deep personal community',
          detail: 'Family and close friendships provide durable well-being that is hard to replace.',
        },
        {
          id: 'opt_2_str_2',
          point: 'Protected daily autonomy',
          detail: 'Zero commute gives back hundreds of hours per year for health and personal projects.',
        },
        {
          id: 'opt_2_str_3',
          point: 'Established credibility on current team',
          detail: 'You already have earned trust and institutional knowledge without proving yourself anew.',
        },
      ],
      weaknesses: [
        {
          id: 'opt_2_wk_1',
          point: 'Slower immediate wealth accumulation',
          detail: 'State income tax and flat base pay create a measurable 3-year earnings gap.',
        },
        {
          id: 'opt_2_wk_2',
          point: 'Lower spontaneous visibility',
          detail: 'Remote leaders miss hallway context unless they intentionally over-communicate.',
        },
        {
          id: 'opt_2_wk_3',
          point: 'Long winter stretches',
          detail: 'Short gray days from December to March can weigh on routine and mood.',
        },
      ],
      opportunities: [
        {
          id: 'opt_2_opp_1',
          point: 'Use the Austin offer as leverage',
          detail: 'You can test whether your current company will adjust compensation or expand your scope.',
        },
        {
          id: 'opt_2_opp_2',
          point: 'Pursue high-paying remote roles',
          detail: 'Staying keeps you open to coastal remote leadership roles without uprooting your life.',
        },
        {
          id: 'opt_2_opp_3',
          point: 'Seasonal travel flexibility',
          detail: 'Working remotely lets you spend a few winter weeks in a warmer city without relocating.',
        },
      ],
      threats: [
        {
          id: 'opt_2_thr_1',
          point: 'Future remote policy changes',
          detail: 'Your current employer could later tighten remote rules or shift hiring to hub cities.',
        },
        {
          id: 'opt_2_thr_2',
          point: 'Gradual career plateau',
          detail: 'Remaining in a comfortable role for too long can narrow your external market value.',
        },
        {
          id: 'opt_2_thr_3',
          point: 'Lingering regret over turning down growth',
          detail: 'If your current team stalls, you may wonder what the Austin trajectory would have unlocked.',
        },
      ],
    },
  ],
  synthesis: {
    pivotalTradeoff:
      'You are trading proven personal belonging and daily autonomy for a faster 2-year financial and career slope. Because both paths are solid, the tiebreaker comes down to whether you currently feel more constrained by income/growth or by time/connection.',
    chooseIf: [
      {
        optionId: 'opt_1',
        optionName: 'Relocate to Austin',
        condition:
          'Choose Austin if accelerating your leadership trajectory and savings over the next 24 months excites you more than keeping your current routine—and you are willing to invest deliberate energy into building new friendships.',
      },
      {
        optionId: 'opt_2',
        optionName: 'Stay in Chicago',
        condition:
          'Choose Chicago if proximity to family and remote daily freedom are non-negotiable anchors of your happiness, and you can negotiate a raise or pursue a higher-paying remote role within 6 months.',
      },
    ],
    blindSpots: [
      {
        question: 'Have you calculated the true net raise after 6 round-trip flights per year and higher Texas housing/property costs?',
        whyItMatters: 'Once travel home and moving friction are priced in, an 18% headline raise often shrinks closer to 10–12% in year one.',
      },
      {
        question: 'Would you still want the Austin job if the company went to 5 days in-office next year?',
        whyItMatters: 'Hybrid policies frequently harden over time; testing your tolerance for the worst-case policy reveals how fragile the upside is.',
      },
      {
        question: 'Can you negotiate a 60-day trial or higher remote scope with your current employer before deciding?',
        whyItMatters: 'Many decisions feel binary only because a third negotiated option was never put on the table.',
      },
    ],
    reversibilityNote:
      'This is mostly a two-way door if you rent for the first 12 months in Austin rather than buying immediately. Framing a move as a 1-year experiment lowers the emotional stakes dramatically.',
  },
  refinements: [],
};
