'use client';

import { useEffect, useRef, useState } from 'react';
import { renderAd, AdConfig, TEMPLATE_NAMES, REFERENCE_TEMPLATE_NAMES } from '@/lib/adRenderer';

interface AdCanvasProps {
  config: AdConfig;
  index: number;
}

export default function AdCanvas({ config, index }: AdCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isRendering, setIsRendering] = useState(true);

  useEffect(() => {
    if (!canvasRef.current) return;
    setIsRendering(true);
    renderAd(canvasRef.current, config)
      .then(() => setIsRendering(false))
      .catch((err) => {
        console.error('Render error:', err);
        setIsRendering(false);
      });
  }, [config]);

  const handleDownload = () => {
    if (!canvasRef.current || isRendering) return;
    const prefix = config.referenceImageUrl ? 'cenoa-ref-ad' : 'cenoa-ad';
    const link = document.createElement('a');
    link.download = `${prefix}-template${config.template}-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const nameMap = config.referenceImageUrl ? REFERENCE_TEMPLATE_NAMES : TEMPLATE_NAMES;
  const templateName = nameMap[config.template] ?? `Template ${config.template}`;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span
            className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
            style={{ background: config.referenceImageUrl ? '#7c3aed' : '#c8ff00', color: '#0f172a' }}
          >
            {index + 1}
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-300 leading-tight">{templateName}</span>
            {config.referenceImageUrl && (
              <span className="text-xs text-purple-400 leading-tight">Reference-guided</span>
            )}
          </div>
        </div>
        <button
          onClick={handleDownload}
          disabled={isRendering}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all hover:opacity-90 active:scale-95 disabled:opacity-40"
          style={{ background: config.referenceImageUrl ? '#7c3aed' : '#c8ff00', color: '#ffffff' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          PNG
        </button>
      </div>

      <div className="relative rounded-xl overflow-hidden border shadow-2xl"
        style={{ borderColor: config.referenceImageUrl ? '#7c3aed' : '#334155' }}>
        {isRendering && (
          <div className="absolute inset-0 flex items-center justify-center z-10"
            style={{ background: 'rgba(15,23,42,0.7)' }}>
            <svg className="animate-spin h-8 w-8" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="#c8ff00" strokeWidth="3" fill="none" />
              <path className="opacity-75" fill="#c8ff00" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        )}
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '420px', objectFit: 'contain' }}
        />
      </div>
    </div>
  );
}
