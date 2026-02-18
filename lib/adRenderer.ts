import type { ReferenceAnalysis } from '@/app/api/analyze-image/route';

export type { ReferenceAnalysis };

export interface AdConfig {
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
}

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

export const REFERENCE_TEMPLATE_NAMES: Record<number, string> = {
  1: 'Bottom Gradient Overlay',
  2: 'Top Panel Overlay',
  3: 'Center Card',
  4: 'Left Column Panel',
  5: 'Split Overlay',
};

// ── Utility ──────────────────────────────────────────────────────────────────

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
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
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
  x: number,
  y: number,
  width: number,
  color: 'blue' | 'white' | 'lime'
) {
  const height = width * (31 / 140);
  const mainColor  = color === 'white' ? WHITE : color === 'lime' ? LIME : BLUE_LIGHT;
  const accentColor = color === 'white' ? 'rgba(255,255,255,0.65)' : TEAL;
  const iconSize = height;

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

// ── Pure Templates (no reference image) ──────────────────────────────────────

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

  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.font = `${scaleFontSize(20, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(cfg.persona, W - pad * 1.3, H - pad * 0.4);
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

  ctx.fillStyle = LIME;
  ctx.font = `${scaleFontSize(60, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('✓', W * 0.75, H * 0.58);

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

  ctx.fillStyle = 'rgba(30,58,138,0.38)';
  ctx.font = `${scaleFontSize(18, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(cfg.persona, W - pad, H - pad * 0.3);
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

  const midY = H * 0.52;
  ctx.fillStyle = DARK;
  ctx.font = `${scaleFontSize(30, W, H)}px Arial, sans-serif`;
  wrapText(ctx, cfg.trustSignal, W / 2, midY, W - pad * 4, scaleFontSize(42, W, H));

  ctx.fillStyle = LIME;
  ctx.fillRect(W / 2 - W * 0.15, midY + scaleFontSize(58, W, H), W * 0.3, s * 4);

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

  ctx.fillStyle = GRAY;
  ctx.font = `${scaleFontSize(20, W, H)}px Arial, sans-serif`;
  ctx.textBaseline = 'bottom';
  ctx.fillText(`— ${cfg.persona}`, W / 2, H - pad * 0.3);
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
  const hookY = H * 0.26;
  const afterHook = wrapText(ctx, cfg.hook, pad, hookY, W - pad * 2, scaleFontSize(74, W, H));

  ctx.strokeStyle = LIME;
  ctx.lineWidth = s * 4;
  ctx.beginPath();
  ctx.moveTo(pad, afterHook + H * 0.02);
  ctx.lineTo(pad + W * 0.3, afterHook + H * 0.02);
  ctx.stroke();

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

  const badgeY = cardY + pad * 2.2;
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, cardPad + pad, badgeY, s * 200, scaleFontSize(40, W, H), s * 6);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(20, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚡ ACT NOW', cardPad + pad + s * 10, badgeY + scaleFontSize(20, W, H));

  ctx.fillStyle = WHITE;
  ctx.font = `900 ${scaleFontSize(58, W, H)}px 'Arial Black', Arial, sans-serif`;
  ctx.textBaseline = 'top';
  const hookY = badgeY + scaleFontSize(55, W, H);
  const afterHook = wrapText(ctx, cfg.hook, cardPad + pad, hookY, W - cardPad * 2 - pad * 2, scaleFontSize(72, W, H));

  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = `${scaleFontSize(28, W, H)}px Arial, sans-serif`;
  const short = cfg.problem.length > 90 ? cfg.problem.slice(0, 90) + '…' : cfg.problem;
  wrapText(ctx, short, cardPad + pad, afterHook + H * 0.02, W - cardPad * 2 - pad * 2, scaleFontSize(38, W, H));

  const trustY = cardY + cardH - pad * 3.5;
  ctx.fillStyle = 'rgba(200,255,0,0.14)';
  drawRoundedRect(ctx, cardPad + pad, trustY, W - cardPad * 2 - pad * 2, scaleFontSize(48, W, H), s * 8);
  ctx.fill();
  ctx.fillStyle = LIME;
  ctx.font = `${scaleFontSize(22, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✓ ${cfg.trustSignal}`, W / 2, trustY + scaleFontSize(24, W, H));

  const ctaH = scaleFontSize(90, W, H);
  const ctaY = H - pad * 0.6 - ctaH;
  ctx.fillStyle = DARK;
  drawRoundedRect(ctx, cardPad, ctaY, W - cardPad * 2, ctaH, s * 16);
  ctx.fill();
  ctx.fillStyle = LIME;
  ctx.font = `900 ${scaleFontSize(34, W, H)}px 'Arial Black', Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.cta.length > 42 ? cfg.cta.slice(0, 42) + '…' : cfg.cta, W / 2, ctaY + ctaH / 2);
}

// ── Reference-guided Overlay Templates ───────────────────────────────────────
// Common helper: draw reference image covering the full canvas

function drawReferenceBackground(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  W: number,
  H: number
) {
  // Cover-fit (like background-size: cover)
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

// Ref Template 1 — Bottom Gradient Overlay
// Keep top 55% of reference, overlay gradient from mid to bottom, text in lower half
function renderRefTemplate1(ctx: CanvasRenderingContext2D, cfg: AdConfig, img: HTMLImageElement) {
  const { width: W, height: H, referenceAnalysis: a } = cfg;
  const pad = W * 0.06;
  const s = Math.min(W, H) / 1080;

  drawReferenceBackground(ctx, img, W, H);

  // Dark gradient overlay — bottom 50%
  const grad = ctx.createLinearGradient(0, H * 0.35, 0, H);
  grad.addColorStop(0, 'rgba(15,23,42,0)');
  grad.addColorStop(0.35, 'rgba(15,23,42,0.82)');
  grad.addColorStop(1, 'rgba(15,23,42,0.97)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Lime accent bar at very bottom
  ctx.fillStyle = LIME;
  ctx.fillRect(0, H - s * 5, W, s * 5);

  // Logo top-left
  drawCenoaLogo(ctx, pad, pad * 0.7, W * 0.18, 'white');

  // Hook
  ctx.fillStyle = LIME;
  ctx.font = `900 ${scaleFontSize(60, W, H)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const hookY = H * 0.5;
  const after = wrapText(ctx, cfg.hook, pad, hookY, W - pad * 2, scaleFontSize(72, W, H));

  // Value prop
  ctx.fillStyle = WHITE;
  ctx.font = `${scaleFontSize(30, W, H)}px Arial, sans-serif`;
  const afterVP = wrapText(ctx, cfg.valueProp, pad, after + H * 0.015, W - pad * 2, scaleFontSize(40, W, H));

  // Trust
  ctx.fillStyle = 'rgba(200,255,0,0.85)';
  ctx.font = `bold ${scaleFontSize(22, W, H)}px Arial, sans-serif`;
  wrapText(ctx, `✓ ${cfg.trustSignal}`, pad, afterVP + H * 0.01, W - pad * 2, scaleFontSize(30, W, H));

  // CTA
  const ctaH = scaleFontSize(72, W, H);
  const ctaW = W - pad * 2;
  const ctaY = H - pad * 0.8 - ctaH;
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, pad, ctaY, ctaW, ctaH, s * 12);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(30, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.cta.length > 44 ? cfg.cta.slice(0, 44) + '…' : cfg.cta, W / 2, ctaY + ctaH / 2);
}

// Ref Template 2 — Top Panel Overlay
// Frosted top panel, reference image visible below
function renderRefTemplate2(ctx: CanvasRenderingContext2D, cfg: AdConfig, img: HTMLImageElement) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.06;
  const s = Math.min(W, H) / 1080;

  drawReferenceBackground(ctx, img, W, H);

  // Top panel gradient
  const panelH = H * 0.52;
  const grad = ctx.createLinearGradient(0, 0, 0, panelH);
  grad.addColorStop(0, 'rgba(15,23,42,0.97)');
  grad.addColorStop(0.8, 'rgba(15,23,42,0.88)');
  grad.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, panelH);

  // Logo
  drawCenoaLogo(ctx, pad, pad * 0.7, W * 0.18, 'white');

  // Category pill
  ctx.fillStyle = LIME;
  const pillH = scaleFontSize(36, W, H);
  drawRoundedRect(ctx, pad, H * 0.14, W * 0.4, pillH, s * 8);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(18, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('  STOP OVERPAYING', pad + s * 4, H * 0.14 + pillH / 2);

  // Hook
  ctx.fillStyle = WHITE;
  ctx.font = `900 ${scaleFontSize(58, W, H)}px 'Arial Black', Arial, sans-serif`;
  ctx.textBaseline = 'top';
  const after = wrapText(ctx, cfg.hook, pad, H * 0.22, W - pad * 2, scaleFontSize(70, W, H));

  // VP
  ctx.fillStyle = 'rgba(200,255,0,0.9)';
  ctx.font = `bold ${scaleFontSize(28, W, H)}px Arial, sans-serif`;
  wrapText(ctx, cfg.valueProp, pad, after + H * 0.012, W - pad * 2, scaleFontSize(38, W, H));

  // Bottom frosted CTA strip
  const ctaH = scaleFontSize(82, W, H);
  const ctaY = H - ctaH;
  const grad2 = ctx.createLinearGradient(0, ctaY - s * 20, 0, H);
  grad2.addColorStop(0, 'rgba(15,23,42,0)');
  grad2.addColorStop(0.2, 'rgba(15,23,42,0.9)');
  grad2.addColorStop(1, 'rgba(15,23,42,0.97)');
  ctx.fillStyle = grad2;
  ctx.fillRect(0, ctaY - s * 20, W, ctaH + s * 20);

  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, pad, ctaY - s * 4, W - pad * 2, scaleFontSize(68, W, H), s * 12);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(30, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.cta.length > 44 ? cfg.cta.slice(0, 44) + '…' : cfg.cta, W / 2, ctaY - s * 4 + scaleFontSize(34, W, H));

  // Trust
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = `${scaleFontSize(19, W, H)}px Arial, sans-serif`;
  ctx.textBaseline = 'bottom';
  ctx.fillText(`✓ ${cfg.trustSignal}`, W / 2, H - s * 6);
}

// Ref Template 3 — Center Card
// Reference as background, semi-transparent card in center
function renderRefTemplate3(ctx: CanvasRenderingContext2D, cfg: AdConfig, img: HTMLImageElement) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.06;
  const s = Math.min(W, H) / 1080;

  drawReferenceBackground(ctx, img, W, H);

  // Subtle full overlay to darken
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillRect(0, 0, W, H);

  // Logo top left (always visible)
  drawCenoaLogo(ctx, pad, pad * 0.7, W * 0.18, 'white');

  // Center card
  const cardW = W * 0.84;
  const cardH = H * 0.62;
  const cardX = (W - cardW) / 2;
  const cardY = (H - cardH) / 2;
  ctx.fillStyle = 'rgba(15,23,42,0.92)';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, s * 20);
  ctx.fill();
  ctx.strokeStyle = LIME;
  ctx.lineWidth = s * 2.5;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, s * 20);
  ctx.stroke();

  const innerPad = W * 0.07;
  const cInner = cardX + innerPad;
  const cW = cardW - innerPad * 2;

  // Hook
  ctx.fillStyle = LIME;
  ctx.font = `900 ${scaleFontSize(52, W, H)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const after = wrapText(ctx, cfg.hook, cInner, cardY + innerPad * 0.8, cW, scaleFontSize(64, W, H));

  // Divider
  ctx.fillStyle = LIME;
  ctx.fillRect(cInner, after + H * 0.01, cW * 0.3, s * 3);

  // VP
  ctx.fillStyle = WHITE;
  ctx.font = `${scaleFontSize(28, W, H)}px Arial, sans-serif`;
  const afterVP = wrapText(ctx, cfg.valueProp, cInner, after + H * 0.03, cW, scaleFontSize(38, W, H));

  // Trust
  ctx.fillStyle = 'rgba(200,255,0,0.8)';
  ctx.font = `bold ${scaleFontSize(21, W, H)}px Arial, sans-serif`;
  wrapText(ctx, `✓ ${cfg.trustSignal}`, cInner, afterVP + H * 0.01, cW, scaleFontSize(28, W, H));

  // CTA button at bottom of card
  const ctaH = scaleFontSize(68, W, H);
  const ctaY = cardY + cardH - innerPad * 0.5 - ctaH;
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, cInner, ctaY, cW, ctaH, s * 10);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(28, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.cta.length > 44 ? cfg.cta.slice(0, 44) + '…' : cfg.cta, W / 2, ctaY + ctaH / 2);
}

// Ref Template 4 — Left Column Panel
// Left: dark panel with text; Right: reference image visible
function renderRefTemplate4(ctx: CanvasRenderingContext2D, cfg: AdConfig, img: HTMLImageElement) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.05;
  const s = Math.min(W, H) / 1080;
  const panelW = W * 0.48;

  drawReferenceBackground(ctx, img, W, H);

  // Left dark panel with gradient edge
  const grad = ctx.createLinearGradient(0, 0, panelW, 0);
  grad.addColorStop(0, 'rgba(15,23,42,0.98)');
  grad.addColorStop(0.8, 'rgba(15,23,42,0.94)');
  grad.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, panelW + W * 0.05, H);

  // Lime vertical accent
  ctx.fillStyle = LIME;
  ctx.fillRect(0, 0, s * 6, H);

  // Logo
  drawCenoaLogo(ctx, pad * 1.2, pad * 0.8, panelW * 0.55, 'white');

  // Hook
  ctx.fillStyle = LIME;
  ctx.font = `900 ${scaleFontSize(54, W, H)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const after = wrapText(ctx, cfg.hook, pad * 1.2, H * 0.2, panelW - pad * 2, scaleFontSize(66, W, H));

  // Divider
  ctx.fillStyle = LIME;
  ctx.fillRect(pad * 1.2, after + H * 0.015, panelW * 0.4, s * 3);

  // VP
  ctx.fillStyle = WHITE;
  ctx.font = `${scaleFontSize(28, W, H)}px Arial, sans-serif`;
  const afterVP = wrapText(ctx, cfg.valueProp, pad * 1.2, after + H * 0.04, panelW - pad * 2, scaleFontSize(38, W, H));

  // Trust
  ctx.fillStyle = 'rgba(200,255,0,0.82)';
  ctx.font = `bold ${scaleFontSize(20, W, H)}px Arial, sans-serif`;
  wrapText(ctx, `✓ ${cfg.trustSignal}`, pad * 1.2, afterVP + H * 0.015, panelW - pad * 2, scaleFontSize(28, W, H));

  // CTA
  const ctaH = scaleFontSize(70, W, H);
  const ctaY = H - pad * 1.2 - ctaH;
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, pad * 1.2, ctaY, panelW - pad * 2.4, ctaH, s * 10);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(24, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.cta.length > 30 ? cfg.cta.slice(0, 30) + '…' : cfg.cta, pad * 1.2 + (panelW - pad * 2.4) / 2, ctaY + ctaH / 2);
}

// Ref Template 5 — Split Overlay
// Full reference with strong branded overlay strip + bold text
function renderRefTemplate5(ctx: CanvasRenderingContext2D, cfg: AdConfig, img: HTMLImageElement) {
  const { width: W, height: H } = cfg;
  const pad = W * 0.06;
  const s = Math.min(W, H) / 1080;

  drawReferenceBackground(ctx, img, W, H);

  // Dark scrim
  ctx.fillStyle = 'rgba(15,23,42,0.55)';
  ctx.fillRect(0, 0, W, H);

  // Lime stripe across middle
  const stripeH = H * 0.14;
  const stripeY = H * 0.43;
  ctx.fillStyle = LIME;
  ctx.fillRect(0, stripeY, W, stripeH);

  // Text on stripe (hook — dark text)
  ctx.fillStyle = DARK;
  ctx.font = `900 ${scaleFontSize(46, W, H)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Shrink if needed
  let hookText = cfg.hook;
  while (ctx.measureText(hookText).width > W - pad * 2 && hookText.length > 20) {
    hookText = hookText.slice(0, hookText.lastIndexOf(' '));
  }
  ctx.fillText(hookText, W / 2, stripeY + stripeH / 2);

  // Logo top
  drawCenoaLogo(ctx, pad, pad * 0.7, W * 0.18, 'white');

  // VP above stripe
  ctx.fillStyle = WHITE;
  ctx.font = `bold ${scaleFontSize(32, W, H)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  wrapText(ctx, cfg.valueProp, W / 2, stripeY - H * 0.02, W - pad * 2, scaleFontSize(42, W, H));

  // Trust below stripe
  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(24, W, H)}px Arial, sans-serif`;
  ctx.textBaseline = 'top';
  wrapText(ctx, `✓ ${cfg.trustSignal}`, W / 2, stripeY + stripeH + H * 0.02, W - pad * 2, scaleFontSize(32, W, H));

  // CTA pill at bottom
  const ctaH = scaleFontSize(80, W, H);
  const ctaW = W * 0.8;
  const ctaX = (W - ctaW) / 2;
  const ctaY = H - pad * 1.0 - ctaH;
  ctx.fillStyle = BLUE;
  drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, s * 40);
  ctx.fill();
  ctx.strokeStyle = LIME;
  ctx.lineWidth = s * 3;
  drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, s * 40);
  ctx.stroke();
  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(30, W, H)}px Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.cta.length > 42 ? cfg.cta.slice(0, 42) + '…' : cfg.cta, W / 2, ctaY + ctaH / 2);
}

// ── Public API ────────────────────────────────────────────────────────────────

export async function renderAd(canvas: HTMLCanvasElement, config: AdConfig): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = config.width;
  canvas.height = config.height;
  ctx.clearRect(0, 0, config.width, config.height);

  if (config.referenceImageUrl) {
    // Load reference image, then render reference-guided overlay template
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = config.referenceImageUrl!;
    });

    switch (config.template) {
      case 1: renderRefTemplate1(ctx, config, img); break;
      case 2: renderRefTemplate2(ctx, config, img); break;
      case 3: renderRefTemplate3(ctx, config, img); break;
      case 4: renderRefTemplate4(ctx, config, img); break;
      case 5: renderRefTemplate5(ctx, config, img); break;
    }
  } else {
    // Pure brand templates
    switch (config.template) {
      case 1: renderTemplate1(ctx, config); break;
      case 2: renderTemplate2(ctx, config); break;
      case 3: renderTemplate3(ctx, config); break;
      case 4: renderTemplate4(ctx, config); break;
      case 5: renderTemplate5(ctx, config); break;
    }
  }
}
