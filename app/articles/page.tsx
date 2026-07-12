'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Compass, Heart, BookOpen, Coffee, CheckSquare, Sparkles } from 'lucide-react';

const wellnessArticles = [
  {
    id: 1,
    category: 'Mindfulness',
    title: '5 Daily Breathing Exercises for Office Stress Relief',
    summary: 'A short guide to incorporating deep belly breathing and boxed breathing into your hectic workday to lower cortisol.',
    author: 'Sarah Chen, LMT',
    readTime: '4 min read',
    icon: Heart,
    color: 'text-rose-400 bg-rose-950/40'
  },
  {
    id: 2,
    category: 'Productivity',
    title: 'The Pomodoro Technique: Maximizing Focus in Open Offices',
    summary: 'Learn how structuring work into 25-minute intervals can dramatically boost your output and prevent desk fatigue.',
    author: 'Marcus Vance, Productivity Coach',
    readTime: '6 min read',
    icon: Coffee,
    color: 'text-amber-400 bg-amber-950/40'
  },
  {
    id: 3,
    category: 'Nutrition',
    title: 'Hydration Science: Why Your 3 PM Slump is Water Related',
    summary: 'Feeling foggy at 3 PM? Discover how mild dehydration affects your cognitive skills and simple tricks to stay topped off.',
    author: 'Dr. Elena Rostova',
    readTime: '5 min read',
    icon: Sparkles,
    color: 'text-cyan-400 bg-cyan-950/40'
  },
  {
    id: 4,
    category: 'Workspace',
    title: 'Ergonomic Desk Checklist: Prevent Back Pain Instantly',
    summary: 'Simple adjustments to monitor height, chair lumbar supports, and keyboard angles that keep your spine perfectly aligned.',
    author: 'James O’Connor, PT',
    readTime: '7 min read',
    icon: CheckSquare,
    color: 'text-emerald-400 bg-emerald-950/40'
  },
  {
    id: 5,
    category: 'Habits',
    title: 'The Power of Micro-Breaks: Step Away to Get Ahead',
    summary: 'Why walking away from your keyboard for 180 seconds every hour boosts creativity, resets visual focus, and lowers anxiety.',
    author: 'Aria Sterling',
    readTime: '3 min read',
    icon: BookOpen,
    color: 'text-violet-400 bg-violet-950/40'
  },
  {
    id: 6,
    category: 'Self-Care',
    title: 'Designing a Calming Morning Routine (No Screen Time)',
    summary: 'A simple blueprint for starting your morning with hydration, light stretching, and reflection instead of checking emails.',
    author: 'David Wu, Wellness Advisor',
    readTime: '8 min read',
    icon: Compass,
    color: 'text-indigo-400 bg-indigo-950/40'
  }
];

export default function ArticlesPage() {
  const [search, setSearch] = useState('');
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const session = localStorage.getItem('trace_mock_session');
      if (session) {
        setHasSession(true);
      }
    }
  }, []);

  const filtered = wellnessArticles.filter(
    a =>
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.summary.toLowerCase().includes(search.toLowerCase()) ||
      a.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-950 text-slate-100 font-sans">
      {/* Blog Styled Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-emerald-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white block">ELEVATE</span>
              <span className="text-[10px] text-slate-400 tracking-wider uppercase block font-semibold">Lifestyle & Focus</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/" className="text-sm text-slate-400 hover:text-white transition">
              Home
            </Link>
            <Link href="/resources" className="text-sm text-slate-400 hover:text-white transition">
              Self-Help Directory
            </Link>
            {hasSession ? (
              <Link
                href="/dashboard"
                className="text-xs px-3.5 py-1.5 rounded bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 transition border border-emerald-500/20 font-semibold"
              >
                My Account
              </Link>
            ) : (
              <Link
                href="/login"
                className="text-xs px-3.5 py-1.5 rounded bg-slate-900 text-slate-300 hover:bg-slate-850 hover:text-white transition border border-slate-850 font-semibold"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-7xl mx-auto px-6 py-12 w-full">
        {/* Banner Hero */}
        <section className="mb-12 bg-gradient-to-r from-slate-900 to-indigo-950/30 p-8 rounded-2xl border border-slate-900 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="max-w-xl">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block mb-2">Featured Guide</span>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">Creating a Balanced Work-from-Home Ecosystem</h2>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Remote work offers flexibility, but boundary blurring can degrade mental health. Discover 3 tactical rules to separate your screen life from your home life.
            </p>
            <button className="text-xs font-bold text-emerald-400 hover:underline inline-flex items-center gap-1">
              Read Article <Compass className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 w-full md:w-80">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Subscribe to Weekly Focus</h4>
            <p className="text-[11px] text-slate-400 mb-3">Get bite-sized workspace checklists, fitness recommendations, and breathing exercises.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="your.email@work.com"
                className="bg-slate-900 border border-slate-800 text-xs px-3 py-1.5 rounded focus:outline-none focus:border-slate-700 flex-grow text-white"
              />
              <button className="bg-slate-200 text-slate-900 px-3 py-1.5 rounded text-xs font-bold hover:bg-white">
                Join
              </button>
            </div>
          </div>
        </section>

        {/* Filters & Search */}
        <section className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8 border-b border-slate-900 pb-6">
          <div className="flex gap-3 overflow-x-auto w-full sm:w-auto">
            {['All', 'Mindfulness', 'Productivity', 'Nutrition', 'Workspace', 'Self-Care'].map((c, i) => (
              <button
                key={i}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  i === 0 ? 'bg-slate-900 text-white border border-slate-800' : 'text-slate-400 hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search lifestyle index..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-900 rounded-lg pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-slate-800"
            />
          </div>
        </section>

        {/* Articles Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map(a => {
            const Icon = a.icon;
            return (
              <article key={a.id} className="bg-slate-900/40 border border-slate-900 p-6 rounded-xl hover:border-slate-800 transition flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{a.category}</span>
                    <div className={`p-1.5 rounded-lg ${a.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2 line-clamp-2 hover:text-emerald-300 transition cursor-pointer">
                    {a.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6 line-clamp-3">
                    {a.summary}
                  </p>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 pt-4 border-t border-slate-900/60">
                  <span className="font-semibold">{a.author}</span>
                  <span>{a.readTime}</span>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      {/* Corporate Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/50 py-8 text-center text-xs text-slate-600">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>© {new Date().getFullYear()} ELEVATE Publishing Inc. All rights reserved.</div>
          <div className="flex gap-4">
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-slate-400 cursor-pointer">Cookie Settings</span>
            <span>•</span>
            <span className="hover:text-slate-400 cursor-pointer font-medium text-slate-700">TRACE Camouflage Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
