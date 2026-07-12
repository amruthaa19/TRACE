'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, BrainCircuit, ShieldCheck, Landmark, Link as LinkIcon, AlertOctagon, Terminal } from 'lucide-react';

const slides = [
  {
    title: 'The Challenge: Crisis Escape Barriers',
    subtitle: 'Problem Statement & Friction Points',
    icon: AlertOctagon,
    color: 'text-red-400 bg-red-950/40 border-red-500/20',
    content: (
      <div className="space-y-4">
        <p className="text-sm text-slate-300 leading-relaxed">
          Survivors planning an escape from abusive environments face extreme bottlenecks:
        </p>
        <ul className="space-y-2 text-xs text-slate-400">
          <li className="flex items-start gap-2">
            <span className="text-red-400 mt-0.5">•</span>
            <strong>Device Surveillance:</strong> Abusers routinely scan browser histories, text messages, and photos, making it dangerous to search for help.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-red-400 mt-0.5">•</span>
            <strong>Evidence Spoliation:</strong> Threatening texts, voice notes, and images are easily deleted or lost, stalling legal action.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-red-400 mt-0.5">•</span>
            <strong>Financial Traps:</strong> Coercive financial control locks victims out of banks, preventing them from paying security deposits or transit fares.
          </li>
        </ul>
      </div>
    )
  },
  {
    title: 'The TRACE Architecture: Unified Protection',
    subtitle: 'Automated Shield & Escape Protocol',
    icon: ShieldCheck,
    color: 'text-violet-400 bg-violet-950/40 border-violet-500/20',
    content: (
      <div className="space-y-4">
        <p className="text-sm text-slate-300 leading-relaxed">
          TRACE introduces a zero-knowledge local client and escape gateway integrated across four core quadrants:
        </p>
        <div className="grid grid-cols-2 gap-3 text-[11px]">
          <div className="bg-slate-900/60 p-2.5 rounded border border-white/5">
            <strong className="text-violet-300 block mb-1">1. Camouflage Shield</strong>
            ESC hotkey instantly resets browser history states and loads a lifestyle blog page.
          </div>
          <div className="bg-slate-900/60 p-2.5 rounded border border-white/5">
            <strong className="text-cyan-300 block mb-1">2. Local Cryptography</strong>
            AES-256 GCM encrypts evidence inside the browser using Web Crypto API.
          </div>
          <div className="bg-slate-900/60 p-2.5 rounded border border-white/5">
            <strong className="text-emerald-300 block mb-1">3. Automated NLP</strong>
            Identifies signs of emotional, digital, physical, or financial threats locally.
          </div>
          <div className="bg-slate-900/60 p-2.5 rounded border border-white/5">
            <strong className="text-indigo-300 block mb-1">4. Tokenized Ledger</strong>
            Simulates proof verification logs anchored to the Sepolia blockchain.
          </div>
        </div>
      </div>
    )
  },
  {
    title: 'Deep Dive: Cyber Security & Cryptography',
    subtitle: 'In-Browser Zero-Knowledge AES-256 Vault',
    icon: ShieldCheck,
    color: 'text-cyan-400 bg-cyan-950/40 border-cyan-500/20',
    content: (
      <div className="space-y-4">
        <p className="text-sm text-slate-300 leading-relaxed">
          Conventional cloud vaults represent a point of failure: database leaks or server access can reveal documents. TRACE addresses this through browser-level cryptography:
        </p>
        <div className="bg-black/40 p-3 rounded-lg border border-slate-800 font-mono text-[10px] text-cyan-300 leading-relaxed">
          {`// TRACE Cryptographic Pipeline
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const key = await derivePBKDF2Key(passphrase, salt);
const encrypted = await crypto.subtle.encrypt(
  { name: "AES-GCM", iv }, key, plainText
);`}
        </div>
        <ul className="space-y-1 text-xs text-slate-400">
          <li>• Keys are derived locally via PBKDF2 with 100,000 iterations.</li>
          <li>• File contents are encrypted prior to uploading, keeping payloads anonymous.</li>
        </ul>
      </div>
    )
  },
  {
    title: 'Fintech Integration & Blockchain Simulation',
    subtitle: 'Emergency Relocation Funds & Immutable Ledger Verification',
    icon: Landmark,
    color: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/20',
    content: (
      <div className="space-y-4">
        <p className="text-sm text-slate-300 leading-relaxed">
          To aid recovery and preserve records for future legal proceedings:
        </p>
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="w-8 h-8 rounded bg-emerald-950/40 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
              <Landmark className="w-4 h-4" />
            </div>
            <div>
              <h5 className="text-xs font-bold text-white">Emergency Fund Calculator</h5>
              <p className="text-[11px] text-slate-400">Calculates living parameters and evaluates eligibility for immediate micro-grants.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="w-8 h-8 rounded bg-indigo-950/40 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
              <LinkIcon className="w-4 h-4" />
            </div>
            <div>
              <h5 className="text-xs font-bold text-white">Simulated Sepolia Timestamps</h5>
              <p className="text-[11px] text-slate-400">Hashes of files are stamped into a mock smart contract log to verify document integrity in custody disputes.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }
];

export default function AboutPage() {
  const [slideIdx, setSlideIdx] = useState(0);

  const nextSlide = () => {
    setSlideIdx(prev => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setSlideIdx(prev => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const ActiveIcon = slides[slideIdx].icon;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#080810] text-slate-100">
      {/* Header */}
      <header className="z-10 border-b border-white/5 bg-slate-950/40 backdrop-blur no-print">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center">
                <span className="text-white font-black text-sm">T</span>
              </div>
              <span className="text-lg font-black tracking-widest text-white">TRACE</span>
            </Link>
          </div>
          <nav className="flex items-center gap-6">
            <Link href="/" className="text-sm text-slate-400 hover:text-white transition">
              Home
            </Link>
            <Link href="/articles" className="text-sm text-slate-400 hover:text-white transition">
              Hide
            </Link>
            <Link href="/resources" className="text-sm text-slate-400 hover:text-white transition">
              Resources
            </Link>
            <Link
              href="/login"
              className="text-xs px-3.5 py-1.5 rounded-full border border-violet-500/30 bg-violet-950/20 text-violet-300 hover:bg-violet-950/50 transition font-semibold"
            >
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      {/* Slide Deck Main Panel */}
      <main className="flex-grow max-w-4xl mx-auto px-6 py-16 flex flex-col justify-center w-full z-10">
        <div className="glass-panel p-8 rounded-3xl border border-white/5 shadow-2xl relative min-h-[420px] flex flex-col justify-between overflow-hidden">
          {/* Subtle decoration grid */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.06),transparent_50%)] pointer-events-none" />

          {/* Slide Header */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <span className="text-xs font-bold text-violet-400 font-mono">
                PITCH DECK • SLIDE {slideIdx + 1} OF {slides.length}
              </span>
              <div className={`p-2 rounded-xl border ${slides[slideIdx].color}`}>
                <ActiveIcon className="w-5 h-5" />
              </div>
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-1">
              {slides[slideIdx].title}
            </h2>
            <h4 className="text-sm text-slate-400 mb-6 font-medium">
              {slides[slideIdx].subtitle}
            </h4>

            {/* Slide Content */}
            <div className="py-4 border-t border-slate-900">{slides[slideIdx].content}</div>
          </div>

          {/* Slide Navigation Footer */}
          <div className="flex justify-between items-center mt-8 pt-4 border-t border-slate-900">
            <button
              onClick={prevSlide}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 text-xs font-bold flex items-center gap-1 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Slide
            </button>

            <div className="flex gap-1.5">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlideIdx(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    slideIdx === i ? 'bg-violet-500 w-6' : 'bg-slate-800 hover:bg-slate-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextSlide}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-bold text-xs flex items-center gap-1 transition shadow-lg shadow-violet-950/30"
            >
              Next Slide
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Enter App Prompt Box */}
        <div className="mt-8 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 font-bold transition group"
          >
            Launch the Interactive Sandbox Console
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-white/5 text-center text-xs text-slate-600 no-print">
        TRACE Pitch Deck System • Evaluated for Confluence 2.0 Automation & Privacy Standards.
      </footer>
    </div>
  );
}
