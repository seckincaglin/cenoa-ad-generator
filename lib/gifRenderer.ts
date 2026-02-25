import sharp from 'sharp';
import GifEncoder from 'gif-encoder-2';
import type { CopyVariation } from '@/lib/copyGeneration';
import { compositeWithText } from './svgRenderer';

// ── Constants ────────────────────────────────────────────────────────────────
const LIME = '#c8ff00';
const DARK = '#0f172a';
const WHITE = '#ffffff';
const TEAL_ACCENT = '#85D7C9';

// ── Helpers ──────────────────────────────────────────────────────────────────


interface FrameSpec {
  showHook: boolean;
  showValueProp: boolean;
  showTrust: boolean;
  showCTA: boolean;
  showBorder: boolean;
}

async function compositeFrame(
  bgBuffer: Buffer,
  W: number,
  H: number,
  copy: CopyVariation,
  trustSignal: string,
  spec: FrameSpec,
): Promise<Buffer> {
  // Simplified: show full ad (canvas-based rendering)
  // TODO: Restore progressive reveal if needed
  const bodyCopy = `${copy.bodyCopy}. ${trustSignal}`;
  return compositeWithText(bgBuffer, W, H, {
    headline: copy.headline,
    bodyCopy: spec.showCTA ? undefined : bodyCopy,
    ctaText: spec.showCTA ? copy.ctaText : undefined,
    stage: spec.showCTA ? 'cta' : 'hook',
  }, 'raw');
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Generate an animated GIF for a single ad variation.
 * Returns a Buffer of raw GIF bytes.
 */
export async function generateAdGif(
  imageBuffer: Buffer,
  targetWidth: number,
  targetHeight: number,
  copy: CopyVariation,
  trustSignal: string,
): Promise<Buffer> {
  // Scale to 50% for GIF to keep file sizes manageable
  const GW = Math.round(targetWidth / 2);
  const GH = Math.round(targetHeight / 2);

  // Pre-resize background once (PNG for lossless compositing)
  const bgResized = await sharp(imageBuffer)
    .resize(GW, GH, { fit: 'cover', position: 'center' })
    .png()
    .toBuffer();

  // Define animation frames
  const frameSpecs: Array<FrameSpec & { delay: number }> = [
    // Frame 1: Background + logo only
    { showHook: false, showValueProp: false, showTrust: false, showCTA: false, showBorder: false, delay: 800 },
    // Frame 2: + Headline
    { showHook: true,  showValueProp: false, showTrust: false, showCTA: false, showBorder: false, delay: 800 },
    // Frame 3: + Value prop
    { showHook: true,  showValueProp: true,  showTrust: false, showCTA: false, showBorder: false, delay: 800 },
    // Frame 4: + Trust signal
    { showHook: true,  showValueProp: true,  showTrust: true,  showCTA: false, showBorder: false, delay: 800 },
    // Frame 5: Full ad with CTA + lime border
    { showHook: true,  showValueProp: true,  showTrust: true,  showCTA: true,  showBorder: true,  delay: 1200 },
  ];

  // Initialize GIF encoder (octree is faster than neuquant)
  const encoder = new GifEncoder(GW, GH, 'octree', false);
  encoder.setRepeat(0);   // loop forever
  encoder.setQuality(10); // 1=best, 20=fastest
  encoder.start();

  for (const { delay, ...spec } of frameSpecs) {
    encoder.setDelay(delay);
    const raw = await compositeFrame(bgResized, GW, GH, copy, trustSignal, spec);
    // gif-encoder-2 addFrame accepts raw RGBA Buffer
    encoder.addFrame(raw as unknown as Uint8ClampedArray);
  }

  encoder.finish();
  return encoder.out.getData();
}

/**
 * Generate animated GIFs for all 5 copy variations.
 * Returns an array of base64-encoded data URLs.
 */
export async function generateAllAdGifs(
  imageBuffer: Buffer,
  targetWidth: number,
  targetHeight: number,
  copyVariations: CopyVariation[],
  trustSignal: string,
): Promise<string[]> {
  const results: string[] = [];

  for (const copy of copyVariations) {
    const gifBuffer = await generateAdGif(
      imageBuffer,
      targetWidth,
      targetHeight,
      copy,
      trustSignal,
    );
    results.push(`data:image/gif;base64,${gifBuffer.toString('base64')}`);
  }

  return results;
}
