'use client';

import { useState } from 'react';
import Image from 'next/image';
import AdCanvas from '@/components/AdCanvas';
import ImageUpload from '@/components/ImageUpload';
import { personas, problemHookVPs, trustSignals, ctas, aspectRatios } from '@/lib/sheetData';
import { AdConfig } from '@/lib/adRenderer';
import type { ReferenceAnalysis } from '@/app/api/analyze-image/route';
import type { CopyVariation } from '@/app/api/generate/route';

type Section = 'config' | 'ads';

export default function Home() {
  // Selections
  const [selectedPersona, setSelectedPersona] = useState('');
  const [selectedProblemHook, setSelectedProblemHook] = useState('');
  const [selectedTrust, setSelectedTrust] = useState('');
  const [selectedCTA, setSelectedCTA] = useState('');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState('square');
  const [selectedFormat, setSelectedFormat] = useState<'static' | 'gif'>('static');

  // ✨ NEW: Proactive feedback (before first generation)
  const [proactiveFeedback, setProactiveFeedback] = useState('');

  // Reference image
  const [referenceImageUrl, setReferenceImageUrl] = useState<string | null>(null);
  const [referenceAnalysis, setReferenceAnalysis] = useState<ReferenceAnalysis | null>(null);

  // Generated ads + feedback
  const [generatedAds, setGeneratedAds] = useState<AdConfig[]>([]);
  const [feedback, setFeedback] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [section, setSection] = useState<Section>('config');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isFormValid = selectedPersona && selectedProblemHook && selectedTrust && selectedCTA;

  // New AI generation flow
  const handleGenerate = async () => {
    if (!isFormValid) return;
    setIsGenerating(true);
    setErrorMessage(null);

    const persona = personas.find(p => p.id === selectedPersona)!;
    const phvp = problemHookVPs.find(p => p.id === selectedProblemHook)!;
    const trust = trustSignals.find(t => t.id === selectedTrust)!;
    const cta = ctas.find(c => c.id === selectedCTA)!;
    const ar = aspectRatios.find(a => a.id === selectedAspectRatio)!;

    // ✨ Use proactive feedback if this is first generation, otherwise use iterative feedback
    const effectiveFeedback = generatedAds.length === 0 ? proactiveFeedback : feedback;

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          persona: persona.name,
          hook: phvp.hook,
          problem: phvp.problem,
          valueProp: phvp.valueProp,
          trustSignal: trust.suggestedCopy,
          cta: cta.ctaTextEnglish,
          aspectRatioId: selectedAspectRatio,
          format: selectedFormat,
          feedback: effectiveFeedback || undefined,
          referenceImageBase64: referenceImageUrl?.startsWith('data:')
            ? referenceImageUrl.split(',')[1]
            : undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Generation failed');
      }

      const data = await res.json();
      const { fluxImageDataUrl, copyVariations, gifDataUrls, targetWidth, targetHeight } = data;

      // Build 5 ad configs with AI-generated content
      const ads: AdConfig[] = copyVariations.map((copy: CopyVariation, i: number) => ({
        persona: persona.name,
        hook: phvp.hook,
        problem: phvp.problem,
        valueProp: phvp.valueProp,
        trustSignal: trust.suggestedCopy,
        cta: cta.ctaTextEnglish,
        width: targetWidth,
        height: targetHeight,
        template: (i + 1) as 1 | 2 | 3 | 4 | 5,
        feedback: effectiveFeedback || undefined,
        fluxImageDataUrl,
        aiCopy: copy,
        // GIF data URL if format='gif' was requested
        gifDataUrl: gifDataUrls ? gifDataUrls[i] : undefined,
      }));

      setGeneratedAds(ads);
      setSection('ads');
    } catch (error) {
      console.error('Generation error:', error);
      setErrorMessage(String(error));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateMore = async () => {
    if (!isFormValid) return;
    await handleGenerate(); // Just re-run with current feedback
  };

  const handleReferenceComplete = (imageUrl: string, analysis: ReferenceAnalysis) => {
    setReferenceImageUrl(imageUrl);
    setReferenceAnalysis(analysis);
  };

  const handleReferenceClear = () => {
    setReferenceImageUrl(null);
    setReferenceAnalysis(null);
  };

  // CSS for dropdowns — allow wrapping, no ellipsis
  const selectCls = 'w-full px-4 py-3 rounded-lg text-sm font-medium bg-[#0f172a] text-slate-100 border-2 border-[#334155] outline-none focus:border-[#c8ff00] transition-colors';

  return (
    <div className="min-h-screen bg-[#0f172a]">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-[#1e3a8a] backdrop-blur-sm bg-[rgba(15,23,42,0.9)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-28 h-7">
              <Image src="/cenoa-logo-white.svg" alt="Cenoa" fill style={{ objectFit: 'contain' }} priority />
            </div>
            <div className="h-6 w-px bg-[#1e3a8a]" />
            <span className="text-base font-bold text-[#c8ff00]">AI Ad Generator v3</span>
            {referenceImageUrl && (
              <span className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-[#7c3aed22] text-[#a78bfa]">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse inline-block" />
                Reference active
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {generatedAds.length > 0 && (
              <div className="flex text-sm rounded-lg overflow-hidden border border-[#334155]">
                {(['config', 'ads'] as Section[]).map(s => (
                  <button
                    key={s}
                    onClick={() => setSection(s)}
                    className="px-4 py-1.5 font-semibold capitalize transition-all"
                    style={{
                      background: section === s ? '#1e3a8a' : 'transparent',
                      color: section === s ? '#c8ff00' : '#94a3b8',
                    }}
                  >
                    {s === 'ads' ? `Ads (${generatedAds.length})` : 'Configure'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Config Panel */}
        {section === 'config' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            {/* Main Config Card */}
            <div className="rounded-2xl p-6 border bg-[#1e293b] border-[#334155]">
              <div className="flex items-center gap-2 mb-6">
                <span className="text-lg font-bold text-slate-100">Configure Your Ad</span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-[#1e3a8a] text-[#c8ff00]">
                  Step 1
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Persona */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">
                    Target Persona *
                  </label>
                  <select
                    value={selectedPersona}
                    onChange={e => setSelectedPersona(e.target.value)}
                    className={selectCls}
                  >
                    <option value="">Select persona...</option>
                    {personas.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.id} — {p.name} ({p.geoFocus})
                      </option>
                    ))}
                  </select>
                  {selectedPersona && (
                    <p className="mt-1.5 text-xs text-slate-500">
                      {personas.find(p => p.id === selectedPersona)?.keyEmotion}
                    </p>
                  )}
                </div>

                {/* Problem-Hook-VP */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">
                    Problem-Hook-VP Pair *
                  </label>
                  <select
                    value={selectedProblemHook}
                    onChange={e => setSelectedProblemHook(e.target.value)}
                    className={selectCls}
                  >
                    <option value="">Select messaging angle...</option>
                    {problemHookVPs.map(p => (
                      <option key={p.id} value={p.id}>
                        #{p.id} [{p.painPointCategory}] {p.hook}
                      </option>
                    ))}
                  </select>
                  {selectedProblemHook && (() => {
                    const p = problemHookVPs.find(p => p.id === selectedProblemHook);
                    return p ? (
                      <div className="mt-2 p-3 rounded-lg text-xs space-y-1 bg-[#0f172a]">
                        <p>
                          <span className="text-slate-500">Hook: </span>
                          <span className="text-slate-200 font-medium">"{p.hook}"</span>
                        </p>
                        <p>
                          <span className="text-slate-500">Value: </span>
                          <span className="text-slate-300">{p.valueProp}</span>
                        </p>
                      </div>
                    ) : null;
                  })()}
                </div>

                {/* Trust Signal */}
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">
                    Proof/Trust Signal *
                  </label>
                  <select
                    value={selectedTrust}
                    onChange={e => setSelectedTrust(e.target.value)}
                    className={selectCls}
                  >
                    <option value="">Select trust signal...</option>
                    {trustSignals.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.id} [{t.category}] {t.suggestedCopy}
                      </option>
                    ))}
                  </select>
                </div>

                {/* CTA */}
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">
                    Call to Action *
                  </label>
                  <select
                    value={selectedCTA}
                    onChange={e => setSelectedCTA(e.target.value)}
                    className={selectCls}
                  >
                    <option value="">Select CTA...</option>
                    {ctas.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.id} — {c.ctaTextEnglish}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Aspect Ratio */}
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">
                    Aspect Ratio *
                  </label>
                  <select
                    value={selectedAspectRatio}
                    onChange={e => setSelectedAspectRatio(e.target.value)}
                    className={selectCls}
                  >
                    {aspectRatios.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.label} ({a.width}×{a.height})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Format */}
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-slate-400">Format</label>
                  <select
                    className={selectCls}
                    value={selectedFormat}
                    onChange={e => setSelectedFormat(e.target.value as 'static' | 'gif')}
                  >
                    <option value="static">Static (PNG)</option>
                    <option value="gif">Story Sequence GIF 🎞</option>
                    <option value="video" disabled>
                      Video (Coming Soon)
                    </option>
                  </select>
                  {selectedFormat === 'gif' && (
                    <p className="mt-1.5 text-xs text-slate-500">
                      ✦ 4-frame story: Hook → Value Prop → Social Proof → CTA · optimized for conversion
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* ✨ NEW: Proactive Feedback Card */}
            <div className="rounded-2xl p-6 border bg-[#1e293b] border-[#f59e0b44]">
              <div className="flex items-center gap-2 mb-5">
                <span className="text-lg font-bold text-slate-100">Creative Direction</span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-[#f59e0b22] text-[#fbbf24]">
                  Optional
                </span>
                <span className="ml-auto text-xs text-slate-500">Step 2</span>
              </div>

              <div className="mb-4 p-3 rounded-lg text-xs bg-[#0f172a] border border-[#334155]">
                <p className="text-slate-400 mb-2">
                  <strong className="text-slate-300">Give AI direction before generation:</strong>
                </p>
                <ul className="space-y-1.5 text-slate-500">
                  <li>• Visual style: "warm, aspirational, modern minimalist"</li>
                  <li>• Tone: "urgent but not aggressive", "friendly and conversational"</li>
                  <li>• Specific requirements: "emphasize savings numbers", "show diverse people"</li>
                </ul>
              </div>

              <textarea
                className="w-full h-28 px-4 py-3 rounded-lg text-sm bg-[#0f172a] text-slate-100 border-2 border-[#334155] outline-none focus:border-[#f59e0b] transition-colors resize-none placeholder:text-slate-600"
                placeholder="Example: Create warm, aspirational imagery showing confident entrepreneurs. Use natural lighting. Copy should be direct and punchy, emphasizing specific dollar savings. Avoid corporate jargon."
                value={proactiveFeedback}
                onChange={e => setProactiveFeedback(e.target.value)}
              />
              
              {proactiveFeedback && (
                <p className="mt-2 text-xs text-[#fbbf24] flex items-center gap-1">
                  <span>✓</span>
                  <span>AI will incorporate your direction into the first generation</span>
                </p>
              )}
            </div>

            {/* Reference Image Card */}
            <div className="rounded-2xl p-6 border bg-[#1e293b] border-[#7c3aed44]">
              <div className="flex items-center gap-2 mb-5">
                <span className="text-lg font-bold text-slate-100">Reference Image</span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-[#7c3aed22] text-[#a78bfa]">
                  Optional
                </span>
                <span className="ml-auto text-xs text-slate-500">Step 3</span>
              </div>

              <div className="mb-4 p-3 rounded-lg text-xs bg-[#0f172a] border border-[#334155]">
                <div className="flex gap-4 flex-wrap">
                  <div className="flex items-start gap-1.5">
                    <span className="text-[#22c55e]">✓</span>
                    <span className="text-slate-400">
                      AI analyzes your reference style and creates variations
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="text-[#22c55e]">✓</span>
                    <span className="text-slate-400">Preserves visual mood and composition</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="text-[#f87171]">✗</span>
                    <span className="text-slate-400">Text is replaced with your chosen copy</span>
                  </div>
                </div>
              </div>

              <ImageUpload
                onAnalysisComplete={handleReferenceComplete}
                onClear={handleReferenceClear}
                hasReference={!!referenceImageUrl}
              />
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="rounded-xl p-4 bg-red-950 border border-red-800 text-red-200 text-sm">
                <strong>Error:</strong> {errorMessage}
              </div>
            )}

            {/* Generate Button */}
            <div className="flex flex-col items-center gap-3 pt-2">
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !isFormValid}
                className="w-full max-w-md px-10 py-4 rounded-xl text-lg font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] shadow-xl bg-[#c8ff00] text-[#0f172a]"
              >
                {isGenerating ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    {selectedFormat === 'gif' ? 'Generating Story GIF Ads (2-3min)...' : 'Generating AI Ads (60-90s)...'}
                  </span>
                ) : selectedFormat === 'gif' ? (
                  '🎬 Generate 5 Story Sequence GIF Ads'
                ) : referenceImageUrl || proactiveFeedback ? (
                  '✨ Generate 5 AI Directed Ads'
                ) : (
                  '✨ Generate 5 AI Ad Variations'
                )}
              </button>
              {!isFormValid && (
                <p className="text-xs text-slate-500">Fill in all required fields to generate</p>
              )}
              {isGenerating && (
                <p className="text-xs text-slate-400 animate-pulse">
                  {selectedFormat === 'gif'
                    ? 'AI is creating 4 distinct story frames + encoding animated GIFs...'
                    : 'AI is creating your ads with GPT-4o + Gemini 2.5 Flash Image...'}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Ads Panel */}
        {section === 'ads' && generatedAds.length > 0 && (
          <div className="space-y-8">
            {/* Header row */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-100">
                  AI-Generated Variations
                  {referenceImageUrl && (
                    <span className="ml-2 text-base font-semibold text-[#a78bfa]">
                      (Reference-guided)
                    </span>
                  )}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {selectedFormat === 'gif' 
                    ? 'Each GIF tells a 4-frame story: Hook → Value Prop → Social Proof → CTA'
                    : 'Each variation uses AI-generated imagery with different copy and layouts'}
                </p>
              </div>
              <button
                onClick={() => setSection('config')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-80 bg-[#1e293b] text-[#c8ff00] border border-[#334155]"
              >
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
            <div className="rounded-2xl p-6 border bg-[#1e293b] border-[#334155]">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-bold text-slate-100">Refine & Regenerate</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Feedback text */}
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-slate-400">
                    Iterative Feedback <span className="text-slate-600 font-normal">(optional)</span>
                  </label>
                  <textarea
                    className="w-full h-28 px-4 py-3 rounded-lg text-sm bg-[#0f172a] text-slate-100 border-2 border-[#334155] outline-none focus:border-[#c8ff00] transition-colors resize-none placeholder:text-slate-600"
                    placeholder="Example: Make headlines shorter and more direct. Use warmer colors. Emphasize the money-saving angle more."
                    value={feedback}
                    onChange={e => setFeedback(e.target.value)}
                  />
                  <p className="text-xs text-slate-500">
                    AI will incorporate your feedback into the next generation
                  </p>
                </div>

                {/* Generate More button */}
                <div className="flex flex-col justify-end gap-3">
                  <button
                    onClick={handleGenerateMore}
                    disabled={isGenerating}
                    className="w-full px-6 py-3.5 rounded-xl text-base font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.01] active:scale-[0.99] bg-gradient-to-r from-[#1e3a8a] to-[#3b82f6] text-white shadow-lg"
                  >
                    {isGenerating ? 'Generating...' : '🔄 Generate More Variations'}
                  </button>
                  <p className="text-xs text-slate-500 text-center">
                    Same config + your feedback = new variations
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
