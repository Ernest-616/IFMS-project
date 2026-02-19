
import React, { useState } from 'react';
import { User as UserIcon, Bell, Shield, Lock, Globe, Save, Check, RefreshCw } from 'lucide-react';
import { User } from '../types';

interface SettingsProps {
  user: User;
}

const Settings: React.FC<SettingsProps> = ({ user }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    notifs: true,
    reminders: true
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    setLoading(true);
    const updatedUser = { ...user, name: formData.name, email: formData.email };
    
    // 1. Update session mirror
    localStorage.setItem('intel_faculty_user', JSON.stringify(updatedUser));
    
    // 2. Update global registry to ensure persistence across reloads
    const registryStr = localStorage.getItem('intel_faculty_directory');
    if (registryStr) {
      const registry = JSON.parse(registryStr);
      const updatedRegistry = registry.map((u: User) => u.id === user.id ? updatedUser : u);
      localStorage.setItem('intel_faculty_directory', JSON.stringify(updatedRegistry));
    }

    setTimeout(() => {
      setLoading(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 800);
  };

  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in duration-500 transition-colors duration-300">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Node Configuration</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage institutional profile and identity security</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-8">
            <div className="relative">
              <img 
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}&size=100`} 
                className="w-24 h-24 rounded-3xl border-4 border-white dark:border-slate-950 shadow-xl bg-slate-100 dark:bg-slate-800"
                alt="Avatar" 
              />
              <div className="absolute -bottom-2 -right-2 p-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl shadow-lg cursor-pointer hover:scale-110 transition-transform">
                <UserIcon size={14} />
              </div>
            </div>
            <div className="text-center sm:text-left">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">{user.name}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mt-1.5">{user.role.replace(/_/g, ' ')} • {user.department}</p>
              <div className="mt-5 flex flex-wrap justify-center sm:justify-start gap-3">
                <button className="px-5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-400 text-slate-700 dark:text-slate-300 font-bold text-[10px] uppercase tracking-widest rounded-xl transition-all">
                  Rotate Avatar
                </button>
                <button className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-600 font-bold text-[10px] uppercase tracking-widest rounded-xl cursor-not-allowed border border-transparent dark:border-slate-800">
                  Registry Verified
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-10">
          <section className="space-y-6">
            <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <Globe className="text-indigo-500" size={16} />
              <h4 className="font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] text-[10px]">Registry Metadata</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Identity Display Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-4 focus:ring-slate-900/5 text-sm dark:text-white transition-all" 
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Communication Endpoint</label>
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-4 focus:ring-slate-900/5 text-sm dark:text-white transition-all" 
                />
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <Bell className="text-amber-500" size={16} />
              <h4 className="font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] text-[10px]">Interchange Preferences</h4>
            </div>
            <div className="space-y-4">
              <label className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:border-slate-200 dark:hover:border-slate-700 transition-all group">
                <div className="flex-1 pr-4">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 transition-colors">Broadcast Notifications</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Receive automated institutional updates on resolution status.</p>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 transition-colors ${formData.notifs ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`} onClick={() => setFormData({...formData, notifs: !formData.notifs})}>
                   <div className={`w-4 h-4 bg-white rounded-full transition-transform ${formData.notifs ? 'translate-x-6' : 'translate-x-0'}`}></div>
                </div>
              </label>
              <label className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:border-slate-200 dark:hover:border-slate-700 transition-all group">
                <div className="flex-1 pr-4">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 transition-colors">Calendar Webhooks</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Coordinate meeting synchronizations via external providers.</p>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 transition-colors ${formData.reminders ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`} onClick={() => setFormData({...formData, reminders: !formData.reminders})}>
                   <div className={`w-4 h-4 bg-white rounded-full transition-transform ${formData.reminders ? 'translate-x-6' : 'translate-x-0'}`}></div>
                </div>
              </label>
            </div>
          </section>

          <div className="pt-6 flex justify-end">
            <button 
              onClick={handleSave}
              disabled={loading}
              className={`flex items-center space-x-2 px-10 py-4 rounded-xl font-bold transition-all shadow-xl dark:shadow-none text-[11px] uppercase tracking-widest ${
                saved 
                ? 'bg-emerald-500 text-white shadow-emerald-500/20' 
                : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-slate-900/10'
              } disabled:opacity-50 active:scale-[0.98]`}
            >
              {loading ? <RefreshCw className="animate-spin" size={16} /> : saved ? <Check size={16} /> : <Save size={16} />}
              <span>{saved ? 'Registry Updated' : 'Authorize Update'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
