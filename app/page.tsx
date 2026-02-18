'use client';

import { useState } from 'react';
import Image from 'next/image';
import AdCanvas from '@/components/AdCanvas';
import ImageUpload from '@/components/ImageUpload';
import { personas, problemHookVPs, trustSignals, ctas, aspectRatios } from '@/lib/sheetData';
import { AdConfig } from '@/lib/adRenderer';
import type { ReferenceAnalysis } from '@/app/api/analyze-image/route';

// ── Types ─────────────────────────────────────────────────────────────────────

type Section = 'config' | 'ads';

// ── Component ─────────────────────────────────────────────────────────────────

export default function Home() {
  // Selections
  const [selectedPersona, setSelectedPersona] = useState('');
  const [selectedProblemHook, setSelectedProblemHook] = useState('');
  const [selectedTrust, setSelectedTrust] = useState('');
  const [selectedCTA, setSelectedCTA] = useState('');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState('square');

  // Reference image
  const [referenceImageUrl, setReferenceImageUrl] = useState<string | null>(null);
  const [referenceAnalysis, setReferenceAnalysis] = useState<ReferenceAnalysis | null>(null);

  // Generated ads + feedback
  const [generatedAds, setGeneratedAds] = useState<AdConfig[]>([]);
  const [feedback, setFeedback] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [section, setSection] = useState<Section>('config');

  // ── Helpers ────────────────────────────────────────────────────────────────

  const isFormValid = selectedPersona && selectedProblemHook && selectedTrust && selectedCTA;

  function buildAdConfigs(feedbackText?: string): AdConfig[] {
    const persona = personas.find(p => p.id === selectedPersona)!;
    const phvp = problemHookVPs.find(p => p.id === selectedProblemHook)!;
    const trust = trustSignals.find(t => t.id === selectedTrust)!;
    const cta = ctas.find(c => c.id === selectedCTA)!;
    const ar = aspectRatios.find(a => a.id === selectedAspectRatio)!;

    return [1, 2, 3, 4, 5].map(tpl => ({
      persona: persona.name,
      hook: phvp.hook,
      problem: phvp.problem,
      valueProp: phvp.valueProp,
      trustSignal: trust.suggestedCopy,
      cta: cta.ctaTextEnglish,
      width: ar.width,
      height: ar.height,
      template: tpl as 1 | 2 | 3 | 4 | 5,
      feedback: feedbackText || undefined,
      referenceImageUrl: referenceImageUrl || undefined,
      referenceAnalysis: referenceAnalysis || undefined,
    }));
  }

  const handleGenerate = () => {
    if (!isFormValid) return;
    setIsGenerating(true);
    setTimeout(() => {
      setGeneratedAds(buildAdConfigs());
      setIsGenerating(false);
      setSection('ads');
    }, 400);
  };

  const handleGenerateMore = () => {
    if (!isFormValid) return;
    setIsGenerating(true);
    setTimeout(() => {
      setGeneratedAds(buildAdConfigs(feedback));
      setIsGenerating(false);
    }, 400);
  };

  const handleReferenceComplete = (imageUrl: string, analysis: ReferenceAnalysis) => {
    setReferenceImageUrl(imageUrl);
    setReferenceAnalysis(analysis);
  };

  const handleReferenceClear = () => {
    setReferenceImageUrl(null);
    setReferenceAnalysis(null);
  };

  // ── Select styling ─────────────────────────────────────────────────────────
  const selectCls = {
    background: '#0f172a',
    color: '#f8fafc',
    border: '2px solid #334155',
    outline: 'none',
  } as const;

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen" style={{ background: '#0f172a' }}>
      {/* ── Header ── */}
      <header className="sticky top-0 z-20 border-b backdrop-blur-sm"
        style={{ borderColor: '#1e3a8a', background: 'rgba(15,23,42,0.9)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-28 h-7">
              <Image src="/cenoa-logo-white.svg" alt="Cenoa" fill style={{ objectFit: 'contain' }} priority />
            </div>
            <div className="h-6 w-px" style={{ background: '#1e3a8a' }} />
            <span className="text-base font-bold" style={{ color: '#c8ff00' }}>Ad Generator</span>
            {referenceImageUrl && (
              <span className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
                style={{ background: '#7c3aed22', color: '#a78bfa' }}>
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse inline-block" />
                Reference active
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {generatedAds.length > 0 && (
              <div className="flex text-sm rounded-lg overflow-hidden border" style={{ borderColor: '#334155' }}>
                {(['config', 'ads'] as Section[]).map(s => (
                  <button key={s} onClick={() => setSection(s)}
                    className="px-4 py-1.5 font-semibold capitalize transition-all"
                    style={{
                      background: section === s ? '#1e3a8a' : 'transparent',
                      color: section === s ? '#c8ff00' : '#94a3b8',
                    }}>
                    {s === 'ads' ? `Ads (${generatedAds.length})` : 'Configure'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Config Panel ── */}
        {section === 'config' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            {/* Targeting Card */}
            <div className="rounded-2xl p-6 border" style={{ background: '#1e293b', borderColor: '#334155' }}>
              <div className="flex items-center gap-2 mb-6">
                <span className="text-lg font-bold text-slate-100">Configure Your Ad</span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold"
                  style={{ background: '#1e3a8a', color: '#c8ff00' }}>Step 1</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Persona */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">Target Persona *</label>
                  <select value={selectedPersona} onChange={e => setSelectedPersona(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg text-sm font-medium" style={selectCls}>
                    <option value="">Select persona...</option>
                    {personas.map(p => (
                      <option key={p.id} value={p.id}>{p.id} — {p.name} ({p.geoFocus})</option>
                    ))}
                  </select>
                  {selectedPersona && (
                    <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">
                      {personas.find(p => p.id === selectedPersona)?.keyEmotion}
                    </p>
                  )}
                </div>

                {/* Problem-Hook-VP */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">Problem-Hook-VP Pair *</label>
                  <select value={selectedProblemHook} onChange={e => setSelectedProblemHook(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg text-sm font-medium" style={selectCls}>
                    <option value="">Select messaging angle...</option>
                    {problemHookVPs.map(p => (
                      <option key={p.id} value={p.id}>
                        #{p.id} [{p.painPointCategory}] {p.hook.slice(0, 55)}…
                      </option>
                    ))}
                  </select>
                  {selectedProblemHook && (() => {
                    const p = problemHookVPs.find(p => p.id === selectedProblemHook);
                    return p ? (
                      <div className="mt-2 p-3 rounded-lg text-xs space-y-1" style={{ background: '#0f172a' }}>
                        <p><span className="text-slate-500">Hook: </span><span className="text-slate-200 font-medium">"{p.hook}"</span></p>
                        <p><span className="text-slate-500">Value: </span><span className="text-slate-300">{p.valueProp}</span></p>
                      </div>
                    ) : null;
                  })()}
                </div>

                {/* Trust Signal */}
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">Proof/Trust Signal *</label>
                  <select value={selectedTrust} onChange={e => setSelectedTrust(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg text-sm font-medium" style={selectCls}>
                    <option value="">Select trust signal...</option>
                    {trustSignals.map(t => (
                      <option key={t.id} value={t.id}>{t.id} [{t.category}] {t.suggestedCopy.slice(0, 40)}…</option>
                    ))}
                  </select>
                </div>

                {/* CTA */}
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">Call to Action *</label>
                  <select value={selectedCTA} onChange={e => setSelectedCTA(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg text-sm font-medium" style={selectCls}>
                    <option value="">Select CTA...</option>
                    {ctas.map(c => (
                      <option key={c.id} value={c.id}>{c.id} — {c.ctaTextEnglish}</option>
                    ))}
                  </select>
                </div>

                {/* Aspect Ratio */}
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">Aspect Ratio *</label>
                  <select value={selectedAspectRatio} onChange={e => setSelectedAspectRatio(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg text-sm font-medium" style={selectCls}>
                    {aspectRatios.map(a => (
                      <option key={a.id} value={a.id}>{a.label} ({a.width}×{a.height})</option>
                    ))}
                  </select>
                </div>

                {/* Format */}
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">Format</label>
                  <select className="w-full px-4 py-3 rounded-lg text-sm font-medium" style={selectCls} defaultValue="static">
                    <option value="static">Static</option>
                    <option value="motion" disabled>Motion (Coming Soon)</option>
                    <option value="video" disabled>Video (Coming Soon)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Reference Image Card */}
            <div className="rounded-2xl p-6 border" style={{ background: '#1e293b', borderColor: '#7c3aed44' }}>
              <div className="flex items-center gap-2 mb-5">
                <span className="text-lg font-bold text-slate-100">Reference Image</span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold"
                  style={{ background: '#7c3aed22', color: '#a78bfa' }}>Optional</span>
                <span className="ml-auto text-xs text-slate-500">Step 2</span>
              </div>

              <div className="mb-4 p-3 rounded-lg text-xs"
                style={{ background: '#0f172a', border: '1px solid #334155' }}>
                <div className="flex gap-4 flex-wrap">
                  <div className="flex items-start gap-1.5">
                    <span style={{ color: '#22c55e' }}>✓</span>
                    <span className="text-slate-400">Preserves background, faces, objects from your reference</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span style={{ color: '#22c55e' }}>✓</span>
                    <span className="text-slate-400">Keeps visual style, colors, and layout structure</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span style={{ color: '#f87171' }}>✗</span>
                    <span className="text-slate-400">Replaces all text with your chosen combo's copy</span>
                  </div>
                </div>
              </div>

              <ImageUpload
                onAnalysisComplete={handleReferenceComplete}
                onClear={handleReferenceClear}
                hasReference={!!referenceImageUrl}
              />
            </div>

            {/* Generate Button */}
            <div className="flex flex-col items-center gap-3 pt-2">
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !isFormValid}
                className="w-full max-w-md px-10 py-4 rounded-xl text-lg font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] shadow-xl"
                style={{ background: '#c8ff00', color: '#0f172a' }}
              >
                {isGenerating ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Generating…
                  </span>
                ) : referenceImageUrl ? (
                  '✨ Generate 5 Reference-Styled Variations'
                ) : (
                  '✨ Generate 5 Ad Variations'
                )}
              </button>
              {!isFormValid && (
                <p className="text-xs text-slate-500">Fill in all required fields to generate</p>
              )}
            </div>
          </div>
        )}

        {/* ── Ads Panel ── */}
        {section === 'ads' && generatedAds.length > 0 && (
          <div className="space-y-8">
            {/* Header row */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-100">
                  Generated Variations
                  {referenceImageUrl && (
                    <span className="ml-2 text-base font-semibold" style={{ color: '#a78bfa' }}>
                      (Reference-guided)
                    </span>
                  )}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {referenceImageUrl
                    ? 'Visual style preserved from your reference — text replaced with selected copy'
                    : 'Click PNG to download each variation at full resolution'}
                </p>
              </div>
              <button
                onClick={() => setSection('config')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-80"
                style={{ background: '#1e293b', color: '#c8ff00', border: '1px solid #334155' }}>
                ← Edit Config
              </button>
            </div>

            {/* Ad grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {generatedAds.map((ad, idx) => (
                <AdCanvas key={`${ad.template}-${idx}`} config={ad} index={idx} />
              ))}
            </div>

            {/* Feedback Section */}
            <div className="rounded-2xl p-6 border" style={{ background: '#1e293b', borderColor: '#334155' }}>
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-bold text-slate-100">Refine & Regenerate</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Feedback text */}
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-slate-400">
                    Feedback <span className="text-slate-600 font-normal">(optional)</span>
                  </label>
                  <textarea
                    value={feedback}
                    onChange={e => setFeedback(e.target.value)}
                    placeholder='e.g. "Make headlines shorter", "Use more urgency", "Simplify the CTA"…'
                    className="w-full px-4 py-3 rounded-xl text-sm resize-none"
                    rows={4}
                    style={{ background: '#0f172a', color: '#f8fafc', border: '2px solid #334155', outline: 'none' }}
                  />
                  <button
                    onClick={handleGenerateMore}
                    disabled={isGenerating}
                    className="w-full py-3 rounded-xl font-bold transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40"
                    style={{ background: '#1e3a8a', color: '#c8ff00' }}>
                    {isGenerating ? 'Generating…' : '🔄 Generate More'}
                  </button>
                </div>

                {/* Reference image upload (in ads panel) */}
                <div>
                  <label className="block text-sm font-semibold text-slate-400 mb-3">
                    Reference Image
                    {!referenceImageUrl && <span className="text-slate-600 font-normal"> (optional)</span>}
                  </label>
                  <ImageUpload
                    onAnalysisComplete={(url, analysis) => {
                      handleReferenceComplete(url, analysis);
                      // Immediately regenerate with reference
                      setIsGenerating(true);
                      setTimeout(() => {
                        setReferenceImageUrl(url);
                        setReferenceAnalysis(analysis);
                        const persona = personas.find(p => p.id === selectedPersona)!;
                        const phvp = problemHookVPs.find(p => p.id === selectedProblemHook)!;
                        const trust = trustSignals.find(t => t.id === selectedTrust)!;
                        const cta = ctas.find(c => c.id === selectedCTA)!;
                        const ar = aspectRatios.find(a => a.id === selectedAspectRatio)!;
                        setGeneratedAds([1, 2, 3, 4, 5].map(tpl => ({
                          persona: persona.name, hook: phvp.hook, problem: phvp.problem,
                          valueProp: phvp.valueProp, trustSignal: trust.suggestedCopy,
                          cta: cta.ctaTextEnglish, width: ar.width, height: ar.height,
                          template: tpl as 1 | 2 | 3 | 4 | 5,
                          feedback: feedback || undefined,
                          referenceImageUrl: url, referenceAnalysis: analysis,
                        })));
                        setIsGenerating(false);
                      }, 300);
                    }}
                    onClear={() => {
                      handleReferenceClear();
                      // Regenerate without reference
                      setIsGenerating(true);
                      setTimeout(() => {
                        setGeneratedAds(buildAdConfigs(feedback));
                        setIsGenerating(false);
                      }, 300);
                    }}
                    hasReference={!!referenceImageUrl}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Empty State ── */}
        {section === 'config' && generatedAds.length === 0 && (
          <div className="text-center py-12 mt-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
              style={{ background: '#1e293b' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#c8ff00" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="9" y1="21" x2="9" y2="9"/>
              </svg>
            </div>
            <p className="text-slate-400 text-sm">Configure your ad above, then hit generate</p>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="border-t mt-16 py-6" style={{ borderColor: '#1e293b' }}>
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-600">
          Cenoa Ad Generator MVP • Marketing Team Tool
        </div>
      </footer>
    </div>
  );
}
