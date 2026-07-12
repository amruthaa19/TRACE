'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Activity, 
  BrainCircuit, 
  FolderLock, 
  RefreshCw, 
  MapPin, 
  CheckCircle2 
} from 'lucide-react';

interface SecurityLog {
  id: string;
  timestamp: string;
  category: string;
  type: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  details: string;
}

export default function DashboardPage() {
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  const [stats, setStats] = useState({
    threatLevel: 'UNDETERMINED',
    encryptedFiles: 0,
    activeContacts: 0
  });

  // Pull active status metrics from localStorage
  const loadWorkspaceMetrics = () => {
    if (typeof window === 'undefined') return;

    // Load logs
    const storedLogs = localStorage.getItem('trace_mock_logs');
    let logList: SecurityLog[] = [];
    if (storedLogs) {
      logList = JSON.parse(storedLogs);
    } else {
      // Default seed logs
      logList = [
        {
          id: 'log-1',
          timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
          category: 'Audit',
          type: 'INFO',
          message: 'Secure workspace console initialized.',
          details: 'Zero-knowledge browser sandbox initialized.'
        },
        {
          id: 'log-2',
          timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
          category: 'Encryption',
          type: 'INFO',
          message: 'AES-256-GCM browser sub-module verified.',
          details: 'Web Crypto API client keys validated.'
        }
      ];
      localStorage.setItem('trace_mock_logs', JSON.stringify(logList));
    }
    setLogs(logList);

    // Calculate files count
    const files = JSON.parse(localStorage.getItem('trace_vault_files') || '[]');
    // Calculate contacts
    const contacts = JSON.parse(localStorage.getItem('trace_sos_contacts') || '[]');
    // Determine last AI risk rating
    const lastEvaluation = localStorage.getItem('trace_last_evaluation');
    let level = 'LOW';
    if (lastEvaluation) {
      const evalObj = JSON.parse(lastEvaluation);
      level = evalObj.overallRisk || 'LOW';
    } else {
      level = 'UNDETERMINED';
    }

    setStats({
      threatLevel: level,
      encryptedFiles: files.length,
      activeContacts: contacts.length
    });
  };

  useEffect(() => {
    loadWorkspaceMetrics();

    // Listen to localstorage updates when child components trigger alerts/encryptions
    window.addEventListener('storage', loadWorkspaceMetrics);
    return () => {
      window.removeEventListener('storage', loadWorkspaceMetrics);
    };
  }, []);

  const clearMockLogs = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('trace_mock_logs');
    loadWorkspaceMetrics();
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Home</h1>
          <p className="text-xs text-slate-400 mt-1 font-light">Real-time status updates, evidence indicators, and safety triggers.</p>
        </div>
        <button
          onClick={loadWorkspaceMetrics}
          className="text-xs px-3.5 py-1.5 rounded-lg border border-white/5 bg-slate-900/60 text-slate-400 hover:text-white transition flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Home
        </button>
      </div>

      {/* Metrics Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Status Indicator */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex items-center justify-between relative overflow-hidden">
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Evaluated Threat Level</span>
            <div className={`text-2xl font-black font-mono tracking-tight ${
              stats.threatLevel === 'HIGH' ? 'text-red-400 animate-pulse' :
              stats.threatLevel === 'MEDIUM' ? 'text-orange-400' :
              stats.threatLevel === 'LOW' ? 'text-emerald-400' :
              'text-slate-400'
            }`}>
              {stats.threatLevel}
            </div>
            <Link href="/dashboard/ai-engine" className="text-[10px] text-cyan-400 hover:underline mt-2 inline-block font-semibold">
              Re-run Threat Assessor →
            </Link>
          </div>
          <div className="p-3 bg-slate-900/60 rounded-xl border border-white/5 text-slate-400">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        {/* Encrypted Vault Count */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Encrypted Evidence Records</span>
            <div className="text-2xl font-black font-mono text-white">
              {stats.encryptedFiles} <span className="text-xs text-slate-500 font-normal">items</span>
            </div>
            <Link href="/dashboard/evidence-vault" className="text-[10px] text-cyan-400 hover:underline mt-2 inline-block font-semibold">
              Manage Secure Vault →
            </Link>
          </div>
          <div className="p-3 bg-slate-900/60 rounded-xl border border-white/5 text-emerald-400">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        {/* Emergency Contacts count */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">SOS Alert Receivers</span>
            <div className="text-2xl font-black font-mono text-white">
              {stats.activeContacts} <span className="text-xs text-slate-500 font-normal">contacts</span>
            </div>
            <span className="text-[10px] text-red-400 mt-2 inline-block font-mono">
              Panic Trigger: Floating RED Button
            </span>
          </div>
          <div className="p-3 bg-slate-900/60 rounded-xl border border-white/5 text-red-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </section>

      {/* Safety Actions & Checklist */}
      <section className="grid grid-cols-1 gap-6">
        
        {/* Active safety guide */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 col-span-full space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" />
            Immediate Safety Recommendations
          </h3>
          
          <div className="space-y-3.5 text-xs text-slate-400">
            <div className="p-3 bg-slate-900/40 rounded-xl border border-white/5 flex gap-3">
              <span className="w-5 h-5 rounded-full bg-violet-950/60 border border-violet-500/20 text-violet-400 flex items-center justify-center font-bold font-mono text-[10px] flex-shrink-0">1</span>
              <div>
                <strong className="text-white block mb-0.5">Device Camouflage</strong>
                Use an incognito browser window. Keep your finger ready on the <kbd className="px-1 py-0.5 bg-slate-950 rounded font-mono text-[10px] text-white">ESC</kbd> key to instantly switch to the camouflage articles.
              </div>
            </div>

            <div className="p-3 bg-slate-900/40 rounded-xl border border-white/5 flex gap-3">
              <span className="w-5 h-5 rounded-full bg-cyan-950/60 border border-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold font-mono text-[10px] flex-shrink-0">2</span>
              <div>
                <strong className="text-white block mb-0.5">Secure Evidence Hash Stamping</strong>
                Upload threatening documents or screenshots in the Evidence Vault. They will be encrypted locally with AES-256 before upload.
              </div>
            </div>

            <div className="p-3 bg-slate-900/40 rounded-xl border border-white/5 flex gap-3">
              <span className="w-5 h-5 rounded-full bg-emerald-950/60 border border-emerald-500/20 text-emerald-450 flex items-center justify-center font-bold font-mono text-[10px] flex-shrink-0">3</span>
              <div>
                <strong className="text-white block mb-0.5">Configure SOS Emergency Contacts</strong>
                Add trusted contacts in the SOS system so that your real-time location is broadcast automatically when the panic button is triggered.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
