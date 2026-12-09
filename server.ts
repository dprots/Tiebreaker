import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const decisionResponseSchema = {
  type: Type.OBJECT,
  required: [
    'title',
    'framingSummary',
    'options',
    'prosCons',
    'comparison',
    'swot',
    'synthesis',
  ],
  properties: {
    title: {
      type: Type.STRING,
      description: 'Short, clear 4-8 word title summarizing the decision.',
    },
    framingSummary: {
      type: Type.STRING,
      description: '2-sentence neutral executive framing of what is truly at stake in this decision.',
    },
    options: {
      type: Type.ARRAY,
      description: '2 to 4 distinct options being weighed. Use user-provided options if given; otherwise infer the natural choices (e.g., Proceed vs. Hold Off, or the named alternatives).',
      items: {
        type: Type.OBJECT,
        required: ['id', 'name', 'tagline'],
        properties: {
          id: { type: Type.STRING, description: 'Short slug ID such as opt_1, opt_2.' },
          name: { type: Type.STRING, description: 'Concise option label (2-5 words).' },
          tagline: { type: Type.STRING, description: 'One concise sentence describing this path.' },
        },
      },
    },
    prosCons: {
      type: Type.ARRAY,
      description: 'Detailed pros and cons for every option listed in options.',
      items: {
        type: Type.OBJECT,
        required: ['optionId', 'optionName', 'summary', 'pros', 'cons'],
        properties: {
          optionId: { type: Type.STRING },
          optionName: { type: Type.STRING },
          summary: { type: Type.STRING, description: 'One crisp sentence capturing the core upside vs downside of this option.' },
          pros: {
            type: Type.ARRAY,
            description: '3 to 5 distinct, concrete advantages.',
            items: {
              type: Type.OBJECT,
              required: ['point', 'explanation', 'impact'],
              properties: {
                point: { type: Type.STRING, description: 'Sharp 3-7 word headline.' },
                explanation: { type: Type.STRING, description: '1-2 grounded, specific sentences.' },
                impact: { type: Type.STRING, description: 'Must be exactly High, Medium, or Low.' },
              },
            },
          },
          cons: {
            type: Type.ARRAY,
            description: '3 to 5 distinct, concrete drawbacks or risks.',
            items: {
              type: Type.OBJECT,
              required: ['point', 'explanation', 'impact'],
              properties: {
                point: { type: Type.STRING, description: 'Sharp 3-7 word headline.' },
                explanation: { type: Type.STRING, description: '1-2 grounded, specific sentences.' },
                impact: { type: Type.STRING, description: 'Must be exactly High, Medium, or Low.' },
              },
            },
          },
        },
      },
    },
    comparison: {
      type: Type.ARRAY,
      description: '5 to 7 tailored evaluation criteria comparing every option side-by-side.',
      items: {
        type: Type.OBJECT,
        required: ['criterion', 'description', 'defaultWeight', 'cells'],
        properties: {
          criterion: { type: Type.STRING, description: 'Name of the criterion (2-4 words).' },
          description: { type: Type.STRING, description: 'Brief 6-12 word explanation of what this dimension measures.' },
          defaultWeight: { type: Type.INTEGER, description: 'Suggested importance from 1 to 5.' },
          cells: {
            type: Type.ARRAY,
            description: 'One assessment cell per option in options, matching optionId.',
            items: {
              type: Type.OBJECT,
              required: ['optionId', 'assessment', 'score'],
              properties: {
                optionId: { type: Type.STRING },
                assessment: { type: Type.STRING, description: 'Concrete 1-sentence comparison note for this option on this criterion.' },
                score: { type: Type.INTEGER, description: 'Relative score from 1 to 10 (10 = strongest on this criterion).' },
              },
            },
          },
        },
      },
    },
    swot: {
      type: Type.ARRAY,
      description: 'Full SWOT matrix for each option.',
      items: {
        type: Type.OBJECT,
        required: ['optionId', 'optionName', 'strengths', 'weaknesses', 'opportunities', 'threats'],
        properties: {
          optionId: { type: Type.STRING },
          optionName: { type: Type.STRING },
          strengths: {
            type: Type.ARRAY,
            description: '3 to 4 internal positive advantages.',
            items: {
              type: Type.OBJECT,
              required: ['point', 'detail'],
              properties: {
                point: { type: Type.STRING },
                detail: { type: Type.STRING },
              },
            },
          },
          weaknesses: {
            type: Type.ARRAY,
            description: '3 to 4 internal limitations or vulnerabilities.',
            items: {
              type: Type.OBJECT,
              required: ['point', 'detail'],
              properties: {
                point: { type: Type.STRING },
                detail: { type: Type.STRING },
              },
            },
          },
          opportunities: {
            type: Type.ARRAY,
            description: '3 to 4 external upside tailwinds or second-order gains.',
            items: {
              type: Type.OBJECT,
              required: ['point', 'detail'],
              properties: {
                point: { type: Type.STRING },
                detail: { type: Type.STRING },
              },
            },
          },
          threats: {
            type: Type.ARRAY,
            description: '3 to 4 external risks, market shifts, or downside scenarios.',
            items: {
              type: Type.OBJECT,
              required: ['point', 'detail'],
              properties: {
                point: { type: Type.STRING },
                detail: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
    synthesis: {
      type: Type.OBJECT,
      required: ['pivotalTradeoff', 'chooseIf', 'blindSpots', 'reversibilityNote'],
      properties: {
        pivotalTradeoff: {
          type: Type.STRING,
          description: '2 crisp sentences naming the single core tension that separates the options.',
        },
        chooseIf: {
          type: Type.ARRAY,
          description: 'One clear decision rule per option.',
          items: {
            type: Type.OBJECT,
            required: ['optionId', 'optionName', 'condition'],
            properties: {
              optionId: { type: Type.STRING },
              optionName: { type: Type.STRING },
              condition: { type: Type.STRING, description: 'Clear "Choose this path if..." statement.' },
            },
          },
        },
        blindSpots: {
          type: Type.ARRAY,
          description: '3 sharp, non-obvious questions to ask before committing.',
          items: {
            type: Type.OBJECT,
            required: ['question', 'whyItMatters'],
            properties: {
              question: { type: Type.STRING },
              whyItMatters: { type: Type.STRING },
            },
          },
        },
        reversibilityNote: {
          type: Type.STRING,
          description: '1-2 sentences assessing whether this is a one-way or two-way door decision and how to de-risk it.',
        },
      },
    },
  },
};

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : fallback;
  return Math.max(min, Math.min(max, n));
}

function normalizeImpact(value: unknown): 'High' | 'Medium' | 'Low' {
  if (typeof value === 'string') {
    const lower = value.trim().toLowerCase();
    if (lower === 'high') return 'High';
    if (lower === 'low') return 'Low';
  }
  return 'Medium';
}

function impactToDefaultWeight(impact: 'High' | 'Medium' | 'Low'): number {
  if (impact === 'High') return 5;
  if (impact === 'Low') return 2;
  return 3;
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      const status = (error as { status?: number })?.status;
      // Do not retry client-side / auth / quota errors
      if (status && status >= 400 && status < 500 && status !== 408) {
        throw error;
      }
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        decision?: unknown;
        options?: unknown;
        context?: unknown;
        refinement?: unknown;
        previousTitle?: unknown;
      };

      const decision = typeof body.decision === 'string' ? body.decision.trim() : '';
      if (!decision || decision.length < 4) {
        res.status(400).json({ error: 'Please describe the decision you need to make.' });
        return;
      }
      if (decision.length > 2000) {
        res.status(400).json({ error: 'Decision prompt is too long. Please keep it under 2,000 characters.' });
        return;
      }

      const rawOptions = Array.isArray(body.options)
        ? body.options
            .filter((item): item is string => typeof item === 'string')
            .map((item) => item.trim())
            .filter(Boolean)
            .slice(0, 4)
        : [];

      const context = typeof body.context === 'string' ? body.context.trim().slice(0, 2000) : '';
      const refinement = typeof body.refinement === 'string' ? body.refinement.trim().slice(0, 1000) : '';

      const ai = createGeminiClient();

      const promptLines = [
        `Decision to analyze: ${decision}`,
      ];

      if (rawOptions.length >= 2) {
        promptLines.push(`Specific options to compare:\n${rawOptions.map((o, i) => `${i + 1}. ${o}`).join('\n')}`);
      } else if (rawOptions.length === 1) {
        promptLines.push(`Primary option under consideration: ${rawOptions[0]} (compare this against the natural alternative such as declining, waiting, or keeping the status quo).`);
      } else {
        promptLines.push('Identify the 2 to 3 most natural distinct options implied by this decision.');
      }

      if (context) {
        promptLines.push(`Personal context, constraints, and priorities: ${context}`);
      }

      if (refinement) {
        promptLines.push(`Additional angle or refinement requested by the user: ${refinement}`);
      }

      const systemInstruction = [
        'You are a sharp, impartial decision strategist powering an application called The Tiebreaker.',
        'Your job is to help a real person see through ambiguity with concrete, candid, well-structured analysis across three frameworks: Pros & Cons, a weighted Comparison Table, and a SWOT Analysis, plus a practical Tiebreaker Synthesis.',
        'Rules:',
        '- Be specific to the user’s real decision and context. Avoid generic filler or obvious platitudes.',
        '- Remain fair and steel-man every option; do not force a premature biased verdict.',
        '- Ensure optionId values (opt_1, opt_2, etc.) match consistently across options, prosCons, comparison cells, swot, and synthesis.chooseIf.',
        '- For comparison scores (1-10), differentiate meaningfully across options where real differences exist rather than giving every option 7 or 8.',
        '- Keep prose crisp, scannable, and human—plain English, no corporate jargon or buzzwords.',
      ].join('\n');

      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: promptLines.join('\n\n'),
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: decisionResponseSchema,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.MEDIUM,
            },
          },
        }),
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'The analysis service returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        title: string;
        framingSummary: string;
        options: Array<{ id: string; name: string; tagline: string }>;
        prosCons: Array<{
          optionId: string;
          optionName: string;
          summary: string;
          pros: Array<{ point: string; explanation: string; impact: string }>;
          cons: Array<{ point: string; explanation: string; impact: string }>;
        }>;
        comparison: Array<{
          criterion: string;
          description: string;
          defaultWeight: number;
          cells: Array<{ optionId: string; assessment: string; score: number }>;
        }>;
        swot: Array<{
          optionId: string;
          optionName: string;
          strengths: Array<{ point: string; detail: string }>;
          weaknesses: Array<{ point: string; detail: string }>;
          opportunities: Array<{ point: string; detail: string }>;
          threats: Array<{ point: string; detail: string }>;
        }>;
        synthesis: {
          pivotalTradeoff: string;
          chooseIf: Array<{ optionId: string; optionName: string; condition: string }>;
          blindSpots: Array<{ question: string; whyItMatters: string }>;
          reversibilityNote: string;
        };
      };

      const now = new Date().toISOString();
      const analysisId = `dec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

      const normalizedOptions = (parsed.options ?? []).map((opt, idx) => ({
        id: opt.id || `opt_${idx + 1}`,
        name: opt.name || `Option ${idx + 1}`,
        tagline: opt.tagline || '',
      }));

      const normalizedProsCons = normalizedOptions.map((opt, oIdx) => {
        const match =
          parsed.prosCons?.find((p) => p.optionId === opt.id) ??
          parsed.prosCons?.[oIdx];

        return {
          optionId: opt.id,
          optionName: opt.name,
          summary: match?.summary ?? opt.tagline,
          pros: (match?.pros ?? []).map((item, idx) => {
            const impact = normalizeImpact(item.impact);
            return {
              id: `${opt.id}_pro_${idx + 1}`,
              point: item.point,
              explanation: item.explanation,
              impact,
              weight: impactToDefaultWeight(impact),
            };
          }),
          cons: (match?.cons ?? []).map((item, idx) => {
            const impact = normalizeImpact(item.impact);
            return {
              id: `${opt.id}_con_${idx + 1}`,
              point: item.point,
              explanation: item.explanation,
              impact,
              weight: impactToDefaultWeight(impact),
            };
          }),
        };
      });

      const normalizedComparison = (parsed.comparison ?? []).map((row, rIdx) => ({
        id: `crit_${rIdx + 1}`,
        criterion: row.criterion,
        description: row.description,
        weight: clampInt(row.defaultWeight, 1, 5, 3),
        cells: normalizedOptions.map((opt, oIdx) => {
          const cell =
            row.cells?.find((c) => c.optionId === opt.id) ??
            row.cells?.[oIdx];
          return {
            optionId: opt.id,
            assessment: cell?.assessment ?? 'Not assessed.',
            score: clampInt(cell?.score, 1, 10, 5),
          };
        }),
      }));

      const normalizedSwot = normalizedOptions.map((opt, oIdx) => {
        const match =
          parsed.swot?.find((s) => s.optionId === opt.id) ??
          parsed.swot?.[oIdx];
        return {
          optionId: opt.id,
          optionName: opt.name,
          strengths: (match?.strengths ?? []).map((item, idx) => ({
            id: `${opt.id}_str_${idx + 1}`,
            point: item.point,
            detail: item.detail,
          })),
          weaknesses: (match?.weaknesses ?? []).map((item, idx) => ({
            id: `${opt.id}_wk_${idx + 1}`,
            point: item.point,
            detail: item.detail,
          })),
          opportunities: (match?.opportunities ?? []).map((item, idx) => ({
            id: `${opt.id}_opp_${idx + 1}`,
            point: item.point,
            detail: item.detail,
          })),
          threats: (match?.threats ?? []).map((item, idx) => ({
            id: `${opt.id}_thr_${idx + 1}`,
            point: item.point,
            detail: item.detail,
          })),
        };
      });

      const normalizedChooseIf = normalizedOptions.map((opt, oIdx) => {
        const match =
          parsed.synthesis?.chooseIf?.find((c) => c.optionId === opt.id) ??
          parsed.synthesis?.chooseIf?.[oIdx];
        return {
          optionId: opt.id,
          optionName: opt.name,
          condition: match?.condition ?? `Choose ${opt.name} if it best matches your top priorities.`,
        };
      });

      res.json({
        id: analysisId,
        createdAt: now,
        updatedAt: now,
        title: parsed.title || decision.slice(0, 60),
        prompt: decision,
        context,
        framingSummary: parsed.framingSummary || '',
        options: normalizedOptions,
        prosCons: normalizedProsCons,
        comparison: normalizedComparison,
        swot: normalizedSwot,
        synthesis: {
          pivotalTradeoff: parsed.synthesis?.pivotalTradeoff || '',
          chooseIf: normalizedChooseIf,
          blindSpots: parsed.synthesis?.blindSpots || [],
          reversibilityNote: parsed.synthesis?.reversibilityNote || '',
        },
        refinements: refinement ? [refinement] : [],
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error('[api/analyze] error:', errObj?.message ?? error);

      if (errObj?.message === 'MISSING_API_KEY') {
        res.status(500).json({
          error: 'API key is not configured. Please check your Gemini API key in Settings > Secrets.',
        });
        return;
      }

      if (errObj?.status === 403 || errObj?.status === 400) {
        res.status(errObj.status).json({
          error: 'Unable to authorize the Gemini API request. Please verify your API key in Settings > Secrets.',
        });
        return;
      }

      if (errObj?.status === 429) {
        res.status(429).json({
          error: 'Rate limit reached. Please wait a moment and try again, or check your API quota in Settings > Secrets.',
        });
        return;
      }

      res.status(500).json({
        error: 'Could not complete the decision analysis right now. Please try again.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Tiebreaker server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
