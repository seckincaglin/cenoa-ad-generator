# Cenoa Ad Generator - System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE (Next.js)                    │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │   Select     │  │   Upload     │  │   Review &   │            │
│  │ Targeting    │→ │  Reference   │→ │   Download   │            │
│  │  Combos      │  │   (Optional) │  │    5 Ads     │            │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
│                            ↓                                       │
└────────────────────────────┼───────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    API LAYER (Serverless Functions)                 │
│                                                                     │
│  POST /api/generate                                                 │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │ 1. Receive: persona, hook, problem, valueProp, trust, cta   │ │
│  │ 2. Optional: feedback text, reference image base64          │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                             ↓                                       │
│           ┌─────────────────┴─────────────────┐                   │
│           ↓                                   ↓                   │
│  ┌─────────────────┐              ┌─────────────────┐            │
│  │   GPT-4o Copy   │              │   Flux.1 Pro    │            │
│  │   Generation    │              │     Image       │            │
│  │   (OpenAI)      │              │   Generation    │            │
│  │                 │              │   (BFL API)     │            │
│  │ • 5 variations  │              │                 │            │
│  │ • Headlines     │              │ • Async job     │            │
│  │ • Subheadlines  │              │ • Poll status   │            │
│  │ • Body copy     │              │ • Download img  │            │
│  │ • CTA text      │              │ • Return b64    │            │
│  │                 │              │                 │            │
│  │ Time: ~5-10s    │              │ Time: ~50-80s   │            │
│  └─────────────────┘              └─────────────────┘            │
│           ↓                                   ↓                   │
│           └─────────────────┬─────────────────┘                   │
│                             ↓                                       │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │ Response: {                                                  │ │
│  │   fluxImageDataUrl: "data:image/jpeg;base64,...",           │ │
│  │   copyVariations: [{ headline, sub, body, cta }, ...],      │ │
│  │   targetWidth: 1080, targetHeight: 1080                     │ │
│  │ }                                                            │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                             ↓                                       │
└─────────────────────────────┼───────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────────┐
│                CLIENT-SIDE CANVAS RENDERING                         │
│                                                                     │
│  For each of 5 copy variations:                                    │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │ 1. Create HTML5 Canvas (targetWidth × targetHeight)         │ │
│  │ 2. Load Flux image as background (cover-fit)                │ │
│  │ 3. Apply template-specific overlay:                         │ │
│  │    • Template 1: Bottom gradient                            │ │
│  │    • Template 2: Top panel                                  │ │
│  │    • Template 3: Center card                                │ │
│  │    • Template 4: Side panel                                 │ │
│  │    • Template 5: Bold stripe                                │ │
│  │ 4. Render AI copy with typography                           │ │
│  │ 5. Add Cenoa logo                                           │ │
│  │ 6. Convert to PNG (toDataURL)                               │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                             ↓                                       │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │         5 Unique Ads Displayed in Grid                       │ │
│  │    [Ad 1] [Ad 2] [Ad 3] [Ad 4] [Ad 5]                      │ │
│  │    Each with "Download PNG" button                          │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Generation Flow Timeline

```
T+0s     User clicks "Generate"
         │
T+0s     POST /api/generate called
         │
T+0s     ├─→ GPT-4o copy generation starts
         │   └─→ Prompt: "Create 5 ad copy variations..."
         │
T+0s     └─→ Flux.1 Pro image generation starts (parallel)
                 └─→ Submit job: POST /v1/flux-pro-1.1
                 └─→ Poll every 2s: GET /v1/get_result?id={taskId}
         
T+8s     GPT-4o completes (5 copy variations ready)
         │
T+60s    Flux.1 Pro completes (image ready, status="Ready")
         │
T+60s    API responds with { fluxImageDataUrl, copyVariations }
         │
T+61s    Client receives response
         │
T+61s    For each variation (5 iterations):
         ├─→ Create canvas
         ├─→ Draw Flux image
         ├─→ Apply template overlay
         ├─→ Render AI copy
         └─→ Convert to PNG
         
T+66s    All 5 ads displayed in UI
         └─→ User can download each PNG
```

**Total Time:** 60-90 seconds (mostly Flux generation)

---

## 🗄️ Data Flow

### Input (User Selection)
```javascript
{
  // From dropdowns
  selectedPersona: "P1",           // → personas[0].name = "Amazon FBA Seller"
  selectedProblemHook: "1",        // → problemHookVPs[0].hook = "You earned $50,000..."
  selectedTrust: "T1",             // → trustSignals[0].suggestedCopy = "50,000+ users..."
  selectedCTA: "C1",               // → ctas[0].ctaTextEnglish = "Join Cenoa Free"
  selectedAspectRatio: "square",   // → 1080×1080
  
  // Optional
  feedback: "Make headlines shorter",
  referenceImageUrl: "data:image/jpeg;base64,..."
}
```

### Processing (API)
```javascript
// GPT-4o Prompt Construction
{
  persona: "Amazon FBA Seller",
  hook: "You earned $50,000 last year. How much did Payoneer keep?",
  problem: "Payoneer takes 8–10% of every payment...",
  valueProp: "Cenoa charges less than 1%...",
  trustSignal: "50,000+ freelancers joined...",
  cta: "Join Cenoa Free",
  feedback: "Make headlines shorter"  // Incorporated into prompt
}

// Flux.1 Pro Prompt Construction
{
  prompt: "confident entrepreneur at modern home office desk surrounded by product boxes and a laptop, warm golden-hour lighting through window, professional business atmosphere, photorealistic commercial photography, subtle navy blue background tones, professional marketing photography, cinematic sharp, 8k",
  width: 1024,   // Flux-safe (multiple of 32)
  height: 1024
}
```

### Output (API Response)
```javascript
{
  fluxImageDataUrl: "data:image/jpeg;base64,/9j/4AAQSkZJRg...",  // ~500KB
  copyVariations: [
    {
      headline: "Payoneer Took $4,000 From You",
      subheadline: "Stop paying 8% fees on your Amazon earnings",
      bodyCopy: "50,000+ sellers switched to Cenoa. Less than 1% fees. Save $3,500+ yearly.",
      ctaText: "Join Free"
    },
    {
      headline: "Where Did Your $4K Go?",
      subheadline: "Your Amazon profits deserve better than Payoneer",
      bodyCopy: "Join 50,000+ sellers who keep 99% of what they earn. Switch in 3 minutes.",
      ctaText: "Save Now"
    },
    // ... 3 more variations
  ],
  targetWidth: 1080,
  targetHeight: 1080,
  fluxPrompt: "confident entrepreneur at..."
}
```

### Rendering (Client Canvas)
```javascript
// For each variation
const canvas = document.createElement('canvas');
canvas.width = 1080;
canvas.height = 1080;
const ctx = canvas.getContext('2d');

// 1. Draw Flux image as background
const img = new Image();
img.src = fluxImageDataUrl;
ctx.drawImage(img, 0, 0, 1080, 1080);  // Cover-fit

// 2. Apply template overlay (example: Template 1)
const gradient = ctx.createLinearGradient(0, 540, 0, 1080);
gradient.addColorStop(0, 'rgba(15,23,42,0)');
gradient.addColorStop(1, 'rgba(15,23,42,0.97)');
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, 1080, 1080);

// 3. Render AI copy
ctx.fillStyle = '#c8ff00';
ctx.font = '900 60px Inter, Arial';
ctx.fillText(copyVariations[0].headline, 75, 700);

ctx.fillStyle = '#ffffff';
ctx.font = '500 30px Inter, Arial';
ctx.fillText(copyVariations[0].subheadline, 75, 760);

// 4. Add CTA button
ctx.fillStyle = '#c8ff00';
ctx.fillRect(75, 950, 930, 72);
ctx.fillStyle = '#0f172a';
ctx.font = '700 30px Inter, Arial';
ctx.fillText(copyVariations[0].ctaText, 540, 990);

// 5. Convert to PNG
const pngUrl = canvas.toDataURL('image/png');
// User clicks "Download PNG" → triggers download
```

---

## 🔐 Security & Environment

### Environment Variables (Vercel Production)
```bash
OPENAI_API_KEY=sk-proj-...        # GPT-4o copy generation
BFL_API_KEY=bfl_...               # Flux.1 Pro image generation
GEMINI_API_KEY=AIzaSy...          # Reference image analysis
GOOGLE_AI_API_KEY=AIzaSy...       # Alias for Gemini
```

### API Key Usage
- **Never exposed to client** — all calls happen server-side
- **Stored in Vercel environment** — not in code
- **Accessed via `process.env.*`** in API routes

---

## 🎨 Template System

Each of 5 templates applies a different overlay on the Flux image:

### Template 1: Bottom Overlay
```javascript
// Dark gradient from transparent (top 50%) to opaque (bottom)
// Text positioned in lower half
// Clean, editorial feel
```

### Template 2: Top Panel
```javascript
// Frosted panel in top 50%
// Image visible in bottom 50%
// Professional, trustworthy
```

### Template 3: Center Card
```javascript
// Floating card (84% width × 66% height)
// Centered composition
// Lime border for brand pop
```

### Template 4: Side Panel
```javascript
// Left panel (48% width) with dark gradient
// Right side shows image
// Dynamic, product-focused
```

### Template 5: Bold Strip
```javascript
// Lime stripe across middle (13.5% height)
// Bold headline on stripe
// High-energy, attention-grabbing
```

---

## 📊 Performance Characteristics

| Stage | Duration | Cost | Cacheable? |
|-------|----------|------|------------|
| **GPT-4o Copy** | 5-10s | $0.01 | ✅ Yes (by combo) |
| **Flux Image** | 50-80s | $0.055 | ✅ Yes (by persona+ratio) |
| **Canvas Render** | 1-2s | $0 | ❌ No (client-side) |
| **Total** | 60-90s | $0.065 | Partial |

### Optimization Opportunities
1. **Cache Flux images** by `persona + aspectRatio` (saves 50-80s + $0.055)
2. **Cache GPT-4o copy** by `combo hash` (saves 5-10s + $0.01)
3. **Batch generate** multiple ratios in parallel

---

## 🔄 Feedback Loop

```
Generate → Review → Add Feedback → Regenerate
   ↓          ↓          ↓              ↓
Initial    User sees   "Make         GPT-4o adjusts
5 ads      results     headlines     copy while
                       shorter"      preserving Flux image
```

Feedback is incorporated into GPT-4o prompt:
```javascript
const feedbackLine = feedback 
  ? `\n\nUser feedback to incorporate: "${feedback}"`
  : '';

// Appended to GPT-4o system prompt
```

---

## 🎯 Quality Gates

### Pre-Generation
- ✅ All required fields selected
- ✅ Aspect ratio valid
- ✅ Optional: Reference image analyzed

### Post-Generation (API)
- ✅ GPT-4o returned 5 valid variations
- ✅ Each variation has all 4 fields (headline, sub, body, cta)
- ✅ Flux image is valid JPEG base64 (~500KB)
- ✅ Response time < 120s (Vercel timeout = 300s)

### Post-Rendering (Client)
- ✅ All 5 canvases render without errors
- ✅ Text is legible at target resolution
- ✅ Branding is visible (logo + colors)
- ✅ PNG downloads work on all browsers

---

## 🐛 Error Handling

### API Errors
```javascript
try {
  // GPT-4o call
} catch (error) {
  return NextResponse.json(
    { error: 'Copy generation failed', details: String(error) },
    { status: 500 }
  );
}

try {
  // Flux call
} catch (error) {
  return NextResponse.json(
    { error: 'Image generation failed', details: String(error) },
    { status: 500 }
  );
}
```

### Client Errors
```javascript
try {
  const res = await fetch('/api/generate', { ... });
  if (!res.ok) throw new Error(await res.text());
} catch (error) {
  setErrorMessage(String(error));  // Displayed in UI
}
```

---

Built with Next.js 16 + TypeScript + GPT-4o + Flux.1 Pro
