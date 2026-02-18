# Cenoa Ad Generator MVP

**Live URL:** https://cenoa-ad-generator.vercel.app

A static ad generator web app built for the Cenoa marketing team to rapidly create ad variations for different personas, messaging, and platforms.

## Features

✅ **5 Template Styles:**
1. Bold Headline Focus - Large, eye-catching headlines with lime accents
2. Problem/Solution Split - Split-screen design contrasting problem vs solution
3. Testimonial Quote - Quote-style layout with trust signals
4. Minimal Text/Visual Hierarchy - Clean, modern design with excellent readability
5. CTA-Focused with Urgency - High-urgency design optimized for conversions

✅ **Data-Driven Content:**
- 12 Target Personas (Amazon FBA, Upwork Freelancer, Etsy Seller, etc.)
- 25 Problem-Hook-Value Prop pairs
- 26 Trust signals and proof points
- 18 CTAs (English)
- Real Cenoa brand colors (Navy #1e3a8a, Lime #c8ff00)

✅ **Multiple Aspect Ratios:**
- Instagram Square (1:1) - 1080x1080
- Instagram Story (9:16) - 1080x1920
- Instagram Feed (4:5) - 1080x1350
- Facebook Feed (1.91:1) - 1200x628
- LinkedIn (1.91:1) - 1200x628

✅ **Workflow:**
1. Select persona, messaging, trust signal, CTA, and aspect ratio
2. Click "Generate 5 Ad Variations" → produces all 5 template styles
3. Download individual ads as PNG
4. Provide feedback in text box
5. Click "Generate More with Feedback" → regenerates with feedback applied

## Tech Stack

- **Framework:** Next.js 16 + TypeScript + Tailwind CSS
- **Rendering:** HTML Canvas (client-side image generation)
- **Deployment:** Vercel (Cenoa team account)
- **Data Source:** Excel file from Google Sheets export

## Data Structure

All marketing data is imported from `/lib/sheetData.ts`:
- `personas` - Target audience segments
- `problemHookVPs` - Problem-Hook-Value Prop messaging pairs
- `trustSignals` - Proof points and credibility elements
- `ctas` - Call-to-action copy variations
- `aspectRatios` - Platform-specific dimensions

## Image Generation

The `/lib/adRenderer.ts` module handles all canvas-based rendering:
- Text wrapping and sizing
- Brand-compliant color schemes
- Logo rendering
- Rounded corners, gradients, and visual effects
- Template-specific layouts

Each template has its own rendering function with unique visual hierarchy and styling.

## Deployment

Deployed to Vercel under the Cenoa team account:
- **Team:** cenoas-projects (team_yedPJ9VdEvBBFASD6J8AUC5h)
- **Project:** cenoa-ad-generator
- **URL:** https://cenoa-ad-generator.vercel.app

To redeploy:
```bash
cd /Users/seckincaglin/clawd/projects/cenoa-ad-generator
vercel --prod --token REDACTED --scope team_yedPJ9VdEvBBFASD6J8AUC5h
```

## Local Development

```bash
npm install
npm run dev
# Open http://localhost:3000
```

## Future Enhancements (Not in MVP)

- Motion graphics (animated GIFs)
- Video ads
- Turkish language CTA support
- A/B test history tracking
- Direct integration with Meta Ads Manager
- Bulk generation and export

## Testing Scenarios

**Test 1: Amazon FBA Seller, High Fees Pain Point**
- Persona: P1 (Amazon FBA Seller)
- Problem-Hook-VP: #1 (High Fees)
- Trust: T1 (50,000+ users)
- CTA: C8 (Stop Paying 8%)
- Aspect Ratio: Instagram Square

**Test 2: Upwork Freelancer, Compliance Friction**
- Persona: P7 (Upwork Freelancer)
- Problem-Hook-VP: #8 (Compliance Friction)
- Trust: T5 (CBB-licensed)
- CTA: C1 (Get Your Free US Bank Account)
- Aspect Ratio: Instagram Story

**Test 3: Etsy Seller, Simplicity Focus**
- Persona: P3 (Etsy Seller Physical)
- Problem-Hook-VP: #22 (Simplicity / Setup)
- Trust: T17 (3-minute setup)
- CTA: C13 (3-Minute Setup)
- Aspect Ratio: Facebook Feed

---

Built with ❤️ for the Cenoa Marketing Team
