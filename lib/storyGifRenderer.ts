/**
 * Story Sequence GIF Renderer
 * 
 * Generates 4-frame animated GIF telling conversion story:
 * Hook → Value Prop → Trust → CTA
 * 
 * Each frame has:
 * - Distinct AI-generated image
 * - Stage-specific copy
 * - Optimized timing for cognitive load
 */

import sharp from 'sharp';
import GifEncoder from 'gif-encoder-2';
import { STORY_FRAMES, type StoryStage } from './storyPrompts';
import { compositeWithText } from './svgRenderer';

/**
 * Composite one story frame (image + overlay)
 */
async function compositeStoryFrame(
  imageBuffer: Buffer,
  W: number,
  H: number,
  stage: StoryStage,
  copy: { headline: string; bodyCopy?: string; ctaText?: string },
  variationIndex: number = 0,
): Promise<Buffer> {
  // Use canvas-based text rendering (works on Vercel)
  return compositeWithText(imageBuffer, W, H, { ...copy, stage, variationIndex }, 'raw');
}

/**
 * Generate 4-frame story GIF for one ad variation
 * 
 * @param imageBuffers - 4 image buffers (hook, valueProp, trust, cta)
 * @param targetWidth - Output width
 * @param targetHeight - Output height
 * @param storyCopy - Copy for each of 4 frames
 * @returns Animated GIF buffer
 */
export async function generateStoryGif(
  imageBuffers: {
    hook: Buffer;
    valueProp: Buffer;
    trust: Buffer;
    cta: Buffer;
  },
  targetWidth: number,
  targetHeight: number,
  storyCopy: {
    hook: { headline: string; bodyCopy: string };
    valueProp: { headline: string; bodyCopy: string };
    trust: { headline: string; bodyCopy: string };
    cta: { headline: string; ctaText: string };
  },
  variationIndex: number = 0,
): Promise<Buffer> {
  // Scale to 50% for GIF file size optimization
  const GW = Math.round(targetWidth / 2);
  const GH = Math.round(targetHeight / 2);

  // Initialize GIF encoder
  const encoder = new GifEncoder(GW, GH, 'octree', false);
  encoder.setRepeat(0);   // Loop forever
  encoder.setQuality(9);  // Good quality (1=best/slow, 20=worst/fast)
  encoder.start();

  // Generate each frame
  for (const frame of STORY_FRAMES) {
    const stage = frame.stage;
    encoder.setDelay(frame.duration);

    // Get image and copy for this stage
    const imageBuffer = imageBuffers[stage];
    const copy = storyCopy[stage];

    // Pre-resize image
    const resizedImage = await sharp(imageBuffer)
      .resize(GW, GH, { fit: 'cover', position: 'center' })
      .png()
      .toBuffer();

    // Composite overlay
    const rawFrame = await compositeStoryFrame(
      resizedImage,
      GW,
      GH,
      stage,
      copy,
      variationIndex,
    );

    // Add to GIF
    encoder.addFrame(rawFrame as unknown as Uint8ClampedArray);
  }

  encoder.finish();
  return encoder.out.getData();
}

/**
 * Generate story GIFs for all 5 variations
 * 
 * @param imageBuffers - 4 image buffers for the story frames
 * @param targetWidth - Output width
 * @param targetHeight - Output height
 * @param storyCopyVariations - Array of 5 copy variations (each with 4 frames)
 * @returns Array of 5 GIF data URLs
 */
export async function generateAllStoryGifs(
  imageBuffers: {
    hook: Buffer;
    valueProp: Buffer;
    trust: Buffer;
    cta: Buffer;
  },
  targetWidth: number,
  targetHeight: number,
  storyCopyVariations: Array<{
    hook: { headline: string; bodyCopy: string };
    valueProp: { headline: string; bodyCopy: string };
    trust: { headline: string; bodyCopy: string };
    cta: { headline: string; ctaText: string };
  }>,
): Promise<string[]> {
  const results: string[] = [];

  for (let i = 0; i < storyCopyVariations.length; i++) {
    const gifBuffer = await generateStoryGif(
      imageBuffers,
      targetWidth,
      targetHeight,
      storyCopyVariations[i],
      i,
    );
    results.push(`data:image/gif;base64,${gifBuffer.toString('base64')}`);
  }

  return results;
}
