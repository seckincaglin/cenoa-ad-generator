import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// Vercel Pro/Teams: allow up to 5 minutes for Flux + GPT
export const maxDuration = 300;

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface CopyVariation {
  headline: string;
  subheadline: string;
  bodyCopy: string;
  ctaText: string;
}

// Flux-safe dimensions (must be multiples of 32) → target output dimensions
const ASPECT_DIMS: Record<string, { fw: number; fh: number; tw: number; th: number }> = {
  square:   { fw: 1024, fh: 1024, tw: 1080, th: 1080 },
  story:    { fw: 576,  fh: 1024, tw: 1080, th: 1920 },
  feed:     { fw: 832,  fh: 1024, tw: 1080, th: 1350 },
  facebook: { fw: 1024, fh: 544,  tw: 1200, th: 628 },
  linkedin: { fw: 1024, fh: 544,  tw: 1200, th: 627 },
};

const PERSONA_IMAGE_PROMPTS: Record<string, string> = {
  'Amazon FBA Seller':
    'confident entrepreneur at modern home office desk surrounded by product boxes and a laptop, warm golden-hour lighting through window, professional business atmosphere, photorealistic commercial photography',
  'Amazon Dropshipper / Arbitrage':
    'young entrepreneur at triple monitor setup showing e-commerce dashboards and profit charts, energetic home office, motivational atmosphere, photorealistic',
  'Etsy Seller (Physical Products)':
    'creative artisan smiling with beautifully arranged handmade products on a wooden workshop table, warm natural window lighting, cozy creative atmosphere, photorealistic lifestyle photography',
  'Etsy Seller (Digital Products)':
    'creative designer at minimal clean desk with colorful digital art displayed on wide monitor, aesthetic pastel workspace with plants, photorealistic',
  'Shopify Store Owner':
    'modern entrepreneur at a sleek standing desk, phone in hand showing sales analytics dashboard with upward trending charts, professional confident atmosphere, photorealistic',
  'eBay Seller':
    'organized seller at home studio setup photographing products with professional lighting, practical successful business atmosphere, photorealistic',
  'Upwork Freelancer':
    'professional freelancer deeply focused at laptop in a modern co-working space with city view, successful and accomplished expression, photorealistic',
  'Fiverr Freelancer':
    'young creative professional at colorful aesthetic workstation with notebook and laptop, growth mindset inspirational workspace, photorealistic',
  'Direct-to-Client Freelancer':
    'senior professional consultant at premium home executive office, sophisticated mahogany desk with dual monitors, trustworthy accomplished atmosphere, photorealistic',
  'Remote Worker (via Deel / EOR)':
    'happy remote employee smiling during video call at bright comfortable home office, work-from-anywhere professional international atmosphere, photorealistic',
  'Freelancer on Appen / iMerit':
    'person enjoying earning from laptop at comfortable modern home setting, relaxed side income lifestyle, casual professional atmosphere, photorealistic',
  'Solopreneur / Content Creator':
    'dynamic content creator at aesthetic studio desk with camera, laptop and ring light, inspiring creative entrepreneur atmosphere, photorealistic',
};

function getFluxPrompt(persona: string, referenceDesc?: string): string {
  const base =
    PERSONA_IMAGE_PROMPTS[persona] ??
    'professional entrepreneur at modern minimalist office with laptop and smartphone, bright natural lighting, photorealistic commercial photography';

  let prompt = `${base}, subtle navy blue background tones, professional marketing photography, cinematic sharp, 8k`;
  if (referenceDesc) {
    prompt += `. Reference style: ${referenceDesc.substring(0, 120)}`;
  }
  return prompt;
}

async function generateCopyVariations(
  persona: string,
  hook: string,
  problem: string,
  valueProp: string,
  trustSignal: string,
  cta: string,
  feedback?: string
): Promise<CopyVariation[]> {
  const feedbackLine = feedback ? `\n\nUser feedback to incorporate: "${feedback}"` : '';

  const res = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content:
          'You are a world-class performance marketing copywriter for fintech products targeting emerging market freelancers and e-commerce sellers. You write punchy, urgent, deeply human ad copy that converts. No fluff, no corporate speak.',
      },
      {
        role: 'user',
        content: `Create exactly 5 distinct ad copy variations from these marketing components.

Target Persona: ${persona}
Hook: ${hook}
Problem: ${problem}
Value Proposition: ${valueProp}
Trust Signal: ${trustSignal}
Base CTA: ${cta}${feedbackLine}

Rules:
- Each variation must use a different emotional angle: (1) urgency/loss, (2) FOMO/social proof, (3) direct benefit/savings, (4) curiosity/question, (5) empowerment/identity
- Never start two headlines with the same word
- Use specific numbers from the data (fees, amounts, timeframes)
- Keep it punchy and human
- headline: max 8 words
- subheadline: max 15 words  
- bodyCopy: max 25 words
- ctaText: max 4 words, action-oriented and specific

Return ONLY valid JSON: { "variations": [{ "headline": "...", "subheadline": "...", "bodyCopy": "...", "ctaText": "..." }, ... ] } with exactly 5 objects.`,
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

async function generateFluxImage(
  prompt: string,
  width: number,
  height: number
): Promise<Buffer> {
  // Submit job to Flux Pro 1.1
  const submitRes = await fetch('https://api.bfl.ml/v1/flux-pro-1.1', {
    method: 'POST',
    headers: {
      'X-Key': process.env.BFL_API_KEY!,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt, width, height }),
  });

  if (!submitRes.ok) {
    const errText = await submitRes.text();
    throw new Error(`Flux submit failed (${submitRes.status}): ${errText}`);
  }

  const submitData = await submitRes.json();
  const taskId = submitData.id;
  if (!taskId) throw new Error(`No task ID from Flux. Response: ${JSON.stringify(submitData)}`);

  console.log(`Flux task submitted: ${taskId}. Polling...`);

  // Poll until Ready (max ~90 seconds, 2s intervals)
  for (let attempt = 0; attempt < 45; attempt++) {
    await new Promise(r => setTimeout(r, 2000));

    const pollRes = await fetch(`https://api.bfl.ml/v1/get_result?id=${taskId}`, {
      headers: { 'X-Key': process.env.BFL_API_KEY! },
    });

    if (!pollRes.ok) {
      console.warn(`Poll attempt ${attempt + 1} failed: ${pollRes.status}`);
      continue;
    }

    const pollData = await pollRes.json();
    console.log(`Flux status (attempt ${attempt + 1}): ${pollData.status}`);

    if (pollData.status === 'Ready') {
      const imageUrl = pollData.result?.sample;
      if (!imageUrl) throw new Error('Flux returned Ready but no image URL');
      // Download the image
      const imgRes = await fetch(imageUrl);
      if (!imgRes.ok) throw new Error(`Failed to download Flux image: ${imgRes.status}`);
      return Buffer.from(await imgRes.arrayBuffer());
    }

    if (['Error', 'Failed', 'Content Moderated', 'Request Moderated'].includes(pollData.status)) {
      throw new Error(`Flux generation failed: ${pollData.status} - ${JSON.stringify(pollData)}`);
    }
  }

  throw new Error('Flux generation timed out (90 seconds)');
}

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
      aspectRatioId,
      feedback,
      referenceImageBase64,
    } = body;

    const dims = ASPECT_DIMS[aspectRatioId] ?? ASPECT_DIMS.square;

    // Step 1: Analyze reference image if provided (quick GPT-4o Vision call)
    let referenceDesc: string | undefined;
    if (referenceImageBase64) {
      try {
        const visionRes = await openai.chat.completions.create({
          model: 'gpt-4o',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image_url',
                  image_url: { url: `data:image/jpeg;base64,${referenceImageBase64}` },
                },
                {
                  type: 'text',
                  text: "Describe this ad's visual composition in 2-3 sentences. Focus on: background type (photo/illustration/gradient), subjects (people, products, setting), mood, color palette. Be concise and specific.",
                },
              ],
            },
          ],
          max_tokens: 200,
        });
        referenceDesc = visionRes.choices[0].message.content ?? undefined;
        console.log('Reference analysis:', referenceDesc);
      } catch (e) {
        console.error('Reference image analysis failed:', e);
      }
    }

    // Step 2: Run GPT-4o copy generation + Flux image generation in parallel
    console.log('Starting parallel: GPT-4o copy + Flux image');
    const fluxPrompt = getFluxPrompt(persona, referenceDesc);
    console.log('Flux prompt:', fluxPrompt);

    const [copyVariations, fluxBuffer] = await Promise.all([
      generateCopyVariations(persona, hook, problem, valueProp, trustSignal, cta, feedback),
      generateFluxImage(fluxPrompt, dims.fw, dims.fh),
    ]);

    console.log(`Got ${copyVariations.length} copy variations, Flux image: ${fluxBuffer.length} bytes`);

    // Fill fallback copy if GPT returned fewer than 5
    const fullCopy: CopyVariation[] = Array.from({ length: 5 }, (_, i) => {
      const v = copyVariations[i];
      if (v) return v;
      // Generate fallback variations
      const fallbacks: CopyVariation[] = [
        { headline: hook.split(' ').slice(0, 7).join(' '), subheadline: valueProp.substring(0, 50), bodyCopy: `${trustSignal}. Join thousands of ${persona}s.`, ctaText: cta.substring(0, 20) },
        { headline: `Stop Losing Money to Fees`, subheadline: valueProp.substring(0, 50), bodyCopy: `${trustSignal}. Switch to Cenoa today.`, ctaText: 'Switch Now' },
        { headline: `Your Money. Your Rules.`, subheadline: valueProp.substring(0, 50), bodyCopy: `${trustSignal}. Built for ${persona}s.`, ctaText: 'Get Started Free' },
        { headline: `Why Pay More?`, subheadline: valueProp.substring(0, 50), bodyCopy: `${trustSignal}. Cenoa charges less than 1%.`, ctaText: 'Save More Today' },
        { headline: `Join 50,000+ Earners`, subheadline: valueProp.substring(0, 50), bodyCopy: `${trustSignal}. Join in 3 minutes.`, ctaText: 'Join Cenoa Free' },
      ];
      return fallbacks[i];
    });

    // The Flux image is returned as base64 to the client
    // Client-side canvas will composite text overlays on top
    const fluxImageDataUrl = `data:image/jpeg;base64,${fluxBuffer.toString('base64')}`;

    return NextResponse.json({
      fluxImageDataUrl,
      copyVariations: fullCopy,
      targetWidth: dims.tw,
      targetHeight: dims.th,
      fluxPrompt,
    });
  } catch (error) {
    console.error('Generate API error:', error);
    return NextResponse.json(
      { error: 'Generation failed', details: String(error) },
      { status: 500 }
    );
  }
}
