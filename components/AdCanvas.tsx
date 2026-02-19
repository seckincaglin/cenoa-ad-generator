'use client';

import { useEffect, useRef, useState } from 'react';
import { renderAd, AdConfig, AI_TEMPLATE_NAMES, TEMPLATE_NAMES } from '@/lib/adRenderer';

interface AdCanvasProps {
  config: AdConfig;
  index: number;
}

export default function AdCanvas({ config, index }: AdCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isRendering, setIsRendering] = useState(true);

  const isGif = !!config.gifDataUrl;
  const isAI = !!config.fluxImageDataUrl;

  useEffect(() => {
    // GIF mode: no canvas needed, img tag handles it
    if (isGif) {
      setIsRendering(false);
      return;
    }
    if (!canvasRef.current) return;
    setIsRendering(true);
    renderAd(canvasRef.current, config)
      .then(() => setIsRendering(false))
      .catch((err) => {
        console.error('Render error:', err);
        setIsRendering(false);
      });
  }, [config, isGif]);

  const handleDownload = () => {
    if (isRendering) return;

    if (isGif && config.gifDataUrl) {
      // Download GIF directly from data URL
      const link = document.createElement('a');
      link.download = `cenoa-ai-ad-v${index + 1}-${Date.now()}.gif`;
      link.href = config.gifDataUrl;
      link.click();
      return;
    }

    if (!canvasRef.current) return;
    const prefix = config.fluxImageDataUrl ? 'cenoa-ai-ad' : config.referenceImageUrl ? 'cenoa-ref-ad' : 'cenoa-ad';
    const link = document.createElement('a');
    link.download = `${prefix}-v${index + 1}-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const templateName = isAI
    ? (AI_TEMPLATE_NAMES[config.template] ?? `Variation ${index + 1}`)
    : (TEMPLATE_NAMES[config.template] ?? `Template ${config.template}`);

  const accentColor = isAI ? '#c8ff00' : config.referenceImageUrl ? '#7c3aed' : '#c8ff00';

  return (
    <div className="flex flex-col gap-3">
      {/* Header row */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span
            className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
            style={{ background: accentColor, color: '#0f172a' }}
          >
            {index + 1}
          </span>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-slate-300 leading-tight">
                {templateName}
              </span>
              {isGif && (
                <span
                  className="px-1.5 py-0.5 rounded text-xs font-bold leading-none"
                  style={{ background: '#c8ff00', color: '#0f172a' }}
                >
                  GIF
                </span>
              )}
            </div>
            {isAI && config.aiCopy && (
              <span className="text-xs text-slate-500 leading-tight truncate max-w-[180px]" title={config.aiCopy.headline}>
                &ldquo;{config.aiCopy.headline}&rdquo;
              </span>
            )}
          </div>
        </div>
        <button
          onClick={handleDownload}
          disabled={isRendering}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:opacity-90 active:scale-95 disabled:opacity-40"
          style={{ background: accentColor, color: '#0f172a' }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          {isGif ? 'Download GIF' : 'Download PNG'}
        </button>
      </div>

      {/* Ad display */}
      <div
        className="relative rounded-xl overflow-hidden shadow-2xl border"
        style={{ borderColor: isAI ? '#1e3a8a' : config.referenceImageUrl ? '#7c3aed44' : '#334155' }}
      >
        {isRendering && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 z-10"
            style={{ background: 'rgba(15,23,42,0.8)' }}
          >
            <svg className="animate-spin h-7 w-7" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="#c8ff00" strokeWidth="3" fill="none" />
              <path className="opacity-75" fill="#c8ff00" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="text-xs text-slate-400">
              {isGif ? 'Encoding GIF...' : 'Compositing...'}
            </span>
          </div>
        )}

        {/* GIF: render as <img> so browser handles animation */}
        {isGif ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={config.gifDataUrl}
            alt={`Cenoa Ad Variation ${index + 1} (animated)`}
            style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '440px', objectFit: 'contain' }}
          />
        ) : (
          <canvas
            ref={canvasRef}
            style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '440px', objectFit: 'contain' }}
          />
        )}
      </div>

      {/* Copy preview */}
      {isAI && config.aiCopy && !isRendering && (
        <div
          className="rounded-lg px-3 py-2 text-xs space-y-0.5"
          style={{ background: '#0f172a', border: '1px solid #1e3a8a' }}
        >
          <p className="font-bold text-slate-200 leading-snug">{config.aiCopy.headline}</p>
          <p className="text-slate-400 leading-snug">{config.aiCopy.subheadline}</p>
          <p
            className="text-xs font-semibold mt-1 inline-block px-2 py-0.5 rounded"
            style={{ background: '#c8ff00', color: '#0f172a' }}
          >
            {config.aiCopy.ctaText}
          </p>
        </div>
      )}
    </div>
  );
}
