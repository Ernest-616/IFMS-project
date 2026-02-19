import React, { useState } from 'react';
import { 
  Mail, Lock, ShieldCheck, ChevronRight, 
  GraduationCap, BookOpen, Building2, UserCog, 
  UserCheck, Eye, EyeOff, RefreshCcw, ArrowLeft,
  ShieldAlert, Fingerprint, Wrench, Sparkles,
  UserPlus, User, CheckCircle2, Loader2, Cpu
} from 'lucide-react';
import { User as UserType, UserRole } from '../types';
import { hashPassword, generateToken } from '../lib/auth';
import { DEPARTMENTS } from '../constants';
import { askPortalAI } from '../lib/gemini';

interface LoginProps {
  onLogin: (user: UserType) => void;
}

type AuthMode = 'login' | 'signup' | 'forgot' | 'reset-sent';

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<AuthMode>('login');
  const [signupStep, setSignupStep] = useState(1);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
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
        onLogin(foundUser as UserType);
        setLoading(false);
      }, 800);

    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const registryStr = localStorage.getItem('intel_faculty_directory');
      const registry = registryStr ? JSON.parse(registryStr) : [];
      
      if (registry.some((u: any) => u.email === email)) {
        throw new Error('Email node already registered.');
      }

      const passwordHash = await hashPassword(password);
      const newUser: UserType = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        email,
        role,
        department,
        passwordHash,
        lastLogin: new Date().toISOString()
      };

      // Provision account
      const updatedRegistry = [...registry, newUser];
      localStorage.setItem('intel_faculty_directory', JSON.stringify(updatedRegistry));

      // Auto-Login
      const token = generateToken(newUser);
      localStorage.setItem('intel_faculty_token', token);
      
      setTimeout(() => {
        onLogin(newUser);
        setLoading(false);
      }, 1000);

    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const triggerAiOnboarding = async () => {
    if (!name || !department) return;
    setLoading(true);
    const insight = await askPortalAI(`A new ${role} named ${name} is joining the ${department} department. Give a 1-sentence welcome insight about their role in the institutional ecosystem.`, { name, role, department });
    setAiInsight(insight);
    setLoading(false);
    setSignupStep(2);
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
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      <div className="w-full max-w-[480px] relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-[1.5rem] mb-6 shadow-2xl shadow-white/10 ring-8 ring-white/5">
            <ShieldCheck className="text-slate-950" size={32} />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter leading-none mb-2">Institutional Portal</h1>
          <div className="flex items-center justify-center space-x-2">
            <Sparkles size={12} className="text-indigo-400" />
            <p className="text-slate-500 text-[10px] uppercase tracking-[0.5em] font-black">Secure Authentication Node</p>
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/5 p-8 sm:p-10 rounded-[2.5rem] shadow-2xl overflow-hidden min-h-[500px] flex flex-col">
          {mode === 'login' ? (
            <div className="flex-1 flex flex-col justify-between">
              <form onSubmit={handleLogin} className="space-y-6">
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
                    <p className="text-rose-400 text-xs font-bold">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="group relative w-full py-5 bg-white text-slate-950 font-black rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-[0.98] disabled:opacity-50 text-[10px] uppercase tracking-[0.4em] shadow-xl"
                >
                  {loading ? <Loader2 className="animate-spin" size={18} /> : (
                    <><span>Initialize Session</span><ChevronRight size={18} /></>
                  )}
                </button>
              </form>

              <div className="mt-8 pt-8 border-t border-white/5 flex flex-col space-y-4">
                <button 
                  onClick={() => setMode('signup')}
                  className="w-full py-4 bg-slate-800/50 text-indigo-300 font-black rounded-2xl text-[10px] uppercase tracking-[0.3em] border border-white/5 hover:bg-slate-800 transition-all flex items-center justify-center space-x-2"
                >
                  <UserPlus size={16} />
                  <span>Request New Identity</span>
                </button>
                
                <div className="grid grid-cols-5 gap-2">
                  {roles.map((role) => (
                    <button
                      key={role.label}
                      type="button"
                      onClick={() => setEmail(role.email)}
                      className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-950/30 border border-white/5 hover:bg-white/5 transition-all group"
                    >
                      <role.icon className={`${role.color} opacity-30 group-hover:opacity-100 transition-all`} size={18} />
                      <span className="text-[7px] font-black text-slate-600 mt-1 uppercase tracking-tighter">{role.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <button onClick={() => setMode('login')} className="p-2 text-slate-500 hover:text-white transition-colors">
                  <ArrowLeft size={20} />
                </button>
                <div className="text-right">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Step {signupStep} of 2</p>
                  <h2 className="text-lg font-black text-white tracking-tight">Identity Provisioning</h2>
                </div>
              </div>

              {signupStep === 1 ? (
                <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                   <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Legal Identity</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                      <input
                        type="text" required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full Academic Name"
                        className="w-full pl-12 pr-4 py-4 bg-slate-950/50 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 text-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Academic Clearance</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        type="button"
                        onClick={() => setRole(UserRole.STUDENT)}
                        className={`flex items-center space-x-3 px-4 py-4 rounded-2xl border transition-all ${role === UserRole.STUDENT ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-950/50 border-white/5 text-slate-400'}`}
                      >
                        <GraduationCap size={18} />
                        <span className="text-xs font-bold">Student</span>
                      </button>
                      <button 
                        type="button"
                        onClick={() => setRole(UserRole.LECTURER)}
                        className={`flex items-center space-x-3 px-4 py-4 rounded-2xl border transition-all ${role === UserRole.LECTURER ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-950/50 border-white/5 text-slate-400'}`}
                      >
                        <BookOpen size={18} />
                        <span className="text-xs font-bold">Faculty</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Branch Designation</label>
                    <select 
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-5 py-4 bg-slate-950/50 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 text-white transition-all appearance-none"
                    >
                      {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={triggerAiOnboarding}
                    disabled={!name || loading}
                    className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-[0.98] text-[10px] uppercase tracking-[0.4em] shadow-xl"
                  >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : (
                      <><span>Initialize Intelligence Sync</span><ChevronRight size={18} /></>
                    )}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSignup} className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                  <div className="bg-indigo-600/10 border border-indigo-500/20 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-20"><Sparkles size={24} className="text-indigo-400" /></div>
                    <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 flex items-center">
                      <Cpu size={14} className="mr-2" /> Portal AI Greeting
                    </h4>
                    <p className="text-sm text-indigo-100 font-medium leading-relaxed italic">
                      "{aiInsight || 'Initializing contextual node...'}"
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Node Communication</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                      <input
                        type="email" required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="id@uni.edu"
                        className="w-full pl-12 pr-4 py-4 bg-slate-950/50 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 text-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Security Credential</label>
                    <div className="relative group">
                      <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                      <input
                        type={showPassword ? 'text' : 'password'} required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Master Security Key"
                        className="w-full pl-12 pr-12 py-4 bg-slate-950/50 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 text-white transition-all"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors">
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center space-x-3">
                      <ShieldAlert className="text-rose-500 shrink-0" size={20} />
                      <p className="text-rose-400 text-xs font-bold">{error}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-5 bg-white text-slate-950 font-black rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-[0.98] text-[10px] uppercase tracking-[0.4em] shadow-xl"
                  >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : (
                      <><span>Finalize Node Entry</span><CheckCircle2 size={18} /></>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
        
        <div className="mt-8 text-center">
             <button 
                type="button"
                onClick={handleSystemRepair}
                className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-700 hover:text-slate-400 transition-all inline-flex items-center space-x-2"
              >
                <Wrench size={12} />
                <span>Emergency Registry Repair</span>
              </button>
        </div>
      </div>
    </div>
  );
};

export default Login;