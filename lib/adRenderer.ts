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

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, currentY);
      line = words[n] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, currentY);
  return currentY + lineHeight;
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function scaleFontSize(base: number, w: number, h: number): number {
  const scale = Math.min(w, h) / 1080;
  return Math.round(base * scale);
}

function drawCenoaLogo(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, color: 'blue' | 'white' | 'lime') {
  // Draw CENOA text logo manually since we can't load SVG on canvas directly
  const height = width * (31 / 140);
  
  // Color scheme
  const mainColor = color === 'white' ? WHITE : color === 'lime' ? LIME : BLUE_LIGHT;
  const accentColor = color === 'white' ? 'rgba(255,255,255,0.7)' : TEAL;
  
  // Draw the logo mark (simplified square icon)
  const iconSize = height;
  
  // Draw the two rectangles of the logo mark
  ctx.fillStyle = accentColor;
  ctx.fillRect(x, y + iconSize * 0.13, iconSize * 0.57, iconSize * 0.76);
  
  ctx.fillStyle = mainColor;
  ctx.fillRect(x + iconSize * 0.13, y, iconSize * 0.57, iconSize * 0.76);
  
  // Draw CENOA text
  ctx.fillStyle = mainColor;
  ctx.font = `bold ${Math.round(height * 0.8)}px 'Arial', sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CENOA', x + iconSize * 0.85, y + height * 0.5);
}

// Template 1: Bold Headline Focus
function renderTemplate1(ctx: CanvasRenderingContext2D, config: AdConfig) {
  const { width, height, hook, valueProp, cta, trustSignal, persona } = config;
  const pad = width * 0.07;
  const scale = Math.min(width, height) / 1080;

  // Background - deep navy gradient
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#0f172a');
  gradient.addColorStop(1, BLUE);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Decorative lime accent bar on left
  ctx.fillStyle = LIME;
  ctx.fillRect(0, 0, pad * 0.3, height);

  // Top lime accent dots
  ctx.fillStyle = LIME;
  ctx.globalAlpha = 0.15;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(width - pad * 0.5 - i * pad * 0.4, pad * 0.8, scale * 60, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Logo
  drawCenoaLogo(ctx, pad * 1.3, pad * 0.6, width * 0.18, 'white');

  // Hook - Large lime headline
  ctx.fillStyle = LIME;
  ctx.font = `900 ${scaleFontSize(72, width, height)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const hookY = height * 0.18;
  const nextY = wrapText(ctx, hook, pad * 1.3, hookY, width - pad * 2.6, scaleFontSize(80, width, height));

  // Value prop
  ctx.fillStyle = WHITE;
  ctx.font = `${scaleFontSize(34, width, height)}px Arial, sans-serif`;
  const vpY = nextY + height * 0.04;
  const afterVP = wrapText(ctx, valueProp, pad * 1.3, vpY, width - pad * 2.6, scaleFontSize(44, width, height));

  // Trust signal badge
  const badgeY = afterVP + height * 0.03;
  ctx.fillStyle = LIME;
  ctx.globalAlpha = 0.15;
  drawRoundedRect(ctx, pad * 1.3, badgeY, width - pad * 2.6, scaleFontSize(60, width, height), scale * 10);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(26, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✓ ${trustSignal}`, width / 2, badgeY + scaleFontSize(30, width, height));

  // CTA Button
  const ctaY = height - pad * 1.8;
  const ctaW = Math.min(width - pad * 2.6, scale * 800);
  const ctaH = scaleFontSize(80, width, height);
  const ctaX = (width - ctaW) / 2;
  
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, ctaX, ctaY - ctaH / 2, ctaW, ctaH, scale * 12);
  ctx.fill();
  
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(32, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Trim CTA text if too long
  let ctaText = cta;
  if (ctx.measureText(ctaText).width > ctaW - pad) {
    ctaText = ctaText.substring(0, 40) + '...';
  }
  ctx.fillText(ctaText, width / 2, ctaY);

  // Persona tag bottom right
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.font = `${scaleFontSize(20, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(persona, width - pad * 1.3, height - pad * 0.4);
}

// Template 2: Problem/Solution Split
function renderTemplate2(ctx: CanvasRenderingContext2D, config: AdConfig) {
  const { width, height, problem, hook, valueProp, cta, persona } = config;
  const pad = width * 0.07;
  const scale = Math.min(width, height) / 1080;

  // Left side - dark blue (problem)
  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 0, width / 2, height);

  // Right side - white (solution)
  ctx.fillStyle = WHITE;
  ctx.fillRect(width / 2, 0, width / 2, height);

  // Divider
  ctx.fillStyle = LIME;
  ctx.fillRect(width / 2 - scale * 4, 0, scale * 8, height);

  // Logo on left
  drawCenoaLogo(ctx, pad, pad * 0.7, width * 0.2, 'white');

  // Problem label
  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(22, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('THE PROBLEM', pad, height * 0.2);

  // Hook on left
  ctx.fillStyle = WHITE;
  ctx.font = `bold ${scaleFontSize(40, width, height)}px Arial, sans-serif`;
  wrapText(ctx, hook, pad, height * 0.27, width / 2 - pad * 1.5, scaleFontSize(50, width, height));

  // Problem detail
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `${scaleFontSize(26, width, height)}px Arial, sans-serif`;
  wrapText(ctx, problem.substring(0, 100) + (problem.length > 100 ? '...' : ''), pad, height * 0.55, width / 2 - pad * 1.5, scaleFontSize(36, width, height));

  // Solution label on right
  ctx.fillStyle = BLUE;
  ctx.font = `bold ${scaleFontSize(22, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('THE SOLUTION', width / 2 + pad, height * 0.2);

  // Value prop on right
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(38, width, height)}px Arial, sans-serif`;
  wrapText(ctx, valueProp, width / 2 + pad, height * 0.27, width / 2 - pad * 1.5, scaleFontSize(50, width, height));

  // Checkmark accent
  ctx.fillStyle = LIME;
  ctx.font = `${scaleFontSize(60, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('✓', width * 0.75, height * 0.58);

  // CTA on right
  const ctaH = scaleFontSize(70, width, height);
  const ctaW = width / 2 - pad * 2;
  const ctaX = width / 2 + pad;
  const ctaY = height - pad * 1.5 - ctaH / 2;
  
  ctx.fillStyle = BLUE;
  drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, scale * 10);
  ctx.fill();
  
  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(26, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const ctaShort = cta.length > 35 ? cta.substring(0, 35) + '…' : cta;
  ctx.fillText(ctaShort, width * 0.75, ctaY + ctaH / 2);

  // Persona
  ctx.fillStyle = 'rgba(30,58,138,0.4)';
  ctx.font = `${scaleFontSize(18, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(persona, width - pad, height - pad * 0.3);
}

// Template 3: Testimonial Quote
function renderTemplate3(ctx: CanvasRenderingContext2D, config: AdConfig) {
  const { width, height, trustSignal, hook, cta, persona, valueProp } = config;
  const pad = width * 0.07;
  const scale = Math.min(width, height) / 1080;

  // Off-white background
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, width, height);

  // Top accent bar
  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 0, width, height * 0.08);

  // Logo in top bar
  drawCenoaLogo(ctx, pad, height * 0.01, width * 0.2, 'white');

  // Big quote mark
  ctx.fillStyle = LIME;
  ctx.globalAlpha = 0.3;
  ctx.font = `${scaleFontSize(300, width, height)}px Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('"', pad * 0.5, height * 0.06);
  ctx.globalAlpha = 1;

  // Hook as testimonial
  ctx.fillStyle = BLUE;
  ctx.font = `italic bold ${scaleFontSize(50, width, height)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  wrapText(ctx, `"${hook}"`, width / 2, height * 0.18, width - pad * 2, scaleFontSize(64, width, height));

  // Trust signal
  const midY = height * 0.52;
  ctx.fillStyle = DARK;
  ctx.font = `${scaleFontSize(30, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  wrapText(ctx, trustSignal, width / 2, midY, width - pad * 4, scaleFontSize(42, width, height));

  // Divider
  ctx.fillStyle = LIME;
  ctx.fillRect(width / 2 - width * 0.15, midY + scaleFontSize(58, width, height), width * 0.3, scale * 4);

  // Value prop
  ctx.fillStyle = BLUE;
  ctx.font = `bold ${scaleFontSize(34, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  wrapText(ctx, valueProp, width / 2, height * 0.66, width - pad * 4, scaleFontSize(46, width, height));

  // CTA Button
  const ctaH = scaleFontSize(80, width, height);
  const ctaW = Math.min(width - pad * 4, scale * 700);
  const ctaX = (width - ctaW) / 2;
  const ctaY = height - pad * 1.5 - ctaH;

  ctx.fillStyle = BLUE;
  drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, scale * 14);
  ctx.fill();
  
  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(30, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const ctaShort = cta.length > 40 ? cta.substring(0, 40) + '…' : cta;
  ctx.fillText(ctaShort, width / 2, ctaY + ctaH / 2);

  // Persona
  ctx.fillStyle = GRAY;
  ctx.font = `${scaleFontSize(20, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`— ${persona}`, width / 2, height - pad * 0.3);
}

// Template 4: Minimal Text / Visual Hierarchy
function renderTemplate4(ctx: CanvasRenderingContext2D, config: AdConfig) {
  const { width, height, hook, valueProp, trustSignal, cta, persona } = config;
  const pad = width * 0.08;
  const scale = Math.min(width, height) / 1080;

  // White background
  ctx.fillStyle = WHITE;
  ctx.fillRect(0, 0, width, height);

  // Subtle lime accent circle top right
  const gradient = ctx.createRadialGradient(width, 0, 0, width, 0, width * 0.6);
  gradient.addColorStop(0, 'rgba(200,255,0,0.25)');
  gradient.addColorStop(1, 'rgba(200,255,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Logo top left
  drawCenoaLogo(ctx, pad, pad * 0.6, width * 0.22, 'blue');

  // Small hook label
  ctx.fillStyle = LIME;
  const labelH = scaleFontSize(36, width, height);
  const labelW = width * 0.35;
  ctx.fillRect(pad, height * 0.17, labelW, labelH);
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(20, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('  DID YOU KNOW?', pad, height * 0.17 + labelH / 2);

  // Main hook - very large, blue
  ctx.fillStyle = BLUE;
  ctx.font = `900 ${scaleFontSize(60, width, height)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const hookY = height * 0.26;
  const afterHook = wrapText(ctx, hook, pad, hookY, width - pad * 2, scaleFontSize(74, width, height));

  // Horizontal rule
  ctx.strokeStyle = LIME;
  ctx.lineWidth = scale * 4;
  ctx.beginPath();
  ctx.moveTo(pad, afterHook + height * 0.02);
  ctx.lineTo(pad + width * 0.3, afterHook + height * 0.02);
  ctx.stroke();

  // Value prop
  ctx.fillStyle = DARK;
  ctx.font = `${scaleFontSize(34, width, height)}px Arial, sans-serif`;
  const vpY = afterHook + height * 0.05;
  const afterVP = wrapText(ctx, valueProp, pad, vpY, width - pad * 2, scaleFontSize(46, width, height));

  // Stats / trust
  const statsY = Math.max(afterVP + height * 0.03, height * 0.68);
  ctx.fillStyle = LIGHT_GRAY;
  drawRoundedRect(ctx, pad, statsY, width - pad * 2, scaleFontSize(64, width, height), scale * 10);
  ctx.fill();
  ctx.fillStyle = BLUE;
  ctx.font = `bold ${scaleFontSize(26, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✦ ${trustSignal}`, width / 2, statsY + scaleFontSize(32, width, height));

  // CTA - minimal, just text with arrow
  const ctaH = scaleFontSize(72, width, height);
  const ctaY = height - pad - ctaH;
  ctx.fillStyle = BLUE;
  drawRoundedRect(ctx, pad, ctaY, width - pad * 2, ctaH, scale * 12);
  ctx.fill();
  ctx.fillStyle = LIME;
  ctx.font = `bold ${scaleFontSize(30, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const ctaShort = cta.length > 45 ? cta.substring(0, 45) + '…' : cta;
  ctx.fillText(ctaShort, width / 2, ctaY + ctaH / 2);
}

// Template 5: CTA-Focused with Urgency
function renderTemplate5(ctx: CanvasRenderingContext2D, config: AdConfig) {
  const { width, height, hook, trustSignal, cta, persona, problem } = config;
  const pad = width * 0.07;
  const scale = Math.min(width, height) / 1080;

  // Lime background
  ctx.fillStyle = LIME;
  ctx.fillRect(0, 0, width, height);

  // Dark blue card in center
  const cardPad = width * 0.06;
  const cardY = height * 0.12;
  const cardH = height * 0.7;
  ctx.fillStyle = BLUE;
  drawRoundedRect(ctx, cardPad, cardY, width - cardPad * 2, cardH, scale * 24);
  ctx.fill();

  // Logo in card
  drawCenoaLogo(ctx, cardPad + pad, cardY + pad * 0.7, width * 0.2, 'white');

  // Urgency badge
  const badgeY = cardY + pad * 2.2;
  ctx.fillStyle = LIME;
  drawRoundedRect(ctx, cardPad + pad, badgeY, scale * 200, scaleFontSize(40, width, height), scale * 6);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.font = `bold ${scaleFontSize(20, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚡ ACT NOW', cardPad + pad + scale * 10, badgeY + scaleFontSize(20, width, height));

  // Main hook
  ctx.fillStyle = WHITE;
  ctx.font = `900 ${scaleFontSize(58, width, height)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const hookY = badgeY + scaleFontSize(55, width, height);
  const afterHook = wrapText(ctx, hook, cardPad + pad, hookY, width - cardPad * 2 - pad * 2, scaleFontSize(72, width, height));

  // Problem snippet
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = `${scaleFontSize(28, width, height)}px Arial, sans-serif`;
  const snippetY = afterHook + height * 0.02;
  const shortProblem = problem.length > 90 ? problem.substring(0, 90) + '…' : problem;
  wrapText(ctx, shortProblem, cardPad + pad, snippetY, width - cardPad * 2 - pad * 2, scaleFontSize(38, width, height));

  // Trust badge inside card
  const trustY = cardY + cardH - pad * 3.5;
  ctx.fillStyle = 'rgba(200,255,0,0.15)';
  drawRoundedRect(ctx, cardPad + pad, trustY, width - cardPad * 2 - pad * 2, scaleFontSize(48, width, height), scale * 8);
  ctx.fill();
  ctx.fillStyle = LIME;
  ctx.font = `${scaleFontSize(22, width, height)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✓ ${trustSignal}`, width / 2, trustY + scaleFontSize(24, width, height));

  // CTA Button - big, below card on lime
  const ctaH = scaleFontSize(90, width, height);
  const ctaW = width - cardPad * 2;
  const ctaX = cardPad;
  const ctaY = height - pad * 0.6 - ctaH;
  
  ctx.fillStyle = DARK;
  drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, scale * 16);
  ctx.fill();
  
  ctx.fillStyle = LIME;
  ctx.font = `900 ${scaleFontSize(34, width, height)}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const ctaShort = cta.length > 42 ? cta.substring(0, 42) + '…' : cta;
  ctx.fillText(ctaShort, width / 2, ctaY + ctaH / 2);
}

export function renderAd(canvas: HTMLCanvasElement, config: AdConfig) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = config.width;
  canvas.height = config.height;

  // Clear
  ctx.clearRect(0, 0, config.width, config.height);

  switch (config.template) {
    case 1: renderTemplate1(ctx, config); break;
    case 2: renderTemplate2(ctx, config); break;
    case 3: renderTemplate3(ctx, config); break;
    case 4: renderTemplate4(ctx, config); break;
    case 5: renderTemplate5(ctx, config); break;
  }
}

export const TEMPLATE_NAMES = {
  1: 'Bold Headline',
  2: 'Problem / Solution Split',
  3: 'Testimonial Quote',
  4: 'Minimal Hierarchy',
  5: 'CTA Urgency Focus',
};
