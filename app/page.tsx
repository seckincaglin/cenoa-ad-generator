'use client';

import { useState } from 'react';
import Image from 'next/image';
import AdCanvas from '@/components/AdCanvas';
import { personas, problemHookVPs, trustSignals, ctas, aspectRatios } from '@/lib/sheetData';
import { AdConfig } from '@/lib/adRenderer';

export default function Home() {
  const [selectedPersona, setSelectedPersona] = useState('');
  const [selectedProblemHook, setSelectedProblemHook] = useState('');
  const [selectedTrust, setSelectedTrust] = useState('');
  const [selectedCTA, setSelectedCTA] = useState('');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState('square');
  const [selectedFormat, setSelectedFormat] = useState('static');
  const [feedback, setFeedback] = useState('');
  const [generatedAds, setGeneratedAds] = useState<AdConfig[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    if (!selectedPersona || !selectedProblemHook || !selectedTrust || !selectedCTA) {
      alert('Please select all required fields');
      return;
    }

    setIsGenerating(true);

    const persona = personas.find(p => p.id === selectedPersona);
    const phvp = problemHookVPs.find(p => p.id === selectedProblemHook);
    const trust = trustSignals.find(t => t.id === selectedTrust);
    const cta = ctas.find(c => c.id === selectedCTA);
    const aspectRatio = aspectRatios.find(a => a.id === selectedAspectRatio);

    if (!persona || !phvp || !trust || !cta || !aspectRatio) return;

    // Generate 5 variations (one per template)
    const ads: AdConfig[] = [];
    for (let i = 1; i <= 5; i++) {
      ads.push({
        persona: persona.name,
        hook: phvp.hook,
        problem: phvp.problem,
        valueProp: phvp.valueProp,
        trustSignal: trust.suggestedCopy,
        cta: cta.ctaTextEnglish,
        width: aspectRatio.width,
        height: aspectRatio.height,
        template: i as 1 | 2 | 3 | 4 | 5,
        feedback: feedback || undefined,
      });
    }

    // Simulate generation delay for UX
    setTimeout(() => {
      setGeneratedAds(ads);
      setIsGenerating(false);
    }, 800);
  };

  const handleGenerateMore = () => {
    if (generatedAds.length === 0) return;
    
    // Use existing config but regenerate with feedback
    const updatedAds = generatedAds.map(ad => ({
      ...ad,
      feedback: feedback || undefined,
    }));
    
    setIsGenerating(true);
    setTimeout(() => {
      setGeneratedAds(updatedAds);
      setIsGenerating(false);
    }, 800);
  };

  return (
    <div className="min-h-screen" style={{ background: '#0f172a' }}>
      {/* Header */}
      <header className="border-b" style={{ borderColor: '#1e3a8a' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative w-32 h-8">
                <Image 
                  src="/cenoa-logo-white.svg" 
                  alt="Cenoa" 
                  fill
                  style={{ objectFit: 'contain' }}
                  priority
                />
              </div>
              <div className="h-8 w-px" style={{ background: '#1e3a8a' }}></div>
              <h1 className="text-xl font-bold" style={{ color: '#c8ff00' }}>Ad Generator</h1>
            </div>
            <div className="text-sm text-slate-400">
              MVP v1.0
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Control Panel */}
        <div className="rounded-2xl p-8 mb-8 border" style={{ background: '#1e293b', borderColor: '#334155' }}>
          <h2 className="text-2xl font-bold mb-6" style={{ color: '#c8ff00' }}>
            Configure Your Ad
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Persona */}
            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-300">
                Target Persona *
              </label>
              <select
                value={selectedPersona}
                onChange={(e) => setSelectedPersona(e.target.value)}
                className="w-full px-4 py-3 rounded-lg text-sm font-medium transition-all focus:ring-2 focus:ring-offset-2"
                style={{ 
                  background: '#0f172a', 
                  color: '#f8fafc',
                  border: '2px solid #334155',
                  outline: 'none'
                }}
              >
                <option value="">Select Persona...</option>
                {personas.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.id} - {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Problem-Hook-VP */}
            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-300">
                Problem-Hook-VP *
              </label>
              <select
                value={selectedProblemHook}
                onChange={(e) => setSelectedProblemHook(e.target.value)}
                className="w-full px-4 py-3 rounded-lg text-sm font-medium transition-all focus:ring-2 focus:ring-offset-2"
                style={{ 
                  background: '#0f172a', 
                  color: '#f8fafc',
                  border: '2px solid #334155',
                  outline: 'none'
                }}
              >
                <option value="">Select Messaging...</option>
                {problemHookVPs.map(p => (
                  <option key={p.id} value={p.id}>
                    #{p.id} - {p.painPointCategory}: {p.hook.substring(0, 40)}...
                  </option>
                ))}
              </select>
            </div>

            {/* Trust Signal */}
            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-300">
                Proof/Trust Signal *
              </label>
              <select
                value={selectedTrust}
                onChange={(e) => setSelectedTrust(e.target.value)}
                className="w-full px-4 py-3 rounded-lg text-sm font-medium transition-all focus:ring-2 focus:ring-offset-2"
                style={{ 
                  background: '#0f172a', 
                  color: '#f8fafc',
                  border: '2px solid #334155',
                  outline: 'none'
                }}
              >
                <option value="">Select Trust Signal...</option>
                {trustSignals.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.id} - {t.category}: {t.suggestedCopy.substring(0, 35)}...
                  </option>
                ))}
              </select>
            </div>

            {/* CTA */}
            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-300">
                Call to Action *
              </label>
              <select
                value={selectedCTA}
                onChange={(e) => setSelectedCTA(e.target.value)}
                className="w-full px-4 py-3 rounded-lg text-sm font-medium transition-all focus:ring-2 focus:ring-offset-2"
                style={{ 
                  background: '#0f172a', 
                  color: '#f8fafc',
                  border: '2px solid #334155',
                  outline: 'none'
                }}
              >
                <option value="">Select CTA...</option>
                {ctas.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.id} - {c.ctaTextEnglish}
                  </option>
                ))}
              </select>
            </div>

            {/* Aspect Ratio */}
            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-300">
                Aspect Ratio *
              </label>
              <select
                value={selectedAspectRatio}
                onChange={(e) => setSelectedAspectRatio(e.target.value)}
                className="w-full px-4 py-3 rounded-lg text-sm font-medium transition-all focus:ring-2 focus:ring-offset-2"
                style={{ 
                  background: '#0f172a', 
                  color: '#f8fafc',
                  border: '2px solid #334155',
                  outline: 'none'
                }}
              >
                {aspectRatios.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Format */}
            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-300">
                Format
              </label>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="w-full px-4 py-3 rounded-lg text-sm font-medium transition-all"
                style={{ 
                  background: '#0f172a', 
                  color: '#f8fafc',
                  border: '2px solid #334155',
                  outline: 'none'
                }}
              >
                <option value="static">Static</option>
                <option value="motion" disabled>Motion (Coming Soon)</option>
                <option value="video" disabled>Video (Coming Soon)</option>
              </select>
            </div>
          </div>

          {/* Generate Button */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !selectedPersona || !selectedProblemHook || !selectedTrust || !selectedCTA}
              className="px-12 py-4 rounded-xl text-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 shadow-lg"
              style={{ 
                background: '#c8ff00', 
                color: '#0f172a'
              }}
            >
              {isGenerating ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Generating...
                </span>
              ) : (
                '✨ Generate 5 Ad Variations'
              )}
            </button>
          </div>
        </div>

        {/* Generated Ads */}
        {generatedAds.length > 0 && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-100">
                Generated Ads ({generatedAds.length})
              </h2>
              <div className="text-sm text-slate-400">
                Click PNG button to download each ad
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {generatedAds.map((ad, idx) => (
                <AdCanvas key={idx} config={ad} index={idx} />
              ))}
            </div>

            {/* Feedback Section */}
            <div className="rounded-2xl p-8 border" style={{ background: '#1e293b', borderColor: '#334155' }}>
              <h3 className="text-xl font-bold mb-4" style={{ color: '#c8ff00' }}>
                Refine Your Ads
              </h3>
              <p className="text-sm text-slate-400 mb-4">
                Provide feedback to generate improved variations (e.g., "Make headlines shorter", "Use more urgency", "Focus on cost savings")
              </p>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Enter your feedback here..."
                className="w-full px-4 py-3 rounded-lg text-sm mb-4 resize-none"
                rows={4}
                style={{ 
                  background: '#0f172a', 
                  color: '#f8fafc',
                  border: '2px solid #334155',
                  outline: 'none'
                }}
              />
              <button
                onClick={handleGenerateMore}
                disabled={isGenerating}
                className="px-8 py-3 rounded-lg font-bold transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
                style={{ 
                  background: '#1e3a8a', 
                  color: '#c8ff00'
                }}
              >
                {isGenerating ? 'Generating...' : '🔄 Generate More with Feedback'}
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {generatedAds.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4" style={{ background: '#1e293b' }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#c8ff00" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="9" y1="21" x2="9" y2="9"/>
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-slate-300 mb-2">
              Ready to Create Amazing Ads?
            </h3>
            <p className="text-slate-500">
              Select your targeting options above and hit generate!
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 py-8" style={{ borderColor: '#1e3a8a' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-slate-500">
          <p>Cenoa Ad Generator MVP • Built for Marketing Team • © 2024</p>
        </div>
      </footer>
    </div>
  );
}
