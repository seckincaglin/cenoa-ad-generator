import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { GoogleGenAI, Modality } from '@google/genai';
import { generateAllAdGifs } from '@/lib/gifRenderer';

// Vercel Pro/Teams: up to 5 min for image gen + GPT
export const maxDuration = 300;

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const gemini = new GoogleGenAI({ apiKey: process.env.GOOGLE_AI_API_KEY });

export interface CopyVariation {
  headline: string;
  subheadline: string;
  bodyCopy: string;
  ctaText: string;
}

// ── Dimension maps ────────────────────────────────────────────────────────────

// Gemini 2.5 Flash Image supported aspect ratios
// Docs: 1:1, 9:16, 3:4, 2:3, 5:4, 4:5, 3:2, 4:3, 16:9, 21:9
const GEMINI_ASPECT: Record<string, string> = {
  square:   '1:1',
  story:    '9:16',
  feed:     '4:5',
  facebook: '16:9',   // closest to 1.91:1; client canvas crops to exact 1200×628
  linkedin: '16:9',
};

// Target output dimensions for canvas compositing
const TARGET_DIMS: Record<string, { tw: number; th: number }> = {
  square:   { tw: 1080, th: 1080 },
  story:    { tw: 1080, th: 1920 },
  feed:     { tw: 1080, th: 1350 },
  facebook: { tw: 1200, th: 628 },
  linkedin: { tw: 1200, th: 627 },
};

// Flux fallback safe dims (multiples of 32) — only used when Gemini fails
const FLUX_DIMS: Record<string, { fw: number; fh: number }> = {
  square:   { fw: 1024, fh: 1024 },
  story:    { fw: 576,  fh: 1024 },
  feed:     { fw: 832,  fh: 1024 },
  facebook: { fw: 1024, fh: 544  },
  linkedin: { fw: 1024, fh: 544  },
};

// ── Persona → image prompt ────────────────────────────────────────────────────

const PERSONA_IMAGE_PROMPTS: Record<string, string> = {
  'Amazon FBA Seller':
    'confident entrepreneur smiling at modern home office desk surrounded by shipping boxes and a laptop, warm golden-hour window light, professional business atmosphere, photorealistic commercial photography',
  'Amazon Dropshipper / Arbitrage':
    'young entrepreneur at triple monitor setup showing colorful e-commerce dashboards and profit charts, energetic home office, motivational atmosphere, photorealistic',
  'Etsy Seller (Physical Products)':
    'creative artisan smiling with beautifully arranged handmade products on a wooden workshop table, warm natural window light, cozy creative atmosphere, photorealistic lifestyle photography',
  'Etsy Seller (Digital Products)':
    'creative designer at minimal clean desk with vibrant digital art displayed on a wide monitor, aesthetic pastel workspace with plants, photorealistic',
  'Shopify Store Owner':
    'modern entrepreneur at a sleek standing desk, phone in hand showing an upward-trending sales analytics dashboard, professional confident atmosphere, photorealistic',
  'eBay Seller':
    'organized seller at a home studio setup photographing products with ring light, practical successful business atmosphere, photorealistic',
  'Upwork Freelancer':
    'professional freelancer deeply focused at laptop in a modern co-working space with city skyline view, successful and accomplished expression, photorealistic',
  'Fiverr Freelancer':
    'young creative professional at colorful aesthetic workstation with notebook and laptop, growth-mindset inspirational workspace, photorealistic',
  'Direct-to-Client Freelancer':
    'senior professional consultant at premium home executive office, mahogany desk with dual monitors, trustworthy accomplished atmosphere, photorealistic',
  'Remote Worker (via Deel / EOR)':
    'happy remote employee smiling during video call at a bright comfortable home office, work-from-anywhere professional international atmosphere, photorealistic',
  'Freelancer on Appen / iMerit':
    'person enjoying earning from laptop at comfortable modern home setting, relaxed side-income lifestyle, casual professional atmosphere, photorealistic',
  'Solopreneur / Content Creator':
    'dynamic content creator at aesthetic studio desk with mirrorless camera, laptop and ring light, inspiring creative entrepreneur atmosphere, photorealistic',
};

function buildImagePrompt(persona: string, referenceDesc?: string, feedback?: string): string {
  const base =
    PERSONA_IMAGE_PROMPTS[persona] ??
    'professional entrepreneur at modern minimalist office with laptop and smartphone, bright natural lighting, photorealistic commercial photography';

  let prompt =
    `${base}. Background has subtle navy blue tones (#1e3a8a). ` +
    `Professional marketing photography style. Cinematic, sharp, high-detail. ` +
    `No text or logos in the image.`;

  if (referenceDesc) {
    prompt += ` Inspired by this reference style: ${referenceDesc.substring(0, 150)}.`;
  }
  if (feedback) {
    prompt += ` User feedback for visual style: ${feedback.substring(0, 100)}.`;
  }
  return prompt;
}

// ── GPT-4o: copy generation ───────────────────────────────────────────────────

async function generateCopyVariations(
  persona: string,
  hook: string,
  problem: string,
  valueProp: string,
  trustSignal: string,
  cta: string,
  feedback?: string,
): Promise<CopyVariation[]> {
  const feedbackLine = feedback ? `\n\nUser feedback to incorporate: "${feedback}"` : '';

  const res = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content:
          'You are a world-class performance marketing copywriter for fintech targeting emerging-market freelancers and e-commerce sellers. You write punchy, urgent, human ad copy that converts. No fluff, no corporate speak.',
      },
      {
        role: 'user',
        content: `Create exactly 5 distinct ad copy variations from these components.

Target Persona: ${persona}
Hook: ${hook}
Problem: ${problem}
Value Proposition: ${valueProp}
Trust Signal: ${trustSignal}
Base CTA: ${cta}${feedbackLine}

Rules:
- Each variation must use a different emotional angle: (1) urgency/loss, (2) FOMO/social proof, (3) direct benefit/savings, (4) curiosity/question, (5) empowerment/identity
- Never start two headlines with the same word
- Use specific numbers from the data when possible
- Keep it punchy and human — no corporate speak
- headline: max 8 words
- subheadline: max 15 words
- bodyCopy: max 25 words
- ctaText: max 4 words, action-oriented

Return ONLY valid JSON: { "variations": [{ "headline": "...", "subheadline": "...", "bodyCopy": "...", "ctaText": "..." }, ...] } with exactly 5 objects.`,
      },
    ],
    temperature: 0.85,
    max_tokens: 1800,
  });

  try {
    const parsed = JSON.parse(res.choices[0].message.content || '{}');
    return (parsed.variations || []).slice(0, 5);
  } catch {
    return [];
  }
}

// ── Gemini 2.5 Flash Image: primary image generator ──────────────────────────

async function generateGeminiImage(
  prompt: string,
  aspectRatio: string,
  referenceImageBase64?: string,
  referenceImageMime = 'image/jpeg',
): Promise<Buffer> {
  // Build contents — include reference image if provided
  type GeminiPart =
    | { text: string }
    | { inlineData: { mimeType: string; data: string } };

  let contents: string | GeminiPart[];

  if (referenceImageBase64) {
    // Multi-modal: reference image + text prompt
    contents = [
      {
        inlineData: {
          mimeType: referenceImageMime,
          data: referenceImageBase64,
        },
      },
      {
        text:
          `Using the composition, mood, and visual style of this reference image as inspiration, ` +
          `generate a new photorealistic ad background: ${prompt}`,
      },
    ];
  } else {
    contents = prompt;
  }

  const response = await gemini.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: contents as string, // SDK accepts string | Part[] but TS type says string here
    config: {
      responseModalities: [Modality.IMAGE],
      imageConfig: { aspectRatio },
    },
  });

  // Extract the image from the response parts
  const candidates = response.candidates;
  if (!candidates || candidates.length === 0) {
    throw new Error('Gemini returned no candidates');
  }

  const parts = candidates[0].content?.parts;
  if (!parts || parts.length === 0) {
    throw new Error('Gemini returned no content parts');
  }

  for (const part of parts) {
    if (part.inlineData?.data) {
      return Buffer.from(part.inlineData.data, 'base64');
    }
  }

  throw new Error(
    `Gemini returned no image data. Parts: ${JSON.stringify(parts.map(p => Object.keys(p)))}`,
  );
}

// ── Flux.1 Pro: fallback image generator ─────────────────────────────────────

async function generateFluxImage(
  prompt: string,
  width: number,
  height: number,
): Promise<Buffer> {
  const submitRes = await fetch('https://api.bfl.ml/v1/flux-pro-1.1', {
    method: 'POST',
    headers: { 'X-Key': process.env.BFL_API_KEY!, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, width, height }),
  });

  if (!submitRes.ok) {
    throw new Error(`Flux submit failed (${submitRes.status}): ${await submitRes.text()}`);
  }

  const { id: taskId } = await submitRes.json();
  if (!taskId) throw new Error('No task ID from Flux');

  console.log(`[Flux fallback] task ${taskId} — polling...`);

  for (let i = 0; i < 45; i++) {
    await new Promise(r => setTimeout(r, 2000));

    const pollRes = await fetch(`https://api.bfl.ml/v1/get_result?id=${taskId}`, {
      headers: { 'X-Key': process.env.BFL_API_KEY! },
    });
    if (!pollRes.ok) continue;

    const data = await pollRes.json();
    console.log(`[Flux fallback] attempt ${i + 1}: ${data.status}`);

    if (data.status === 'Ready') {
      const url = data.result?.sample;
      if (!url) throw new Error('Flux ready but no image URL');
      const imgRes = await fetch(url);
      return Buffer.from(await imgRes.arrayBuffer());
    }
    if (['Error', 'Failed', 'Content Moderated', 'Request Moderated'].includes(data.status)) {
      throw new Error(`Flux failed: ${data.status}`);
    }
  }

  throw new Error('Flux timed out after 90 seconds');
}

// ── Main orchestrator ─────────────────────────────────────────────────────────

async function generateImage(
  persona: string,
  aspectRatioId: string,
  referenceImageBase64?: string,
  feedback?: string,
  referenceDesc?: string,
): Promise<{ imageBuffer: Buffer; source: 'gemini' | 'flux' }> {
  const imagePrompt = buildImagePrompt(persona, referenceDesc, feedback);
  const geminiAspect = GEMINI_ASPECT[aspectRatioId] ?? '1:1';
  const fluxDims = FLUX_DIMS[aspectRatioId] ?? { fw: 1024, fh: 1024 };

  // Try Gemini 2.5 Flash Image first
  try {
    console.log(`[Gemini] Generating image — aspect: ${geminiAspect}`);
    console.log(`[Gemini] Prompt: ${imagePrompt.substring(0, 120)}...`);

    const buffer = await generateGeminiImage(
      imagePrompt,
      geminiAspect,
      referenceImageBase64,
      'image/jpeg',
    );

    console.log(`[Gemini] Success — ${buffer.length} bytes`);
    return { imageBuffer: buffer, source: 'gemini' };
  } catch (geminiErr) {
    console.error('[Gemini] Failed, falling back to Flux:', geminiErr);
  }

  // Fallback: Flux.1 Pro
  console.log(`[Flux] Generating image — ${fluxDims.fw}×${fluxDims.fh}`);
  const buffer = await generateFluxImage(imagePrompt, fluxDims.fw, fluxDims.fh);
  console.log(`[Flux] Success — ${buffer.length} bytes`);
  return { imageBuffer: buffer, source: 'flux' };
}

// ── Fallback copy ─────────────────────────────────────────────────────────────

function buildFallbackCopy(
  i: number,
  hook: string,
  valueProp: string,
  trustSignal: string,
  cta: string,
  persona: string,
): CopyVariation {
  const fallbacks: CopyVariation[] = [
    { headline: hook.split(' ').slice(0, 7).join(' '),       subheadline: valueProp.substring(0, 55),  bodyCopy: `${trustSignal}. Join thousands.`,       ctaText: cta.substring(0, 20) },
    { headline: 'Stop Losing Money to Fees',                  subheadline: valueProp.substring(0, 55),  bodyCopy: `${trustSignal}. Switch today.`,           ctaText: 'Switch Now' },
    { headline: 'Your Money. Your Rules.',                    subheadline: valueProp.substring(0, 55),  bodyCopy: `Built for ${persona}s like you.`,          ctaText: 'Get Started Free' },
    { headline: 'Why Pay More?',                              subheadline: valueProp.substring(0, 55),  bodyCopy: `Cenoa charges less than 1%. ${trustSignal}.`, ctaText: 'Save More Today' },
    { headline: 'Join 50,000+ Earners',                      subheadline: valueProp.substring(0, 55),  bodyCopy: `${trustSignal}. Takes 3 minutes.`,         ctaText: 'Join Cenoa Free' },
  ];
  return fallbacks[i] ?? fallbacks[0];
}

// ── Route handler ─────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      persona,
      hook,
      problem,
      valueProp,
      trustSignal,
      cta,
      aspectRatioId = 'square',
      format = 'static',
      feedback,
      referenceImageBase64,
    } = body as {
      persona: string;
      hook: string;
      problem: string;
      valueProp: string;
      trustSignal: string;
      cta: string;
      aspectRatioId?: string;
      format?: 'static' | 'gif';
      feedback?: string;
      referenceImageBase64?: string;
    };

    const { tw, th } = TARGET_DIMS[aspectRatioId] ?? TARGET_DIMS.square;

    // If reference image provided, describe it first with GPT-4o Vision
    // (short — parallel with image gen is fine)
    let referenceDesc: string | undefined;
    if (referenceImageBase64) {
      try {
        const visionRes = await openai.chat.completions.create({
          model: 'gpt-4o',
          messages: [
            {
              role: 'user',
              content: [
                { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${referenceImageBase64}` } },
                { type: 'text', text: "Describe this ad's visual style in 2 sentences. Focus on: subject (person/product/setting), background, mood, color palette. Be concise." },
              ],
            },
          ],
          max_tokens: 150,
        });
        referenceDesc = visionRes.choices[0].message.content ?? undefined;
        console.log('[Reference] analysis:', referenceDesc);
      } catch (e) {
        console.warn('[Reference] analysis failed:', e);
      }
    }

    // Run copy generation + image generation in parallel
    console.log('[Generate] Starting parallel: GPT-4o copy + Gemini image');
    const [copyVariations, { imageBuffer, source }] = await Promise.all([
      generateCopyVariations(persona, hook, problem, valueProp, trustSignal, cta, feedback),
      generateImage(persona, aspectRatioId, referenceImageBase64, feedback, referenceDesc),
    ]);

    console.log(`[Generate] Got ${copyVariations.length} copy variations, image: ${imageBuffer.length} bytes (source: ${source})`);

    // Pad to 5 variations if GPT-4o returned fewer
    const fullCopy: CopyVariation[] = Array.from({ length: 5 }, (_, i) =>
      copyVariations[i] ?? buildFallbackCopy(i, hook, valueProp, trustSignal, cta, persona),
    );

    // Return image as base64 data URL — client canvas composites text on top
    const mimeType = source === 'gemini' ? 'image/png' : 'image/jpeg';
    const imageDataUrl = `data:${mimeType};base64,${imageBuffer.toString('base64')}`;

    // If GIF format requested, generate animated GIFs server-side
    if (format === 'gif') {
      console.log('[GIF] Generating animated GIFs for all 5 variations...');
      const gifDataUrls = await generateAllAdGifs(
        imageBuffer,
        tw,
        th,
        fullCopy,
        trustSignal,
      );
      console.log(`[GIF] Done — ${gifDataUrls.length} GIFs generated`);

      return NextResponse.json({
        fluxImageDataUrl: imageDataUrl,
        copyVariations: fullCopy,
        gifDataUrls,
        targetWidth: tw,
        targetHeight: th,
        imageSource: source,
        format: 'gif',
      });
    }

    return NextResponse.json({
      fluxImageDataUrl: imageDataUrl,   // kept same key for client compatibility
      copyVariations: fullCopy,
      targetWidth: tw,
      targetHeight: th,
      imageSource: source,
      format: 'static',
    });
  } catch (error) {
    console.error('[Generate] Fatal error:', error);
    return NextResponse.json(
      { error: 'Generation failed', details: String(error) },
      { status: 500 },
    );
  }
}
