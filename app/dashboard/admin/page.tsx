'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabaseClient';
import { 
  ShieldAlert, 
  Terminal, 
  Users, 
  Database, 
  RefreshCw, 
  Trash2, 
  Lock, 
  CheckCircle,
  AlertTriangle 
} from 'lucide-react';

interface SecurityLog {
  id: string;
  timestamp: string;
  category: string;
  type: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  details: string;
}

interface MockUser {
  id: string;
  email: string;
  user_metadata?: {
    name?: string;
    role?: string;
  };
}

export default function AdminPage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  const [usersList, setUsersList] = useState<MockUser[]>([]);
  const [successMsg, setSuccessMsg] = useState('');

  const checkAdminAuth = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data?.session) {
      router.push('/login');
      return;
    }
    
    const role = data.session.user.user_metadata?.role || 'user';
    if (role !== 'admin') {
      setIsAdmin(false);
      setCheckingAuth(false);
      return;
    }

    setIsAdmin(true);
    setCheckingAuth(false);
    loadAdminData();
  };

  const loadAdminData = () => {
    if (typeof window === 'undefined') return;

    // Load logs
    const storedLogs = localStorage.getItem('trace_mock_logs');
    if (storedLogs) {
      setLogs(JSON.parse(storedLogs));
    } else {
      setLogs([
        {
          id: 'log-1',
          timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
          category: 'Audit',
          type: 'INFO',
          message: 'System audit logs synchronized.',
          details: 'Secure Workspace sandbox initialized.'
        }
      ]);
    }

    // Load registered mock users
    const storedUsers = localStorage.getItem('trace_mock_users');
    if (storedUsers) {
      setUsersList(JSON.parse(storedUsers));
    }
  };

  useEffect(() => {
    checkAdminAuth();
  }, [router]);

  const clearLogs = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('trace_mock_logs');
    setLogs([]);
    setSuccessMsg('System audit logs cleared successfully.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const resetAllMockData = () => {
    if (typeof window === 'undefined') return;
    if (confirm('Are you sure you want to restore the database to factory settings? All custom files, logs, settings, and PIN keys will be permanently deleted.')) {
      // Retain the mock users so the current session remains valid
      const currentUsers = localStorage.getItem('trace_mock_users');
      const currentSession = localStorage.getItem('trace_mock_session');
      
      localStorage.clear();
      
      if (currentUsers) localStorage.setItem('trace_mock_users', currentUsers);
      if (currentSession) localStorage.setItem('trace_mock_session', currentSession);
      
      loadAdminData();
      setSuccessMsg('Mock database flushed and restored to factory specifications.');
      setTimeout(() => setSuccessMsg(''), 3000);
      window.dispatchEvent(new Event('storage'));
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin mx-auto mb-4" />
          <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">Verifying Security Clearance...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6">
        <div className="glass-panel max-w-md p-8 rounded-2xl border border-red-500/10 bg-red-950/5 text-center space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-red-950/40 border border-red-500/20 flex items-center justify-center mx-auto text-red-400">
            <Lock className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white uppercase tracking-wider">Clearance Denied</h2>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              This terminal console is restricted to System Administrators. Your session has been flagged. If you believe this is an error, re-authenticate using authorized admin keys.
            </p>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl border border-slate-800 text-xs font-bold transition"
          >
            Return to Safe Workspace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-cyan-400" />
            Admin Controls Console
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Oversee general system logs, audit system accounts, and administer system settings.
          </p>
        </div>
        <button
          onClick={loadAdminData}
          className="text-xs px-3.5 py-1.5 rounded-lg border border-white/5 bg-slate-900/60 text-slate-400 hover:text-white transition flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Re-Sync Data
        </button>
      </div>

      {successMsg && (
        <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/20 text-emerald-450 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: System status & actions */}
        <section className="space-y-6 lg:col-span-1">
          {/* Quick Info */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Database className="w-4 h-4 text-violet-400" />
              System Architecture Status
            </h3>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span className="text-slate-500">Security Mode</span>
                <span className="text-emerald-400 font-bold">MOCK DATABASE CLIENT</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span className="text-slate-500">Total Registered Users</span>
                <span className="text-white">{usersList.length}</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span className="text-slate-500">Archived Audit Logs</span>
                <span className="text-white">{logs.length}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-cyan-400" />
              Administrative Utilities
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Flush and restore local storage profiles. Retains mock credentials to prevent workspace locking.
            </p>
            <div className="space-y-2.5 pt-2">
              <button
                onClick={clearLogs}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4 text-slate-400" />
                Clear System Logs
              </button>
              <button
                onClick={resetAllMockData}
                className="w-full py-2.5 bg-red-955/10 hover:bg-red-950/30 text-red-400 border border-red-500/20 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4 text-red-400" />
                Reset Mock Database
              </button>
            </div>
          </div>
        </section>

        {/* Right Side: Logs Trail & Users */}
        <section className="lg:col-span-2 space-y-8">
          
          {/* User management panel */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4.5 h-4.5 text-cyan-400" />
              Registered Accounts ({usersList.length})
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className="border-b border-slate-900 text-slate-500 text-[10px] uppercase tracking-wider">
                    <th className="py-2.5">User Details</th>
                    <th className="py-2.5">Email Link</th>
                    <th className="py-2.5 text-right">Clearance Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 text-slate-300">
                  {usersList.map(user => (
                    <tr key={user.id} className="hover:bg-slate-950/40 transition">
                      <td className="py-3 font-semibold text-white">
                        {user.user_metadata?.name || 'Anonymous User'}
                      </td>
                      <td className="py-3 font-mono text-slate-450">{user.email}</td>
                      <td className="py-3 text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          user.user_metadata?.role === 'admin' 
                            ? 'bg-cyan-950/50 text-cyan-400 border border-cyan-500/30' 
                            : 'bg-violet-950/50 text-violet-400 border border-violet-500/30'
                        }`}>
                          {user.user_metadata?.role || 'user'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Audit Logs */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Terminal className="w-4.5 h-4.5 text-cyan-400" />
              Console Audit Trail
            </h3>

            {logs.length === 0 ? (
              <div className="text-center py-12 text-slate-500 font-mono text-xs italic">
                No active session logs recorded. Trigger actions in the workspace to generate traces.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {logs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-950/80 rounded-xl border border-slate-900 text-[11px] font-mono leading-relaxed space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className={`font-semibold ${
                        log.type === 'CRITICAL' ? 'text-red-400 animate-pulse' :
                        log.type === 'WARNING' ? 'text-orange-400' :
                        'text-cyan-400'
                      }`}>
                        [{log.type}] {log.category}
                      </span>
                      <span className="text-[10px] text-slate-650">
                        {new Date(log.timestamp).toUTCString()}
                      </span>
                    </div>
                    <p className="text-slate-300">{log.message}</p>
                    <p className="text-[10px] text-slate-500 italic truncate">{log.details}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </section>

      </div>
    </div>
  );
}
