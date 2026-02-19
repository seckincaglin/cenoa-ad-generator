import OpenAI from 'openai';

// Lazy initialization to avoid build-time errors when env vars aren't available
let openai: OpenAI | null = null;
function getOpenAI(): OpenAI {
  if (!openai) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
}

export interface CopyVariation {
  headline: string;
  subheadline: string;
  bodyCopy: string;
  ctaText: string;
}

/**
 * Generate conversion-optimized ad copy following AIDA framework
 * and advertising best practices (Ogilvy, Schwartz, Hopkins principles)
 */
export async function generateCopyVariations(
  persona: string,
  hook: string,
  problem: string,
  valueProp: string,
  trustSignal: string,
  cta: string,
  feedback?: string,
): Promise<CopyVariation[]> {
  const feedbackLine = feedback ? `\n\nUser Creative Direction: "${feedback}"` : '';

  const systemPrompt = `You are David Ogilvy reincarnated as an AI copywriter.

Your expertise:
- AIDA framework (Attention → Interest → Desire → Action)
- Specificity over vagueness (numbers, timeframes, concrete outcomes)
- Active voice, present tense, "you" language
- Power words (free, proven, instant, guaranteed, secret, save)
- Loss aversion psychology (what they're losing NOW)
- Social proof integration (specific numbers, real outcomes)

Your standards:
- NO corporate jargon ("leverage", "solutions", "synergies")
- NO passive voice ("can be", "is able to")
- NO vague claims ("better", "improved" without context)
- EVERY ad must be thumb-stopping, benefit-focused, and action-driving

You write for emerging-market freelancers who:
- Are skeptical (burned by competitors)
- Need specifics (exact savings, exact time)
- Want social proof (others like them succeeded)
- Respond to urgency (but not false scarcity)`;

  const userPrompt = `Create 5 conversion-optimized ad variations using these components:

═══ INPUTS ═══
Persona: ${persona}
Core Hook: ${hook}
Problem: ${problem}
Value Proposition: ${valueProp}
Trust Signal: ${trustSignal}
Base CTA: ${cta}${feedbackLine}

═══ REQUIREMENTS ═══

HEADLINES (5-8 words, 40-60 characters):
- Pattern interrupt (surprising fact, bold question, or specific claim)
- Include specific numbers when possible ("$500/year" not "money")
- Each must use different hook type:
  1. Loss aversion (what they're losing NOW)
  2. FOMO (others are switching/winning)
  3. Direct benefit (specific outcome + timeframe)
  4. Curiosity (unexpected reveal or question)
  5. Empowerment (identity/transformation)
- NO two headlines start with same word
- Active voice only ("Save $500" not "Savings of $500")

SUBHEADLINES (12-18 words, 80-110 characters):
- Expand on headline promise
- Include additional specificity
- Bridge to body copy
- Maintain urgency without false scarcity

BODY COPY (18-25 words, 120-150 characters):
- ONE specific benefit, clearly stated
- Include trust signal naturally
- Use present tense, "you" language
- End with urgency element

CTA TEXT (2-4 words, 15-25 characters):
- Start with action verb
- Include outcome or benefit
- Reduce friction if possible ("Free", "No card required")
- Options: "Start Saving Today", "Join Free", "Calculate Savings", "Switch Now", "Get Started Free"

═══ EXAMPLES OF GREAT VS BAD ═══

❌ BAD (vague, corporate, passive):
Headline: "Better Solutions for Your Business"
Body: "Our platform can help you save money and improve efficiency"
CTA: "Learn More"

✅ GOOD (specific, active, benefit-driven):
Headline: "You Lost $500 to Fees This Year"
Body: "Cenoa charges 0% on transfers. 50,000+ freelancers switched. Start saving today."
CTA: "Join Free →"

═══ OUTPUT FORMAT ═══
Return ONLY valid JSON (no markdown, no explanation):

{
  "variations": [
    {
      "headline": "...",
      "subheadline": "...",
      "bodyCopy": "...",
      "ctaText": "..."
    },
    ...5 total
  ]
}`;

  const res = await getOpenAI().chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.82, // Slightly lower for more consistency
    max_tokens: 2000,
  });

  try {
    const parsed = JSON.parse(res.choices[0].message.content || '{}');
    const variations = (parsed.variations || []).slice(0, 5);
    
    // Validate and clean
    return variations.map((v: any) => ({
      headline: String(v.headline || '').substring(0, 60),
      subheadline: String(v.subheadline || '').substring(0, 110),
      bodyCopy: String(v.bodyCopy || '').substring(0, 150),
      ctaText: String(v.ctaText || '').substring(0, 25),
    }));
  } catch (error) {
    console.error('[Copy] GPT-4o parsing failed:', error);
    return [];
  }
}

/**
 * Generate story-specific copy for 4-frame GIF sequence
 * Each frame has distinct psychological goal
 */
export async function generateStoryCopy(
  persona: string,
  hook: string,
  problem: string,
  valueProp: string,
  trustSignal: string,
  cta: string,
  feedback?: string,
): Promise<{
  hook: { headline: string; bodyCopy: string };
  valueProp: { headline: string; bodyCopy: string };
  trust: { headline: string; bodyCopy: string };
  cta: { headline: string; ctaText: string };
}[]> {
  const feedbackLine = feedback ? `\n\nUser Creative Direction: "${feedback}"` : '';

  const systemPrompt = `You are an expert in visual storytelling for social media advertising.

Your framework: Hook → Agitate → Solve → Proof → Action (HASPA)

Your specialty: 4-frame GIF narratives that:
- Build emotional tension (Frame 1: Problem)
- Release tension (Frame 2: Solution)
- Resolve doubt (Frame 3: Proof)
- Drive action (Frame 4: CTA)

Each frame must work standalone BUT create narrative flow together.`;

  const userPrompt = `Create 5 distinct 4-frame story sequences for animated GIF ads.

═══ INPUTS ═══
Persona: ${persona}
Hook: ${hook}
Problem: ${problem}
Value Proposition: ${valueProp}
Trust Signal: ${trustSignal}
CTA: ${cta}${feedbackLine}

═══ 4-FRAME STRUCTURE ═══

FRAME 1 - HOOK (1.5s display):
Goal: Pattern interrupt, stop scroll, create tension
Visual: Subject showing frustration/problem
Copy: Problem-focused question or bold statement (6-8 words headline + 8-12 words body)
Example: "Waiting 5 days for YOUR money?" / "Payoneer takes $100 every month. From you."

FRAME 2 - VALUE PROP (2s display):
Goal: Present solution, create desire, release tension
Visual: SAME subject, transformed (smiling, confident)
Copy: Solution headline + specific benefit (6-8 words headline + 12-18 words body)
Example: "Cenoa pays you in 24 hours" / "Zero fees. Zero delays. Your earnings, instantly in your account."

FRAME 3 - TRUST/PROOF (1.5s display):
Goal: Remove objections, build credibility
Visual: Community scene (diverse group, collaboration)
Copy: Social proof headline + trust element (6-8 words headline + 12-18 words body)
Example: "50,000+ freelancers switched to Cenoa" / "Trusted in 50+ countries. 4.8★ rating. $1B+ processed."

FRAME 4 - CTA (2.5s display):
Goal: Drive action, create urgency
Visual: Individual empowerment (clicking, confident gesture)
Copy: Action headline + CTA button text (4-6 words headline + 2-4 words CTA)
Example: "Start saving today" / CTA: "Join Free →"

═══ EMOTIONAL ARC ═══
Frame 1: Frustration (40%)
Frame 2: Relief (70%)
Frame 3: Belonging (60%)
Frame 4: Empowerment (90%)

═══ OUTPUT FORMAT ═══
Return ONLY valid JSON:

{
  "sequences": [
    {
      "hook": { "headline": "...", "bodyCopy": "..." },
      "valueProp": { "headline": "...", "bodyCopy": "..." },
      "trust": { "headline": "...", "bodyCopy": "..." },
      "cta": { "headline": "...", "ctaText": "..." }
    },
    ...5 total
  ]
}`;

  const res = await getOpenAI().chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.85,
    max_tokens: 2500,
  });

  try {
    const parsed = JSON.parse(res.choices[0].message.content || '{}');
    return (parsed.sequences || []).slice(0, 5);
  } catch (error) {
    console.error('[StoryCopy] GPT-4o parsing failed:', error);
    return [];
  }
}
