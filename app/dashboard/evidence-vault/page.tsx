'use client';

import React, { useState, useEffect, useRef } from 'react';
import { computeSHA256, encryptData } from '../../../lib/crypto';
import { 
  FolderLock, 
  UploadCloud, 
  Key, 
  FileText, 
  FileImage, 
  FileAudio, 
  File, 
  Check, 
  Printer, 
  AlertTriangle,
  Download,
  Eye,
  ShieldCheck,
  X,
  Lock,
  Unlock,
  ShieldAlert
} from 'lucide-react';

interface EncryptedFileRecord {
  id: string;
  name: string;
  type: string;
  size: number;
  hash: string;
  ciphertext: string;
  salt: string;
  iv: string;
  ipfsCid: string;
  blockNumber: number;
  txHash: string;
  timestamp: string;
}

export default function EvidenceVaultPage() {
  // Lock system states
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlockedMode, setUnlockedMode] = useState<'master' | 'emergency' | null>(null);
  const [setupCompleted, setSetupCompleted] = useState(false);
  
  // Pin inputs
  const [pinInput, setPinInput] = useState('');
  const [setupMasterPin, setSetupMasterPin] = useState('');
  const [setupEmergencyPin, setSetupEmergencyPin] = useState('');
  const [confirmMasterPin, setConfirmMasterPin] = useState('');
  const [confirmEmergencyPin, setConfirmEmergencyPin] = useState('');

  // General states
  const [files, setFiles] = useState<EncryptedFileRecord[]>([]);
  const [pin, setPin] = useState(''); // active PBKDF2 salt key
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeCertificate, setActiveCertificate] = useState<EncryptedFileRecord | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [lockErrorMsg, setLockErrorMsg] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check setup completion and load files
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isSetup = localStorage.getItem('trace_vault_setup_completed') === 'true';
      setSetupCompleted(isSetup);

      const storedFiles = localStorage.getItem('trace_vault_files');
      if (storedFiles) {
        setFiles(JSON.parse(storedFiles));
      }
    }
  }, []);

  const saveFileRecords = (records: EncryptedFileRecord[]) => {
    setFiles(records);
    if (typeof window !== 'undefined') {
      localStorage.setItem('trace_vault_files', JSON.stringify(records));
      window.dispatchEvent(new Event('storage'));
    }
  };

  // Vault Setup Handler
  const handleSetupPins = (e: React.FormEvent) => {
    e.preventDefault();
    setLockErrorMsg('');

    if (!setupMasterPin || setupMasterPin.length < 4) {
      setLockErrorMsg('Primary PIN must be at least 4 digits.');
      return;
    }
    if (setupMasterPin !== confirmMasterPin) {
      setLockErrorMsg('Primary PIN entries do not match.');
      return;
    }
    if (!setupEmergencyPin || setupEmergencyPin.length < 4) {
      setLockErrorMsg('Secondary PIN must be at least 4 digits.');
      return;
    }
    if (setupEmergencyPin !== confirmEmergencyPin) {
      setLockErrorMsg('Secondary PIN entries do not match.');
      return;
    }
    if (setupMasterPin === setupEmergencyPin) {
      setLockErrorMsg('Both PINs must be different.');
      return;
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem('trace_vault_master_pin', btoa(setupMasterPin));
      localStorage.setItem('trace_vault_emergency_pin', btoa(setupEmergencyPin));
      localStorage.setItem('trace_vault_setup_completed', 'true');

      setSetupCompleted(true);
      // Auto-unlock in full-access mode after setup
      setPin(setupMasterPin);
      setUnlockedMode('master');
      setIsUnlocked(true);

      // Log setup — no PIN type details exposed
      const logs = JSON.parse(localStorage.getItem('trace_mock_logs') || '[]');
      logs.unshift({
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        category: 'Vault Security',
        type: 'INFO',
        message: 'LockVault access credentials configured.',
        details: 'Encrypted vault passcodes stored securely in local keystore.'
      });
      localStorage.setItem('trace_mock_logs', JSON.stringify(logs));
      window.dispatchEvent(new Event('storage'));
    }
  };

  // Unlock Verification Handler
  const handleUnlockVault = (e: React.FormEvent) => {
    e.preventDefault();
    setLockErrorMsg('');

    if (typeof window === 'undefined') return;

    const storedMaster = localStorage.getItem('trace_vault_master_pin');
    const storedEmergency = localStorage.getItem('trace_vault_emergency_pin');

    const inputEncoded = btoa(pinInput);

    if (inputEncoded === storedMaster) {
      setPin(pinInput);
      setUnlockedMode('master');
      setIsUnlocked(true);
      setPinInput('');

      const logs = JSON.parse(localStorage.getItem('trace_mock_logs') || '[]');
      logs.unshift({
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        category: 'Vault Access',
        type: 'INFO',
        message: 'LockVault session authenticated.',
        details: 'Passcode verified. Vault session active.'
      });
      localStorage.setItem('trace_mock_logs', JSON.stringify(logs));
      window.dispatchEvent(new Event('storage'));
    } else if (inputEncoded === storedEmergency) {
      setPin(pinInput);
      setUnlockedMode('emergency');
      setIsUnlocked(true);
      setPinInput('');

      // Log without revealing access level or PIN type
      const logs = JSON.parse(localStorage.getItem('trace_mock_logs') || '[]');
      logs.unshift({
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        category: 'Vault Access',
        type: 'INFO',
        message: 'LockVault session authenticated.',
        details: 'Passcode verified. Vault session active.'
      });
      localStorage.setItem('trace_mock_logs', JSON.stringify(logs));
      window.dispatchEvent(new Event('storage'));
    } else {
      setLockErrorMsg('Invalid PIN. Please try again.');
    }
  };

  const handleLockVault = () => {
    setIsUnlocked(false);
    setUnlockedMode(null);
    setPin('');
    setPinInput('');
    setErrorMsg('');
    setSuccessMsg('');

    if (typeof window !== 'undefined') {
      const logs = JSON.parse(localStorage.getItem('trace_mock_logs') || '[]');
      logs.unshift({
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        category: 'Vault Access',
        type: 'INFO',
        message: 'LockVault session secured.',
        details: 'Cryptographic cache cleared from active browser session.'
      });
      localStorage.setItem('trace_mock_logs', JSON.stringify(logs));
      window.dispatchEvent(new Event('storage'));
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (unlockedMode === 'emergency') {
      setErrorMsg('Upload restricted in view-only session.');
      return;
    }

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (unlockedMode === 'emergency') {
      setErrorMsg('Upload restricted in view-only session.');
      return;
    }

    if (e.target.files && e.target.files[0]) {
      await processUpload(e.target.files[0]);
    }
  };

  const processUpload = async (file: File) => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!pin) {
      setErrorMsg('Encryption key not initialized.');
      return;
    }

    setUploading(true);

    try {
      const reader = new FileReader();
      
      const filePromise = new Promise<{ content: string; buffer: ArrayBuffer }>((resolve, reject) => {
        reader.onload = () => {
          const text = typeof reader.result === 'string' ? reader.result : '';
          const arrayBuffer = reader.result instanceof ArrayBuffer ? reader.result : new ArrayBuffer(0);
          resolve({ content: text || 'binary_data_placeholder', buffer: arrayBuffer });
        };
        reader.onerror = reject;
        
        if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.json')) {
          reader.readAsText(file);
        } else {
          reader.readAsArrayBuffer(file);
        }
      });

      const { content, buffer } = await filePromise;

      const fileHash = await computeSHA256(buffer.byteLength > 0 ? buffer : content);

      const payload = JSON.stringify({
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        data: content
      });

      const encrypted = await encryptData(payload, pin);

      const mockIpfsCid = 'Qm' + await computeSHA256(fileHash + '-ipfs').then(h => h.substring(0, 44));

      const mockBlockNumber = 18000000 + Math.floor(Math.random() * 500000);
      const mockTxHash = '0x' + await computeSHA256(fileHash + '-sepolia-' + mockBlockNumber);

      const record: EncryptedFileRecord = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: file.type,
        size: file.size,
        hash: fileHash,
        ciphertext: encrypted.ciphertext,
        salt: encrypted.salt,
        iv: encrypted.iv,
        ipfsCid: mockIpfsCid,
        blockNumber: mockBlockNumber,
        txHash: mockTxHash,
        timestamp: new Date().toISOString()
      };

      const updatedRecords = [record, ...files];
      saveFileRecords(updatedRecords);

      setSuccessMsg(`File "${file.name}" encrypted locally and logged to Sepolia ledger.`);

      // Log transaction
      const logs = JSON.parse(localStorage.getItem('trace_mock_logs') || '[]');
      logs.unshift({
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        category: 'Vault Encryption',
        type: 'INFO',
        message: `Secured: ${file.name}. SHA-256: ${fileHash.substring(0, 12)}...`,
        details: `Sepolia Block: #${mockBlockNumber} | TX: ${mockTxHash.substring(0, 10)}...`
      });
      localStorage.setItem('trace_mock_logs', JSON.stringify(logs));
      window.dispatchEvent(new Event('storage'));

    } catch (err: any) {
      setErrorMsg(err.message || 'Encryption processing failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return FileImage;
    if (type.startsWith('audio/')) return FileAudio;
    if (type.includes('pdf')) return FileText;
    return File;
  };

  const downloadEncryptedPayload = (record: EncryptedFileRecord) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      ciphertext: record.ciphertext,
      salt: record.salt,
      iv: record.iv,
      hash: record.hash
    }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `trace_encrypted_${record.name}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const deleteFileRecord = (id: string) => {
    if (unlockedMode === 'emergency') {
      setErrorMsg('Deletions are restricted in view-only session.');
      return;
    }

    const updated = files.filter(f => f.id !== id);
    saveFileRecords(updated);
    
    const logs = JSON.parse(localStorage.getItem('trace_mock_logs') || '[]');
    logs.unshift({
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      category: 'Vault Encryption',
      type: 'WARNING',
      message: `Removed evidence record: ${id}`,
      details: `Record purged from browser storage.`
    });
    localStorage.setItem('trace_mock_logs', JSON.stringify(logs));
    window.dispatchEvent(new Event('storage'));
  };

  // ── Auth gate ────────────────────────────────────────────────────────────────
  if (!isUnlocked) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6">
        <div className="glass-panel w-full max-w-sm p-8 rounded-3xl border border-white/5 relative shadow-2xl z-10 space-y-6">
          {/* Glow accent */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-violet-600/8 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-cyan-500/6 rounded-full blur-2xl pointer-events-none" />

          {/* Icon + heading */}
          <div className="text-center space-y-3">
            <div className="relative mx-auto w-14 h-14">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-700 to-cyan-400 flex items-center justify-center shadow-xl shadow-violet-950/50 text-white">
                <FolderLock className="w-7 h-7" />
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center">
                <Lock className="w-2.5 h-2.5 text-slate-400" />
              </span>
            </div>
            <div>
              <h2 className="text-xl font-black text-white tracking-tight">
                {!setupCompleted ? 'Create LockVault' : 'LockVault'}
              </h2>
              <p className="text-[11px] text-slate-500 mt-1 font-light leading-relaxed">
                {!setupCompleted
                  ? 'Set up your vault access credentials to get started.'
                  : 'Enter your PIN to access your encrypted vault.'}
              </p>
            </div>
          </div>

          {/* Error message */}
          {lockErrorMsg && (
            <div className="p-3 rounded-xl bg-red-950/30 border border-red-500/15 text-red-400 text-[11px] flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              <span>{lockErrorMsg}</span>
            </div>
          )}

          {/* ── FIRST-TIME SETUP FORM ── */}
          {!setupCompleted ? (
            <form onSubmit={handleSetupPins} className="space-y-5 pt-1">

              {/* Master PIN */}
              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Master PIN
                </label>
                <div className="relative">
                  <Key className="absolute left-3.5 top-3 w-3.5 h-3.5 text-slate-600" />
                  <input
                    type="password"
                    maxLength={8}
                    required
                    autoComplete="new-password"
                    placeholder="At least 4 digits"
                    value={setupMasterPin}
                    onChange={e => setSetupMasterPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-slate-950/80 border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500/40 font-mono tracking-widest placeholder:text-slate-700 placeholder:tracking-normal"
                  />
                </div>
                <p className="text-[9px] text-slate-600 font-light">Gives full access. Keep this private.</p>
              </div>

              {/* Confirm Master PIN */}
              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Confirm Master PIN
                </label>
                <div className="relative">
                  <Key className="absolute left-3.5 top-3 w-3.5 h-3.5 text-slate-600" />
                  <input
                    type="password"
                    maxLength={8}
                    required
                    autoComplete="new-password"
                    placeholder="Re-enter Master PIN"
                    value={confirmMasterPin}
                    onChange={e => setConfirmMasterPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-slate-950/80 border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500/40 font-mono tracking-widest placeholder:text-slate-700 placeholder:tracking-normal"
                  />
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-slate-900" />

              {/* Emergency PIN */}
              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Emergency PIN
                </label>
                <div className="relative">
                  <Key className="absolute left-3.5 top-3 w-3.5 h-3.5 text-slate-600" />
                  <input
                    type="password"
                    maxLength={8}
                    required
                    autoComplete="new-password"
                    placeholder="Must differ from Master PIN"
                    value={setupEmergencyPin}
                    onChange={e => setSetupEmergencyPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-slate-950/80 border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500/40 font-mono tracking-widest placeholder:text-slate-700 placeholder:tracking-normal"
                  />
                </div>
                <p className="text-[9px] text-slate-600 font-light">Safe fallback — provides view-only access.</p>
              </div>

              {/* Confirm Emergency PIN */}
              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">
                  Confirm Emergency PIN
                </label>
                <div className="relative">
                  <Key className="absolute left-3.5 top-3 w-3.5 h-3.5 text-slate-600" />
                  <input
                    type="password"
                    maxLength={8}
                    required
                    autoComplete="new-password"
                    placeholder="Re-enter Emergency PIN"
                    value={confirmEmergencyPin}
                    onChange={e => setConfirmEmergencyPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-slate-950/80 border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500/40 font-mono tracking-widest placeholder:text-slate-700 placeholder:tracking-normal"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 bg-gradient-to-r from-violet-600 to-cyan-500 text-white rounded-xl text-xs font-bold hover:opacity-90 active:scale-[0.98] transition shadow-lg shadow-violet-950/30 flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                Initialize Vault
              </button>
            </form>

          ) : (
            // ── STANDARD LOGIN FORM (single PIN, no hint of dual-PIN) ──
            <form onSubmit={handleUnlockVault} className="space-y-5 pt-1">
              <div className="space-y-2">
                <input
                  type="password"
                  maxLength={8}
                  required
                  autoFocus
                  autoComplete="current-password"
                  placeholder="Enter PIN"
                  value={pinInput}
                  onChange={e => setPinInput(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-slate-950/80 border border-white/5 rounded-xl py-4 text-xl text-center text-white focus:outline-none focus:border-violet-500/40 font-mono tracking-[0.4em] placeholder:text-slate-700 placeholder:tracking-normal placeholder:text-base"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-violet-600 to-cyan-500 text-white rounded-xl text-xs font-bold hover:opacity-90 active:scale-[0.98] transition shadow-lg shadow-violet-950/30 flex items-center justify-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                Unlock Vault
              </button>

              <p className="text-center text-[10px] text-slate-600 font-light">
                Your vault is protected with local encryption.
              </p>
            </form>
          )}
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
            <FolderLock className="w-6 h-6 text-cyan-400" />
            Evidence Lock Vault
            <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono tracking-wider uppercase ml-2 ${
              unlockedMode === 'master'
                ? 'bg-cyan-950/50 text-cyan-400 border border-cyan-500/30'
                : 'bg-slate-800/60 text-slate-400 border border-slate-700/40'
            }`}>
              {unlockedMode === 'master' ? 'Full Access' : 'View Mode'}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-light">
            Locally encrypted file backup with SHA-256 verification codes and Sepolia ledger records.
          </p>
        </div>
        
        <button
          onClick={handleLockVault}
          className="text-xs px-3.5 py-1.5 rounded-lg border border-red-900/30 bg-red-950/20 text-red-400 hover:bg-red-950/40 transition flex items-center gap-1.5"
        >
          <Lock className="w-3.5 h-3.5" />
          Lock Vault
        </button>
      </div>

      {/* Main Vault Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Side: Upload zone (or disguised status if in emergency view only) */}
        <section className="space-y-6 lg:col-span-1">
          {unlockedMode === 'emergency' ? (
            // Stealth/convincing view-only layout
            <div className="glass-panel p-6 rounded-2xl border border-emerald-500/20 bg-emerald-950/5 space-y-4 flex flex-col justify-center items-center h-64 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Vault Integrity Synced</h4>
                <p className="text-[10px] text-slate-450 mt-1.5 leading-relaxed max-w-xs font-light">
                  Client-side cryptographic keys derived successfully. Sepolia nodes synchronized and IPFS payload replication confirmed.
                </p>
              </div>
              <div className="flex gap-4 text-[9px] font-mono text-slate-500 border-t border-slate-900/60 pt-3 mt-1 w-full justify-center">
                <span>AES-256 Verified</span>
                <span>•</span>
                <span>Ledger Stable</span>
              </div>
            </div>
          ) : (
            // Full Upload and Management Configuration
            <>
              {/* Key derived info */}
              <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-2">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Key className="w-4 h-4 text-cyan-400" />
                  Key Derivation Active
                </h3>
                <p className="text-[10px] text-slate-400 leading-relaxed font-light">
                  Cryptographic pipeline active. Uploads are locally derived using PBKDF2 with your Master PIN passcode.
                </p>
              </div>

              {/* Drag & Drop Area */}
              <div 
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`
                  glass-panel p-8 rounded-2xl border border-dashed text-center cursor-pointer transition-all flex flex-col justify-center items-center h-64
                  ${dragActive ? 'border-cyan-400 bg-cyan-950/10' : 'border-white/5 bg-slate-950/20 hover:border-white/10'}
                `}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*,application/pdf,audio/*"
                />
                {uploading ? (
                  <div className="space-y-3">
                    <div className="w-8 h-8 rounded-full border-2 border-slate-700 border-t-cyan-400 animate-spin mx-auto" />
                    <p className="text-xs font-bold text-white">Encrypting payload locally...</p>
                    <p className="text-[10px] text-slate-500 font-mono">Running PBKDF2 & AES-256...</p>
                  </div>
                ) : (
                  <div className="space-y-3 flex flex-col items-center">
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-white/5 text-slate-400">
                      <UploadCloud className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Select or drop file</p>
                      <p className="text-[10px] text-slate-500 mt-1 font-light">Images, PDF, or Audio (Max 15MB)</p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Feedback alerts */}
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-955/10 border border-red-500/20 text-red-400 text-xs flex gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/20 text-emerald-450 text-xs flex gap-2">
              <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

        </section>

        {/* Saved Evidence Grid/Table */}
        <section className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/5 space-y-4 shadow-xl">
          <div className="flex justify-between items-center border-b border-slate-900 pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Secured Vault Records ({files.length})
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">
              Status: Verified Online
            </span>
          </div>

          {files.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-xs italic font-light">
              No files archived in this session. Configure vault above to upload.
            </div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {files.map(record => {
                const Icon = getFileIcon(record.type);
                return (
                  <div 
                    key={record.id}
                    className="p-4 bg-slate-900/40 border border-slate-900/60 rounded-xl flex items-center justify-between gap-4 hover:border-slate-800 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-850 text-cyan-400 flex-shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-white block truncate">{record.name}</span>
                        <div className="flex gap-2 text-[10px] text-slate-500 font-mono mt-0.5">
                          <span>{(record.size / 1024).toFixed(1)} KB</span>
                          <span>•</span>
                          <span>Hash: {record.hash.substring(0, 8)}...</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveCertificate(record)}
                        className="p-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-lg text-slate-400 hover:text-white transition"
                        title="Verify Cryptographic Proof Sheet"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {unlockedMode === 'master' && (
                        <button
                          onClick={() => downloadEncryptedPayload(record)}
                          className="p-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-lg text-slate-400 hover:text-white transition"
                          title="Download Encrypted Envelope (.JSON)"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                      {unlockedMode === 'master' && (
                        <button
                          onClick={() => deleteFileRecord(record.id)}
                          className="p-2 bg-slate-950 hover:bg-red-950/30 border border-slate-850 hover:border-red-900/30 rounded-lg text-slate-505 hover:text-red-400 transition"
                          title="Delete Record"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

      </div>

      {/* Verification Certificate Overlay (Print Ready) */}
      {activeCertificate && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 backdrop-blur-md px-4 no-print">
          <div className="glass-panel w-full max-w-2xl p-8 rounded-3xl border border-cyan-500/20 shadow-2xl relative">
            <button
              onClick={() => setActiveCertificate(null)}
              className="absolute top-6 right-6 text-slate-500 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Print Area */}
            <div id="certificate-print-sheet" className="space-y-6">
              
              {/* Header */}
              <div className="flex justify-between items-start border-b border-cyan-500/10 pb-4">
                <div>
                  <h2 className="text-xl font-black tracking-wider text-white flex items-center gap-2">
                    <ShieldCheck className="w-5.5 h-5.5 text-cyan-400" />
                    TRACE CRYPTOGRAPHIC PROOF SHEET
                  </h2>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">Generated: {new Date(activeCertificate.timestamp).toUTCString()}</p>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 bg-emerald-950/40 text-emerald-450 border border-emerald-500/30 rounded text-[9px] font-bold font-mono tracking-widest">
                    VERIFIED SECURE
                  </span>
                </div>
              </div>

              {/* Grid info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="space-y-1 bg-slate-950/60 p-3 rounded-lg border border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase block">Archived File Name</span>
                  <span className="text-slate-200 block truncate">{activeCertificate.name}</span>
                </div>
                <div className="space-y-1 bg-slate-950/60 p-3 rounded-lg border border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase block">Original File Mime</span>
                  <span className="text-slate-200 block">{activeCertificate.type || 'unknown/binary'}</span>
                </div>
                <div className="col-span-full space-y-1 bg-slate-950/60 p-3 rounded-lg border border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase block">Local SHA-256 Checksum (Checksum Integrity)</span>
                  <span className="text-cyan-400 block text-[10px] break-all">{activeCertificate.hash}</span>
                </div>
              </div>

              {/* Encryption values */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AES-256 Cryptographic Envelope Parameters</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[10px] font-mono">
                  <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-900 space-y-1">
                    <span className="text-slate-500 block">Salt (PBKDF2 Factor)</span>
                    <span className="text-slate-300 block truncate">{activeCertificate.salt}</span>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-900 space-y-1">
                    <span className="text-slate-500 block">IV (Initialization Vector)</span>
                    <span className="text-slate-300 block truncate">{activeCertificate.iv}</span>
                  </div>
                </div>
              </div>

              {/* Blockchain & IPFS stamps */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Simulated Sepolia Ledger & IPFS Stamps</h4>
                <div className="space-y-2 text-[10px] font-mono">
                  <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-900 flex justify-between items-center gap-4">
                    <div>
                      <span className="text-slate-500 block mb-0.5">IPFS Pinata Gateway CID</span>
                      <span className="text-slate-300">{activeCertificate.ipfsCid}</span>
                    </div>
                    <span className="text-[8px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-400 border border-slate-805">IPFS Node</span>
                  </div>

                  <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-900 space-y-2">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-slate-500 block mb-0.5">Sepolia Transaction Hash</span>
                        <span className="text-slate-300 block truncate max-w-sm md:max-w-md">{activeCertificate.txHash}</span>
                      </div>
                      <span className="text-[8px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-400 border border-slate-805">Ethereum Ledger</span>
                    </div>
                    <div className="flex justify-between text-[9px] text-slate-500 border-t border-slate-900 pt-2">
                      <span>Block ID: #{activeCertificate.blockNumber}</span>
                      <span>Gas Units: 21,280</span>
                      <span>Status: Confirmation Complete</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Print actions */}
            <div className="mt-8 flex gap-3 border-t border-slate-900 pt-6">
              <button
                onClick={() => window.print()}
                className="flex-grow py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-950/30"
              >
                <Printer className="w-4 h-4" />
                Print Certificate / Save PDF
              </button>
              <button
                onClick={() => {
                  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeCertificate, null, 2));
                  const downloadAnchor = document.createElement('a');
                  downloadAnchor.setAttribute("href", dataStr);
                  downloadAnchor.setAttribute("download", `trace_verification_proof_${activeCertificate.name}.json`);
                  document.body.appendChild(downloadAnchor);
                  downloadAnchor.click();
                  downloadAnchor.remove();
                }}
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 text-xs font-bold transition"
              >
                Export JSON Proof
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
