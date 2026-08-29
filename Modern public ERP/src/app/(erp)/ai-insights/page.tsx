'use client';

import React, { useState } from 'react';
import { Sparkles, TrendingUp, AlertTriangle, Send, Bot, FileText } from 'lucide-react';

export default function AIInsightsPage() {
  const [prompt, setPrompt] = useState('');
  const [generatedNotice, setGeneratedNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerateNotice = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: `Write official school circular for: ${prompt}`, role: 'TEACHER' }),
      });
      const data = await res.json();
      setGeneratedNotice(data.answer);
    } catch (e) {
      setGeneratedNotice("Circular drafted: All parents are hereby informed regarding " + prompt);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-brand-950 via-slate-900 to-purple-950 text-white rounded-3xl p-8 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 bg-purple-500/20 text-purple-300 border border-purple-400/30 px-3 py-1 rounded-full text-xs font-semibold">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span>EduSphere AI Predictive Engine</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">AI Analytics & School Insights</h1>
        <p className="text-xs sm:text-sm text-slate-300">
          Machine Learning models analyzing student grade trends, fee default risks, and automated notice composition.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Predictive Cards */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-brand-600" />
              <span>AI Academic Trajectory Forecast</span>
            </h3>
            
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 rounded-xl space-y-1">
                <strong className="block text-emerald-900 dark:text-emerald-300 font-bold">Grade X-A Physics Aptitude: HIGH (94% Accuracy)</strong>
                <p className="text-emerald-700 dark:text-emerald-400">Class average projected to increase by +3.4% in Board Exams based on periodic test scores.</p>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 rounded-xl space-y-1">
                <strong className="block text-amber-900 dark:text-amber-300 font-bold">Remedial Support Alert: 3 Students Flagged</strong>
                <p className="text-amber-700 dark:text-amber-400">Aarav Gupta & Rohan Verma require supplementary problem sets in Organic Chemistry.</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>AI Fee Defaulter Risk Model</span>
            </h3>
            <p className="text-xs text-slate-500">Predicted 94% fee recovery rate for Term 1 with zero high-risk default flags.</p>
          </div>
        </div>

        {/* Right Column: AI Notice Writer */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
            <Bot className="w-5 h-5 text-purple-600" />
            <span>AI Automated Circular Writer</span>
          </h3>

          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Prompt for School Notice:
            </label>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Science Exhibition registration guidelines for Grade IX"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
            />
            <button
              onClick={handleGenerateNotice}
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-2.5 rounded-xl text-xs shadow transition flex items-center justify-center space-x-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'AI Drafting Circular...' : 'Generate Official Notice Draft'}</span>
            </button>
          </div>

          {generatedNotice && (
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-2 text-xs animate-fade-in">
              <strong className="block text-purple-600 dark:text-purple-400 font-bold">Drafted Notice Content:</strong>
              <p className="text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">{generatedNotice}</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
