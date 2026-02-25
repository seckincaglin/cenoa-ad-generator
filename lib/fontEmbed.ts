/**
 * Font embedding utility for server-side SVG rendering
 *
 * Fonts are pre-baked into fontData.ts at generate time (not read from disk)
 * to guarantee availability inside Vercel serverless functions.
 */

import { INTER_BOLD_B64, INTER_REGULAR_B64 } from './fontData';

/**
 * Returns SVG <style> block with embedded Inter fonts.
 * Inject this inside your SVG <defs> block.
 */
export function getFontStyleBlock(): string {
  return `<style>
      @font-face {
        font-family: 'Inter';
        font-weight: 700;
        src: url('data:font/woff2;base64,${INTER_BOLD_B64}') format('woff2');
      }
      @font-face {
        font-family: 'Inter';
        font-weight: 400;
        src: url('data:font/woff2;base64,${INTER_REGULAR_B64}') format('woff2');
      }
    </style>`;
}
