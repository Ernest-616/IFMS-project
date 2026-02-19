
import React, { useState } from 'react';
// Added BookOpen to the lucide-react imports
import { User as UserIcon, Bell, Shield, Lock, Globe, Save, Check, RefreshCw, BadgeCheck, Fingerprint, Mail, Building, Zap, Monitor, ShieldCheck, Activity, BookOpen } from 'lucide-react';
import { User } from '../types';

interface SettingsProps {
  user: User;
}

const Settings: React.FC<SettingsProps> = ({ user }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    notifs: true,
    reminders: true,
    bio: "Institutional professional and academic node contributor."
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    setLoading(true);
    const updatedUser = { ...user, name: formData.name, email: formData.email };
    
    // Update both individual user and directory
    localStorage.setItem('intel_faculty_user', JSON.stringify(updatedUser));
    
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
      // Force a soft refresh of components that rely on user data would ideally happen via a global state or parent update
    }, 800);
  };

  return (
    <div className="max-w-5xl space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] mb-2">
            <Monitor size={12} className="text-indigo-500" />
            <span>Identity Workspace</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Node Management</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">Configure your institutional profile and secure endpoint credentials.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 p-10 shadow-sm flex flex-col items-center text-center group">
            <div className="relative">
              <img 
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}&size=120`} 
                className="w-32 h-32 rounded-[2.5rem] border-4 border-white dark:border-slate-800 shadow-2xl bg-slate-100 dark:bg-slate-800 transition-transform group-hover:scale-105 duration-500"
                alt="Profile" 
              />
              <div className="absolute -bottom-2 -right-2 p-3 bg-indigo-600 text-white rounded-2xl shadow-xl border-4 border-white dark:border-slate-900">
                <BadgeCheck size={18} />
              </div>
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mt-8">{user.name}</h3>
            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-2">{user.role.replace(/_/g, ' ')}</p>
            
            <div className="w-full h-px bg-slate-100 dark:bg-slate-800 my-8"></div>
            
            <div className="w-full space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-black uppercase tracking-widest text-[9px]">Branch</span>
                <span className="text-slate-700 dark:text-slate-300 font-bold text-xs">{user.department}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-black uppercase tracking-widest text-[9px]">Node ID</span>
                <span className="text-slate-700 dark:text-slate-300 font-bold text-xs tabular-nums">#{user.id.toUpperCase()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-black uppercase tracking-widest text-[9px]">Session Status</span>
                <span className="text-emerald-500 font-black uppercase tracking-widest text-[9px] flex items-center">
                  <Activity size={10} className="mr-2" /> VERIFIED
                </span>
              </div>
            </div>
            
            <button className="w-full py-4 mt-10 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-200 dark:shadow-none transition-all active:scale-95">
              Sync Biometrics
            </button>
          </div>
          
          <div className="bg-indigo-600 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
            <div className="relative z-10">
              <h3 className="text-lg font-black mb-4 flex items-center"><ShieldCheck size={20} className="mr-3 text-indigo-200" /> Institutional Clearance</h3>
              <p className="text-xs text-indigo-100 leading-relaxed font-medium mb-6">Your identity node has Level 4 clearance for departmental registries and strategic directives.</p>
              <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-indigo-200">
                 <Fingerprint size={14} className="animate-pulse" />
                 <span>Last verified: 12h ago</span>
              </div>
            </div>
            <Zap className="absolute -bottom-10 -right-10 w-40 h-40 text-white/5 -rotate-12 group-hover:scale-110 transition-transform duration-700" />
          </div>
        </div>

        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
              <h4 className="font-black text-slate-400 uppercase tracking-[0.3em] text-[10px]">Registry Profile Details</h4>
              <Shield size={16} className="text-slate-300" />
            </div>
            
            <div className="p-10 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center">
                    <UserIcon size={12} className="mr-2" /> Formal Identity
                  </label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-indigo-500/5 text-sm font-bold dark:text-white transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center">
                    <Mail size={12} className="mr-2" /> Registry Endpoint
                  </label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-indigo-500/5 text-sm font-bold dark:text-white transition-all" 
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center">
                  <BookOpen size={12} className="mr-2" /> Institutional Bio
                </label>
                <textarea 
                  rows={4}
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-indigo-500/5 text-sm font-bold dark:text-white transition-all resize-none"
                />
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-8">
                <h4 className="font-black text-slate-400 uppercase tracking-[0.3em] text-[10px] flex items-center">
                   <Bell size={16} className="mr-3 text-amber-500" /> Interface Protocols
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div 
                    onClick={() => setFormData({...formData, notifs: !formData.notifs})}
                    className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800/30 rounded-[2rem] border border-slate-100 dark:border-slate-800 cursor-pointer group transition-all hover:bg-white dark:hover:bg-slate-800 shadow-sm"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">Broadcast Node</p>
                      <p className="text-[10px] text-slate-500 font-medium mt-1">Accept institutional directives.</p>
                    </div>
                    <div className={`w-12 h-6 rounded-full p-1 transition-colors ${formData.notifs ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
                       <div className={`w-4 h-4 bg-white rounded-full transition-transform ${formData.notifs ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                  </div>
                  <div 
                    onClick={() => setFormData({...formData, reminders: !formData.reminders})}
                    className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800/30 rounded-[2rem] border border-slate-100 dark:border-slate-800 cursor-pointer group transition-all hover:bg-white dark:hover:bg-slate-800 shadow-sm"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">Temporal Sync</p>
                      <p className="text-[10px] text-slate-500 font-medium mt-1">Enable consultation reminders.</p>
                    </div>
                    <div className={`w-12 h-6 rounded-full p-1 transition-colors ${formData.reminders ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
                       <div className={`w-4 h-4 bg-white rounded-full transition-transform ${formData.reminders ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-10 flex justify-end">
                <button 
                  onClick={handleSave}
                  disabled={loading}
                  className={`flex items-center space-x-3 px-12 py-5 rounded-2xl font-black transition-all shadow-2xl text-[11px] uppercase tracking-widest ${
                    saved 
                    ? 'bg-emerald-500 text-white shadow-emerald-500/20' 
                    : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-slate-900/10'
                  } disabled:opacity-50 active:scale-[0.98]`}
                >
                  {loading ? <RefreshCw className="animate-spin" size={16} /> : saved ? <Check size={18} /> : <Save size={18} />}
                  <span>{saved ? 'Registry Updated' : 'Commit Changes'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
