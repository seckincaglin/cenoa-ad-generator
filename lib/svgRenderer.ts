/**
 * Canvas-based text overlay renderer using @napi-rs/canvas
 *
 * Fonts are baked as woff2 base64 in fontData.ts and registered via
 * GlobalFonts.register(Buffer) — no filesystem access required.
 * This works reliably in Vercel Lambda and all serverless environments.
 */

import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import sharp from 'sharp';
import { INTER_BOLD_B64, INTER_REGULAR_B64 } from './fontData';

// Register fonts once per cold start
let fontsRegistered = false;

function registerFonts() {
  if (fontsRegistered) return;
  const boldBuf = Buffer.from(INTER_BOLD_B64, 'base64');
  const regularBuf = Buffer.from(INTER_REGULAR_B64, 'base64');
  const r1 = GlobalFonts.register(boldBuf, 'InterBold');
  const r2 = GlobalFonts.register(regularBuf, 'Inter');
  console.log(`[fonts] Bold: ${r1 ? 'OK' : 'FAILED'}, Regular: ${r2 ? 'OK' : 'FAILED'}`);
  fontsRegistered = true;
}

// ── Text wrapping ─────────────────────────────────────────────────────────────

type Ctx2D = ReturnType<ReturnType<typeof createCanvas>['getContext']>;

function wrapText(ctx: Ctx2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

// ── Constants ─────────────────────────────────────────────────────────────────

const LIME = '#c8ff00';
const DARK = 'rgba(15, 23, 42,';
const WHITE = '#ffffff';

// ── Color treatments per variation ────────────────────────────────────────────

interface ColorTreatment {
  modulate?: { brightness?: number; saturation?: number; hue?: number };
  linear?: [number, number];
}

const COLOR_TREATMENTS: ColorTreatment[] = [
  {},                                                                           // 0: Original
  { modulate: { brightness: 1.06, saturation: 1.25, hue: 12 } },             // 1: Warm/golden
  { modulate: { brightness: 0.96, saturation: 0.80, hue: -15 } },            // 2: Cool/moody
  { modulate: { brightness: 1.0,  saturation: 1.35, hue: 0 }, linear: [1.12, -15] }, // 3: Vibrant/punchy
  { modulate: { brightness: 1.03, saturation: 0.90, hue: 28 } },             // 4: Teal-warm
];

// ── Public API ────────────────────────────────────────────────────────────────

export interface TextOverlaySpec {
  headline: string;
  bodyCopy?: string;
  ctaText?: string;
  stage?: 'hook' | 'valueProp' | 'trust' | 'cta';
  variationIndex?: number;
}

/**
 * Composite background image + text overlay using @napi-rs/canvas.
 * Returns raw RGBA buffer (for GIF encoder) or PNG buffer.
 */
export async function compositeWithText(
  imageBuffer: Buffer,
  W: number,
  H: number,
  spec: TextOverlaySpec,
  outputFormat: 'raw' | 'png' = 'raw',
): Promise<Buffer> {
  registerFonts();

  const { headline, bodyCopy, ctaText, stage = 'hook', variationIndex = 0 } = spec;
  const s = Math.min(W, H) / 1080;
  const pad = Math.round(W * 0.07);

  // Resize background to exact dimensions + apply per-variation color treatment
  const treatment = COLOR_TREATMENTS[variationIndex] ?? {};
  let pipeline = sharp(imageBuffer).resize(W, H, { fit: 'cover', position: 'center' });
  if (treatment.modulate) pipeline = pipeline.modulate(treatment.modulate);
  if (treatment.linear) pipeline = pipeline.linear(treatment.linear[0], treatment.linear[1]);
  const bgResized = await pipeline.png().toBuffer();

  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // Draw background
  const bgImg = await loadImage(bgResized);
  ctx.drawImage(bgImg, 0, 0, W, H);

  // Gradient overlay
  const gradOpacity = stage === 'hook' ? 0.92 : stage === 'trust' ? 0.75 : 0.85;
  const gradMidY = Math.round(H * (stage === 'hook' ? 0.35 : 0.3));
  const grad = ctx.createLinearGradient(0, gradMidY, 0, H);
  grad.addColorStop(0, `${DARK} 0)`);
  grad.addColorStop(0.3, `${DARK} ${(gradOpacity * 0.8).toFixed(2)})`);
  grad.addColorStop(1, `${DARK} ${gradOpacity.toFixed(2)})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Lime accent bar at bottom
  const barH = Math.round((stage === 'cta' ? 8 : 5) * s);
  ctx.fillStyle = LIME;
  ctx.fillRect(0, H - barH, W, barH);

  // Layout constants
  const ctaH = Math.round(72 * s);
  const ctaY = Math.round(H - pad * 0.9 - ctaH);
  const headlineSz = Math.round((stage === 'hook' ? 64 : stage === 'cta' ? 52 : 56) * s);
  const bodySz = Math.round(24 * s);

  // HEADLINE
  ctx.font = `bold ${headlineSz}px InterBold`;
  ctx.fillStyle = LIME;
  ctx.textBaseline = 'top';
  const headLines = wrapText(ctx, headline, W - pad * 2);
  let y = Math.round(H * (stage === 'hook' || stage === 'valueProp' ? 0.38 : 0.43));
  for (const line of headLines) {
    ctx.fillText(line, pad, y);
    y += Math.round(headlineSz * 1.2);
  }

  // BODY COPY
  if (bodyCopy && stage !== 'cta') {
    ctx.font = `${bodySz}px Inter`;
    ctx.fillStyle = WHITE;
    y += Math.round(14 * s);
    const bodyLines = wrapText(ctx, bodyCopy, W - pad * 2);
    for (const line of bodyLines) {
      if (y > ctaY - bodySz * 2) break;
      ctx.fillText(line, pad, y);
      y += Math.round(bodySz * 1.4);
    }
  }

  // CTA BUTTON
  if (ctaText && stage === 'cta') {
    const ctaW = W - pad * 2;
    const ctaRx = Math.round(14 * s);
    ctx.fillStyle = LIME;
    ctx.beginPath();
    ctx.roundRect(pad, ctaY, ctaW, ctaH, ctaRx);
    ctx.fill();
    const ctaFontSz = Math.round(32 * s);
    ctx.font = `bold ${ctaFontSz}px InterBold`;
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ctaText, W / 2, ctaY + ctaH / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  const pngBuf = canvas.toBuffer('image/png');
  if (outputFormat === 'png') return pngBuf;

  // Convert to raw RGBA for GIF encoder
  return sharp(pngBuf).ensureAlpha().raw().toBuffer();
}
