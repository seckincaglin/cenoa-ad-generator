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

  const systemPrompt = `You are an elite direct-response copywriter who has generated $100M+ in ad revenue for fintech brands.

Your rules:
1. EVERY headline must contain at least one specific number or dollar amount — no vague claims ever
2. Active voice, present tense, second-person ("you / your") in every frame
3. NO corporate jargon — write like a trusted friend texting you urgent news
4. Each variation must have a completely distinct emotional tone (see variation mandates below)
5. Hook frames: pattern interrupt — lead with the pain/shock, not the brand
6. CTA frames: headline is the emotional payoff, button is the friction-free action

Variation tone mandates (you MUST follow exactly):
- Variation 1 (index 0): LOSS AVERSION — "you are losing real money right now, every day you wait"
- Variation 2 (index 1): FOMO / SOCIAL PROOF — "tens of thousands of people exactly like you already made the switch"
- Variation 3 (index 2): DIRECT BENEFIT / OUTCOME — "here is the exact dollar amount you keep, no guesswork"
- Variation 4 (index 3): CURIOSITY GAP — "there is a hidden truth your current provider doesn't want you to discover"
- Variation 5 (index 4): EMPOWERMENT / IDENTITY — "you deserve better and you are the kind of person who acts on it"`;

  const userPrompt = `Create 5 distinct 4-frame story sequences for animated GIF ads targeting: ${persona}

═══ CAMPAIGN INPUTS ═══
Hook context: ${hook}
Problem: ${problem}
Value Proposition: ${valueProp}
Trust Signal: ${trustSignal}
Base CTA: ${cta}${feedbackLine}

═══ FRAME-BY-FRAME REQUIREMENTS ═══

FRAME 1 — HOOK (pattern interrupt, stop the scroll):
• Tone: problem-focused shock/question — open a wound
• Headline: 5-8 words, MUST include a specific number or dollar figure
• BodyCopy: 10-15 words, agitate the pain with specifics — "every month", "right now", "while you read this"
• NO brand mentions in the hook headline
• Examples of great hooks: "You Lost $4,200 to Fees Last Year" / "Payoneer Pockets 9% of Every Dollar You Earn"

FRAME 2 — VALUE PROP (solution + specific outcome):
• Tone: relief + transformation — show the exact better future
• Headline: 6-8 words, MUST include a specific number/percentage/timeframe
• BodyCopy: 12-18 words, state the concrete outcome + how fast
• Examples: "Keep 99% of Every Dollar You Earn" / "Cenoa Charges 0.8% — Not the 9% You Pay Now"

FRAME 3 — TRUST / PROOF (remove objections):
• Tone: social proof + credibility — others like you already won
• Headline: 6-8 words, MUST include a specific social proof number (e.g. "50,000+", "4.8★", "$1B+")
• BodyCopy: 12-18 words, stack 2 trust signals (community size + rating OR countries + processed volume)
• Examples: "50,000+ Freelancers Already Switched to Cenoa" / "Trusted by 50,000 in 80 Countries. 4.8★"

FRAME 4 — CTA (drive action):
• Tone: empowerment + urgency without fake scarcity
• Headline: 4-6 words, emotional payoff — what their life looks like AFTER joining
• ctaText: 2-4 words, action verb first, remove friction (use "Free", "Now", "→")
• Examples: Headline: "Your Money Arrives Faster" / ctaText: "Join Free →"

═══ VARIATION-SPECIFIC TONE RULES ═══

Variation 1 — LOSS AVERSION:
All 4 frames must emphasize ongoing loss: "losing", "taken from you", "every payment costs you", "bleeding fees"
Hook must quantify the annual loss. CTA headline: something like "Stop Losing $X Today"

Variation 2 — FOMO / SOCIAL PROOF:
All 4 frames must reference the crowd: "50,000 others", "everyone is switching", "while you wait, they're saving"
Hook must reference others already winning. CTA headline: "Join the 50,000 Who Switched"

Variation 3 — DIRECT BENEFIT / OUTCOME:
All 4 frames are purely transactional — specific numbers, zero emotion, just math
Hook must show exact fee calculation. CTA headline: something like "Calculate Your Exact Savings"

Variation 4 — CURIOSITY GAP:
All 4 frames tease hidden knowledge: "what they don't tell you", "the fee clause buried on page 12", "the trick"
Hook must feel like a revelation. CTA headline: "See the Full Fee Breakdown"

Variation 5 — EMPOWERMENT / IDENTITY:
All 4 frames speak to self-worth and ambition: "you deserve", "professionals like you", "take back control"
Hook must call out the injustice, not just the math. CTA headline: "Claim What's Yours"

═══ QUALITY CHECKLIST (apply to every frame before outputting) ═══
✓ Does the headline contain a specific number or percentage?
✓ Is it written in active voice?
✓ Does it feel distinctly different from the other 4 variations?
✓ Is the bodyCopy 10-18 words (not a one-liner, not a paragraph)?
✓ Does the CTA ctaText start with an action verb?

═══ OUTPUT FORMAT ═══
Return ONLY valid JSON — no markdown, no explanation, no code fences:

{
  "sequences": [
    {
      "hook": { "headline": "...", "bodyCopy": "..." },
      "valueProp": { "headline": "...", "bodyCopy": "..." },
      "trust": { "headline": "...", "bodyCopy": "..." },
      "cta": { "headline": "...", "ctaText": "..." }
    },
    ...5 total, index 0 through 4
  ]
}`;

  const res = await getOpenAI().chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.75,
    max_tokens: 3500,
  });

  try {
    const parsed = JSON.parse(res.choices[0].message.content || '{}');
    return (parsed.sequences || []).slice(0, 5);
  } catch (error) {
    console.error('[StoryCopy] GPT-4o parsing failed:', error);
    return [];
  }
}
