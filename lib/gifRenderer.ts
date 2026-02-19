import sharp from 'sharp';
import GifEncoder from 'gif-encoder-2';
import type { CopyVariation } from '@/app/api/generate/route';

// ── Constants ────────────────────────────────────────────────────────────────
const LIME = '#c8ff00';
const DARK = '#0f172a';
const WHITE = '#ffffff';
const TEAL_ACCENT = '#85D7C9';

// ── Helpers ──────────────────────────────────────────────────────────────────

function escapeXml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Naively break text into lines based on approximate char width */
function wrapToLines(text: string, maxWidth: number, fontSize: number): string[] {
  // Approximate: avg char width ≈ fontSize * 0.58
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

// ── SVG frame builder ────────────────────────────────────────────────────────

interface FrameSpec {
  showHook: boolean;
  showValueProp: boolean;
  showTrust: boolean;
  showCTA: boolean;
  showBorder: boolean;
}

function buildFrameSVG(
  W: number,
  H: number,
  copy: CopyVariation,
  trustSignal: string,
  spec: FrameSpec,
): Buffer {
  const pad = Math.round(W * 0.07);
  const s = Math.min(W, H) / 1080;

  // Font sizes (scaled)
  const headlineSz = Math.round(56 * s);
  const subSz = Math.round(28 * s);
  const bodySz = Math.round(22 * s);
  const trustSz = Math.round(20 * s);
  const ctaFontSz = Math.round(28 * s);
  const logoIconSz = Math.round(22 * s);
  const logoFontSz = Math.round(18 * s);
  const ctaH = Math.round(68 * s);
  const ctaX = pad;
  const ctaY = Math.round(H - pad * 0.9 - ctaH);
  const ctaW = W - pad * 2;
  const ctaRx = Math.round(12 * s);
  const barH = Math.round(5 * s);

  // Gradient positions
  const gradMid = Math.round(H * 0.3);

  let body = '';

  // ── Always: gradient overlay ──────────────────────────────────────────────
  body += `
    <defs>
      <linearGradient id="ov" x1="0" y1="${gradMid}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">
        <stop offset="0%"   stop-color="${DARK}" stop-opacity="0"/>
        <stop offset="30%"  stop-color="${DARK}" stop-opacity="0.78"/>
        <stop offset="100%" stop-color="${DARK}" stop-opacity="0.97"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ov)"/>`;

  // Lime accent bar at bottom
  body += `<rect x="0" y="${H - barH}" width="${W}" height="${barH}" fill="${LIME}"/>`;

  // ── Logo (always shown) ───────────────────────────────────────────────────
  const logoX = pad;
  const logoY = Math.round(pad * 0.35);
  // Teal square (behind)
  body += `<rect x="${logoX}" y="${logoY + Math.round(logoIconSz * 0.13)}"
    width="${Math.round(logoIconSz * 0.57)}" height="${Math.round(logoIconSz * 0.76)}"
    fill="${TEAL_ACCENT}" fill-opacity="0.7"/>`;
  // White square (front)
  body += `<rect x="${logoX + Math.round(logoIconSz * 0.13)}" y="${logoY}"
    width="${Math.round(logoIconSz * 0.57)}" height="${Math.round(logoIconSz * 0.76)}"
    fill="${WHITE}"/>`;
  // CENOA text
  body += `<text
    x="${logoX + Math.round(logoIconSz * 0.85)}"
    y="${logoY + Math.round(logoIconSz * 0.62)}"
    fill="${WHITE}"
    font-family="'Arial Black', Arial, sans-serif"
    font-weight="bold"
    font-size="${logoFontSz}"
    dominant-baseline="auto">${escapeXml('CENOA')}</text>`;

  // ── Optional: lime border ─────────────────────────────────────────────────
  if (spec.showBorder) {
    const bw = Math.round(4 * s);
    const br = Math.round(10 * s);
    body += `<rect
      x="${bw}" y="${bw}"
      width="${W - bw * 2}" height="${H - bw * 2}"
      fill="none"
      stroke="${LIME}"
      stroke-width="${bw}"
      rx="${br}"/>`;
  }

  // ── Headline ──────────────────────────────────────────────────────────────
  if (spec.showHook) {
    const headLines = wrapToLines(copy.headline, W - pad * 2, headlineSz);
    // Position: start at 40% height, grow upward if needed
    let hy = Math.round(H * 0.38);
    // Clamp so it doesn't overflow into CTA area
    hy = Math.min(hy, ctaY - headLines.length * Math.round(headlineSz * 1.25) - Math.round(subSz * 3) - Math.round(30 * s));
    hy = Math.max(hy, Math.round(H * 0.28));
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
  }

  // ── Value prop (subheadline + body) ──────────────────────────────────────
  if (spec.showValueProp) {
    const headLines = wrapToLines(copy.headline, W - pad * 2, headlineSz);
    let hy = Math.round(H * 0.38) + headLines.length * Math.round(headlineSz * 1.2) + Math.round(8 * s);
    hy = Math.min(hy, ctaY - Math.round(subSz * 4) - Math.round(bodySz * 3) - Math.round(40 * s));

    // Subheadline
    const subLines = wrapToLines(copy.subheadline, W - pad * 2, subSz);
    for (const line of subLines) {
      body += `<text
        x="${pad}" y="${hy}"
        fill="${WHITE}"
        font-family="Arial, sans-serif"
        font-weight="500"
        font-size="${subSz}"
        dominant-baseline="auto">${escapeXml(line)}</text>`;
      hy += Math.round(subSz * 1.35);
    }
    hy += Math.round(6 * s);

    // Body copy
    const bodyLines = wrapToLines(copy.bodyCopy, W - pad * 2, bodySz);
    for (const line of bodyLines) {
      if (hy > ctaY - Math.round(trustSz * 3)) break;
      body += `<text
        x="${pad}" y="${hy}"
        fill="rgba(255,255,255,0.82)"
        font-family="Arial, sans-serif"
        font-size="${bodySz}"
        dominant-baseline="auto">${escapeXml(line)}</text>`;
      hy += Math.round(bodySz * 1.3);
    }
  }

  // ── Trust signal ──────────────────────────────────────────────────────────
  if (spec.showTrust) {
    const trustY = ctaY - Math.round(trustSz * 2.2);
    const trustText = `✓ ${trustSignal.substring(0, 65)}`;
    body += `<text
      x="${pad}" y="${trustY}"
      fill="${LIME}"
      font-family="Arial, sans-serif"
      font-weight="600"
      font-size="${trustSz}"
      dominant-baseline="auto">${escapeXml(trustText)}</text>`;
  }

  // ── CTA button ────────────────────────────────────────────────────────────
  if (spec.showCTA) {
    body += `<rect x="${ctaX}" y="${ctaY}" width="${ctaW}" height="${ctaH}" rx="${ctaRx}" fill="${LIME}"/>`;
    body += `<text
      x="${Math.round(W / 2)}" y="${Math.round(ctaY + ctaH / 2)}"
      fill="${DARK}"
      font-family="Arial, sans-serif"
      font-weight="700"
      font-size="${ctaFontSz}"
      text-anchor="middle"
      dominant-baseline="middle">${escapeXml(copy.ctaText)}</text>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`;
  return Buffer.from(svg, 'utf-8');
}

// ── Frame compositor ─────────────────────────────────────────────────────────

async function compositeFrame(
  bgBuffer: Buffer,
  W: number,
  H: number,
  copy: CopyVariation,
  trustSignal: string,
  spec: FrameSpec,
): Promise<Buffer> {
  const overlay = buildFrameSVG(W, H, copy, trustSignal, spec);

  const raw = await sharp(bgBuffer)
    .resize(W, H, { fit: 'cover', position: 'center' })
    .composite([{ input: overlay, gravity: 'northwest' }])
    .ensureAlpha()
    .raw()
    .toBuffer();

  return raw;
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
