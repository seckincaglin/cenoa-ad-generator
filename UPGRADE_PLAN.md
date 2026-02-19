# Ad Generator v3 - Upgrade Plan

## 🎯 Goal
Transform from basic ad generator to professional-grade creative tool with:
- Cinema-quality AI imagery
- Story-sequence GIF/motion ads
- Proactive creative direction

---

## 📋 Tasks

### 1. ✅ EASY - Proactive Feedback Field
**What:** Add text input BEFORE first generation
**Where:** Main UI (app/page.tsx)
**Implementation:**
```tsx
<textarea 
  placeholder="Optional: Describe your desired style, tone, or any specific directions..."
  className="w-full h-24 p-3 border rounded"
  value={proactiveFeedback}
  onChange={e => setProactiveFeedback(e.target.value)}
/>
```
**Pass to API:** Include in body as `initialFeedback`
**Estimated time:** 15 minutes

---

### 2. ✅ EASY - Move Reference Upload to Top
**What:** Allow reference upload BEFORE first generation
**Where:** Move ImageUpload component above "Generate" button
**Implementation:**
- Move `<ImageUpload>` from results section to input section
- Allow upload without requiring prior generation
- Clear uploaded image state when starting new generation
**Estimated time:** 20 minutes

---

### 3. 🔥 CRITICAL - Advanced Image Prompting
**What:** Rewrite `buildImagePrompt()` with professional photography techniques
**Current problem:** Prompts like "confident entrepreneur at desk" are amateur-hour

**New approach - Cinematic Prompting Framework:**

#### A. Camera & Lens
- Specific lens (85mm f/1.4, 50mm f/1.8, 35mm f/2.8)
- Camera angle (eye-level, slight low-angle, over-shoulder)
- Focal length effects (shallow DOF for portraits, deep for environmental)

#### B. Lighting (CRUCIAL)
- Light source (golden hour window light, soft box, ring light)
- Direction (45° Rembrandt, butterfly, rim lighting)
- Quality (soft diffused, hard directional, ambient)
- Color temperature (warm 3200K, daylight 5600K, cool blue)

#### C. Composition
- Rule of thirds
- Leading lines
- Negative space
- Subject placement (2/3 rule for headroom)

#### D. Mood & Emotion
- Specific expressions (contemplative confidence, determined focus)
- Body language (relaxed but engaged, leaning in)
- Environment feeling (aspirational, relatable, empowering)

#### E. Post-Production Style
- Color grading (cinematic teal-orange, muted pastels, punchy commercial)
- Contrast level (high-key bright, low-key dramatic)
- Film grain or clean digital

#### F. Professional Keywords
Add: "commercial photography", "advertising campaign", "editorial quality", "magazine cover style", "hero shot", "lifestyle photography", "brand campaign"

**Example BEFORE:**
```
confident entrepreneur smiling at modern home office desk surrounded by 
shipping boxes and a laptop, warm golden-hour window light, professional 
business atmosphere, photorealistic commercial photography
```

**Example AFTER:**
```
Professional lifestyle photography: confident young entrepreneur (late 20s, 
diverse ethnicity) reviewing laptop analytics at modern minimalist home office, 
shot with 50mm f/1.8 lens creating soft bokeh background. Composition: subject 
positioned on right third, looking toward shipping boxes stacked on left 
creating visual balance. Lighting: warm golden-hour window light from 45° angle 
(soft Rembrandt lighting) creating dimensional shadows, ambient fill light from 
ceiling. Expression: contemplative confidence, slight knowing smile. Color 
grading: cinematic warm tones with subtle teal shadows (teal-orange LUT), 
slightly desaturated for editorial sophistication. Background: organized 
shipping station with branded boxes, plants on desk, inspirational quotes on 
wall (all soft focus bokeh). Mood: aspirational yet relatable success, 
entrepreneurial empowerment. Style: high-end lifestyle magazine editorial, 
Apple/Airbnb campaign quality, clean modern aesthetic. Technical: sharp focus 
on eyes, shallow depth of field (f/1.8), 8K resolution, professional color 
grading, magazine-quality retouching.
```

**Implementation:**
- Rewrite `PERSONA_IMAGE_PROMPTS` object with ~300-word prompts per persona
- Add modular prompt builder:
  ```ts
  function buildAdvancedPrompt(
    subject: string,
    setting: string,
    lens: string,
    lighting: string,
    composition: string,
    mood: string,
    colorGrade: string
  ): string
  ```
- Create prompt templates library

**Estimated time:** 3-4 hours (rewriting 12 persona prompts + testing)

---

### 4. 🎬 COMPLEX - Story Sequence GIF (4 Distinct Ads)
**What:** Generate 4 DIFFERENT images + copy for Hook→VP→Trust→CTA flow

**Current:** 1 image, 5 frames of progressive text reveal
**New:** 4 images, 4 complete ads flowing in sequence

**Architecture:**

```typescript
interface StoryFrame {
  stage: 'hook' | 'valueProp' | 'trust' | 'cta';
  copy: {
    headline: string;
    bodyCopy: string;
    ctaText?: string;
  };
  imagePrompt: string;
  duration: number; // ms to display
}

async function generateStoryGif(
  persona: string,
  hook: string,
  valueProp: string,
  trustSignal: string,
  cta: string,
  aspectRatioId: string,
  referenceImageBase64?: string,
  feedback?: string
): Promise<Buffer>
```

**Steps:**

1. **Generate 4 image prompts** (not 1):
   - Frame 1 (Hook): Emphasize problem/pain point visual
     - Example: Frustrated person looking at phone showing "Pending" status
   - Frame 2 (Value Prop): Emphasize solution/benefit visual
     - Example: Same person smiling, holding phone showing "Instant Transfer"
   - Frame 3 (Trust/Social Proof): Community/endorsement visual
     - Example: Group of diverse freelancers collaborating happily
   - Frame 4 (CTA): Action/empowerment visual
     - Example: Confident person clicking "Join Free" button

2. **Generate 4 images** (parallel or sequential):
   ```ts
   const [hookImg, vpImg, trustImg, ctaImg] = await Promise.all([
     generateImage(persona, aspectRatioId, hookPrompt),
     generateImage(persona, aspectRatioId, vpPrompt),
     generateImage(persona, aspectRatioId, trustPrompt),
     generateImage(persona, aspectRatioId, ctaPrompt)
   ]);
   ```

3. **Composite text on each** (using existing SVG overlay):
   - Frame 1: Hook headline + subtext
   - Frame 2: Value prop headline + benefits
   - Frame 3: Trust signal + testimonial/stat
   - Frame 4: CTA headline + button

4. **Encode as GIF**:
   - Frame timings: [1500ms, 1500ms, 1500ms, 2000ms] = 6.5s loop
   - Higher quality (quality=8 instead of 10)
   - Smooth transitions

**New file:** `/lib/storyGifRenderer.ts`

**API changes:**
- When `format=gif`, use new story sequence renderer
- Return: `{ gifDataUrl: string, storyFrames: StoryFrame[] }`

**Estimated time:** 6-8 hours (new generator + testing)

---

## 🚀 Implementation Order

### Phase 1: Quick Wins (1 hour)
1. ✅ Proactive feedback field
2. ✅ Move reference upload to top

### Phase 2: Image Quality (4 hours)
3. 🔥 Advanced prompting framework

### Phase 3: Story GIF (8 hours)
4. 🎬 4-frame story sequence

**Total estimated time:** ~13 hours

---

## 🧪 Testing Checklist

After each phase:
- [ ] Generate 3 test ads with different personas
- [ ] Verify image quality improvement
- [ ] Test with/without reference image
- [ ] Test with/without proactive feedback
- [ ] Verify GIF file sizes (<5MB)
- [ ] Test on mobile/desktop
- [ ] Deploy to Vercel staging
- [ ] Get Seckin's approval before next phase

---

## 💰 Cost Impact

**Current:** ~$0.065 per batch (1 image + 5 copy)
**After upgrade:** ~$0.26 per GIF batch (4 images + 4 copy)

4x image generation cost, but worth it for story-quality output.

---

## ❓ Questions for Seckin

1. **GIF timing:** Should each frame be same duration (1.5s each) or variable?
2. **Image style:** Should all 4 frames match visually (same person/setting) or can they vary?
3. **Story structure:** Always Hook→VP→Trust→CTA, or allow customization?
4. **Priority:** Start with image quality upgrade or GIF feature first?

---

Let me know which phase to start with!
