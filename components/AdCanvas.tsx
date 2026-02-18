'use client';

import { useEffect, useRef } from 'react';
import { renderAd, AdConfig, TEMPLATE_NAMES } from '@/lib/adRenderer';

interface AdCanvasProps {
  config: AdConfig;
  index: number;
}

export default function AdCanvas({ config, index }: AdCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      renderAd(canvasRef.current, config);
    }
  }, [config]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `cenoa-ad-template${config.template}-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const templateName = TEMPLATE_NAMES[config.template];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold"
            style={{ background: '#c8ff00', color: '#0f172a' }}>
            {index + 1}
          </span>
          <span className="text-sm font-semibold text-slate-300">{templateName}</span>
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
          style={{ background: '#c8ff00', color: '#0f172a' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          PNG
        </button>
      </div>
      <div className="rounded-xl overflow-hidden border border-slate-700 shadow-2xl">
        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            maxHeight: '400px',
            objectFit: 'contain',
          }}
        />
      </div>
    </div>
  );
}
