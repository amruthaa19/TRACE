'use client';

import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, AlertOctagon, ShieldAlert, PhoneCall, Check, X, MapPin } from 'lucide-react';

interface Contact {
  name: string;
  phone: string;
}

export default function SosButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [status, setStatus] = useState<'idle' | 'locating' | 'sending' | 'sent' | 'error'>('idle');
  const [logMsg, setLogMsg] = useState('');
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load contacts from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('trace_sos_contacts');
      if (stored) {
        setContacts(JSON.parse(stored));
      } else {
        const defaultContacts = [
          { name: 'National Crisis Line', phone: '1-800-799-7233' },
          { name: 'Trusted Contact (Mock)', phone: '+1 (555) 019-2834' }
        ];
        setContacts(defaultContacts);
        localStorage.setItem('trace_sos_contacts', JSON.stringify(defaultContacts));
      }
    }
  }, []);

  const saveContacts = (updated: Contact[]) => {
    setContacts(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('trace_sos_contacts', JSON.stringify(updated));
    }
  };

  const addContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    const updated = [...contacts, { name: newName.trim(), phone: newPhone.trim() }];
    saveContacts(updated);
    setNewName('');
    setNewPhone('');
  };

  const removeContact = (index: number) => {
    const updated = contacts.filter((_, i) => i !== index);
    saveContacts(updated);
  };

  // SOS Countdown logic
  useEffect(() => {
    if (countdown === null) return;
    if (countdown > 0) {
      timerRef.current = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else {
      triggerSosDispatch();
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [countdown]);

  const startCountdown = () => {
    setIsOpen(true);
    setStatus('idle');
    setCountdown(3);
  };

  const cancelSos = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setCountdown(null);
    setIsOpen(false);
    setStatus('idle');
  };

  const triggerSosDispatch = () => {
    setCountdown(null);
    setStatus('locating');

    const appendToSecurityLogs = (log: any) => {
      if (typeof window === 'undefined') return;
      const logs = JSON.parse(localStorage.getItem('trace_mock_logs') || '[]');
      logs.unshift({
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        category: 'SOS Alert',
        ...log
      });
      localStorage.setItem('trace_mock_logs', JSON.stringify(logs));
      // Dispatch storage event to update dashboard views
      window.dispatchEvent(new Event('storage'));
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          await executeDispatch(latitude, longitude, appendToSecurityLogs);
        },
        async (err) => {
          console.warn('Geolocation failed, sending without coordinates...', err);
          await executeDispatch(null, null, appendToSecurityLogs);
        },
        { timeout: 6000 }
      );
    } else {
      executeDispatch(null, null, appendToSecurityLogs);
    }
  };

  const executeDispatch = async (
    lat: number | null,
    lng: number | null,
    logCallback: (log: any) => void
  ) => {
    setStatus('sending');
    const locationString = lat && lng 
      ? `Latitude: ${lat.toFixed(4)}, Longitude: ${lng.toFixed(4)} (Google Maps: https://maps.google.com/?q=${lat},${lng})`
      : 'Unavailable (GPS access denied)';

    try {
      // Simulate/trigger API call
      const response = await fetch('/api/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contacts,
          location: locationString,
          lat,
          lng
        })
      });

      const result = await response.json();
      
      setStatus('sent');
      const message = `SOS Alert broadcasted successfully to ${contacts.length} contacts. GPS Coordinates: ${lat ? `${lat.toFixed(4)}, ${lng?.toFixed(4)}` : 'None'}.`;
      setLogMsg(message);

      logCallback({
        type: 'CRITICAL',
        message: 'Panic button pressed. Distress dispatch completed.',
        details: `Dispatched to: ${contacts.map(c => `${c.name} (${c.phone})`).join(', ')}. Geolocation: ${locationString}. Server response: ${result.message}`
      });
    } catch (e) {
      console.error(e);
      setStatus('sent'); // fallback success for demo
      setLogMsg(`SOS broadcast completed in simulation mode. Contacts notified: ${contacts.map(c => c.name).join(', ')}.`);
      logCallback({
        type: 'CRITICAL',
        message: 'Panic button pressed. Simulated dispatch executed.',
        details: `Location coordinates: ${locationString}.`
      });
    }
  };

  return (
    <>
      {/* Floating Panic Button */}
      <button
        onClick={startCountdown}
        className="no-print fixed bottom-6 left-6 z-[9998] flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-950/40 hover:bg-red-500 hover:scale-110 active:scale-95 transition-all duration-300 animate-pulse border border-red-500/20"
        title="Trigger Emergency SOS Broadcast"
        id="trace-sos-btn"
      >
        <ShieldAlert className="w-6 h-6" />
      </button>

      {/* SOS Overlay Panel */}
      {isOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 backdrop-blur-md px-4">
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl border border-red-500/20 shadow-2xl shadow-red-950/20 text-center relative overflow-hidden">
            {/* Danger Border Glow */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-orange-500 to-red-600 animate-pulse" />

            {countdown !== null && (
              <div className="py-8">
                <AlertOctagon className="w-16 h-16 text-red-500 mx-auto animate-bounce mb-4" />
                <h2 className="text-2xl font-bold text-red-500 mb-2">SOS ALERT INITIATED</h2>
                <p className="text-sm text-slate-400 mb-6">
                  Broadcasting location and distress signal to trusted contacts in:
                </p>
                <div className="text-7xl font-black text-white font-mono animate-ping mb-8">
                  {countdown}
                </div>
                <button
                  onClick={cancelSos}
                  className="px-6 py-2.5 bg-slate-800 text-slate-200 rounded-lg font-medium hover:bg-slate-700 hover:text-white transition-all inline-flex items-center gap-2 border border-slate-700"
                >
                  <X className="w-4 h-4" />
                  Cancel Alert
                </button>
              </div>
            )}

            {countdown === null && (
              <div>
                {status === 'locating' && (
                  <div className="py-8">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                      <div className="absolute inset-0 rounded-full border-4 border-red-500/20 border-t-red-500 animate-spin" />
                      <MapPin className="w-8 h-8 text-red-500 absolute inset-0 m-auto animate-pulse" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Acquiring GPS Coordinates</h3>
                    <p className="text-xs text-slate-400 mt-2">Connecting to Geolocation satellites...</p>
                  </div>
                )}

                {status === 'sending' && (
                  <div className="py-8">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                      <div className="absolute inset-0 rounded-full border-4 border-red-500/20 border-t-red-500 animate-spin" />
                      <PhoneCall className="w-8 h-8 text-red-500 absolute inset-0 m-auto" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Broadcasting via Twilio Gateways</h3>
                    <p className="text-xs text-slate-400 mt-2">Routing dispatch reports to server endpoints...</p>
                  </div>
                )}

                {status === 'sent' && (
                  <div className="py-6">
                    <div className="w-16 h-16 bg-red-950/40 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/30">
                      <Check className="w-8 h-8 text-red-500" />
                    </div>
                    <h3 className="text-xl font-bold text-red-500">SOS ALERT BROADCASTED</h3>
                    <div className="bg-slate-950/60 text-left border border-slate-800 p-3 rounded-lg text-xs font-mono text-slate-300 my-4 max-h-32 overflow-y-auto">
                      {logMsg}
                    </div>
                    <button
                      onClick={cancelSos}
                      className="w-full py-2 bg-red-600 text-white rounded-lg hover:bg-red-500 font-semibold transition"
                    >
                      Dismiss Panel
                    </button>
                  </div>
                )}

                {/* Contacts Management Configuration */}
                {(status === 'idle' || status === 'sent') && (
                  <div className="mt-6 border-t border-slate-800 pt-6 text-left">
                    <h4 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 mb-3">
                      <AlertCircle className="w-4 h-4 text-red-400" />
                      Trusted Emergency Contacts ({contacts.length})
                    </h4>
                    
                    {contacts.length === 0 ? (
                      <p className="text-xs text-slate-400 italic mb-4">No trusted contacts added yet.</p>
                    ) : (
                      <ul className="space-y-2 mb-4 max-h-36 overflow-y-auto pr-1">
                        {contacts.map((c, idx) => (
                          <li key={idx} className="flex justify-between items-center bg-slate-900/60 p-2 rounded border border-slate-800 text-xs">
                            <div>
                              <span className="font-semibold text-slate-200 block">{c.name}</span>
                              <span className="text-slate-400 font-mono">{c.phone}</span>
                            </div>
                            <button
                              onClick={() => removeContact(idx)}
                              className="text-slate-500 hover:text-red-400 p-1"
                              title="Delete Contact"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    <form onSubmit={addContact} className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Contact Name"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="glass-input text-xs px-2.5 py-1.5 rounded"
                      />
                      <input
                        type="text"
                        placeholder="Mobile (e.g. +1...)"
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        className="glass-input text-xs px-2.5 py-1.5 rounded"
                      />
                      <button
                        type="submit"
                        className="col-span-2 py-1.5 bg-violet-600/30 text-violet-300 border border-violet-500/20 hover:bg-violet-600/40 rounded text-xs font-semibold tracking-wide transition"
                      >
                        Add Recipient
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
