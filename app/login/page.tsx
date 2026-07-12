'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabaseClient';
import { ShieldCheck, Mail, Lock, User, Eye, EyeOff, AlertCircle, ArrowRight, CornerDownRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Check if session already exists, redirect to dashboard
  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data?.session) {
        router.push('/dashboard');
      }
    };
    checkSession();
  }, [router]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    if (!email || !password || (isSignUp && !name)) {
      setErrorMsg('Please fill in all fields.');
      setLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name }
          }
        });

        if (error) {
          setErrorMsg(error.message);
        } else {
          setSuccessMsg('Account registered successfully! Logging you in...');
          setTimeout(() => {
            router.push('/dashboard');
          }, 1500);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) {
          setErrorMsg(error.message);
        } else {
          setSuccessMsg('Authentication successful. Loading workspace...');
          setTimeout(() => {
            router.push('/dashboard');
          }, 1500);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Autologin as guest auditor for Confluence 2.0 evaluation convenience
  const handleGuestBypass = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: 'guest@trace.org',
        password: 'guest123'
      });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg('Guest Auditor Session active. Redirecting...');
        setTimeout(() => {
          router.push('/dashboard');
        }, 1200);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#080810] px-6 py-12 relative overflow-hidden">
      {/* Dynamic Background Glow */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-violet-600/10 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-cyan-600/10 rounded-full blur-[90px] pointer-events-none" />

      {/* Main Box */}
      <div className="glass-panel w-full max-w-md p-8 rounded-3xl border border-white/5 relative shadow-2xl z-10">
        
        {/* Title */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-950/40">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {isSignUp ? 'Create TRACE Keys' : 'Security Portal Access'}
          </h2>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            {isSignUp 
              ? 'Establish a secure account to initiate risk scores and logs.' 
              : 'Enter keys to access your encrypted evidence and safety vault.'
            }
          </p>
        </div>

        {/* Info alerts */}
        {errorMsg && (
          <div className="mb-6 p-3 rounded-lg bg-red-950/40 border border-red-500/20 text-red-400 text-xs flex items-start gap-2 animate-shake">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 text-xs flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleAuth} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Display Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="e.g. Jane Doe"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-slate-900/60 border border-white/5 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500/50"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Secure Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="email"
                placeholder="name@domain.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-900/60 border border-white/5 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500/50"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Access Passphrase</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-900/60 border border-white/5 rounded-lg pl-10 pr-10 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500/50"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-350"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-violet-600 to-cyan-500 text-white rounded-xl text-xs font-bold hover:scale-[1.02] active:scale-[0.98] transition shadow-lg shadow-violet-950/30 flex items-center justify-center gap-1.5 mt-6"
            id="auth-submit-btn"
          >
            {loading ? 'Processing Cryptographic Access...' : isSignUp ? 'Generate TRACE Keys' : 'Unlock Workspace'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Toggles */}
        <div className="mt-6 flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-900 pt-4">
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="hover:text-white transition font-medium"
          >
            {isSignUp ? 'Already registered? Log In' : 'Need new keys? Sign Up'}
          </button>
          <span className="hover:text-white cursor-pointer">Forgot passphrase?</span>
        </div>

        {/* Guest Auditor Bypass */}
        <div className="mt-6 border-t border-slate-900 pt-6">
          <button
            onClick={handleGuestBypass}
            disabled={loading}
            className="w-full py-2.5 bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 rounded-xl text-[10px] font-bold tracking-wider flex items-center justify-center gap-1.5 transition"
            id="auth-guest-btn"
          >
            <CornerDownRight className="w-3.5 h-3.5 animate-pulse" />
            QUICK ENTRY: GUEST AUDITOR BYPASS
          </button>
        </div>

        {/* Development Autofill Options */}
        <div className="mt-4 border-t border-slate-900 pt-4 space-y-2">
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block text-center">Development Autofills</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('guest@trace.org');
                setPassword('guest123');
                setIsSignUp(false);
              }}
              className="py-2 px-3 bg-violet-950/30 hover:bg-violet-950/50 text-violet-300 border border-violet-500/20 rounded-xl text-[10px] font-bold tracking-wider transition text-center"
            >
              Autofill User
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@trace.org');
                setPassword('admin123');
                setIsSignUp(false);
              }}
              className="py-2 px-3 bg-cyan-950/30 hover:bg-cyan-950/50 text-cyan-300 border border-cyan-500/20 rounded-xl text-[10px] font-bold tracking-wider transition text-center"
            >
              Autofill Admin
            </button>
          </div>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="mt-8 text-center text-xs text-slate-500 max-w-sm leading-relaxed z-10">
        <span className="text-red-400 font-semibold block mb-1">PANIC SAFETIES:</span>
        Pressing the <kbd className="px-1 py-0.5 bg-slate-900 border border-slate-800 rounded font-mono text-[10px]">ESC</kbd> key or clicking the floating escape trigger instantly clears inputs and routes to a generic wellness blog.
      </div>
    </div>
  );
}
