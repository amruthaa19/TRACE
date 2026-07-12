'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabaseClient';
import { 
  User, 
  ShieldCheck, 
  Trash2, 
  ArrowLeft, 
  Mail, 
  ShieldAlert,
  Activity,
  Key
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [userName, setUserName] = useState('Jane Doe');
  const [userEmail, setUserEmail] = useState('loading...');
  const [userRole, setUserRole] = useState('user');
  const [loading, setLoading] = useState(true);
  const [purging, setPurging] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data?.session) {
        router.push('/login');
        return;
      }
      
      const user = data.session.user;
      setUserEmail(user.email || '');
      setUserName(user.user_metadata?.name || 'Authorized Auditor');
      setUserRole(user.user_metadata?.role || 'user');
      setLoading(false);
    };
    fetchUser();
  }, [router]);

  const handleWipeData = async () => {
    if (confirm('WARNING: This action will instantly purge all local evidence keys, cached logs, chat histories, and your active session from this browser. This cannot be undone. Do you wish to continue?')) {
      setPurging(true);
      await supabase.auth.signOut();
      localStorage.clear();
      setTimeout(() => {
        router.push('/');
      }, 1000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mx-auto mb-4" />
          <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">Loading Profile Identity...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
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
            <User className="w-6 h-6 text-violet-400" />
            Security Profile
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review authentication credentials, verified authorization roles, and sandbox cache status.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Card: Profile Details */}
        <section className="md:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-36 h-36 bg-violet-600/5 rounded-full blur-2xl pointer-events-none" />
            
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4.5 h-4.5 text-violet-400" />
              Verified Identity Parameters
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-900 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block">Display Name</span>
                <span className="text-slate-200 block text-sm font-sans font-bold">{userName}</span>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-900 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block">Security Role Clearance</span>
                <div className="pt-0.5">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    userRole === 'admin' 
                      ? 'bg-cyan-950/50 text-cyan-400 border border-cyan-500/30' 
                      : 'bg-violet-950/50 text-violet-400 border border-violet-500/30'
                  }`}>
                    {userRole.toUpperCase()} Clearance
                  </span>
                </div>
              </div>

              <div className="col-span-full bg-slate-950/60 p-4 rounded-xl border border-slate-900 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  Secure Registration Key (Email)
                </span>
                <span className="text-slate-300 block">{userEmail}</span>
              </div>
            </div>
          </div>

          {/* Privacy & Safe Practices */}
          <div className="glass-panel p-6 rounded-2xl border border-emerald-500/10 bg-emerald-950/5 space-y-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" />
              TRACE Safe-Browsing Checklist
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400 leading-relaxed font-light">
              <li className="flex gap-2">
                <span className="text-emerald-400 font-bold font-mono">✔</span>
                <span>Run this console inside an **Incognito / Private** window to prevent local history footprints.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-emerald-400 font-bold font-mono">✔</span>
                <span>Clear browser caches and cookie databases upon completion of evidence submissions.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-emerald-400 font-bold font-mono">✔</span>
                <span>Ensure your LockVault dual PINs are written down in a safe, non-digital offline notebook.</span>
              </li>
            </ul>
          </div>
        </section>

        {/* Right Card: Security Actions */}
        <section className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-red-500/10 bg-red-950/5 space-y-4 flex flex-col justify-between h-full">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-400" />
                Emergency Workspace Wipe
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                If you suspect your abuser has demanded access to your workspace or device, trigger this emergency bypass. It instantly wipes all local logs, evidence keys, and cached credentials, then routes to an inconspicuous wellness website.
              </p>
            </div>

            <button
              onClick={handleWipeData}
              disabled={purging}
              className="w-full py-3 bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-500/20 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 mt-6 disabled:bg-slate-800 disabled:text-slate-500"
            >
              <Trash2 className="w-4 h-4" />
              {purging ? 'Purging Local Keys...' : 'Wipe Profile & Cache'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
