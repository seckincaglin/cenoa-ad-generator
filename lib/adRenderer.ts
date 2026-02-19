import type { ReferenceAnalysis } from '@/app/api/analyze-image/route';
import type { CopyVariation } from '@/app/api/generate/route';

export type { ReferenceAnalysis };

export interface AdConfig {
  // Legacy fields (kept for fallback)
  persona: string;
  hook: string;
  problem: string;
  valueProp: string;
  trustSignal: string;
  cta: string;
  width: number;
  height: number;
  template: 1 | 2 | 3 | 4 | 5;
  feedback?: string;
  referenceImageUrl?: string;
  referenceAnalysis?: ReferenceAnalysis;
  // AI-generated fields (new)
  fluxImageDataUrl?: string;
  aiCopy?: CopyVariation;
  // Animated GIF (when format='gif' is selected)
  gifDataUrl?: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const BLUE = '#1e3a8a';
const BLUE_LIGHT = '#1440BF';
const BLUE_MID = '#2563eb';
const LIME = '#c8ff00';
const WHITE = '#ffffff';
const DARK = '#0f172a';
const GRAY = '#64748b';
const LIGHT_GRAY = '#f1f5f9';
const TEAL = '#85D7C9';

export const TEMPLATE_NAMES: Record<number, string> = {
  1: 'Bold Headline',
  2: 'Problem / Solution Split',
  3: 'Testimonial Quote',
  4: 'Minimal Hierarchy',
  5: 'CTA Urgency Focus',
};

export const AI_TEMPLATE_NAMES: Record<number, string> = {
  1: 'Bottom Overlay',
  2: 'Top Panel',
  3: 'Center Card',
  4: 'Side Panel',
  5: 'Bold Strip',
};

// ── Utilities ─────────────────────────────────────────────────────────────────

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[n] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), x, currentY);
  return currentY + lineHeight;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function scaleFontSize(base: number, w: number, h: number): number {
  return Math.max(10, Math.round(base * Math.min(w, h) / 1080));
}

function drawCenoaLogo(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, width: number,
  color: 'blue' | 'white' | 'lime'
) {
  const height = width * (31 / 140);
  const mainColor   = color === 'white' ? WHITE : color === 'lime' ? LIME : BLUE_LIGHT;
  const accentColor = color === 'white' ? 'rgba(255,255,255,0.65)' : TEAL;
  const iconSize    = height;

  ctx.fillStyle = accentColor;
  ctx.fillRect(x, y + iconSize * 0.13, iconSize * 0.57, iconSize * 0.76);
  ctx.fillStyle = mainColor;
  ctx.fillRect(x + iconSize * 0.13, y, iconSize * 0.57, iconSize * 0.76);

  ctx.fillStyle = mainColor;
  ctx.font = `bold ${Math.round(height * 0.8)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CENOA', x + iconSize * 0.85, y + height * 0.5);
}

// Draw Flux image cover-fit on canvas
function drawFluxBackground(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  W: number,
  H: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = W / H;
  let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
  if (imgRatio > canvasRatio) {
    sw = img.naturalHeight * canvasRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / canvasRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
}

// ── AI Overlay Templates ──────────────────────────────────────────────────────
// These take a Flux image as background + AI-generated copy

// Template 1: Bottom gradient overlay — clean editorial feel
function renderAITemplate1(
  ctx: CanvasRenderingContext2D,
  cfg: AdConfig,
  img: HTMLImageElement,
  copy: CopyVariation
) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.07;
  const s = Math.min(W, H) / 1080;

  drawFluxBackground(ctx, img, W, H);

  // Gradient: transparent top → dark bottom
  const grad = ctx.createLinearGradient(0, H * 0.3, 0, H);
  grad.addColorStop(0, 'rgba(15,23,42,0)');
  grad.addColorStop(0.3, 'rgba(15,23,42,0.75)');
  grad.addColorStop(1, 'rgba(15,23,42,0.97)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Lime accent bar at very bottom
  ctx.fillStyle = LIME;
  ctx.fillRect(0, H - 5 * s, W, 5 * s);

  // Logo top-left
  drawCenoaLogo(ctx, pad, pad * 0.7, W * 0.18, 'white');

  const headlineSz = scaleFontSize(60, W, H);
  const subSz = scaleFontSize(30, W, H);
  const bodySz = scaleFontSize(24, W, H);
  const trustSz = scaleFontSize(21, W, H);
  const ctaH = scaleFontSize(72, W, H);

  const ctaY = H - pad * 0.9 - ctaH;

  // Work upwards from CTA
  let cursor = ctaY - s * 16;

  // Trust signal
  ctx.fillStyle = `rgba(200,255,0,0.85)`;
  ctx.font = `600 ${trustSz}px Inter, Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`✓ ${cfg.trustSignal.substring(0, 65)}`, pad, cursor);
  cursor -= trustSz * 1.4;

  // Body copy
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = `${bodySz}px Inter, Arial, sans-serif`;
  const bodyLines = breakIntoLines(ctx, copy.bodyCopy, W - pad * 2, bodySz);
  cursor -= bodyLines.length * bodySz * 1.3;
  let y = cursor;
  for (const line of bodyLines) {
    ctx.fillText(line, pad, y, W - pad * 2);
    y += bodySz * 1.3;
  }
  cursor -= s * 12;

  // Subheadline
  ctx.fillStyle = WHITE;
  ctx.font = `500 ${subSz}px Inter, Arial, sans-serif`;
  const subLines = breakIntoLines(ctx, copy.subheadline, W - pad * 2, subSz);
  cursor -= subLines.length * subSz * 1.35;
  y = cursor;
  for (const line of subLines) {
    ctx.fillText(line, pad, y, W - pad * 2);
    y += subSz * 1.35;
  }
  cursor -= s * 8;

  // Headline (lime, bold)
  ctx.fillStyle = LIME;
  ctx.font = `900 ${headlineSz}px Inter, 'Arial Black', Arial, sans-serif`;
  const headLines = breakIntoLines(ctx, copy.headline, W - pad * 2, headlineSz);
  cursor -= headLines.length * headlineSz * 1.2;
  // Clamp so it doesn't overlap the logo
  cursor = Math.max(cursor, H * 0.32);
  y = cursor;
  for (const line of headLines) {
    ctx.fillText(line, pad, y, W - pad * 2);
    y += headlineSz * 1.2;
  }

  // CTA Button
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, pad, ctaY, W - pad * 2, ctaH, 12 * s);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `700 ${scaleFontSize(30, W, H)}px Inter, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(copy.ctaText, W / 2, ctaY + ctaH / 2);
}

// Template 2: Top panel with branded header
function renderAITemplate2(
  ctx: CanvasRenderingContext2D,
  cfg: AdConfig,
  img: HTMLImageElement,
  copy: CopyVariation
) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.065;
  const s = Math.min(W, H) / 1080;

  drawFluxBackground(ctx, img, W, H);

  // Top gradient panel
  const panelH = H * 0.52;
  const topGrad = ctx.createLinearGradient(0, 0, 0, panelH);
  topGrad.addColorStop(0, 'rgba(15,23,42,0.97)');
  topGrad.addColorStop(0.85, 'rgba(15,23,42,0.88)');
  topGrad.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, panelH);

  // Bottom CTA strip
  const ctaH = scaleFontSize(74, W, H);
  const ctaY = H - ctaH - pad * 0.6;
  const btmGrad = ctx.createLinearGradient(0, ctaY - 30 * s, 0, H);
  btmGrad.addColorStop(0, 'rgba(15,23,42,0)');
  btmGrad.addColorStop(0.25, 'rgba(15,23,42,0.92)');
  btmGrad.addColorStop(1, 'rgba(15,23,42,0.98)');
  ctx.fillStyle = btmGrad;
  ctx.fillRect(0, ctaY - 30 * s, W, H - (ctaY - 30 * s));

  // Logo
  drawCenoaLogo(ctx, pad, pad * 0.65, W * 0.18, 'white');

  const headlineSz = scaleFontSize(56, W, H);
  const subSz = scaleFontSize(28, W, H);
  const bodySz = scaleFontSize(23, W, H);

  let y = H * 0.14;

  // Lime pill badge
  const pillH = 36 * s;
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, pad, y, W * 0.46, pillH, 8 * s);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `700 ${scaleFontSize(17, W, H)}px Inter, Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚡ CENOA · SEND MONEY SMARTER', pad + 8 * s, y + pillH / 2);
  y += pillH + 14 * s;

  // Headline
  ctx.fillStyle = WHITE;
  ctx.font = `900 ${headlineSz}px Inter, 'Arial Black', Arial, sans-serif`;
  ctx.textBaseline = 'top';
  const headLines = breakIntoLines(ctx, copy.headline, W - pad * 2, headlineSz);
  for (const line of headLines) {
    ctx.fillText(line, pad, y, W - pad * 2);
    y += headlineSz * 1.18;
  }
  y += 8 * s;

  // Subheadline (lime)
  ctx.fillStyle = LIME;
  ctx.font = `600 ${subSz}px Inter, Arial, sans-serif`;
  const subLines = breakIntoLines(ctx, copy.subheadline, W - pad * 2, subSz);
  for (const line of subLines) {
    ctx.fillText(line, pad, y, W - pad * 2);
    y += subSz * 1.3;
  }
  y += 8 * s;

  // Body copy
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = `${bodySz}px Inter, Arial, sans-serif`;
  const bodyLines = breakIntoLines(ctx, copy.bodyCopy, W - pad * 2, bodySz);
  for (const line of bodyLines) {
    ctx.fillText(line, pad, y, W - pad * 2);
    y += bodySz * 1.3;
  }

  // Trust signal at bottom (near CTA)
  ctx.fillStyle = 'rgba(200,255,0,0.88)';
  ctx.font = `600 ${scaleFontSize(20, W, H)}px Inter, Arial, sans-serif`;
  ctx.textBaseline = 'bottom';
  ctx.fillText(`✓ ${cfg.trustSignal.substring(0, 60)}`, pad, ctaY - 10 * s);

  // CTA Button
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, pad, ctaY, W - pad * 2, ctaH, 12 * s);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `700 ${scaleFontSize(30, W, H)}px Inter, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(copy.ctaText, W / 2, ctaY + ctaH / 2);
}

// Template 3: Center frosted card
function renderAITemplate3(
  ctx: CanvasRenderingContext2D,
  cfg: AdConfig,
  img: HTMLImageElement,
  copy: CopyVariation
) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.06;
  const s = Math.min(W, H) / 1080;

  drawFluxBackground(ctx, img, W, H);

  // Dark scrim
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillRect(0, 0, W, H);

  // Logo (visible over scrim)
  drawCenoaLogo(ctx, pad, pad * 0.7, W * 0.18, 'white');

  // Center card
  const cardW = W * 0.86;
  const cardH = H * 0.66;
  const cardX = (W - cardW) / 2;
  const cardY = (H - cardH) / 2;
  ctx.fillStyle = 'rgba(15,23,42,0.93)';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 20 * s);
  ctx.fill();
  // Lime border
  ctx.strokeStyle = LIME;
  ctx.lineWidth = 2.5 * s;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 20 * s);
  ctx.stroke();

  const innerPad = W * 0.065;
  const cx = cardX + innerPad;
  const cw = cardW - innerPad * 2;

  const headlineSz = scaleFontSize(52, W, H);
  const subSz = scaleFontSize(27, W, H);
  const bodySz = scaleFontSize(22, W, H);
  const ctaH = scaleFontSize(68, W, H);
  const ctaY = cardY + cardH - innerPad * 0.55 - ctaH;

  let y = cardY + innerPad * 0.85;

  // Headline
  ctx.fillStyle = LIME;
  ctx.font = `900 ${headlineSz}px Inter, 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const headLines = breakIntoLines(ctx, copy.headline, cw, headlineSz);
  for (const line of headLines) {
    ctx.fillText(line, cx, y, cw);
    y += headlineSz * 1.18;
  }

  // Lime divider
  ctx.fillStyle = LIME;
  ctx.fillRect(cx, y + 6 * s, cw * 0.3, 3 * s);
  y += 18 * s;

  // Subheadline
  ctx.fillStyle = WHITE;
  ctx.font = `500 ${subSz}px Inter, Arial, sans-serif`;
  const subLines = breakIntoLines(ctx, copy.subheadline, cw, subSz);
  for (const line of subLines) {
    ctx.fillText(line, cx, y, cw);
    y += subSz * 1.3;
  }
  y += 8 * s;

  // Body copy
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `${bodySz}px Inter, Arial, sans-serif`;
  const bodyLines = breakIntoLines(ctx, copy.bodyCopy, cw, bodySz);
  for (const line of bodyLines) {
    if (y + bodySz > ctaY - 40 * s) break; // don't overflow into CTA
    ctx.fillText(line, cx, y, cw);
    y += bodySz * 1.3;
  }

  // Trust signal
  const trustY = ctaY - 32 * s;
  ctx.fillStyle = 'rgba(200,255,0,0.82)';
  ctx.font = `600 ${scaleFontSize(19, W, H)}px Inter, Arial, sans-serif`;
  ctx.textBaseline = 'bottom';
  ctx.fillText(`✓ ${cfg.trustSignal.substring(0, 55)}`, cx, trustY);

  // CTA
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, cx, ctaY, cw, ctaH, 10 * s);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `700 ${scaleFontSize(28, W, H)}px Inter, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(copy.ctaText, W / 2, ctaY + ctaH / 2);
}

// Template 4: Left side panel
function renderAITemplate4(
  ctx: CanvasRenderingContext2D,
  cfg: AdConfig,
  img: HTMLImageElement,
  copy: CopyVariation
) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.055;
  const s = Math.min(W, H) / 1080;
  const panelW = W * 0.50;

  drawFluxBackground(ctx, img, W, H);

  // Left gradient panel
  const leftGrad = ctx.createLinearGradient(0, 0, panelW + W * 0.06, 0);
  leftGrad.addColorStop(0, 'rgba(15,23,42,0.98)');
  leftGrad.addColorStop(0.82, 'rgba(15,23,42,0.93)');
  leftGrad.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, panelW + W * 0.06, H);

  // Lime left accent bar
  ctx.fillStyle = LIME;
  ctx.fillRect(0, 0, 6 * s, H);

  // Logo
  drawCenoaLogo(ctx, pad * 1.2, pad * 0.8, panelW * 0.52, 'white');

  const headlineSz = scaleFontSize(50, W, H);
  const subSz = scaleFontSize(26, W, H);
  const bodySz = scaleFontSize(21, W, H);
  const ctaH = scaleFontSize(68, W, H);
  const textWidth = panelW - pad * 2.4;
  const ctaY = H - pad * 1.3 - ctaH;

  let y = H * 0.2;

  // Headline
  ctx.fillStyle = LIME;
  ctx.font = `900 ${headlineSz}px Inter, 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const headLines = breakIntoLines(ctx, copy.headline, textWidth, headlineSz);
  for (const line of headLines.slice(0, 3)) {
    ctx.fillText(line, pad * 1.2, y, textWidth);
    y += headlineSz * 1.18;
  }

  // Divider
  ctx.fillStyle = LIME;
  ctx.fillRect(pad * 1.2, y + 5 * s, textWidth * 0.35, 3 * s);
  y += 18 * s;

  // Subheadline
  ctx.fillStyle = WHITE;
  ctx.font = `500 ${subSz}px Inter, Arial, sans-serif`;
  const subLines = breakIntoLines(ctx, copy.subheadline, textWidth, subSz);
  for (const line of subLines) {
    ctx.fillText(line, pad * 1.2, y, textWidth);
    y += subSz * 1.3;
  }
  y += 8 * s;

  // Body copy
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `${bodySz}px Inter, Arial, sans-serif`;
  const bodyLines = breakIntoLines(ctx, copy.bodyCopy, textWidth, bodySz);
  for (const line of bodyLines) {
    if (y + bodySz > ctaY - 42 * s) break;
    ctx.fillText(line, pad * 1.2, y, textWidth);
    y += bodySz * 1.3;
  }

  // Trust
  ctx.fillStyle = 'rgba(200,255,0,0.82)';
  ctx.font = `600 ${scaleFontSize(19, W, H)}px Inter, Arial, sans-serif`;
  ctx.textBaseline = 'bottom';
  ctx.fillText(`✓ ${cfg.trustSignal.substring(0, 48)}`, pad * 1.2, ctaY - 10 * s);

  // CTA
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, pad * 1.2, ctaY, panelW - pad * 2.4, ctaH, 10 * s);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `700 ${scaleFontSize(24, W, H)}px Inter, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(copy.ctaText, pad * 1.2 + (panelW - pad * 2.4) / 2, ctaY + ctaH / 2);
}

// Template 5: Bold lime stripe headline
function renderAITemplate5(
  ctx: CanvasRenderingContext2D,
  cfg: AdConfig,
  img: HTMLImageElement,
  copy: CopyVariation
) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.06;
  const s = Math.min(W, H) / 1080;

  drawFluxBackground(ctx, img, W, H);

  // Dark scrim
  ctx.fillStyle = 'rgba(15,23,42,0.52)';
  ctx.fillRect(0, 0, W, H);

  // Lime stripe in the middle
  const stripeH = H * 0.135;
  const stripeY = H * 0.42;
  ctx.fillStyle = LIME;
  ctx.fillRect(0, stripeY, W, stripeH);

  // Logo top
  drawCenoaLogo(ctx, pad, pad * 0.7, W * 0.18, 'white');

  const headSz = scaleFontSize(44, W, H);
  const subSz = scaleFontSize(28, W, H);
  const bodySz = scaleFontSize(22, W, H);
  const ctaH = scaleFontSize(80, W, H);

  // Headline on stripe (dark text, single line clamped)
  ctx.fillStyle = DARK;
  ctx.font = `900 ${headSz}px Inter, 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let headline = copy.headline;
  while (ctx.measureText(headline).width > W - pad * 2 && headline.includes(' ')) {
    headline = headline.substring(0, headline.lastIndexOf(' '));
  }
  ctx.fillText(headline, W / 2, stripeY + stripeH / 2);

  // Subheadline above stripe
  ctx.fillStyle = WHITE;
  ctx.font = `600 ${subSz}px Inter, Arial, sans-serif`;
  ctx.textBaseline = 'bottom';
  const subLines = breakIntoLines(ctx, copy.subheadline, W - pad * 2, subSz);
  let sy = stripeY - 14 * s;
  for (let i = subLines.length - 1; i >= 0; i--) {
    ctx.fillText(subLines[i], W / 2, sy, W - pad * 2);
    sy -= subSz * 1.3;
  }

  // Body copy above subheadline
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = `${bodySz}px Inter, Arial, sans-serif`;
  const bodyLines = breakIntoLines(ctx, copy.bodyCopy, W - pad * 2, bodySz);
  let by = sy - 8 * s;
  for (let i = bodyLines.length - 1; i >= 0; i--) {
    ctx.fillText(bodyLines[i], W / 2, by, W - pad * 2);
    by -= bodySz * 1.3;
  }

  // Trust below stripe
  ctx.fillStyle = LIME;
  ctx.font = `700 ${scaleFontSize(21, W, H)}px Inter, Arial, sans-serif`;
  ctx.textBaseline = 'top';
  ctx.fillText(`✓ ${cfg.trustSignal.substring(0, 55)}`, W / 2, stripeY + stripeH + 14 * s, W - pad * 2);

  // CTA pill at bottom
  const ctaW = W * 0.78;
  const ctaX = (W - ctaW) / 2;
  const ctaY = H - pad - ctaH;
  ctx.fillStyle = BLUE;
  drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, 40 * s);
  ctx.fill();
  ctx.strokeStyle = LIME;
  ctx.lineWidth = 3 * s;
  drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, 40 * s);
  ctx.stroke();
  ctx.fillStyle = LIME;
  ctx.font = `700 ${scaleFontSize(30, W, H)}px Inter, Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText(copy.ctaText, W / 2, ctaY + ctaH / 2);
}

// ── Text break helper ──────────────────────────────────────────────────────────

function breakIntoLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  _fontSize: number
): string[] {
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
  return lines;
}

// ── Legacy Pure Templates (no Flux image) ─────────────────────────────────────

function renderTemplate1(ctx: CanvasRenderingContext2D, cfg: AdConfig) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.07;
  const s = Math.min(W, H) / 1080;

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, BLUE);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = LIME;
  ctx.fillRect(0, 0, pad * 0.3, H);

  ctx.fillStyle = LIME;
  ctx.globalAlpha = 0.12;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(W - pad * 0.5 - i * pad * 0.4, pad * 0.8, s * 60, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawCenoaLogo(ctx, pad * 1.3, pad * 0.6, W * 0.18, 'white');

  ctx.fillStyle = LIME;
  ctx.font = `900 ${scaleFontSize(72, W, H)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const hookY = H * 0.18;
  const afterHook = wrapText(ctx, cfg.hook, pad * 1.3, hookY, W - pad * 2.6, scaleFontSize(80, W, H));

  ctx.fillStyle = WHITE;
  ctx.font = `${scaleFontSize(34, W, H)}px Arial, sans-serif`;
  const afterVP = wrapText(ctx, cfg.valueProp, pad * 1.3, afterHook + H * 0.04, W - pad * 2.6, scaleFontSize(44, W, H));

  const badgeY = afterVP + H * 0.03;
  ctx.fillStyle = LIME;
  ctx.globalAlpha = 0.15;
  drawRoundedRect(ctx, pad * 1.3, badgeY, W - pad * 2.6, scaleFontSize(60, W, H), s * 10);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(26, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✓ ${cfg.trustSignal}`, W / 2, badgeY + scaleFontSize(30, W, H));

  const ctaH = scaleFontSize(80, W, H);
  const ctaW = Math.min(W - pad * 2.6, s * 800);
  const ctaX = (W - ctaW) / 2;
  const ctaY = H - pad * 1.8;
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, ctaX, ctaY - ctaH / 2, ctaW, ctaH, s * 12);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(32, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.cta.length > 42 ? cfg.cta.slice(0, 42) + '…' : cfg.cta, W / 2, ctaY);
}

function renderTemplate2(ctx: CanvasRenderingContext2D, cfg: AdConfig) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.07;
  const s = Math.min(W, H) / 1080;

  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 0, W / 2, H);
  ctx.fillStyle = WHITE;
  ctx.fillRect(W / 2, 0, W / 2, H);
  ctx.fillStyle = LIME;
  ctx.fillRect(W / 2 - s * 4, 0, s * 8, H);

  drawCenoaLogo(ctx, pad, pad * 0.7, W * 0.2, 'white');

  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(22, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('THE PROBLEM', pad, H * 0.2);

  ctx.fillStyle = WHITE;
  ctx.font = `bold ${scaleFontSize(40, W, H)}px Arial, sans-serif`;
  wrapText(ctx, cfg.hook, pad, H * 0.27, W / 2 - pad * 1.5, scaleFontSize(50, W, H));

  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = `${scaleFontSize(26, W, H)}px Arial, sans-serif`;
  const short = cfg.problem.length > 100 ? cfg.problem.slice(0, 100) + '…' : cfg.problem;
  wrapText(ctx, short, pad, H * 0.55, W / 2 - pad * 1.5, scaleFontSize(36, W, H));

  ctx.fillStyle = BLUE;
  ctx.font = `bold ${scaleFontSize(22, W, H)}px Arial, sans-serif`;
  ctx.fillText('THE SOLUTION', W / 2 + pad, H * 0.2);

  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(38, W, H)}px Arial, sans-serif`;
  wrapText(ctx, cfg.valueProp, W / 2 + pad, H * 0.27, W / 2 - pad * 1.5, scaleFontSize(50, W, H));

  const ctaH = scaleFontSize(70, W, H);
  const ctaW = W / 2 - pad * 2;
  ctx.fillStyle = BLUE;
  drawRoundedRect(ctx, W / 2 + pad, H - pad * 1.5 - ctaH, ctaW, ctaH, s * 10);
  ctx.fill();
  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(26, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.cta.length > 35 ? cfg.cta.slice(0, 35) + '…' : cfg.cta, W * 0.75, H - pad * 1.5 - ctaH / 2);
}

function renderTemplate3(ctx: CanvasRenderingContext2D, cfg: AdConfig) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.07;
  const s = Math.min(W, H) / 1080;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 0, W, H * 0.08);
  drawCenoaLogo(ctx, pad, H * 0.01, W * 0.2, 'white');

  ctx.fillStyle = LIME;
  ctx.globalAlpha = 0.28;
  ctx.font = `${scaleFontSize(300, W, H)}px Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('"', pad * 0.5, H * 0.06);
  ctx.globalAlpha = 1;

  ctx.fillStyle = BLUE;
  ctx.font = `italic bold ${scaleFontSize(50, W, H)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  wrapText(ctx, `"${cfg.hook}"`, W / 2, H * 0.18, W - pad * 2, scaleFontSize(64, W, H));

  ctx.fillStyle = DARK;
  ctx.font = `${scaleFontSize(30, W, H)}px Arial, sans-serif`;
  wrapText(ctx, cfg.trustSignal, W / 2, H * 0.52, W - pad * 4, scaleFontSize(42, W, H));

  ctx.fillStyle = BLUE;
  ctx.font = `bold ${scaleFontSize(34, W, H)}px Arial, sans-serif`;
  wrapText(ctx, cfg.valueProp, W / 2, H * 0.66, W - pad * 4, scaleFontSize(46, W, H));

  const ctaH = scaleFontSize(80, W, H);
  const ctaW = Math.min(W - pad * 4, s * 700);
  const ctaX = (W - ctaW) / 2;
  const ctaY = H - pad * 1.5 - ctaH;
  ctx.fillStyle = BLUE;
  drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, s * 14);
  ctx.fill();
  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(30, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.cta.length > 40 ? cfg.cta.slice(0, 40) + '…' : cfg.cta, W / 2, ctaY + ctaH / 2);
}

function renderTemplate4(ctx: CanvasRenderingContext2D, cfg: AdConfig) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.08;
  const s = Math.min(W, H) / 1080;

  ctx.fillStyle = WHITE;
  ctx.fillRect(0, 0, W, H);

  const grd = ctx.createRadialGradient(W, 0, 0, W, 0, W * 0.6);
  grd.addColorStop(0, 'rgba(200,255,0,0.22)');
  grd.addColorStop(1, 'rgba(200,255,0,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, W, H);

  drawCenoaLogo(ctx, pad, pad * 0.6, W * 0.22, 'blue');

  const labelH = scaleFontSize(36, W, H);
  ctx.fillStyle = LIME;
  ctx.fillRect(pad, H * 0.17, W * 0.35, labelH);
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(20, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('  DID YOU KNOW?', pad, H * 0.17 + labelH / 2);

  ctx.fillStyle = BLUE;
  ctx.font = `900 ${scaleFontSize(60, W, H)}px 'Arial Black', Arial, sans-serif`;
  ctx.textBaseline = 'top';
  const afterHook = wrapText(ctx, cfg.hook, pad, H * 0.26, W - pad * 2, scaleFontSize(74, W, H));

  ctx.fillStyle = DARK;
  ctx.font = `${scaleFontSize(34, W, H)}px Arial, sans-serif`;
  const afterVP = wrapText(ctx, cfg.valueProp, pad, afterHook + H * 0.05, W - pad * 2, scaleFontSize(46, W, H));

  const statsY = Math.max(afterVP + H * 0.03, H * 0.68);
  ctx.fillStyle = LIGHT_GRAY;
  drawRoundedRect(ctx, pad, statsY, W - pad * 2, scaleFontSize(64, W, H), s * 10);
  ctx.fill();
  ctx.fillStyle = BLUE;
  ctx.font = `bold ${scaleFontSize(26, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✦ ${cfg.trustSignal}`, W / 2, statsY + scaleFontSize(32, W, H));

  const ctaH = scaleFontSize(72, W, H);
  const ctaY = H - pad - ctaH;
  ctx.fillStyle = BLUE;
  drawRoundedRect(ctx, pad, ctaY, W - pad * 2, ctaH, s * 12);
  ctx.fill();
  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(30, W, H)}px Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.cta.length > 45 ? cfg.cta.slice(0, 45) + '…' : cfg.cta, W / 2, ctaY + ctaH / 2);
}

function renderTemplate5(ctx: CanvasRenderingContext2D, cfg: AdConfig) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.07;
  const s = Math.min(W, H) / 1080;

  ctx.fillStyle = LIME;
  ctx.fillRect(0, 0, W, H);

  const cardPad = W * 0.06;
  const cardY = H * 0.12;
  const cardH = H * 0.7;
  ctx.fillStyle = BLUE;
  drawRoundedRect(ctx, cardPad, cardY, W - cardPad * 2, cardH, s * 24);
  ctx.fill();

  drawCenoaLogo(ctx, cardPad + pad, cardY + pad * 0.7, W * 0.2, 'white');

  ctx.fillStyle = WHITE;
  ctx.font = `900 ${scaleFontSize(58, W, H)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const hookY = cardY + pad * 2.2 + scaleFontSize(55, W, H);
  const afterHook = wrapText(ctx, cfg.hook, cardPad + pad, hookY, W - cardPad * 2 - pad * 2, scaleFontSize(72, W, H));

  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = `${scaleFontSize(28, W, H)}px Arial, sans-serif`;
  const short = cfg.problem.length > 90 ? cfg.problem.slice(0, 90) + '…' : cfg.problem;
  wrapText(ctx, short, cardPad + pad, afterHook + H * 0.02, W - cardPad * 2 - pad * 2, scaleFontSize(38, W, H));

  const ctaH = scaleFontSize(90, W, H);
  const ctaY = H - pad * 0.6 - ctaH;
  ctx.fillStyle = DARK;
  drawRoundedRect(ctx, cardPad, ctaY, W - cardPad * 2, ctaH, s * 16);
  ctx.fill();
  ctx.fillStyle = LIME;
  ctx.font = `900 ${scaleFontSize(34, W, H)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.cta.length > 42 ? cfg.cta.slice(0, 42) + '…' : cfg.cta, W / 2, ctaY + ctaH / 2);
}

// ── Public render function ────────────────────────────────────────────────────

export async function renderAd(canvas: HTMLCanvasElement, config: AdConfig): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = config.width;
  canvas.height = config.height;
  ctx.clearRect(0, 0, config.width, config.height);

  if (config.fluxImageDataUrl && config.aiCopy) {
    // AI-generated path: Flux image background + GPT-4o copy overlay
    const img = await loadImage(config.fluxImageDataUrl);
    const copy = config.aiCopy;
    switch (config.template) {
      case 1: renderAITemplate1(ctx, config, img, copy); break;
      case 2: renderAITemplate2(ctx, config, img, copy); break;
      case 3: renderAITemplate3(ctx, config, img, copy); break;
      case 4: renderAITemplate4(ctx, config, img, copy); break;
      case 5: renderAITemplate5(ctx, config, img, copy); break;
    }
  } else if (config.referenceImageUrl) {
    // Legacy reference image path
    const img = await loadImage(config.referenceImageUrl);
    switch (config.template) {
      case 1: renderAITemplate1(ctx, config, img, {
        headline: config.hook,
        subheadline: config.valueProp.substring(0, 60),
        bodyCopy: config.problem.substring(0, 80),
        ctaText: config.cta.substring(0, 20),
      }); break;
      default: renderAITemplate1(ctx, config, img, {
        headline: config.hook,
        subheadline: config.valueProp.substring(0, 60),
        bodyCopy: config.problem.substring(0, 80),
        ctaText: config.cta.substring(0, 20),
      }); break;
    }
  } else {
    // Pure brand templates (legacy fallback)
    switch (config.template) {
      case 1: renderTemplate1(ctx, config); break;
      case 2: renderTemplate2(ctx, config); break;
      case 3: renderTemplate3(ctx, config); break;
      case 4: renderTemplate4(ctx, config); break;
      case 5: renderTemplate5(ctx, config); break;
    }
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
