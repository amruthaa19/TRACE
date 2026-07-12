import Link from 'next/link';
import SplineCanvas from '../components/SplineCanvas';
import { ShieldCheck, BrainCircuit, Link as LinkIcon, ArrowRight, ShieldAlert } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#080810]">
      {/* 3D Interactive Canvas Background */}
      <SplineCanvas />

      {/* Header / Nav */}
      <header className="z-10 w-full max-w-7xl mx-auto px-6 py-4 flex justify-between items-center no-print">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-950/50">
            <span className="text-white font-black text-sm tracking-tighter">T</span>
          </div>
          <span className="text-lg font-black tracking-widest text-white">TRACE</span>
        </div>
        <nav className="flex items-center gap-6">
          <Link href="/articles" className="text-sm text-slate-400 hover:text-white transition">
            Hide
          </Link>
          <Link href="/resources" className="text-sm text-slate-400 hover:text-white transition">
            Resources
          </Link>
          <Link
            href="/login"
            className="text-sm px-4 py-1.5 rounded-full border border-violet-500/30 bg-violet-950/20 text-violet-300 hover:bg-violet-950/50 transition font-medium"
            id="nav-login-btn"
          >
            Sign In
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="z-10 flex-grow max-w-7xl mx-auto px-6 flex flex-col justify-center items-center text-center py-16 relative">
        {/* Subtle glow sphere */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-950/40 border border-violet-500/25 text-violet-300 text-xs font-semibold mb-6 animate-pulse uppercase tracking-widest">
          <ShieldAlert className="w-3.5 h-3.5" />
          TRACE 2.0 Safety Protocol MVP
        </div>

        <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white mb-6 max-w-4xl leading-tight">
          Reporting Abuse, Crisis, & <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-cyan-300 to-emerald-400">Escape.</span>
        </h1>

        <p className="text-lg text-slate-400 max-w-2xl mb-10 leading-relaxed font-light">
          TRACE is a secure, camouflage utility engineered for survivors. Combining zero-knowledge client-side encryption, local AI risk scoring, simulated blockchain audits, and fintech safety planning.
        </p>

        {/* CTA Container */}
        <div className="flex flex-col sm:flex-row gap-4 mb-20 z-20">
          <Link
            href="/login"
            className="px-8 py-3.5 bg-gradient-to-r from-violet-600 to-cyan-500 text-white rounded-xl font-bold hover:scale-[1.03] active:scale-[0.98] transition shadow-lg shadow-violet-950/50 flex items-center justify-center gap-2 group text-base"
            id="hero-enter-btn"
          >
            Enter TRACE
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Core Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl mt-8">
          {/* Pillar 1 */}
          <div className="glass-panel p-6 rounded-2xl text-left border border-white/5 relative group hover:border-violet-500/30 transition-all duration-300">
            <div className="w-10 h-10 rounded-lg bg-violet-950/40 border border-violet-500/25 flex items-center justify-center text-violet-400 mb-4">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">AI Automation</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Assesses conversational entries to calculate risk metrics across emotional, physical, and digital pillars.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="glass-panel p-6 rounded-2xl text-left border border-white/5 relative group hover:border-cyan-500/30 transition-all duration-300">
            <div className="w-10 h-10 rounded-lg bg-cyan-950/40 border border-cyan-500/25 flex items-center justify-center text-cyan-400 mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Cyber Security</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Client-side AES-256 GCM Web Crypto encryption keeps evidence unreadable to servers and abusers.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="glass-panel p-6 rounded-2xl text-left border border-white/5 relative group hover:border-indigo-500/30 transition-all duration-300">
            <div className="w-10 h-10 rounded-lg bg-indigo-950/40 border border-indigo-500/25 flex items-center justify-center text-indigo-400 mb-4">
              <LinkIcon className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Blockchain Ledgers</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Logs document hash records into simulated Sepolia ledger logs to establish untamperable timestamps.
            </p>
          </div>
        </div>

        {/* Emergency Contacts & Safety Information Section */}
        <div className="w-full max-w-6xl mt-16 text-left glass-panel p-8 rounded-2xl border border-rose-500/10 bg-[#0c0c1b]/60 backdrop-blur relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex flex-col lg:flex-row justify-between gap-8">
            <div className="space-y-4 max-w-xl">
              <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping inline-block" />
                Emergency & Safety Directory
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                TRACE is designed to provide stealthy utility. If you are in immediate danger or require safety coordination, use the numbers here. To quickly hide this interface, press the <kbd className="px-1 py-0.5 bg-slate-950 rounded font-mono text-[10px] text-white">ESC</kbd> key or click "Hide" in the menu above.
              </p>
              
              <div className="pt-2 space-y-2.5 text-xs text-slate-350">
                <div className="flex items-start gap-2 bg-slate-950/40 p-3 rounded-xl border border-white/5">
                  <div className="text-[10px] uppercase font-bold text-slate-500 block min-w-[140px] font-mono">Safety Browsing Guide:</div>
                  <div className="font-light">Use Incognito/Private windows. Delete search history after viewing this platform. Keep your finger positioned over the ESC key.</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:w-3/5">
              {/* Emergency SOS */}
              <div className="bg-rose-950/20 border border-rose-500/20 p-4 rounded-xl flex flex-col justify-between">
                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block mb-1">Emergency SOS</span>
                <div className="text-xl font-black text-white font-mono">911</div>
                <span className="text-[10px] text-slate-400 mt-2 block font-light">Immediate threat hotline. Calls local emergency services.</span>
              </div>

              {/* National Hotline */}
              <div className="bg-slate-950/60 border border-white/5 p-4 rounded-xl flex flex-col justify-between">
                <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider block mb-1 font-sans">National Helpline</span>
                <div className="text-sm font-bold text-white font-mono truncate">1-800-799-7233</div>
                <span className="text-[10px] text-slate-400 mt-2 block font-light">Domestic Violence support. SMS "START" to 88788.</span>
              </div>

              {/* NGO Coordinator */}
              <div className="bg-slate-950/60 border border-white/5 p-4 rounded-xl flex flex-col justify-between">
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block mb-1">NGO Organizer</span>
                <div className="text-sm font-bold text-white font-mono">1-303-839-1852</div>
                <span className="text-[10px] text-slate-450 mt-2 block font-light">Direct administrative & safety coordinator hotline.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="z-10 w-full max-w-7xl mx-auto px-6 py-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 gap-4 no-print">
        <div>© {new Date().getFullYear()} TRACE Safety Systems.</div>
        <div className="flex gap-4">
          <span className="text-red-400 font-semibold flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping inline-block" />
            For safety: use Incognito browsing
          </span>
          <span>•</span>
          <span>Press ESC instantly to disguise this page</span>
        </div>
      </footer>
    </div>
  );
}
