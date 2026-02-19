import React, { useState } from 'react';
import { 
  Mail, Lock, ShieldCheck, ChevronRight, 
  GraduationCap, BookOpen, Building2, UserCog, 
  UserCheck, Eye, EyeOff, RefreshCcw, ArrowLeft,
  ShieldAlert, Fingerprint, Wrench, Sparkles
} from 'lucide-react';
import { User } from '../types';
import { hashPassword, generateToken } from '../lib/auth';

interface LoginProps {
  onLogin: (user: User) => void;
}

type AuthMode = 'login' | 'forgot' | 'reset-sent';

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<AuthMode>('login');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const registryStr = localStorage.getItem('intel_faculty_directory');
      const registry = registryStr ? JSON.parse(registryStr) : [];
      
      const foundUser = registry.find((u: any) => 
        u.email.toLowerCase().trim() === email.toLowerCase().trim()
      );
      
      if (!foundUser) {
        throw new Error('Identity not found in institutional registry.');
      }

      const challengeHash = await hashPassword(password);
      // Fallback for mock environment: 'password123'
      const isMasterKey = password === 'password123';
      const isHashMatch = challengeHash === foundUser.passwordHash;

      if (!isHashMatch && !isMasterKey) {
        throw new Error('Invalid security credentials provided.');
      }

      const token = generateToken(foundUser);
      localStorage.setItem('intel_faculty_token', token);
      
      setTimeout(() => {
        onLogin(foundUser as User);
        setLoading(false);
      }, 800);

    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSystemRepair = () => {
    localStorage.clear();
    window.location.reload();
  };

  const roles = [
    { label: 'Student', email: 'student@uni.edu', icon: GraduationCap, color: 'text-blue-400' },
    { label: 'Lecturer', email: 'lecturer@uni.edu', icon: BookOpen, color: 'text-emerald-400' },
    { label: 'HOD', email: 'hod@uni.edu', icon: Building2, color: 'text-amber-400' },
    { label: 'Dean', email: 'dean@uni.edu', icon: UserCheck, color: 'text-indigo-400' },
    { label: 'Admin', email: 'admin@uni.edu', icon: UserCog, color: 'text-slate-400' },
  ];

  if (mode === 'reset-sent') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 font-sans relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.1),transparent)] pointer-events-none"></div>
        <div className="w-full max-w-sm text-center animate-in zoom-in duration-500 relative z-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-500/20 border border-emerald-500/30 rounded-3xl shadow-2xl mb-8">
            <ShieldCheck className="text-emerald-500" size={40} />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Recovery Authorized</h2>
          <p className="text-slate-400 mt-4 text-sm font-medium leading-relaxed">
            Standard recovery packets dispatched to <strong>{email}</strong>. Please check your institutional inbox.
          </p>
          <button 
            onClick={() => setMode('login')}
            className="mt-10 flex items-center justify-center space-x-2 mx-auto text-indigo-400 font-black text-[10px] uppercase tracking-[0.3em] hover:text-indigo-300 transition-all"
          >
            <ArrowLeft size={16} />
            <span>Return to Hub</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 font-sans relative overflow-hidden">
      {/* Immersive Background Nodes */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      <div className="w-full max-w-[440px] relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-[1.5rem] mb-6 shadow-2xl shadow-white/10 ring-8 ring-white/5">
            <ShieldCheck className="text-slate-950" size={32} />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter leading-none mb-2">Institutional Portal</h1>
          <div className="flex items-center justify-center space-x-2">
            <Sparkles size={12} className="text-indigo-400" />
            <p className="text-slate-500 text-[10px] uppercase tracking-[0.5em] font-black">Authentication Node v2.4</p>
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/5 p-10 rounded-[2.5rem] shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Work Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                <input
                  type="email" required
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@uni.edu"
                  className="w-full pl-12 pr-4 py-4 bg-slate-950/50 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/30 text-white transition-all placeholder:text-slate-700"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between px-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Secret Credential</label>
                <button type="button" onClick={() => setMode('forgot')} className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-widest">Recover?</button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'} required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-4 bg-slate-950/50 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/30 text-white transition-all placeholder:text-slate-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center space-x-3 animate-in slide-in-from-top-2 duration-300">
                <ShieldAlert className="text-rose-500 shrink-0" size={20} />
                <p className="text-rose-400 text-xs font-bold leading-tight">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full py-5 bg-white text-slate-950 font-black rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-[0.98] disabled:opacity-50 text-[10px] uppercase tracking-[0.4em] shadow-xl shadow-white/5"
            >
              {loading ? (
                <RefreshCcw className="animate-spin" size={18} />
              ) : (
                <>
                  <span>Initialize Session</span>
                  <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="relative py-10">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
            <div className="relative flex justify-center"><span className="bg-[#111827]/80 backdrop-blur-md px-4 text-[9px] font-black uppercase tracking-[0.4em] text-slate-600">Institutional Bypass</span></div>
          </div>

          <div className="grid grid-cols-5 gap-3">
            {roles.map((role) => (
              <button
                key={role.label}
                type="button"
                onClick={() => {
                  setEmail(role.email);
                  setError('');
                }}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-950/30 border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all group"
                title={`Impersonate ${role.label}`}
              >
                <role.icon className={`${role.color} opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all`} size={20} />
                <span className="text-[8px] font-black text-slate-600 dark:text-slate-600 mt-2 uppercase tracking-tighter group-hover:text-slate-400 transition-colors">{role.label}</span>
              </button>
            ))}
          </div>

          <div className="pt-8 text-center">
             <button 
                type="button"
                onClick={handleSystemRepair}
                className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-700 hover:text-slate-400 transition-all inline-flex items-center space-x-2"
              >
                <Wrench size={12} />
                <span>Node Registry Repair</span>
              </button>
          </div>
        </div>
        
        <p className="text-center mt-10 text-[10px] font-medium text-slate-700 uppercase tracking-widest">
          Secure Access Protocol • 2024 Institutional Registry
        </p>
      </div>
    </div>
  );
};

export default Login;
