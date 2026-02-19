import React, { useState } from 'react';
import { 
  Mail, Lock, ShieldCheck, ChevronRight, 
  GraduationCap, BookOpen, Building2, UserCog, 
  UserCheck, Eye, EyeOff, ArrowLeft,
  ShieldAlert, Fingerprint, Sparkles,
  UserPlus, User, CheckCircle2, Loader2,
  Shield, Globe, Zap, ArrowRight, Activity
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
      
      if (!foundUser) throw new Error('Account node not found in registry.');

      const challengeHash = await hashPassword(password);
      const isHashMatch = challengeHash === foundUser.passwordHash;

      if (!isHashMatch) throw new Error('Security credential mismatch.');

      const token = generateToken(foundUser);
      localStorage.setItem('intel_faculty_token', token);
      
      setTimeout(() => {
        onLogin(foundUser as UserType);
        setLoading(false);
      }, 600);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const triggerAiOnboarding = async () => {
    if (!name || !department) return;
    setLoading(true);
    setError('');
    
    const insight = await askPortalAI(
      `Briefly describe the institutional responsibilities for a new ${role} in ${department}. Professional tone, max 15 words.`, 
      { name, role, department }
    );
    
    setAiInsight(insight);
    setLoading(false);
    setSignupStep(2);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const registryStr = localStorage.getItem('intel_faculty_directory');
      const registry = registryStr ? JSON.parse(registryStr) : [];
      
      if (registry.some((u: any) => u.email === email)) throw new Error('Endpoint identifier occupied.');
      if (password.length < 8) throw new Error('Key must be at least 8 chars.');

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

      localStorage.setItem('intel_faculty_directory', JSON.stringify([...registry, newUser]));
      const token = generateToken(newUser);
      localStorage.setItem('intel_faculty_token', token);
      
      setTimeout(() => {
        onLogin(newUser);
        setLoading(false);
      }, 800);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const bypassRoles = [
    { label: 'Student', email: 'student@uni.edu', icon: GraduationCap, color: 'text-blue-600' },
    { label: 'Lecturer', email: 'lecturer@uni.edu', icon: BookOpen, color: 'text-emerald-600' },
    { label: 'HOD', email: 'hod@uni.edu', icon: Building2, color: 'text-amber-600' },
    { label: 'Dean', email: 'dean@uni.edu', icon: UserCheck, color: 'text-indigo-600' },
    { label: 'Admin', email: 'admin@uni.edu', icon: UserCog, color: 'text-slate-900' },
  ];

  const handleSelectRolePreset = (pEmail: string) => {
    setEmail(pEmail);
    setPassword(''); // Force manual password entry
    setError('');
    const input = document.getElementById('password-input');
    if (input) input.focus();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Refined Subtle Background Decor */}
      <div className="absolute inset-0 opacity-[0.4] pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] left-[-10%] w-[50%] h-[50%] bg-indigo-50 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-slate-100 rounded-full blur-[80px]"></div>
      </div>
      
      <div className="w-full max-w-[440px] relative z-10">
        {/* Header - Compact */}
        <div className="flex items-center justify-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <ShieldCheck className="text-white" size={22} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">Portal Core</h1>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Institutional OS 1.4</p>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden">
          <div className="p-8 sm:p-10">
            
            {mode === 'login' && (
              <div className="animate-in fade-in duration-400">
                <div className="mb-8 flex items-end justify-between">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tighter">Sign In</h2>
                  <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg">
                    <Activity size={12} className="text-emerald-500" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Node Verified</span>
                  </div>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] ml-1">Institutional ID</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={18} />
                      <input
                        type="email" required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="id@university.edu"
                        className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all placeholder:text-slate-300 font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between px-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em]">Access Key</label>
                      <button type="button" onClick={() => setMode('forgot')} className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-widest">Recovery?</button>
                    </div>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={18} />
                      <input
                        id="password-input"
                        type={showPassword ? 'text' : 'password'} required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600">
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl flex items-center space-x-2.5 animate-in slide-in-from-top-1">
                      <ShieldAlert className="text-rose-500 shrink-0" size={16} />
                      <p className="text-rose-600 text-[11px] font-bold tracking-tight leading-none">{error}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="group w-full py-4 bg-slate-900 text-white font-black rounded-xl flex items-center justify-center space-x-2 transition-all active:scale-[0.98] disabled:opacity-50 text-[11px] uppercase tracking-[0.2em] shadow-lg shadow-slate-200 mt-2"
                  >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : (
                      <><span>Access Portal</span><ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                    )}
                  </button>
                </form>

                <div className="mt-8 pt-6 border-t border-slate-50 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Preset Clearance Nodes</p>
                  <div className="flex justify-center gap-2">
                    {bypassRoles.map((p) => (
                      <button
                        key={p.label}
                        onClick={() => handleSelectRolePreset(p.email)}
                        className="flex flex-col items-center justify-center w-12 h-12 bg-white border border-slate-100 rounded-xl hover:border-indigo-200 hover:bg-indigo-50/50 transition-all group"
                        title={p.label}
                      >
                        <p.icon className={`${p.color} opacity-60 group-hover:opacity-100 transition-opacity`} size={18} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div className="animate-in slide-in-from-right-4 duration-400">
                <div className="flex items-center justify-between mb-8">
                  <button onClick={() => { if(signupStep === 1) setMode('login'); else setSignupStep(1); }} className="p-2 bg-slate-50 rounded-lg text-slate-400 hover:text-slate-900 transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest leading-none mb-1">Phase {signupStep} of 2</p>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight leading-none">Identity Provisioning</h2>
                  </div>
                </div>

                {signupStep === 1 ? (
                  <div className="space-y-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] ml-1">Academic Name</label>
                      <input
                        type="text" required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Dr. Sarah Chen"
                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] ml-1">Branch</label>
                        <select 
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-[12px] outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all appearance-none font-bold uppercase tracking-wider"
                        >
                          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] ml-1">Clearance</label>
                        <select 
                          value={role}
                          onChange={(e) => setRole(e.target.value as UserRole)}
                          className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-[12px] outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all appearance-none font-bold uppercase tracking-wider"
                        >
                          <option value={UserRole.STUDENT}>Student</option>
                          <option value={UserRole.LECTURER}>Faculty</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={triggerAiOnboarding}
                      disabled={!name || loading}
                      className="w-full py-4 bg-indigo-600 text-white font-black rounded-xl flex items-center justify-center space-x-2 transition-all active:scale-[0.98] text-[11px] uppercase tracking-[0.2em] shadow-lg shadow-indigo-100"
                    >
                      {loading ? <Loader2 className="animate-spin" size={18} /> : <><span>Analyze Clearance</span><ArrowRight size={18} /></>}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSignup} className="space-y-6 animate-in fade-in duration-500">
                    <div className="bg-indigo-50/50 border border-indigo-100 p-5 rounded-xl">
                      <div className="flex items-center space-x-2 text-indigo-600 mb-2">
                        <Sparkles size={14} className="animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Portal AI Directive</span>
                      </div>
                      <p className="text-[11px] text-indigo-800 font-bold leading-relaxed italic">
                        "{aiInsight || 'Parsing role requirements...'}"
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] ml-1">Official ID</label>
                        <input
                          type="email" required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="id@university.edu"
                          className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] ml-1">Security Key</label>
                        <div className="relative group">
                          <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={18} />
                          <input
                            type={showPassword ? 'text' : 'password'} required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min. 8 Chars"
                            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || password.length < 8}
                      className="w-full py-4 bg-slate-900 text-white font-black rounded-xl flex items-center justify-center space-x-2 transition-all active:scale-[0.98] text-[11px] uppercase tracking-[0.2em] shadow-xl disabled:opacity-20"
                    >
                      {loading ? <Loader2 className="animate-spin" size={18} /> : (
                        <><span>Register Account</span><CheckCircle2 size={18} /></>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}
            
            {mode === 'forgot' && (
              <div className="animate-in fade-in duration-400">
                <div className="flex items-center justify-between mb-8">
                  <button onClick={() => setMode('login')} className="p-2 bg-slate-50 rounded-lg text-slate-400 hover:text-slate-900 transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight leading-none">Recovery</h2>
                </div>
                <div className="space-y-6">
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">Verification tokens will be dispatched to your registered communication endpoint.</p>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] ml-1">Registry Email</label>
                    <input
                      type="email" required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="id@university.edu"
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all"
                    />
                  </div>
                  <button 
                    onClick={() => setMode('reset-sent')}
                    className="w-full py-4 bg-indigo-600 text-white font-black rounded-xl text-[11px] uppercase tracking-[0.2em] shadow-lg shadow-indigo-100 active:scale-[0.98]"
                  >
                    Send Token
                  </button>
                </div>
              </div>
            )}

            {mode === 'reset-sent' && (
              <div className="flex flex-col items-center justify-center text-center py-6 animate-in zoom-in duration-400">
                <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 border border-emerald-100 mb-6">
                  <ShieldCheck size={32} />
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Packet Sent</h3>
                <p className="text-slate-500 text-xs mt-3 leading-relaxed font-medium px-4">Institutional recovery protocol initiated. Check your terminal.</p>
                <button onClick={() => setMode('login')} className="mt-8 px-10 py-3 bg-slate-50 text-indigo-600 font-bold rounded-xl text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all">Back to Login</button>
              </div>
            )}

          </div>
        </div>

        {/* Footer / Link to Signup */}
        {mode === 'login' && (
          <div className="mt-6 text-center">
            <button 
              onClick={() => setMode('signup')}
              className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-center space-x-2 mx-auto group hover:text-indigo-600 transition-colors"
            >
              <span>Need Institutional Provisioning?</span>
              <UserPlus size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        <div className="mt-10 flex items-center justify-center space-x-4 opacity-30 grayscale hover:grayscale-0 transition-all">
          <Globe size={12} className="text-slate-900" />
          <p className="text-[8px] font-bold uppercase tracking-[0.3em] text-slate-500">Secure Node Environment • Hub 1.4.2</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
