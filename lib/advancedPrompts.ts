/**
 * Advanced AI Image Prompting System
 * 
 * Professional cinema-quality prompts using:
 * - Specific camera/lens specs
 * - Advanced lighting techniques (Rembrandt, butterfly, rim)
 * - Composition rules (rule of thirds, leading lines)
 * - Mood direction & body language
 * - Color grading & post-production style
 * - Professional photography keywords
 */

// ── Prompt Building Blocks ────────────────────────────────────────────────────

interface PromptComponents {
  subject: string;           // Main subject description
  setting: string;           // Environment & background
  lens: string;              // Camera & lens specs
  lighting: string;          // Light source, direction, quality
  composition: string;       // Framing & visual structure
  mood: string;             // Emotion & body language
  colorGrade: string;        // Post-production style
  technicalQuality: string;  // Resolution & finishing touches
}

/**
 * Build a cinema-quality image prompt from modular components
 */
export function buildCinemaPrompt(components: PromptComponents): string {
  const {
    subject,
    setting,
    lens,
    lighting,
    composition,
    mood,
    colorGrade,
    technicalQuality,
  } = components;

  return `Professional lifestyle commercial photography: ${subject} in ${setting}. 

Camera & Lens: Shot with ${lens} creating professional depth of field and cinematic bokeh.

Composition: ${composition}. Follows rule of thirds for visual balance.

Lighting Setup: ${lighting}. Creates dimensional depth and professional polish.

Subject Expression & Mood: ${mood}. Authentic moment captured candidly.

Environment & Background: ${setting}. Clean, organized, aspirational yet relatable.

Color Grading & Style: ${colorGrade}. Professional color correction with cinematic polish.

Technical Specs: ${technicalQuality}. Magazine-quality retouching. Editorial-grade final output.

Brand Integration: Subtle navy blue tones (#1e3a8a) integrated naturally in background elements - monitor screens, accent furniture, or ambient lighting. Never dominant, always complementary.

Critical: NO TEXT, NO LOGOS, NO GRAPHICS in the image. Pure photographic content only.

Style References: Apple campaign quality, Airbnb lifestyle photography, high-end editorial magazines (Forbes, Entrepreneur, Inc.), premium brand advertising (Nike, Warby Parker), professional lifestyle photography (Annie Leibovitz style), commercial advertising hero shots.`;
}

// ── Persona-Specific Cinema Prompts ───────────────────────────────────────────

export const CINEMA_PROMPTS: Record<string, PromptComponents> = {
  'Amazon FBA Seller': {
    subject: 'confident late-20s entrepreneur (diverse ethnicity, gender-neutral presentation) reviewing laptop analytics with subtle knowing smile',
    setting: 'modern minimalist home office with organized shipping station - branded cardboard boxes stacked artfully on left side, clean desk with plants and motivational quote frame softly blurred in bokeh background',
    lens: '50mm f/1.8 lens (focal length creates natural perspective, shallow depth of field isolates subject)',
    lighting: 'warm golden-hour window light from 45° camera-left (classic Rembrandt lighting) creating soft dimensional shadows on face, subtle ambient ceiling fill light prevents harsh shadows, natural outdoor light quality',
    composition: 'subject positioned on right third of frame looking toward shipping boxes on left, creating visual flow and narrative. Foreground slightly out of focus (laptop corner), mid-ground sharp (face, hands), background soft bokeh (office environment). Leading lines from desk edge guide eye to subject',
    mood: 'contemplative confidence - slight forward lean showing engagement, relaxed shoulders but attentive posture, genuine micro-expression of satisfaction while reviewing data, hands naturally interacting with laptop',
    colorGrade: 'cinematic teal-orange color grading (teal shadows, warm highlights), slightly desaturated for editorial sophistication, lifted blacks for modern commercial look, enhanced warm tones in skin and wood elements',
    technicalQuality: '8K resolution, sharp focus on eyes with beautiful bokeh falloff, professional color correction, subtle film grain for organic feel, high-end retouching maintaining natural skin texture',
  },

  'Amazon Dropshipper / Arbitrage': {
    subject: 'energetic early-30s digital entrepreneur (confident, tech-savvy presentation) analyzing multiple colorful analytics dashboards with engaged expression',
    setting: 'dynamic home command center setup with triple monitor array showing vibrant e-commerce dashboards, profit charts, and product listings. Modern standing desk, ergonomic chair, inspirational posters barely visible in background blur',
    lens: '35mm f/2.8 lens (wider field of view captures entire tech setup while maintaining subject focus)',
    lighting: 'cool daylight-balanced window light from camera-right (ratio 3:1) mixed with warm tungsten desk lamp for dynamic contrast, RGB LED strips behind monitors creating colorful ambient glow (purple/cyan tones), creates high-energy tech workspace atmosphere',
    composition: 'subject positioned slightly left of center, monitors create leading diagonal lines toward subject, foreground keyboard slightly out of focus, subject in sharp focus mid-ground, background home office elements in soft blur. Dynamic asymmetrical balance',
    mood: 'excited determination - forward-leaning posture showing active engagement, one hand gesturing toward screen, eyes focused on data with genuine enthusiasm, expression showing "aha moment" discovery, energetic but focused body language',
    colorGrade: 'vibrant commercial color grading with boosted saturation on screen colors (blues, greens, purples), warm skin tones contrasting with cool tech environment, modern high-contrast look with deep blacks and bright highlights',
    technicalQuality: '6K resolution optimized for social media, tack-sharp focus on subject face and closest monitor, smooth bokeh on background, professional color science, minimal grain for clean digital aesthetic',
  },

  'Etsy Seller (Physical Products)': {
    subject: 'creative artisan in late-20s (warm, approachable energy) smiling genuinely while arranging beautifully crafted handmade products on rustic wooden table',
    setting: 'cozy creative workshop space with natural wood surfaces, hanging plants in soft focus, shelves with craft supplies and finished products artfully arranged, warm textiles visible in background, afternoon sunlight streaming through large window',
    lens: '85mm f/1.4 lens (portrait lens creates creamy bokeh and flattering compression)',
    lighting: 'soft diffused natural window light from camera-left (large window acting as softbox), golden-hour quality creating warm glow, subtle bounce fill from white wall camera-right, creates dreamy wrap-around light on subject and products',
    composition: 'subject positioned on right third, leaning over table toward products on left creating diagonal interaction, products in sharp focus foreground, subject mid-ground sharp, background workshop elements in beautiful bokeh. Creates depth layers',
    mood: 'authentic creative joy - genuine smile with crinkled eyes, relaxed shoulders, hands delicately arranging products showing pride in craft, body language showing comfortable connection with work, warm approachable energy',
    colorGrade: 'warm nostalgic color grading with enhanced golden tones, slightly faded highlights for dreamy quality, boosted earth tones (browns, creams, sage greens), Instagram-worthy aesthetic with film-like quality',
    technicalQuality: '4K resolution with organic film grain, shallow depth of field for dreamy separation, professional retouching maintaining authentic skin texture, warm color temperature (3200K), soft contrast for approachable feel',
  },

  'Etsy Seller (Digital Products)': {
    subject: 'focused creative professional in mid-20s (modern, artistic presentation) working on vibrant digital illustration displayed on large wide monitor',
    setting: 'minimal aesthetic desk setup with pastel-colored accessories, small succulent plants, aesthetic keyboard with custom keycaps, inspirational art prints on wall behind (softly blurred), clean modern workspace',
    lens: '50mm f/1.8 lens (standard perspective, moderate bokeh)',
    lighting: 'soft diffused daylight from large window camera-left mixed with monitor glow illuminating face, creates even flattering light, ring light mounted on monitor adds catchlights in eyes, balanced 2:1 lighting ratio',
    composition: 'subject positioned center-right looking at monitor on left, monitor screen showing colorful artwork in sharp focus, subject profile sharp, background accessories and plants in soft bokeh, creates L-shaped visual flow',
    mood: 'creative focus - slight forward lean showing concentration, one hand on drawing tablet, expression of artistic flow state, relaxed but engaged posture, occasional micro-smile showing creative satisfaction',
    colorGrade: 'clean modern color grading with pastel accents (soft pinks, blues, mint greens), elevated shadows for airy feel, medium contrast, slightly cool color temperature balanced with warm skin tones, Instagram aesthetic',
    technicalQuality: '5K resolution, crystal clear focus on monitor and subject, smooth bokeh transition, minimal grain for clean digital look, professional retouching, bright and optimistic tonality',
  },

  'Shopify Store Owner': {
    subject: 'confident modern entrepreneur in early-30s (professional but approachable) standing at sleek minimal standing desk, holding smartphone showing upward sales analytics graph',
    setting: 'premium modern home executive office with minimal Scandinavian aesthetic - white walls, natural wood accents, single statement plant, laptop on desk, large window with city view softly blurred in background',
    lens: '35mm f/2 lens (environmental portrait perspective showing workspace context)',
    lighting: 'bright natural daylight from large window behind subject creating subtle rim light on hair/shoulders, soft butterfly lighting from overhead creating flattering facial shadows, balanced exposure showing both subject and bright window background',
    composition: 'subject positioned on left third in medium shot, phone screen visible and sharp in foreground-left, subject and desk mid-ground sharp, window cityscape background soft blur. Vertical leading lines from window frames',
    mood: 'accomplished confidence - standing posture with relaxed shoulders, slight proud smile while viewing phone analytics, one hand casually resting on desk edge, body language showing "just closed a deal" satisfaction',
    colorGrade: 'clean professional color grading with high-key brightness, minimal color cast for trustworthy feel, slightly cool daylight tone, lifted shadows for aspirational optimism, natural skin tones',
    technicalQuality: '6K resolution, sharp focus on phone screen and subject face, smooth background compression, professional color science, high-end business photography aesthetic',
  },

  'eBay Seller': {
    subject: 'practical organized seller in late-20s (efficient, resourceful energy) photographing product with smartphone at well-organized home studio table',
    setting: 'functional home business setup with product photography station - white backdrop, ring light visible, organized storage bins with inventory, shipping materials nearby, clean efficient workspace',
    lens: '50mm f/2.8 lens (versatile standard lens with moderate depth)',
    lighting: 'bright even ring light illumination from camera position creating shadowless product photography light, mixed with soft window light from side for dimensional modeling on subject, practical workspace lighting',
    composition: 'subject positioned right-of-center photographing product on table left, leading diagonal from subject arms to product creates action line, foreground product sharp, subject mid-ground sharp, background storage in soft focus',
    mood: 'focused productivity - concentrated expression while framing product shot, practical businesslike posture, hands actively adjusting phone and product, expression showing systematic efficiency',
    colorGrade: 'neutral accurate color grading for honest product photography feel, slightly warm tone for approachable energy, medium contrast, clean whites maintained, realistic color reproduction',
    technicalQuality: '5K resolution, even sharp focus throughout scene, minimal bokeh for clarity, professional lighting replication, clean commercial aesthetic',
  },

  'Upwork Freelancer': {
    subject: 'professional focused freelancer in late-20s (accomplished, independent presentation) deep in concentration at laptop in modern co-working space',
    setting: 'premium co-working environment with city skyline view through floor-to-ceiling windows behind, minimal desk setup with laptop and coffee cup, other professionals visible as blurred silhouettes in background',
    lens: '85mm f/1.4 lens (compressed perspective, creamy bokeh for subject isolation)',
    lighting: 'soft overcast daylight from massive windows creating even flattering light, subtle warm desk lamp adding dimension from side, balanced professional environment lighting, no harsh shadows',
    composition: 'subject positioned on right third in medium-close shot, laptop screen visible but softly blurred, subject face sharp focus, dramatic city skyline bokeh background, creates professional isolation while showing context',
    mood: 'deep professional focus - slight forward lean showing engagement, eyes locked on screen, subtle micro-expressions showing problem-solving, confident posture, one hand on keyboard showing active work',
    colorGrade: 'sophisticated muted color grading with desaturated cool tones, lifted blacks for modern commercial feel, slight blue-grey color cast for professional atmosphere, warm skin tones preserved',
    technicalQuality: '8K resolution, shallow depth of field isolating subject, beautiful bokeh rendering cityscape, professional retouching, film-like quality, premium commercial photography',
  },

  'Fiverr Freelancer': {
    subject: 'young creative freelancer in early-20s (vibrant, growth-oriented energy) smiling while typing enthusiastically at colorful workstation',
    setting: 'inspirational aesthetic home office with vibrant color accents - pink/purple neon sign softly glowing in background, plants on desk, motivational journal, aesthetic keyboard, colorful pens in holder, creative energy visible',
    lens: '35mm f/1.8 lens (environmental perspective showing personality through space)',
    lighting: 'mixed practical lighting - warm LED desk lamp from right, cool window light from left creating separation, neon sign providing colorful accent light in background, creates dynamic color contrast',
    composition: 'subject center frame in medium shot, keyboard and hands foreground slightly soft, subject face sharp mid-ground, colorful background elements in artistic blur, creates layered depth',
    mood: 'enthusiastic creativity - genuine smile showing passion for work, animated typing gesture, bright eyes showing excitement, energetic forward-leaning posture, youthful ambitious energy',
    colorGrade: 'vibrant modern color grading with boosted saturation on accent colors (pinks, purples, yellows), warm-cool color contrast, medium-high contrast for energy, Instagram-worthy aesthetic',
    technicalQuality: '6K resolution, sharp focus on subject with smooth falloff, colorful bokeh from neon and decor, modern digital aesthetic, optimistic bright tonality',
  },

  'Direct-to-Client Freelancer': {
    subject: 'senior professional consultant in late-30s (executive presence, authoritative but warm) confidently reviewing contract documents at premium mahogany desk',
    setting: 'sophisticated home executive office with dark wood furniture, leather chair, law books on shelf, framed credentials on wall, large window with garden view, mature professional environment',
    lens: '50mm f/1.4 lens (classic portrait perspective with elegant bokeh)',
    lighting: 'soft window light from side (45° Rembrandt) creating sculptural shadows showing gravitas, warm desk lamp providing fill and creating professional ambiance, balanced executive office lighting',
    composition: 'subject positioned left third, documents on desk create leading lines to subject, foreground desk edge with pen holder slightly blurred, subject sharp mid-ground, bookshelf background in elegant bokeh',
    mood: 'trustworthy expertise - calm confident expression, relaxed but upright posture showing authority, hands naturally resting on documents, subtle satisfied smile, body language showing "decades of experience"',
    colorGrade: 'rich warm color grading emphasizing wood tones and leather, slightly higher contrast for gravitas, golden warm highlights, deep shadows for sophistication, premium business aesthetic',
    technicalQuality: '8K resolution, tack-sharp focus on eyes and hands, smooth bokeh, professional retouching maintaining mature dignity, film-like depth, premium executive photography',
  },

  'Remote Worker (via Deel / EOR)': {
    subject: 'happy international remote employee in late-20s (comfortable, globally-minded presentation) smiling genuinely during video call at bright comfortable home office',
    setting: 'modern work-from-anywhere setup with large monitor showing video call interface (people blurred), international time zone clocks on wall, world map, comfortable ergonomic furniture, plants and personal items showing settled remote lifestyle',
    lens: '50mm f/2 lens (natural perspective matching webcam view)',
    lighting: 'bright even key light from monitor/ring light creating flattering webcam-quality lighting, soft window fill from side for dimension, professional video conferencing lighting setup',
    composition: 'subject center-frame in medium shot mimicking video call framing, monitor visible foreground showing meeting but blurred, subject sharp mid-ground, background home office in soft focus, creates authentic remote work scene',
    mood: 'engaged happiness - genuine smile during conversation, animated hand gestures showing active participation, comfortable relaxed shoulders, eyes showing connection with remote colleagues, work-life balance energy',
    colorGrade: 'bright optimistic color grading with lifted shadows, natural daylight color temperature, medium saturation, clean whites, honest color reproduction for authentic video call feel',
    technicalQuality: '6K resolution, even sharp focus on subject, minimal bokeh for clarity, bright optimistic tonality, professional retouching, clean modern digital aesthetic',
  },

  'Freelancer on Appen / iMerit': {
    subject: 'person in mid-20s (casual but focused) comfortably working on laptop while relaxed in modern living room, enjoying flexible side-income lifestyle',
    setting: 'comfortable modern home living space - cozy couch, laptop on lap, coffee table with warm beverage, natural home decor, afternoon sunlight through window, relaxed earning-from-home atmosphere',
    lens: '35mm f/2.8 lens (environmental context showing comfortable lifestyle)',
    lighting: 'soft natural afternoon window light creating warm ambiance, lamp providing soft fill light, creates comfortable living room atmosphere, casual natural light quality',
    composition: 'subject positioned slightly off-center on couch, laptop in lap creating natural interaction, foreground coffee table elements slightly soft, subject sharp mid-ground, window and home decor background in gentle blur',
    mood: 'relaxed satisfaction - comfortable posture on couch, casual smile while working, one hand on laptop touchpad, body language showing "earning in comfort", stress-free side-income energy',
    colorGrade: 'warm inviting color grading with golden tones, soft contrast for comfort, slightly desaturated for authentic lifestyle feel, cozy home atmosphere, natural warm tones',
    technicalQuality: '5K resolution, natural focus on subject, organic bokeh, authentic lifestyle photography aesthetic, minimal retouching for genuine feel',
  },

  'Solopreneur / Content Creator': {
    subject: 'dynamic content creator in mid-20s (creative, entrepreneurial energy) actively recording content at professional creator setup with mirrorless camera on tripod',
    setting: 'inspiring creator studio with professional equipment - ring light, backdrop, camera gear visible, aesthetic props, plants, motivational wall art, modern minimal creative space optimized for content',
    lens: '24mm f/1.8 lens (wider perspective showing full creator setup)',
    lighting: 'professional three-point lighting setup - key ring light from camera creating even illumination, fill light from side, rim light from behind separating subject from background, studio-quality lighting',
    composition: 'subject positioned right-of-center actively setting up shot, camera equipment visible left creating leading lines to subject, foreground equipment slightly blurred, subject sharp mid-ground, background studio in artistic blur',
    mood: 'creative entrepreneurship - animated expression while framing shot, confident body language showing mastery of craft, hands actively adjusting equipment, passionate creative energy, "building something" determination',
    colorGrade: 'vibrant modern creator aesthetic with punchy colors, medium-high contrast, dynamic range showing both highlights and shadows, contemporary digital color science, Instagram-ready look',
    technicalQuality: '8K resolution, sharp focus on subject and key equipment, professional studio lighting replica, modern digital aesthetic, high-end creator production value',
  },
};

// ── Advanced Prompt Builder ───────────────────────────────────────────────────

/**
 * Build professional cinema-quality image prompt for persona
 * 
 * @param persona - Target persona name
 * @param referenceDesc - Optional reference image analysis
 * @param feedback - Optional user feedback for visual adjustments
 * @returns Professional cinema-quality image generation prompt
 */
export function buildAdvancedImagePrompt(
  persona: string,
  referenceDesc?: string,
  feedback?: string,
): string {
  // Get persona-specific components
  const components = CINEMA_PROMPTS[persona];
  
  if (!components) {
    // Fallback for unknown personas
    return buildCinemaPrompt({
      subject: 'professional entrepreneur at modern workspace with laptop',
      setting: 'clean minimalist office with natural light',
      lens: '50mm f/1.8 lens creating natural perspective',
      lighting: 'soft window light from side (45° angle) with ambient fill',
      composition: 'subject positioned on right third, background elements in soft bokeh',
      mood: 'confident professional focus with subtle satisfaction',
      colorGrade: 'clean natural color with slight warm tone, cinematic polish',
      technicalQuality: '8K resolution, sharp focus, professional retouching',
    });
  }

  // Start with base cinema prompt
  let prompt = buildCinemaPrompt(components);

  // Integrate reference style if provided
  if (referenceDesc) {
    prompt += `\n\nReference Style Integration: Inspired by this visual approach: "${referenceDesc.substring(0, 200)}". Match the mood, composition principles, and lighting feel while maintaining photographic realism.`;
  }

  // Integrate user feedback if provided
  if (feedback) {
    prompt += `\n\nUser Creative Direction: ${feedback.substring(0, 150)}. Adjust visual approach accordingly while maintaining professional photography standards.`;
  }

  return prompt;
}

/**
 * Get persona name from legacy format (for backward compatibility)
 */
export function getPersonaName(personaIdentifier: string): string {
  // If already a clean name, return it
  if (CINEMA_PROMPTS[personaIdentifier]) {
    return personaIdentifier;
  }

  // Try to extract from format like "P1 — Amazon FBA Seller (Turkey)"
  const match = personaIdentifier.match(/— (.+?) \(/);
  if (match) {
    return match[1];
  }

  return personaIdentifier;
}
