/**
 * Story Sequence Image Prompts for 4-Frame GIF
 * 
 * Each frame tells a distinct part of the conversion story:
 * Frame 1: HOOK (Problem/Frustration)
 * Frame 2: VALUE PROP (Solution/Relief)
 * Frame 3: TRUST (Community/Belonging)
 * Frame 4: CTA (Action/Empowerment)
 */

import { CINEMA_PROMPTS, buildCinemaPrompt } from './advancedPrompts';

export type StoryStage = 'hook' | 'valueProp' | 'trust' | 'cta';

export interface StoryFrame {
  stage: StoryStage;
  duration: number; // Display time in milliseconds
  emotionalIntensity: number; // 0-100
}

export const STORY_FRAMES: StoryFrame[] = [
  { stage: 'hook', duration: 1500, emotionalIntensity: 40 },      // Problem/tension
  { stage: 'valueProp', duration: 2000, emotionalIntensity: 70 }, // Solution/relief
  { stage: 'trust', duration: 1500, emotionalIntensity: 60 },     // Social proof/belonging
  { stage: 'cta', duration: 2500, emotionalIntensity: 90 },       // Action/empowerment
];

/**
 * Modify base persona prompt for each story stage
 */
function getStageModifier(
  stage: StoryStage,
  problem: string,
  valueProp: string,
): string {
  switch (stage) {
    case 'hook':
      // Emphasize frustration, problem visualization
      return `Subject Expression & Mood: FRUSTRATED AND STRESSED. Furrowed brow, tense shoulders, looking DOWN at phone/screen with concerned expression showing genuine worry. Screen should subtly suggest problem (e.g., "Payment Pending" blur, or high fee number visible but not text-readable). Body language: slight slump, hand to head gesture showing concern. Emotion: authentic frustration about ${problem}. This is the PROBLEM moment.

Color Grading & Style: Slightly desaturated, cool color temperature (5000K), lifted blacks but not harsh, subtle blue-grey cast to convey stress. Professional but showing moment of difficulty.`;

    case 'valueProp':
      // Emphasize relief, transformation, solution
      return `Subject Expression & Mood: RELIEVED AND CONFIDENT. SAME PERSON as Frame 1, but TRANSFORMED. Genuine smile appearing, shoulders relaxed, sitting upright or slight forward lean showing engagement. Looking at SAME phone/screen but now showing positive result (e.g., "Instant Transfer" blur, or checkmark visible). Body language: open, relaxed, one hand raised in subtle success gesture or pointing at screen. Emotion: authentic relief and satisfaction about ${valueProp}. This is the SOLUTION moment - visual before/after transformation.

Color Grading & Style: Warmer color temperature (3800K), increased saturation, golden tones enhanced, brighter overall exposure. Professional and optimistic showing transformation from previous frame.`;

    case 'trust':
      // Emphasize community, diversity, collaboration
      return `DIFFERENT SCENE (not same person): Group of 3-4 diverse professionals (different ethnicities, genders, ages) collaborating happily at modern shared workspace or co-working environment. Genuine smiles, engaged conversation, collaborative body language (leaning in, gesturing, sharing screens). Environment: bright, open, inviting workspace with natural light. Focus on COMMUNITY and BELONGING vibe. This is not a corporate meeting - it's freelancers/entrepreneurs supporting each other.

Subject Expression & Mood: COLLABORATIVE JOY. Multiple people showing authentic happiness and mutual support. Diverse representation (at least 2-3 different ethnic backgrounds visible). Natural interaction - pointing at laptop, high-five gesture, leaning together over shared work. Body language: open, supportive, energetic but focused.

Color Grading & Style: Bright and inviting (4200K color temp), high-key lighting, vibrant but natural saturation. Optimistic and welcoming atmosphere. Professional lifestyle photography showing thriving community.`;

    case 'cta':
      // Emphasize action, empowerment, confidence
      return `SINGLE INDIVIDUAL (can be different from Frames 1-2): Confident professional actively CLICKING or POINTING decisively at phone/laptop screen, or making empowered gesture (fist pump, determined nod, leaning forward with purpose). Expression shows DETERMINATION and READINESS TO ACT. Screen can show button/interface blur (suggesting action being taken). This is the ACTION moment.

Subject Expression & Mood: EMPOWERED AND DECISIVE. Confident forward-leaning posture, direct eye contact with screen, decisive hand gesture (finger extended pointing/clicking, or hand raised in confident gesture). Facial expression: determined satisfaction, slight smile of someone making a smart decision. Body language: active, engaged, no hesitation. This person is TAKING ACTION now.

Color Grading & Style: Bold and saturated, highest contrast of all frames, warm-to-hot color temperature (3400K), vibrant punchy colors. High energy, action-oriented aesthetic. Professional but dynamic and urgent.`;
  }
}

/**
 * Build complete story-stage-specific image prompt
 */
export function buildStoryPrompt(
  persona: string,
  stage: StoryStage,
  problem: string,
  valueProp: string,
  trustSignal: string,
  referenceDesc?: string,
  feedback?: string,
): string {
  // Get base persona components
  const baseComponents = CINEMA_PROMPTS[persona];
  
  if (!baseComponents) {
    // Fallback for unknown personas
    const stageModifier = getStageModifier(stage, problem, valueProp);
    return `Professional commercial photography for social media advertising.

${stageModifier}

Camera & Lens: Shot with 50mm f/1.8 lens creating natural perspective and professional depth of field.

Composition: Follows rule of thirds for visual balance. Subject positioned for optimal eye flow.

Lighting Setup: Soft diffused natural window light creating dimensional depth and professional polish.

Environment & Background: Clean, organized, aspirational yet relatable modern workspace or home office.

Brand Integration: Subtle navy blue tones (#1e3a8a) integrated naturally in background elements - never dominant.

Technical Specs: 8K resolution, sharp focus, professional color correction, magazine-quality retouching, editorial-grade final output.

Critical: NO TEXT, NO LOGOS, NO GRAPHICS in the image. Pure photographic content only.

Style References: High-end editorial photography, premium brand advertising (Apple, Airbnb quality), professional lifestyle campaigns.`;
  }

  // Build modified prompt using persona base but with stage-specific modifications
  const stageModifier = getStageModifier(stage, problem, valueProp);
  
  // For Hook and ValueProp, use modified version of persona's base
  // For Trust and CTA, completely override subject/setting
  let finalComponents = { ...baseComponents };
  
  if (stage === 'trust' || stage === 'cta') {
    // These stages need completely different subjects
    const modifier = getStageModifier(stage, problem, valueProp);
    return `Professional lifestyle commercial photography: ${modifier}

Camera & Lens: ${baseComponents.lens}.

Composition: ${baseComponents.composition}.

Lighting Setup: ${baseComponents.lighting}.

Color Grading & Style: Enhanced for ${stage} stage - see above stage-specific grading.

Technical Specs: ${baseComponents.technicalQuality}.

Brand Integration: Subtle navy blue tones (#1e3a8a) integrated naturally in background elements.

Critical: NO TEXT, NO LOGOS, NO GRAPHICS in the image. Pure photographic content only.

Style References: Apple campaign quality, Airbnb lifestyle photography, high-end editorial magazines, premium brand advertising.`;
  }
  
  // For Hook and ValueProp, modify the mood but keep same subject/setting
  const prompt = buildCinemaPrompt({
    ...finalComponents,
    mood: stageModifier, // Replace mood with stage-specific
  });

  // Add reference integration if provided
  if (referenceDesc) {
    return prompt + `\n\nReference Style Integration: Inspired by this visual approach: "${referenceDesc.substring(0, 200)}". Match the mood, composition principles, and lighting feel while maintaining photographic realism and stage-specific emotional direction.`;
  }

  // Add user feedback if provided
  if (feedback) {
    return prompt + `\n\nUser Creative Direction: ${feedback.substring(0, 150)}. Adjust visual approach accordingly while maintaining professional photography standards and stage-specific storytelling requirements.`;
  }

  return prompt;
}

/**
 * Generate all 4 story frame prompts at once
 */
export function buildAllStoryPrompts(
  persona: string,
  problem: string,
  valueProp: string,
  trustSignal: string,
  referenceDesc?: string,
  feedback?: string,
): Record<StoryStage, string> {
  return {
    hook: buildStoryPrompt(persona, 'hook', problem, valueProp, trustSignal, referenceDesc, feedback),
    valueProp: buildStoryPrompt(persona, 'valueProp', problem, valueProp, trustSignal, referenceDesc, feedback),
    trust: buildStoryPrompt(persona, 'trust', problem, valueProp, trustSignal, referenceDesc, feedback),
    cta: buildStoryPrompt(persona, 'cta', problem, valueProp, trustSignal, referenceDesc, feedback),
  };
}
