# Cenoa AI Ad Generator

**🚀 Live:** https://cenoa-ad-generator.vercel.app

Generate professional, AI-powered ad creatives with GPT-4o copy + Flux.1 Pro visuals in 60 seconds.

---

## 🎯 What It Does

1. **Select** your target persona, messaging angle, and platform
2. **Generate** 5 unique ad variations with AI-created:
   - Photorealistic Flux.1 Pro background images
   - Compelling GPT-4o copy (headlines, body, CTA)
   - 5 professional layout templates
3. **Download** all 5 variations as high-res PNGs
4. **Refine** with feedback and regenerate

---

## ✨ Key Features

### ✅ Real AI Generation
- **Flux.1 Pro** (Black Forest Labs) for photorealistic backgrounds
- **GPT-4o** (OpenAI) for compelling, human-sounding copy
- **5 distinct layouts** with professional design

### ✅ Reference Image Upload
- Upload any ad → AI analyzes style/composition
- Generates new variations that preserve visual mood
- Updates messaging with your brand

### ✅ Feedback Loop
- Generate → Review → Add feedback → Regenerate
- AI learns from your preferences
- Iterate until perfect

### ✅ Multi-Platform Support
- Instagram Square (1080×1080)
- Instagram Story (1080×1920)
- Instagram Feed (1080×1350)
- Facebook Feed (1200×628)
- LinkedIn (1200×627)

---

## 🚀 Quick Start

### Option 1: Use the Live App
1. Go to https://cenoa-ad-generator.vercel.app
2. Select your targeting parameters
3. Click "Generate 5 AI Ad Variations"
4. Wait 60-90s for AI generation
5. Download all 5 as PNGs

### Option 2: Run Locally
```bash
# Clone repo
cd /path/to/cenoa-ad-generator

# Install dependencies
npm install

# Add environment variables
echo "OPENAI_API_KEY=sk-..." >> .env.local
echo "BFL_API_KEY=bfl_..." >> .env.local
echo "GEMINI_API_KEY=..." >> .env.local

# Run dev server
npm run dev

# Open http://localhost:3000
```

---

## 🎨 Example Outputs

### Persona: Amazon FBA Seller
**Hook:** "You earned $50,000 last year. How much did Payoneer keep?"  
**Output:** 5 variations with:
- Professional entrepreneur imagery
- Specific $ savings highlighted
- Urgency-driven copy
- "Join Free" CTA

### Persona: Upwork Freelancer
**Hook:** "Why is YOUR money sitting in Payoneer for 5 days?"  
**Output:** 5 variations with:
- Modern workspace imagery
- Speed/instant access messaging
- Freedom-oriented copy
- "Switch & Save" CTA

---

## 🔧 Tech Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | Next.js 16, React 19, TypeScript, Tailwind CSS |
| **Copy AI** | OpenAI GPT-4o |
| **Image AI** | Black Forest Labs Flux.1 Pro |
| **Analysis** | Google Gemini Vision |
| **Rendering** | HTML5 Canvas API |
| **Deployment** | Vercel (Production) |

---

## 📁 Project Structure

```
/app
  /api
    /generate/route.ts       ← Main AI generation endpoint
    /analyze-image/route.ts  ← Reference image analysis
  page.tsx                   ← Main UI
  
/components
  AdCanvas.tsx               ← Renders individual ads
  ImageUpload.tsx            ← Reference upload UI
  
/lib
  adRenderer.ts              ← Canvas compositing + 5 templates
  sheetData.ts               ← Marketing data (personas, hooks, etc.)
  
/public
  cenoa-logo-white.svg       ← Branding assets
```

---

## 🧪 Testing

### Manual Test (Browser)
1. Open https://cenoa-ad-generator.vercel.app
2. Select: P1, #1, T1, C1, Square
3. Generate and verify 5 unique ads appear
4. Download all 5 PNGs
5. Test feedback: "Make headlines shorter"
6. Verify new variations incorporate feedback

### Automated Test (API)
```bash
cd /path/to/cenoa-ad-generator
./test-generation.sh
```

---

## 🐛 Known Issues

1. **Generation takes 60-90s** — Flux.1 Pro is async (unavoidable)
2. **Costs ~$0.065 per batch** — OpenAI + BFL API usage
3. **Requires modern browser** — Canvas API for rendering

---

## 📊 Status

- ✅ **Deployed:** https://cenoa-ad-generator.vercel.app
- ✅ **All critical bugs fixed**
- ✅ **AI generation working**
- ⏳ **Pending:** Manual testing with 3 combos

---

## 📞 Support

**Issues?** Check `REBUILD_STATUS.md` and `COMPLETION_REPORT.md` for detailed docs.

**Logs:** https://vercel.com/cenoas-projects/cenoa-ad-generator

**Maintainer:** Seckin Caglin / Cenoa Team

---

## 🎯 Next Steps

1. ✅ Complete manual testing (3 combos)
2. ✅ Take screenshots for documentation
3. ✅ Verify all downloads work
4. ✅ Share with team for feedback

---

Built with ❤️ using AI (GPT-4o + Flux.1 Pro)
