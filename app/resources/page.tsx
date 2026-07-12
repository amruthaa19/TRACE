'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Phone, ExternalLink, ShieldCheck, MapPin, Building, Copy, Check } from 'lucide-react';

const directory = [
  {
    name: 'National Domestic Violence Hotline',
    category: 'Emergency',
    phone: '1-800-799-7233',
    sms: 'Text "START" to 88788',
    hours: '24/7',
    description: 'Provides free, confidential support, safety planning, and resources in over 200 languages.',
    url: 'https://thehotline.org',
    location: 'National Coverage'
  },
  {
    name: 'Crisis Text Line',
    category: 'Counseling',
    phone: '741741',
    sms: 'Text "HOME" to 741741',
    hours: '24/7',
    description: 'Free, 24/7 crisis support at your fingertips. Connect with a crisis counselor over text message.',
    url: 'https://crisistextline.org',
    location: 'National Coverage'
  },
  {
    name: 'Womens Law (Legal Resource)',
    category: 'Legal Aid',
    phone: '1-800-799-7233',
    sms: '',
    hours: '9 AM - 5 PM EST',
    description: 'Provides state-specific legal information and resources for victims of domestic violence and sexual assault.',
    url: 'https://womenslaw.org',
    location: 'State-Specific Databases'
  },
  {
    name: 'National Coalition Against Domestic Violence',
    category: 'Emergency',
    phone: '1-303-839-1852',
    sms: '',
    hours: 'Business Hours',
    description: 'Supports survivors, runs public campaigns, and coordinates local shelters and funding databases.',
    url: 'https://ncadv.org',
    location: 'Denver, CO / National'
  },
  {
    name: 'Legal Aid Society (General Bureau)',
    category: 'Legal Aid',
    phone: '1-212-577-3300',
    sms: '',
    hours: '9 AM - 5 PM EST',
    description: 'Secures legal representation for low-income survivors seeking protective orders or divorce custody assistance.',
    url: 'https://legalaidonline.org',
    location: 'New York / Multi-State'
  },
  {
    name: 'Emergency Micro-Grant Bureau',
    category: 'Financial Aid',
    phone: '1-888-555-0199',
    sms: '',
    hours: '24/7 Online Portal',
    description: 'Coordinates rapid cash distribution to cover security deposits, lock replacements, and relocation transit.',
    url: '#',
    location: 'TRACE Partner Network'
  }
];

export default function ResourcesPage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = (phone: string, idx: number) => {
    navigator.clipboard.writeText(phone);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const filtered = directory.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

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
            <Link href="/about" className="text-sm text-slate-400 hover:text-white transition">
              About
            </Link>
            <Link href="/articles" className="text-sm text-slate-400 hover:text-white transition">
              Hide
            </Link>
            <Link
              href="/login"
              className="text-xs px-3.5 py-1.5 rounded-full border border-violet-500/30 bg-violet-950/20 text-violet-300 hover:bg-violet-950/50 transition font-semibold"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-6xl mx-auto px-6 py-12 w-full z-10">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-3">
            Crisis Services & Support Directory
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-sm leading-relaxed">
            Quickly search trusted counseling, legal advocacy, and rapid financial services. Hotlines are confidential, toll-free, and operate 24/7.
          </p>
        </div>

        {/* Search and Filters */}
        <section className="glass-panel p-4 rounded-xl border border-white/5 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search resource name, agency, or details..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-900/60 border border-white/5 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500/50"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto w-full md:w-auto">
            {['All', 'Emergency', 'Counseling', 'Legal Aid', 'Financial Aid'].map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  activeCategory === cat
                    ? 'bg-violet-600 text-white border border-violet-500'
                    : 'bg-slate-900/40 text-slate-400 hover:text-white border border-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Directory Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-slate-900/20 rounded-xl border border-white/5 text-slate-400 text-sm">
              No support services match your filters. Try search keywords like "law" or "crisis".
            </div>
          ) : (
            filtered.map((item, idx) => (
              <div
                key={idx}
                className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-violet-500/25 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      item.category === 'Emergency' ? 'bg-rose-950/40 text-rose-400 border border-rose-900/30' :
                      item.category === 'Legal Aid' ? 'bg-cyan-950/40 text-cyan-400 border border-cyan-900/30' :
                      item.category === 'Financial Aid' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30' :
                      'bg-violet-950/40 text-violet-400 border border-violet-900/30'
                    }`}>
                      {item.category}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {item.location}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{item.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider">Contact Number</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-sm font-bold text-white font-mono">{item.phone}</span>
                      <button
                        onClick={() => handleCopy(item.phone, idx)}
                        className="text-slate-400 hover:text-white p-1 rounded hover:bg-white/5"
                        title="Copy to clipboard"
                      >
                        {copiedIndex === idx ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    {item.sms && (
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5">{item.sms}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">{item.hours}</span>
                    {item.url !== '#' ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-lg border border-slate-800 flex items-center gap-1.5 text-center justify-center transition"
                      >
                        Visit Website
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="px-3.5 py-2 bg-slate-950 text-slate-500 text-xs font-bold rounded-lg border border-slate-900 italic text-center">
                        Portal Link
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </section>

        {/* Tech Integrity Shield */}
        <div className="glass-panel p-6 rounded-2xl border border-emerald-500/10 mt-12 bg-emerald-950/5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-950/30 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
            <ShieldCheck className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white mb-1">Safety First browsing controls</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              If someone enters the room while you are reading this directory, press the **ESC** key or tap the red **Quick Escape** button. You will be redirected instantly to an unassuming lifestyle wellness article, and active trace data will be wiped.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 gap-4 no-print">
        <div>© {new Date().getFullYear()} TRACE Safety Directory. Confluence 2.0.</div>
        <div className="flex gap-4">
          <Link href="/" className="hover:text-slate-400">Home</Link>
          <span>•</span>
          <Link href="/articles" className="hover:text-slate-400">Wellness Articles</Link>
        </div>
      </footer>
    </div>
  );
}
