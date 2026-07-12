'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
import SosButton from '../../components/SosButton';
import DisguiseOverlay from '../../components/DisguiseOverlay';
import { 
  LayoutDashboard, 
  BrainCircuit, 
  ShieldAlert, 
  FolderLock, 
  LogOut, 
  ShieldCheck, 
  User, 
  Compass, 
  Menu, 
  X,
  Settings
} from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [userName, setUserName] = useState('Jane Doe');
  const [userEmail, setUserEmail] = useState('loading...');
  const [userRole, setUserRole] = useState<'user' | 'admin'>('user');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Authenticate session and retrieve metadata
  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data?.session) {
        // Safe redirect if not signed in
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

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const navItems = [
    { name: 'Home', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Abuse Engine', path: '/dashboard/ai-engine', icon: BrainCircuit },
    { name: 'Evidence Lock Vault', path: '/dashboard/evidence-vault', icon: FolderLock }
  ];

  const finalNavItems = [...navItems];
  if (userRole === 'admin') {
    finalNavItems.push({ name: 'Admin Console', path: '/dashboard/admin', icon: ShieldAlert });
  }
  finalNavItems.push({ name: 'Settings', path: '/dashboard/settings', icon: Settings });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080810] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mx-auto mb-4" />
          <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">Verifying Encryption Keys...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080810] flex flex-col md:flex-row text-slate-150">
      
      {/* Mobile Top Header */}
      <header className="md:hidden no-print flex justify-between items-center px-6 py-4 bg-slate-950 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center">
            <span className="text-white font-black text-xs">T</span>
          </div>
          <span className="text-sm font-black tracking-widest text-white">TRACE</span>
        </div>
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-slate-400 hover:text-white"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar Panel */}
      <aside className={`
        no-print w-64 border-r border-white/5 bg-[#0b0b18]/65 backdrop-blur flex flex-col justify-between p-6 fixed inset-y-0 left-0 z-50 transform md:relative md:translate-x-0 transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="space-y-8">
          
          {/* Logo / Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-950/40">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <span className="text-base font-black tracking-widest text-white">TRACE</span>
            </div>
            <button className="md:hidden text-slate-500" onClick={() => setSidebarOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Profile Summary */}
          <Link href="/dashboard/profile" className="bg-slate-900/40 p-4 rounded-xl border border-white/5 hover:border-violet-500/20 transition flex items-center gap-3 block w-full">
            <div className="w-8 h-8 rounded-full bg-violet-950/60 border border-violet-500/25 flex items-center justify-center text-violet-400">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-grow">
              <span className="text-xs font-bold text-white block truncate">{userName}</span>
              <span className="text-[10px] text-slate-500 block truncate font-mono">{userEmail}</span>
            </div>
          </Link>

          {/* Navigation Directory */}
          <nav className="space-y-1">
            {finalNavItems.map((item, idx) => {
              const Icon = item.icon;
              const active = pathname === item.path;
              return (
                <Link
                  key={idx}
                  href={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center gap-3 transition-all
                    ${active 
                      ? 'bg-violet-600/15 text-violet-300 border border-violet-500/15' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/35 border border-transparent'
                    }
                  `}
                >
                  <Icon className={`w-4.5 h-4.5 ${active ? 'text-violet-400' : 'text-slate-500'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Operations */}
        <div className="space-y-4 pt-6 border-t border-slate-900">
          <Link
            href="/articles"
            className="w-full py-2 px-4 rounded-lg text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-3 transition hover:bg-slate-900/30"
          >
            <Compass className="w-4 h-4 text-slate-500" />
            Camouflage Blog
          </Link>
          <button
            onClick={handleLogout}
            className="w-full py-2 px-4 rounded-lg text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-950/15 border border-transparent hover:border-rose-900/25 flex items-center gap-3 transition"
          >
            <LogOut className="w-4 h-4" />
            Lock Workspace
          </button>
        </div>
      </aside>

      {/* Main Dynamic View Content */}
      <div className="flex-grow flex flex-col min-h-0 relative pl-0">
        <main className="flex-grow p-6 md:p-8 overflow-y-auto z-10">
          {children}
        </main>
      </div>

      {/* Persistent Safety Overlay & Panic Systems */}
      <SosButton />
      <DisguiseOverlay />
    </div>
  );
}
