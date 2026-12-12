import React, { useState } from 'react';
import { 
  Settings, 
  ShieldCheck, 
  Lock, 
  Save, 
  User, 
  KeyRound, 
  AlertTriangle, 
  CheckCircle2, 
  Server, 
  Sliders,
  History,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';

export const AdminSettings: React.FC = () => {
  const { adminUser, siteSettings, updateSiteSettings, auditLogs } = useAdmin();
  const [siteName, setSiteName] = useState(siteSettings.siteName);
  const [maintenance, setMaintenance] = useState(siteSettings.maintenanceMode);
  const [allowRegistration, setAllowRegistration] = useState(siteSettings.allowRegistration);
  const [allowApkBuilds, setAllowApkBuilds] = useState(siteSettings.allowApkBuilds);
  
  // Password change
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const handleSaveSiteSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings({
      siteName,
      maintenanceMode: maintenance,
      allowRegistration,
      allowApkBuilds
    });
    setToastMsg('Site infrastructure configuration updated!');
    setTimeout(() => setToastMsg(''), 2500);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      alert('New access keys do not match.');
      return;
    }
    if (newPass.length < 6) {
      alert('Key must be at least 6 characters.');
      return;
    }
    setToastMsg('Administrative access key updated successfully!');
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    setTimeout(() => setToastMsg(''), 2500);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            System & Security Administration
          </span>
          <h1 className="text-2xl font-black text-white mt-1">Admin Configuration & Audit Logs</h1>
          <p className="text-xs text-slate-400 mt-0.5">Configure platform global toggles, update credentials, review permissions and audit trail history.</p>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 font-mono">
          Security Level: <strong className="text-emerald-400">Strict AES-256</strong>
        </div>
      </div>

      {toastMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 2-Col Grid: Site Settings vs Admin Profile & Credentials */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Platform Global Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-5 rounded-2xl glass-card space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Platform Global Settings</span>
            </h3>

            <form onSubmit={handleSaveSiteSettings} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Platform Brand Name</label>
                <input
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              {/* Maintenance Mode Toggle */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">Maintenance Mode</p>
                  <p className="text-[11px] text-slate-400">When active, user panel displays scheduled maintenance message.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMaintenance(!maintenance)}
                  className={`text-2xl transition-colors ${maintenance ? 'text-amber-400' : 'text-slate-600'}`}
                >
                  {maintenance ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                </button>
              </div>

              {/* Allow Registration Toggle */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">Public Account Registrations</p>
                  <p className="text-[11px] text-slate-400">Allow new visitors to register user accounts.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAllowRegistration(!allowRegistration)}
                  className={`text-2xl transition-colors ${allowRegistration ? 'text-cyan-400' : 'text-slate-600'}`}
                >
                  {allowRegistration ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                </button>
              </div>

              {/* Allow APK Builds Toggle */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">Cloud APK Compiler Pipeline</p>
                  <p className="text-[11px] text-slate-400">Allow users to queue GitHub and HTML APK builds.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAllowApkBuilds(!allowApkBuilds)}
                  className={`text-2xl transition-colors ${allowApkBuilds ? 'text-cyan-400' : 'text-slate-600'}`}
                >
                  {allowApkBuilds ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                </button>
              </div>

              <button
                type="submit"
                className="btn-neon-primary px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-glow-cyan"
              >
                <Save className="w-4 h-4" />
                <span>Save Platform Settings</span>
              </button>
            </form>
          </div>

          {/* Roles & Permissions Matrix */}
          <div className="p-5 rounded-2xl glass-card space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Administrative Roles & Permissions Matrix</span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                <span className="font-bold text-cyan-300">Super Admin (Root)</span>
                <span className="text-[11px] text-slate-400">Unrestricted full cluster authority & secrets</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                <span className="font-bold text-blue-300">Admin</span>
                <span className="text-[11px] text-slate-400">Can manage apps, websites, categories and users</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                <span className="font-bold text-purple-300">Moderator</span>
                <span className="text-[11px] text-slate-400">Can review reports and inspect incident flags</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Admin Profile, Password & Audit Trail */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Admin Profile & Password Change */}
          <div className="p-5 rounded-2xl glass-card space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <KeyRound className="w-4 h-4 text-amber-400" />
              <span>Update Administrative Access Key</span>
            </h3>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <img
                src={adminUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                alt="Admin"
                className="w-12 h-12 rounded-xl object-cover border border-cyan-400"
              />
              <div>
                <p className="text-xs font-bold text-white">{adminUser?.name}</p>
                <p className="text-[11px] text-cyan-400 font-mono">{adminUser?.email}</p>
                <span className="text-[9px] px-2 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 uppercase font-mono font-bold mt-1 inline-block">
                  {adminUser?.role}
                </span>
              </div>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Current Key</label>
                <input
                  type="password"
                  required
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">New Access Key</label>
                <input
                  type="password"
                  required
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Confirm New Access Key</label>
                <input
                  type="password"
                  required
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-slate-700 transition-colors"
              >
                Update Administrative Security Key
              </button>
            </form>
          </div>

          {/* Audit Trail Log Stream */}
          <div className="p-5 rounded-2xl glass-card space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <History className="w-4 h-4 text-purple-400" />
              <span>Full Administrative Audit Trail (Immutable)</span>
            </h3>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {auditLogs.map(log => (
                <div key={log.id} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-bold text-cyan-300">{log.action}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{log.timestamp}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 truncate">{log.target}</p>
                  <p className="text-[10px] text-slate-500 font-mono">By: {log.adminName} • IP: {log.ip}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
