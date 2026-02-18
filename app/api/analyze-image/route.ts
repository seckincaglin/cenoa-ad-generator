import { NextRequest, NextResponse } from 'next/server';

export interface ReferenceAnalysis {
  layoutType: 'centered' | 'split-horizontal' | 'split-vertical' | 'top-heavy' | 'bottom-heavy' | 'full-overlay';
  dominantColors: string[];
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  textPosition: 'top' | 'center' | 'bottom' | 'overlay-top' | 'overlay-bottom' | 'overlay-full';
  ctaPosition: 'top' | 'bottom' | 'center';
  hasBackgroundImage: boolean;
  hasFace: boolean;
  hasProduct: boolean;
  overlayStyle: 'dark-gradient' | 'light-gradient' | 'solid-panel' | 'card' | 'minimal';
  visualElements: string[];
  textRegions: { area: string; content: string }[];
  composition: string;
  mood: string;
  fontStyle: 'bold-heavy' | 'minimal-light' | 'mixed' | 'serif' | 'sans-serif';
  rawDescription: string;
}

const ANALYSIS_PROMPT = `You are an expert ad creative analyst. Analyze this advertisement image and extract detailed information about its visual design and composition.

Return a JSON object (no markdown, just raw JSON) with EXACTLY these fields:

{
  "layoutType": one of ["centered", "split-horizontal", "split-vertical", "top-heavy", "bottom-heavy", "full-overlay"],
  "dominantColors": array of 3-5 hex color codes from the image (e.g. ["#1a2b3c", "#ff5500"]),
  "backgroundColor": the primary background hex color code,
  "accentColor": the dominant accent/highlight hex color code,
  "textColor": the primary text hex color code,
  "textPosition": one of ["top", "center", "bottom", "overlay-top", "overlay-bottom", "overlay-full"],
  "ctaPosition": one of ["top", "bottom", "center"],
  "hasBackgroundImage": boolean - is there a photo/image as background (not just solid color)?
  "hasFace": boolean - are there human faces or people?
  "hasProduct": boolean - is there a product, device, or physical object?
  "overlayStyle": one of ["dark-gradient", "light-gradient", "solid-panel", "card", "minimal"],
  "visualElements": array of strings describing non-text visual elements (e.g. ["person smiling", "blue gradient background", "white card overlay", "star rating"]),
  "textRegions": array of objects { "area": "top/middle/bottom/left/right", "content": "brief description of text content" },
  "composition": 2-3 sentence description of the overall composition and visual hierarchy,
  "mood": 1-2 words describing the emotional tone (e.g. "professional trustworthy", "urgent exciting", "calm minimal"),
  "fontStyle": one of ["bold-heavy", "minimal-light", "mixed", "serif", "sans-serif"]
}

Be precise with colors — use exact hex codes from what you observe. Focus on layout structure so we can recreate the visual composition with different text.`;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get('image') as File;

    if (!imageFile) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    // Convert to base64
    const imageBuffer = await imageFile.arrayBuffer();
    const base64Image = Buffer.from(imageBuffer).toString('base64');
    const mimeType = imageFile.type || 'image/jpeg';

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 });
    }

    // Call Gemini Vision API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Image,
                }
              },
              { text: ANALYSIS_PROMPT }
            ]
          }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 1024,
          }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error('Gemini API error:', errText);
      return NextResponse.json({ error: 'Vision API failed', details: errText }, { status: 500 });
    }

    const geminiData = await response.json();
    const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Parse the JSON from the response
    let analysis: ReferenceAnalysis;
    try {
      // Strip any markdown code blocks if present
      const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      analysis = JSON.parse(cleaned);
    } catch {
      console.error('Failed to parse Gemini response:', rawText);
      // Return a sensible fallback analysis
      analysis = {
        layoutType: 'full-overlay',
        dominantColors: ['#1e3a8a', '#c8ff00', '#ffffff'],
        backgroundColor: '#1e3a8a',
        accentColor: '#c8ff00',
        textColor: '#ffffff',
        textPosition: 'center',
        ctaPosition: 'bottom',
        hasBackgroundImage: true,
        hasFace: false,
        hasProduct: false,
        overlayStyle: 'dark-gradient',
        visualElements: ['background image'],
        textRegions: [{ area: 'center', content: 'headline text' }, { area: 'bottom', content: 'CTA' }],
        composition: 'Centered composition with text overlay on a visual background.',
        mood: 'professional',
        fontStyle: 'bold-heavy',
        rawDescription: rawText,
      };
    }

    analysis.rawDescription = rawText;

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error('analyze-image error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: String(error) },
      { status: 500 }
    );
  }
}
