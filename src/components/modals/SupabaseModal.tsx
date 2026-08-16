<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
import { X, Database, Check, ShieldAlert, Key, Link2, Trash2, RefreshCw } from 'lucide-react';
import {
  getSupabaseCredentials,
  saveSupabaseCredentials,
  clearSupabaseCredentials,
  isSupabaseConfigured,
  testSupabaseConnection,
} from '../../lib/supabase';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCredentialsSaved?: () => void;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({
  isOpen,
  onClose,
  onCredentialsSaved,
}) => {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  // Sync state whenever modal opens
  useEffect(() => {
    if (isOpen) {
      const currentCreds = getSupabaseCredentials();
      setUrl(currentCreds.url || '');
      setAnonKey(currentCreds.anonKey || '');
      setIsCustom(currentCreds.isCustom);
      setStatusMsg(null);
      setIsTesting(false);
    }
  }, [isOpen]);

  // Handle body scroll locking safely
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isConfigured = isSupabaseConfigured();

  const handleSave = async () => {
    const cleanUrl = url.trim();
    const cleanKey = anonKey.trim();

    if (!cleanUrl || !cleanKey) {
      setStatusMsg({ type: 'error', text: 'Please fill in both Supabase Project URL and Anon API Key.' });
      return;
    }

    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      setStatusMsg({ type: 'error', text: 'Project URL must start with https://' });
      return;
    }

    setIsTesting(true);
    setStatusMsg({ type: 'info', text: 'Testing Supabase cloud connection...' });

    try {
      const result = await testSupabaseConnection(cleanUrl, cleanKey);
      if (result.success) {
        saveSupabaseCredentials(cleanUrl, cleanKey);
        setIsCustom(true);
        setStatusMsg({
          type: 'success',
          text: result.message || 'Connected to Supabase cloud database successfully!',
        });
        if (onCredentialsSaved) {
          onCredentialsSaved();
        }
      } else {
        setStatusMsg({
          type: 'error',
          text: `Connection test failed: ${result.message}`,
        });
      }
    } catch (e: any) {
      setStatusMsg({
        type: 'error',
        text: `Connection check returned an alert: ${e?.message || 'Check URL / Key permissions.'}`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleClear = () => {
    clearSupabaseCredentials();
    const current = getSupabaseCredentials();
    setUrl(current.url);
    setAnonKey(current.anonKey);
    setIsCustom(false);
    setStatusMsg({ type: 'info', text: 'Custom credentials cleared. Reverted to default sandbox.' });
    if (onCredentialsSaved) {
      onCredentialsSaved();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-850 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display uppercase tracking-wider text-white">
                Supabase Cloud Database
              </h2>
              <p className="text-[11px] text-neutral-400">
                Connect your live Supabase database & storage
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Connection Status Badge */}
        <div
          className={`p-3 rounded-xl border flex items-center justify-between text-xs font-mono ${
            isConfigured
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-neutral-900 border-neutral-850 text-neutral-400'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-neutral-600'
              }`}
            />
            <span>Status: {isConfigured ? 'Connected to Supabase' : 'Local Storage Mode'}</span>
          </div>
          {isCustom && (
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-md font-bold">
              Custom Key
            </span>
          )}
        </div>

        {/* Inputs */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Supabase Project URL</span>
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-project-id.supabase.co"
              className="w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 text-white text-xs px-3 py-2.5 rounded-xl outline-none transition-all placeholder:text-neutral-600 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-emerald-400" />
              <span>Supabase Anon API Key</span>
            </label>
            <textarea
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              rows={3}
              className="w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 text-white text-xs p-3 rounded-xl outline-none transition-all placeholder:text-neutral-600 font-mono resize-none leading-relaxed"
            />
          </div>
        </div>

        {/* Status Message */}
        {statusMsg && (
          <div
            className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2 ${
              statusMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : statusMsg.type === 'error'
                ? 'bg-red-500/10 border-red-500/30 text-red-300'
                : 'bg-blue-500/10 border-blue-500/30 text-blue-300'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 stroke-[2.5]" />
            ) : statusMsg.type === 'error' ? (
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5 stroke-[2.5]" />
            ) : (
              <RefreshCw className="w-4 h-4 text-blue-400 shrink-0 mt-0.5 animate-spin" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2 border-t border-neutral-850">
          {isCustom && (
            <button
              type="button"
              onClick={handleClear}
              className="py-2.5 px-3 rounded-xl border border-neutral-800 bg-neutral-900 hover:bg-neutral-850 text-neutral-400 hover:text-red-400 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              title="Clear custom credentials"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={isTesting}
            className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-display uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 disabled:opacity-50"
          >
            {isTesting ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4 stroke-[3]" />
            )}
            <span>{isTesting ? 'Testing Connection...' : 'Save & Connect'}</span>
          </button>
        </div>
      </div>
    </div>
  );
=======
import React, { useState, useEffect } from 'react';
import { X, Database, Check, ShieldAlert, Key, Link2, Trash2, RefreshCw } from 'lucide-react';
import {
  getSupabaseCredentials,
  saveSupabaseCredentials,
  clearSupabaseCredentials,
  isSupabaseConfigured,
  testSupabaseConnection,
} from '../../lib/supabase';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCredentialsSaved?: () => void;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({
  isOpen,
  onClose,
  onCredentialsSaved,
}) => {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  // Sync state whenever modal opens
  useEffect(() => {
    if (isOpen) {
      const currentCreds = getSupabaseCredentials();
      setUrl(currentCreds.url || '');
      setAnonKey(currentCreds.anonKey || '');
      setIsCustom(currentCreds.isCustom);
      setStatusMsg(null);
      setIsTesting(false);
    }
  }, [isOpen]);

  // Handle body scroll locking safely
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isConfigured = isSupabaseConfigured();

  const handleSave = async () => {
    const cleanUrl = url.trim();
    const cleanKey = anonKey.trim();

    if (!cleanUrl || !cleanKey) {
      setStatusMsg({ type: 'error', text: 'Please fill in both Supabase Project URL and Anon API Key.' });
      return;
    }

    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      setStatusMsg({ type: 'error', text: 'Project URL must start with https://' });
      return;
    }

    setIsTesting(true);
    setStatusMsg({ type: 'info', text: 'Testing Supabase cloud connection...' });

    try {
      const result = await testSupabaseConnection(cleanUrl, cleanKey);
      if (result.success) {
        saveSupabaseCredentials(cleanUrl, cleanKey);
        setIsCustom(true);
        setStatusMsg({
          type: 'success',
          text: result.message || 'Connected to Supabase cloud database successfully!',
        });
        if (onCredentialsSaved) {
          onCredentialsSaved();
        }
      } else {
        setStatusMsg({
          type: 'error',
          text: `Connection test failed: ${result.message}`,
        });
      }
    } catch (e: any) {
      setStatusMsg({
        type: 'error',
        text: `Connection check returned an alert: ${e?.message || 'Check URL / Key permissions.'}`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleClear = () => {
    clearSupabaseCredentials();
    const current = getSupabaseCredentials();
    setUrl(current.url);
    setAnonKey(current.anonKey);
    setIsCustom(false);
    setStatusMsg({ type: 'info', text: 'Custom credentials cleared. Reverted to default sandbox.' });
    if (onCredentialsSaved) {
      onCredentialsSaved();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-850 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display uppercase tracking-wider text-white">
                Supabase Cloud Database
              </h2>
              <p className="text-[11px] text-neutral-400">
                Connect your live Supabase database & storage
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Connection Status Badge */}
        <div
          className={`p-3 rounded-xl border flex items-center justify-between text-xs font-mono ${
            isConfigured
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-neutral-900 border-neutral-850 text-neutral-400'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-neutral-600'
              }`}
            />
            <span>Status: {isConfigured ? 'Connected to Supabase' : 'Local Storage Mode'}</span>
          </div>
          {isCustom && (
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-md font-bold">
              Custom Key
            </span>
          )}
        </div>

        {/* Inputs */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Supabase Project URL</span>
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-project-id.supabase.co"
              className="w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 text-white text-xs px-3 py-2.5 rounded-xl outline-none transition-all placeholder:text-neutral-600 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-emerald-400" />
              <span>Supabase Anon API Key</span>
            </label>
            <textarea
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              rows={3}
              className="w-full bg-neutral-900 border border-neutral-800 focus:border-emerald-500 text-white text-xs p-3 rounded-xl outline-none transition-all placeholder:text-neutral-600 font-mono resize-none leading-relaxed"
            />
          </div>
        </div>

        {/* Status Message */}
        {statusMsg && (
          <div
            className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2 ${
              statusMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : statusMsg.type === 'error'
                ? 'bg-red-500/10 border-red-500/30 text-red-300'
                : 'bg-blue-500/10 border-blue-500/30 text-blue-300'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 stroke-[2.5]" />
            ) : statusMsg.type === 'error' ? (
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5 stroke-[2.5]" />
            ) : (
              <RefreshCw className="w-4 h-4 text-blue-400 shrink-0 mt-0.5 animate-spin" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2 border-t border-neutral-850">
          {isCustom && (
            <button
              type="button"
              onClick={handleClear}
              className="py-2.5 px-3 rounded-xl border border-neutral-800 bg-neutral-900 hover:bg-neutral-850 text-neutral-400 hover:text-red-400 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              title="Clear custom credentials"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={isTesting}
            className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-display uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 disabled:opacity-50"
          >
            {isTesting ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4 stroke-[3]" />
            )}
            <span>{isTesting ? 'Testing Connection...' : 'Save & Connect'}</span>
          </button>
        </div>
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};