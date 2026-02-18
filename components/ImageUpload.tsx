'use client';

import { useCallback, useState } from 'react';
import type { ReferenceAnalysis } from '@/app/api/analyze-image/route';

interface ImageUploadProps {
  onAnalysisComplete: (imageUrl: string, analysis: ReferenceAnalysis) => void;
  onClear: () => void;
  hasReference: boolean;
}

export default function ImageUpload({ onAnalysisComplete, onClear, hasReference }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ReferenceAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, WebP, etc.)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB');
      return;
    }

    setError(null);
    setIsAnalyzing(true);

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreview(url);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch('/api/analyze-image', { method: 'POST', body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Analysis failed');

      setAnalysis(data.analysis);
      // Convert blob URL to base64 data URL for canvas rendering (blob URLs don't work cross-origin on canvas)
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        onAnalysisComplete(dataUrl, data.analysis);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError(String(err));
      setPreview(null);
    } finally {
      setIsAnalyzing(false);
    }
  }, [onAnalysisComplete]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleClear = () => {
    setPreview(null);
    setAnalysis(null);
    setError(null);
    setShowDetails(false);
    onClear();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
          style={{ background: '#7c3aed' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-200">Reference Image</h3>
          <p className="text-xs text-slate-500">
            Upload an ad you like — AI will preserve its visual style while replacing the text
          </p>
        </div>
        {hasReference && (
          <span className="ml-auto px-2 py-1 rounded-full text-xs font-bold"
            style={{ background: '#7c3aed22', color: '#a78bfa' }}>
            ✓ Active
          </span>
        )}
      </div>

      {!preview ? (
        <label
          className="relative flex flex-col items-center justify-center w-full rounded-xl cursor-pointer transition-all"
          style={{
            border: `2px dashed ${isDragging ? '#7c3aed' : '#334155'}`,
            background: isDragging ? 'rgba(124,58,237,0.08)' : '#0f172a',
            padding: '24px 16px',
          }}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <input type="file" className="hidden" accept="image/*" onChange={handleFileInput} />
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: '#1e293b' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-300">
                Drop an ad image here or <span style={{ color: '#a78bfa' }}>browse</span>
              </p>
              <p className="text-xs text-slate-500 mt-1">PNG, JPG, WebP — max 10MB</p>
            </div>
          </div>
        </label>
      ) : (
        <div className="space-y-3">
          {/* Preview + Analysis */}
          <div className="flex gap-3 rounded-xl overflow-hidden border"
            style={{ borderColor: '#7c3aed44', background: '#1e293b' }}>
            {/* Image preview */}
            <div className="relative shrink-0" style={{ width: 120, minHeight: 100 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Reference"
                className="w-full h-full object-cover"
                style={{ maxHeight: 140 }}
              />
              {isAnalyzing && (
                <div className="absolute inset-0 flex items-center justify-center"
                  style={{ background: 'rgba(15,23,42,0.75)' }}>
                  <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="#a78bfa" strokeWidth="3" fill="none" />
                    <path className="opacity-75" fill="#a78bfa" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                </div>
              )}
            </div>

            {/* Analysis summary */}
            <div className="flex-1 p-3 min-w-0">
              {isAnalyzing ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold" style={{ color: '#a78bfa' }}>
                    Analyzing with Gemini Vision...
                  </p>
                  <div className="space-y-1.5">
                    {['Layout', 'Colors', 'Composition'].map(l => (
                      <div key={l} className="flex items-center gap-2">
                        <div className="text-xs text-slate-500 w-20 shrink-0">{l}</div>
                        <div className="h-2 rounded-full flex-1 animate-pulse" style={{ background: '#334155' }} />
                      </div>
                    ))}
                  </div>
                </div>
              ) : analysis ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold" style={{ color: '#a78bfa' }}>✓ Analysis Complete</span>
                  </div>

                  {/* Color swatches */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-500 shrink-0">Colors</span>
                    <div className="flex gap-1">
                      {analysis.dominantColors.slice(0, 5).map((c, i) => (
                        <div key={i} title={c}
                          className="w-4 h-4 rounded-sm border border-slate-700 shrink-0"
                          style={{ background: c }} />
                      ))}
                    </div>
                  </div>

                  {/* Layout tags */}
                  <div className="flex flex-wrap gap-1">
                    <span className="px-1.5 py-0.5 rounded text-xs"
                      style={{ background: '#7c3aed22', color: '#c4b5fd' }}>
                      {analysis.layoutType}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-xs"
                      style={{ background: '#0f3460', color: '#93c5fd' }}>
                      {analysis.mood}
                    </span>
                    {analysis.hasFace && (
                      <span className="px-1.5 py-0.5 rounded text-xs"
                        style={{ background: '#14532d', color: '#86efac' }}>
                        👤 Face
                      </span>
                    )}
                    {analysis.hasBackgroundImage && (
                      <span className="px-1.5 py-0.5 rounded text-xs"
                        style={{ background: '#1c1917', color: '#d6d3d1' }}>
                        🖼 Photo
                      </span>
                    )}
                  </div>

                  {/* Toggle details */}
                  <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="text-xs underline"
                    style={{ color: '#7c3aed' }}>
                    {showDetails ? 'Hide' : 'Show'} full analysis
                  </button>
                </div>
              ) : null}
            </div>

            {/* Clear button */}
            <button
              onClick={handleClear}
              className="self-start p-2 m-2 rounded-lg transition-all hover:opacity-80"
              style={{ background: '#334155' }}
              title="Remove reference image"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {/* Expanded analysis details */}
          {showDetails && analysis && (
            <div className="rounded-xl p-4 text-xs space-y-2"
              style={{ background: '#0f172a', border: '1px solid #7c3aed44' }}>
              <p className="font-bold" style={{ color: '#a78bfa' }}>AI Analysis Details</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-400">
                <div><span className="text-slate-500">Layout:</span> {analysis.layoutType}</div>
                <div><span className="text-slate-500">Text pos:</span> {analysis.textPosition}</div>
                <div><span className="text-slate-500">CTA pos:</span> {analysis.ctaPosition}</div>
                <div><span className="text-slate-500">Overlay:</span> {analysis.overlayStyle}</div>
                <div><span className="text-slate-500">Font:</span> {analysis.fontStyle}</div>
                <div><span className="text-slate-500">Mood:</span> {analysis.mood}</div>
              </div>
              <div>
                <span className="text-slate-500">Composition: </span>
                <span className="text-slate-300">{analysis.composition}</span>
              </div>
              {analysis.visualElements.length > 0 && (
                <div>
                  <span className="text-slate-500">Visual elements: </span>
                  <span className="text-slate-300">{analysis.visualElements.join(', ')}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-lg px-4 py-3 text-sm"
          style={{ background: '#450a0a', color: '#fca5a5', border: '1px solid #7f1d1d' }}>
          {error}
        </div>
      )}
    </div>
  );
}
