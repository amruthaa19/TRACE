'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, EyeOff } from 'lucide-react';

export default function DisguiseOverlay() {
  const router = useRouter();

  const triggerDisguise = () => {
    if (typeof window !== 'undefined') {
      // Clear temporary session triggers if needed
      sessionStorage.setItem('trace_disguised', 'true');
      // Overwrite window history so clicking back doesn't reveal the dashboard
      window.location.replace('/articles');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Listen for ESC key
      if (e.key === 'Escape') {
        triggerDisguise();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <button
      onClick={triggerDisguise}
      className="no-print fixed bottom-6 right-6 z-[9999] flex items-center gap-2 px-4 py-3 bg-destructive text-white rounded-full font-medium shadow-lg shadow-rose-950/40 hover:bg-rose-500 hover:scale-105 active:scale-95 transition-all duration-300 group border border-rose-500/30"
      title="Quick Escape: Instantly redirects to a safe news site (Shortcut: ESC)"
      id="trace-disguise-btn"
    >
      <EyeOff className="w-4 h-4 animate-pulse group-hover:rotate-12 transition-transform" />
      <span className="text-xs uppercase tracking-wider font-semibold">Quick Escape</span>
      <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] bg-rose-950/60 rounded border border-rose-400/30 uppercase font-mono">
        ESC
      </kbd>
    </button>
  );
}
