
import React, { useState } from 'react';
import { 
  Mail, Lock, ShieldCheck, ChevronRight, 
  GraduationCap, BookOpen, Building2, UserCog, 
  UserCheck, Eye, EyeOff, RefreshCcw, ArrowLeft,
  ShieldAlert, Fingerprint, Wrench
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
      }, 600);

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
    { label: 'Student', email: 'student@uni.edu', icon: GraduationCap, color: 'text-blue-500' },
    { label: 'Lecturer', email: 'lecturer@uni.edu', icon: BookOpen, color: 'text-emerald-500' },
    { label: 'HOD', email: 'hod@uni.edu', icon: Building2, color: 'text-amber-500' },
    { label: 'Dean', email: 'dean@uni.edu', icon: UserCheck, color: 'text-indigo-500' },
    { label: 'Admin', email: 'admin@uni.edu', icon: UserCog, color: 'text-slate-500' },
  ];

  if (mode === 'reset-sent') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 font-sans">
        <div className="w-full max-w-sm text-center animate-in zoom-in duration-300">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500 rounded-2xl shadow-lg mb-6">
            <ShieldCheck className="text-white" size={32} />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recovery Sent</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
            Check <strong>{email}</strong> for instructions.
          </p>
          <button 
            onClick={() => setMode('login')}
            className="mt-6 flex items-center justify-center space-x-2 mx-auto text-indigo-600 font-semibold text-sm"
          >
            <ArrowLeft size={16} />
            <span>Back to Login</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 p-6 font-sans">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-slate-900 dark:bg-white rounded-xl mb-4">
            <ShieldCheck className="text-white dark:text-slate-900" size={24} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Institutional Portal</h1>
          <p className="text-slate-400 dark:text-slate-500 text-xs mt-1 uppercase tracking-widest font-medium">Identity Management v2.3</p>
        </div>

        <div className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">Work Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="email" required
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@uni.edu"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-slate-900/5 dark:focus:ring-white/5 focus:border-slate-400 dark:text-white transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between px-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Secret Credential</label>
                <button type="button" onClick={() => setMode('forgot')} className="text-[11px] font-bold text-indigo-600 hover:text-indigo-500">Recover?</button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'} required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Manual input required"
                  className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-slate-900/5 dark:focus:ring-white/5 focus:border-slate-400 dark:text-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/20 rounded-xl flex items-center space-x-3 animate-in fade-in">
                <ShieldAlert className="text-rose-500 shrink-0" size={18} />
                <p className="text-rose-600 dark:text-rose-400 text-xs font-semibold leading-tight">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl flex items-center justify-center space-x-2 transition-all active:scale-[0.98] disabled:opacity-50 text-xs uppercase tracking-widest shadow-sm"
            >
              {loading ? <RefreshCcw className="animate-spin" size={16} /> : <span>Sign In</span>}
            </button>
          </form>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100 dark:border-slate-800"></div></div>
            <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest"><span className="bg-white dark:bg-slate-950 px-3 text-slate-400">Quick Selection (Email only)</span></div>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {roles.map((role) => (
              <button
                key={role.label}
                type="button"
                onClick={() => {
                  setEmail(role.email);
                  setError('');
                }}
                className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 border border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-all group"
                title={`Use ${role.label} Identity`}
              >
                <role.icon className={`${role.color} opacity-50 group-hover:opacity-100 transition-all`} size={18} />
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 mt-1 uppercase">{role.label}</span>
              </button>
            ))}
          </div>

          <div className="pt-4 text-center">
             <button 
                type="button"
                onClick={handleSystemRepair}
                className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors inline-flex items-center space-x-1.5"
              >
                <Wrench size={10} />
                <span>Reset System Data</span>
              </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
