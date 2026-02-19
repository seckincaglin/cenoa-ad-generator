import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { GoogleGenAI, Modality } from '@google/genai';
import { generateAllAdGifs } from '@/lib/gifRenderer';
import { buildAdvancedImagePrompt } from '@/lib/advancedPrompts';
import { generateCopyVariations, generateStoryCopy, type CopyVariation } from '@/lib/copyGeneration';
import { buildAllStoryPrompts } from '@/lib/storyPrompts';
import { generateAllStoryGifs } from '@/lib/storyGifRenderer';

// Vercel Pro/Teams: up to 5 min for image gen + GPT
export const maxDuration = 300;

// Lazy initialization to avoid build-time errors when env vars aren't available
let openai: OpenAI | null = null;
let gemini: GoogleGenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openai) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
}

function getGemini(): GoogleGenAI {
  if (!gemini) {
    gemini = new GoogleGenAI({ apiKey: process.env.GOOGLE_AI_API_KEY });
  }
  return gemini;
}

interface _OldCopyVariation {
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

// ── Persona → image prompt ────────────────────────────────────────────────────


// ── GPT-4o: copy generation ───────────────────────────────────────────────────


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

  const response = await getGemini().models.generateContent({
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


// ── Main orchestrator ─────────────────────────────────────────────────────────

async function generateImage(
  persona: string,
  aspectRatioId: string,
  referenceImageBase64?: string,
  feedback?: string,
  referenceDesc?: string,
): Promise<Buffer> {
  const imagePrompt = buildAdvancedImagePrompt(persona, referenceDesc, feedback);
  const geminiAspect = GEMINI_ASPECT[aspectRatioId] ?? '1:1';

  console.log(`[Gemini] Generating image — aspect: ${geminiAspect}`);
  console.log(`[Gemini] Prompt: ${imagePrompt.substring(0, 120)}...`);

  const buffer = await generateGeminiImage(
    imagePrompt,
    geminiAspect,
    referenceImageBase64,
    'image/jpeg',
  );

  console.log(`[Gemini] Success — ${buffer.length} bytes`);
  return buffer;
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
    const geminiAspect = GEMINI_ASPECT[aspectRatioId] ?? '1:1';

    // If reference image provided, describe it first with GPT-4o Vision
    // (short — parallel with image gen is fine)
    let referenceDesc: string | undefined;
    if (referenceImageBase64) {
      try {
        const visionRes = await getOpenAI().chat.completions.create({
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
    const [copyVariations, imageBuffer] = await Promise.all([
      generateCopyVariations(persona, hook, problem, valueProp, trustSignal, cta, feedback),
      generateImage(persona, aspectRatioId, referenceImageBase64, feedback, referenceDesc),
    ]);

    console.log(`[Generate] Got ${copyVariations.length} copy variations, image: ${imageBuffer.length} bytes (Gemini)`);

    // Pad to 5 variations if GPT-4o returned fewer
    const fullCopy: CopyVariation[] = Array.from({ length: 5 }, (_, i) =>
      copyVariations[i] ?? buildFallbackCopy(i, hook, valueProp, trustSignal, cta, persona),
    );

    // Return image as base64 data URL — client canvas composites text on top
    const mimeType = 'image/png'; // Always Gemini
    const imageDataUrl = `data:${mimeType};base64,${imageBuffer.toString('base64')}`;

    // If GIF format requested, generate 4-frame story sequence
    if (format === 'gif') {
      console.log('[Story GIF] Generating 4 distinct images for story frames...');
      
      // Build prompts for all 4 story stages
      const storyPrompts = buildAllStoryPrompts(
        persona,
        problem,
        valueProp,
        trustSignal,
        referenceDesc,
        feedback,
      );

      // Generate all 4 images in parallel (Gemini only, no Flux)
      const [hookImg, vpImg, trustImg, ctaImg, storyCopyVariations] = await Promise.all([
        generateGeminiImage(storyPrompts.hook, geminiAspect, referenceImageBase64, 'image/jpeg'),
        generateGeminiImage(storyPrompts.valueProp, geminiAspect, referenceImageBase64, 'image/jpeg'),
        generateGeminiImage(storyPrompts.trust, geminiAspect, undefined, 'image/jpeg'), // No reference for community scene
        generateGeminiImage(storyPrompts.cta, geminiAspect, undefined, 'image/jpeg'), // No reference for action scene
        generateStoryCopy(persona, hook, problem, valueProp, trustSignal, cta, feedback),
      ]);

      console.log(`[Story GIF] Got 4 images: hook=${hookImg.length}b, vp=${vpImg.length}b, trust=${trustImg.length}b, cta=${ctaImg.length}b`);
      console.log(`[Story GIF] Got ${storyCopyVariations.length} story copy variations`);

      // Pad to 5 variations if needed
      const fullStoryCopy = Array.from({ length: 5 }, (_, i) => 
        storyCopyVariations[i] ?? {
          hook: { headline: hook.substring(0, 60), bodyCopy: problem.substring(0, 100) },
          valueProp: { headline: valueProp.substring(0, 60), bodyCopy: valueProp.substring(0, 100) },
          trust: { headline: trustSignal.substring(0, 60), bodyCopy: trustSignal.substring(0, 100) },
          cta: { headline: cta.substring(0, 40), ctaText: cta.substring(0, 25) },
        }
      );

      // Generate animated GIFs (one per variation)
      console.log('[Story GIF] Encoding 5 animated GIFs...');
      const gifDataUrls = await generateAllStoryGifs(
        { hook: hookImg, valueProp: vpImg, trust: trustImg, cta: ctaImg },
        tw,
        th,
        fullStoryCopy,
      );
      console.log(`[Story GIF] Done — ${gifDataUrls.length} story GIFs generated`);

      return NextResponse.json({
        fluxImageDataUrl: imageDataUrl, // Keep for backward compatibility
        copyVariations: fullCopy, // Keep static copy for fallback
        gifDataUrls,
        targetWidth: tw,
        targetHeight: th,
        imageSource: 'gemini',
        format: 'gif',
        storyFrames: fullStoryCopy, // Include story copy for debugging
      });
    }

    return NextResponse.json({
      fluxImageDataUrl: imageDataUrl,   // kept same key for client compatibility
      copyVariations: fullCopy,
      targetWidth: tw,
      targetHeight: th,
      imageSource: 'gemini',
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
