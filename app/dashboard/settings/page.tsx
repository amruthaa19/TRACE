'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabaseClient';
import { 
  Settings, 
  ShieldCheck, 
  ArrowLeft, 
  Globe, 
  Lock, 
  Eye, 
  Save,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  
  // Custom escape redirect URL
  const [escapeUrl, setEscapeUrl] = useState('/articles');
  
  // Recommendations state for Dynamic Action Protocol
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [completedItems, setCompletedItems] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data?.session) {
        router.push('/login');
        return;
      }
      setLoading(false);
      loadSettingsData();
    };
    checkUser();
  }, [router]);

  const loadSettingsData = () => {
    if (typeof window === 'undefined') return;

    // Load escape URL preference
    const storedUrl = localStorage.getItem('trace_escape_url');
    if (storedUrl) {
      setEscapeUrl(storedUrl);
    }

    // Load AI recommendations from last threat assessment
    const lastEval = localStorage.getItem('trace_last_evaluation');
    if (lastEval) {
      const parsed = JSON.parse(lastEval);
      setRecommendations(parsed.recommendations || []);
    } else {
      setRecommendations([
        "Enter details about your crisis in the AI Threat Assessor to receive prioritized actions.",
        "Rest assured that no text entered in this portal is saved on public databases.",
        "Keep the TRACE 'Quick Escape' button (ESC) visible at all times to quickly clear your screen."
      ]);
    }

    // Load checklist checks
    const storedChecks = localStorage.getItem('trace_protocol_checks');
    if (storedChecks) {
      setCompletedItems(JSON.parse(storedChecks));
    }
  };

  const handleSaveSettings = () => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('trace_escape_url', escapeUrl);
    setSuccessMsg('Settings updated successfully.');
    setTimeout(() => setSuccessMsg(''), 3000);
    
    // Dispatch storage event to alert components
    window.dispatchEvent(new Event('storage'));
  };

  const handleToggleCheck = (index: number) => {
    if (typeof window === 'undefined') return;
    const updated = { ...completedItems, [index]: !completedItems[index] };
    setCompletedItems(updated);
    localStorage.setItem('trace_protocol_checks', JSON.stringify(updated));
    
    // Log action
    const logs = JSON.parse(localStorage.getItem('trace_mock_logs') || '[]');
    logs.unshift({
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      category: 'Protocol Checklist',
      type: 'INFO',
      message: `Toggled action item #${index + 1}: ${updated[index] ? 'COMPLETED' : 'INCOMPLETE'}`,
      details: `Action state updated in local user cache.`
    });
    localStorage.setItem('trace_mock_logs', JSON.stringify(logs));
    window.dispatchEvent(new Event('storage'));
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mx-auto mb-4" />
          <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">Loading Preferences...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Title */}
      <div className="flex items-center gap-3 border-b border-slate-900 pb-5">
        <button
          onClick={() => router.push('/dashboard')}
          className="p-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-xl text-slate-400 hover:text-white transition"
          title="Back to Home"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Settings className="w-6 h-6 text-violet-400" />
            System Settings
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure application behaviors, camouflage redirect points, and track safety protocols.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Settings Configuration Column */}
        <section className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Globe className="w-4.5 h-4.5 text-cyan-400" />
              Camouflage Configuration
            </h3>
            
            <div className="space-y-4 text-xs">
              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Quick Escape Redirect URL
                </label>
                <input
                  type="text"
                  value={escapeUrl}
                  onChange={e => setEscapeUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-white/5 rounded-xl px-4 py-2.5 text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30"
                  placeholder="/articles or custom URL"
                />
                <span className="text-[10px] text-slate-500 block leading-relaxed font-light">
                  If the ESC key is clicked, TRACE will instantly clear browser history variables and redirect to this path.
                </span>
              </div>

              <button
                onClick={handleSaveSettings}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-lg shadow-cyan-950/30"
              >
                <Save className="w-4 h-4" />
                Save Settings
              </button>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-3.5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Lock className="w-4 h-4 text-violet-400" />
              LockVault Key Sync
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed font-light">
              Passcode PINs are stored securely in browser caches and cannot be queried by external cloud resources. To update or configure PINs, navigate to the Evidence Lock Vault page.
            </p>
            <button
              onClick={() => router.push('/dashboard/evidence-vault')}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 rounded-xl text-xs font-bold transition text-center block"
            >
              Verify LockVault Status
            </button>
          </div>
        </section>

        {/* Dynamic Action Protocol Checklist Column */}
        <section className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5 space-y-5 shadow-xl">
          <div className="flex justify-between items-center border-b border-slate-900 pb-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-450" />
                Dynamic Action Protocol
              </h3>
              <p className="text-[11px] text-slate-450 mt-1">
                Custom roadmap generated dynamically based on your last AI evaluation distress report.
              </p>
            </div>
            <span className="px-2 py-0.5 bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 rounded text-[9px] font-bold font-mono tracking-widest uppercase">
              Active Protocol
            </span>
          </div>

          {recommendations.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs italic">
              No threat evaluation recommendations found. Initiate an assessment inside the AI Engine page to auto-generate this protocol checklist.
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              {recommendations.map((rec, i) => {
                const checked = !!completedItems[i];
                return (
                  <div 
                    key={i}
                    onClick={() => handleToggleCheck(i)}
                    className={`p-4 rounded-xl border transition cursor-pointer flex items-start gap-3.5 ${
                      checked 
                        ? 'bg-emerald-950/5 border-emerald-500/20 text-slate-400' 
                        : 'bg-slate-900/40 border-white/5 hover:border-slate-800 text-slate-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {}} // toggling handled by parent div onClick
                      className="mt-0.5 rounded border-slate-700 bg-slate-900 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-slate-950 flex-shrink-0 cursor-pointer"
                    />
                    <div className="text-xs leading-relaxed flex-grow">
                      <strong className={`block mb-0.5 font-bold ${checked ? 'text-emerald-400/70 line-through' : 'text-white'}`}>
                        Step {i + 1}:
                      </strong>
                      <span className={checked ? 'line-through opacity-60' : ''}>{rec}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5 bg-slate-950/60 p-3 rounded-lg border border-slate-900/60 mt-4">
            <HelpCircle className="w-4 h-4 text-violet-400 flex-shrink-0" />
            <span>Updates to the protocol checklists occur dynamically upon execution of subsequent threat evaluations.</span>
          </div>
        </section>

      </div>
    </div>
  );
}
