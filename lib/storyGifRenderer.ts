/**
 * Story Sequence GIF Renderer
 * 
 * Generates 4-frame animated GIF telling conversion story:
 * Hook → Value Prop → Trust → CTA
 * 
 * Each frame has:
 * - Distinct AI-generated image
 * - Stage-specific copy
 * - Optimized timing for cognitive load
 */

import sharp from 'sharp';
import GifEncoder from 'gif-encoder-2';
import { STORY_FRAMES, type StoryStage } from './storyPrompts';

const LIME = '#c8ff00';
const DARK = '#0f172a';
const WHITE = '#ffffff';

function escapeXml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapToLines(text: string, maxWidth: number, fontSize: number): string[] {
  const charsPerLine = Math.floor(maxWidth / (fontSize * 0.58));
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (test.length <= charsPerLine) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

/**
 * Build SVG overlay for a story frame
 */
function buildStoryFrameSVG(
  W: number,
  H: number,
  stage: StoryStage,
  copy: { headline: string; bodyCopy?: string; ctaText?: string },
): Buffer {
  const pad = Math.round(W * 0.07);
  const s = Math.min(W, H) / 1080;

  // Font sizes
  const headlineSz = Math.round(stage === 'hook' ? 64 * s : stage === 'cta' ? 52 * s : 56 * s);
  const bodySz = Math.round(24 * s);
  const ctaFontSz = Math.round(32 * s);
  
  // CTA button dimensions (only for CTA frame)
  const ctaH = Math.round(72 * s);
  const ctaX = pad;
  const ctaY = Math.round(H - pad * 0.9 - ctaH);
  const ctaW = W - pad * 2;
  const ctaRx = Math.round(14 * s);
  
  // Gradient overlay
  const gradMid = Math.round(H * (stage === 'hook' ? 0.35 : 0.3));
  
  let body = '';

  // Gradient overlay (heavier for hook to show problem, lighter for others)
  const gradOpacity = stage === 'hook' ? 0.92 : stage === 'trust' ? 0.75 : 0.85;
  body += `
    <defs>
      <linearGradient id="ov" x1="0" y1="${gradMid}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${DARK}" stop-opacity="0"/>
        <stop offset="30%" stop-color="${DARK}" stop-opacity="${gradOpacity * 0.8}"/>
        <stop offset="100%" stop-color="${DARK}" stop-opacity="${gradOpacity}"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ov)"/>`;

  // Lime accent bar (thicker for CTA, standard for others)
  const barH = Math.round((stage === 'cta' ? 8 : 5) * s);
  body += `<rect x="0" y="${H - barH}" width="${W}" height="${barH}" fill="${LIME}"/>`;

  // HEADLINE
  const headLines = wrapToLines(copy.headline, W - pad * 2, headlineSz);
  let hy = Math.round(H * (stage === 'hook' || stage === 'valueProp' ? 0.4 : 0.45));
  hy = Math.min(hy, ctaY - headLines.length * Math.round(headlineSz * 1.25) - Math.round(bodySz * 3) - Math.round(40 * s));
  
  for (const line of headLines) {
    body += `<text
      x="${pad}" y="${hy}"
      fill="${LIME}"
      font-family="'Arial Black', Arial, sans-serif"
      font-weight="900"
      font-size="${headlineSz}"
      dominant-baseline="auto">${escapeXml(line)}</text>`;
    hy += Math.round(headlineSz * 1.2);
  }

  // BODY COPY (for hook, valueProp, trust stages)
  if (copy.bodyCopy && stage !== 'cta') {
    hy += Math.round(12 * s);
    const bodyLines = wrapToLines(copy.bodyCopy, W - pad * 2, bodySz);
    
    for (const line of bodyLines) {
      if (hy > ctaY - Math.round(bodySz * 2)) break;
      body += `<text
        x="${pad}" y="${hy}"
        fill="${WHITE}"
        font-family="Arial, sans-serif"
        font-weight="500"
        font-size="${bodySz}"
        dominant-baseline="auto">${escapeXml(line)}</text>`;
      hy += Math.round(bodySz * 1.35);
    }
  }

  // CTA BUTTON (only for CTA frame)
  if (copy.ctaText && stage === 'cta') {
    body += `<rect x="${ctaX}" y="${ctaY}" width="${ctaW}" height="${ctaH}" rx="${ctaRx}" fill="${LIME}"/>`;
    body += `<text
      x="${Math.round(W / 2)}" y="${Math.round(ctaY + ctaH / 2)}"
      fill="${DARK}"
      font-family="'Arial Black', Arial, sans-serif"
      font-weight="900"
      font-size="${ctaFontSz}"
      text-anchor="middle"
      dominant-baseline="middle">${escapeXml(copy.ctaText)}</text>`;
  }

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`, 'utf-8');
}

/**
 * Composite one story frame (image + overlay)
 */
async function compositeStoryFrame(
  imageBuffer: Buffer,
  W: number,
  H: number,
  stage: StoryStage,
  copy: { headline: string; bodyCopy?: string; ctaText?: string },
): Promise<Buffer> {
  const overlay = buildStoryFrameSVG(W, H, stage, copy);

  const raw = await sharp(imageBuffer)
    .resize(W, H, { fit: 'cover', position: 'center' })
    .composite([{ input: overlay, gravity: 'northwest' }])
    .ensureAlpha()
    .raw()
    .toBuffer();

  return raw;
}

/**
 * Generate 4-frame story GIF for one ad variation
 * 
 * @param imageBuffers - 4 image buffers (hook, valueProp, trust, cta)
 * @param targetWidth - Output width
 * @param targetHeight - Output height
 * @param storyCopy - Copy for each of 4 frames
 * @returns Animated GIF buffer
 */
export async function generateStoryGif(
  imageBuffers: {
    hook: Buffer;
    valueProp: Buffer;
    trust: Buffer;
    cta: Buffer;
  },
  targetWidth: number,
  targetHeight: number,
  storyCopy: {
    hook: { headline: string; bodyCopy: string };
    valueProp: { headline: string; bodyCopy: string };
    trust: { headline: string; bodyCopy: string };
    cta: { headline: string; ctaText: string };
  },
): Promise<Buffer> {
  // Scale to 50% for GIF file size optimization
  const GW = Math.round(targetWidth / 2);
  const GH = Math.round(targetHeight / 2);

  // Initialize GIF encoder
  const encoder = new GifEncoder(GW, GH, 'octree', false);
  encoder.setRepeat(0);   // Loop forever
  encoder.setQuality(9);  // Good quality (1=best/slow, 20=worst/fast)
  encoder.start();

  // Generate each frame
  for (const frame of STORY_FRAMES) {
    const stage = frame.stage;
    encoder.setDelay(frame.duration);

    // Get image and copy for this stage
    const imageBuffer = imageBuffers[stage];
    const copy = storyCopy[stage];

    // Pre-resize image
    const resizedImage = await sharp(imageBuffer)
      .resize(GW, GH, { fit: 'cover', position: 'center' })
      .png()
      .toBuffer();

    // Composite overlay
    const rawFrame = await compositeStoryFrame(
      resizedImage,
      GW,
      GH,
      stage,
      copy,
    );

    // Add to GIF
    encoder.addFrame(rawFrame as unknown as Uint8ClampedArray);
  }

  encoder.finish();
  return encoder.out.getData();
}

/**
 * Generate story GIFs for all 5 variations
 * 
 * @param imageBuffers - 4 image buffers for the story frames
 * @param targetWidth - Output width
 * @param targetHeight - Output height
 * @param storyCopyVariations - Array of 5 copy variations (each with 4 frames)
 * @returns Array of 5 GIF data URLs
 */
export async function generateAllStoryGifs(
  imageBuffers: {
    hook: Buffer;
    valueProp: Buffer;
    trust: Buffer;
    cta: Buffer;
  },
  targetWidth: number,
  targetHeight: number,
  storyCopyVariations: Array<{
    hook: { headline: string; bodyCopy: string };
    valueProp: { headline: string; bodyCopy: string };
    trust: { headline: string; bodyCopy: string };
    cta: { headline: string; ctaText: string };
  }>,
): Promise<string[]> {
  const results: string[] = [];

  for (const storyCopy of storyCopyVariations) {
    const gifBuffer = await generateStoryGif(
      imageBuffers,
      targetWidth,
      targetHeight,
      storyCopy,
    );
    results.push(`data:image/gif;base64,${gifBuffer.toString('base64')}`);
  }

  return results;
}
