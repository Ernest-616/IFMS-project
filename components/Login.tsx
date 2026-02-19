import React, { useState } from 'react';
import { 
  Mail, Lock, ShieldCheck, ChevronRight, 
  GraduationCap, BookOpen, Building2, UserCog, 
  UserCheck, Eye, EyeOff, ArrowLeft,
  ShieldAlert, Fingerprint, Sparkles,
  UserPlus, CheckCircle2, Loader2,
  Globe, ArrowRight, Activity
} from 'lucide-react';
import { User as UserType, UserRole, AuditAction } from '../types';
import { hashPassword, generateToken } from '../lib/auth';
import { DEPARTMENTS } from '../constants';
import { askPortalAI } from '../lib/gemini';
import { createAuditEntry } from '../lib/audit';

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
      
      if (!foundUser) throw new Error('Account not found in the institutional directory.');

      const challengeHash = await hashPassword(password);
      const isHashMatch = challengeHash === foundUser.passwordHash;

      if (!isHashMatch) throw new Error('Incorrect password provided.');

      const token = generateToken(foundUser);
      localStorage.setItem('intel_faculty_token', token);
      
      createAuditEntry(foundUser as UserType, AuditAction.LOGIN, 'User successfully established portal session via security challenge.');
      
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
      `Briefly describe the institutional responsibilities for a new ${role} in ${department}. Professional, max 8 words.`, 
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
      
      if (registry.some((u: any) => u.email === email)) throw new Error('Email is already registered.');
      if (password.length < 8) throw new Error('Password must be at least 8 characters.');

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
      
      createAuditEntry(newUser, AuditAction.USER_PROVISIONED, 'Self-provisioned new identity node in institutional directory.');
      createAuditEntry(newUser, AuditAction.LOGIN, 'Initial session established for newly provisioned node.');
      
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
    { label: 'Faculty', icon: BookOpen, email: 'lecturer@uni.edu', color: 'text-emerald-600' },
    { label: 'HOD', icon: Building2, email: 'hod@uni.edu', color: 'text-amber-600' },
    { label: 'Dean', icon: UserCheck, email: 'dean@uni.edu', color: 'text-indigo-600' },
    { label: 'Admin', icon: UserCog, email: 'admin@uni.edu', color: 'text-slate-900' },
  ];

  const handleSelectRolePreset = (pEmail: string) => {
    setEmail(pEmail);
    setPassword(''); // Enforce manual password entry
    setError('');
    const passInput = document.getElementById('password-entry');
    if (passInput) passInput.focus();
  };

  return (
    <div className="h-screen w-full flex items-center justify-center bg-[#F8FAFC] font-sans overflow-hidden selection:bg-indigo-100 selection:text-indigo-900">
      {/* Background Subtle Architectural Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-50/20 via-transparent to-slate-50/20 pointer-events-none"></div>

      <div className="w-full max-w-[420px] px-6 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        
        {/* Compact Logo Branding */}
        <div className="flex items-center justify-center space-x-3 mb-8">
          <div className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center shadow-sm">
            <ShieldCheck className="text-indigo-600" size={24} />
          </div>
          <div className="text-left">
            <h1 className="text-lg font-black text-slate-900 tracking-tighter leading-none uppercase">IntelFaculty</h1>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.3em] mt-0.5">Production Portal</p>
          </div>
        </div>

        {/* Main Auth Container */}
        <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] overflow-hidden transition-all duration-500">
          <div className="p-8 sm:p-10">
            
            {mode === 'login' && (
              <div className="animate-in fade-in duration-300">
                <div className="flex items-end justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tighter">Sign In</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Institutional Clearance</p>
                  </div>
                  <div className="flex items-center space-x-1.5 px-2 py-0.5 bg-emerald-50 border border-emerald-100 rounded-lg">
                    <Activity size={10} className="text-emerald-500" />
                    <span className="text-[8px] font-black text-emerald-600 uppercase tracking-wider">Node Active</span>
                  </div>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Institutional ID</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={16} />
                      <input
                        type="email" required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@university.edu"
                        className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between px-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Password</label>
                      <button type="button" onClick={() => setMode('forgot')} className="text-[10px] font-black text-indigo-600 hover:text-indigo-800 uppercase tracking-widest">Forgot Access?</button>
                    </div>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={16} />
                      <input
                        id="password-entry"
                        type={showPassword ? 'text' : 'password'} required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-11 pr-11 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors">
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-center space-x-2 animate-in slide-in-from-top-1">
                      <ShieldAlert className="text-rose-600 shrink-0" size={14} />
                      <p className="text-rose-600 text-[10px] font-bold tracking-tight">{error}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl flex items-center justify-center space-x-2 transition-all active:scale-[0.98] disabled:opacity-50 text-[10px] uppercase tracking-[0.3em] shadow-lg shadow-slate-200 mt-2"
                  >
                    {loading ? <Loader2 className="animate-spin" size={16} /> : (
                      <><span>Sign In</span><ChevronRight size={16} /></>
                    )}
                  </button>
                </form>

                <div className="mt-8 pt-6 border-t border-slate-100">
                  <p className="text-center text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] mb-4">Quick Account Context</p>
                  <div className="flex justify-center gap-2">
                    {bypassRoles.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => handleSelectRolePreset(p.email)}
                        className="flex flex-col items-center justify-center w-11 h-11 bg-white border border-slate-200 rounded-xl hover:border-indigo-600 hover:bg-indigo-50/50 transition-all group"
                        title={`${p.label} Context`}
                      >
                        <p.icon className={`${p.color} opacity-40 group-hover:opacity-100 transition-opacity`} size={18} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div className="animate-in slide-in-from-right-4 duration-400">
                <div className="flex items-center justify-between mb-8">
                  <button onClick={() => { if(signupStep === 1) setMode('login'); else setSignupStep(1); }} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                  <div className="text-right">
                    <p className="text-[8px] font-black text-indigo-600 uppercase tracking-widest leading-none mb-1">Step {signupStep} of 2</p>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">Create Account</h2>
                  </div>
                </div>

                {signupStep === 1 ? (
                  <div className="space-y-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Legal Name</label>
                      <input
                        type="text" required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Dr. Sarah Chen"
                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Department</label>
                        <select 
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          className="w-full px-3 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] outline-none font-bold uppercase tracking-wider text-slate-700"
                        >
                          {DEPARTMENTS.slice(0, 5).map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Portal Role</label>
                        <select 
                          value={role}
                          onChange={(e) => setRole(e.target.value as UserRole)}
                          className="w-full px-3 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] outline-none font-bold uppercase tracking-wider text-slate-700"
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
                      className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl flex items-center justify-center space-x-2 transition-all active:scale-[0.98] text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-indigo-100"
                    >
                      {loading ? <Loader2 className="animate-spin" size={16} /> : <><span>Next Step</span><ArrowRight size={16} /></>}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSignup} className="space-y-6 animate-in fade-in duration-300">
                    <div className="bg-indigo-50 border-l-4 border-indigo-600 p-5 rounded-r-2xl">
                      <div className="flex items-center space-x-2 text-indigo-600 mb-1.5">
                        <Sparkles size={12} className="animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-widest leading-none">AI Identity Insight</span>
                      </div>
                      <p className="text-[10px] text-indigo-800 font-bold leading-relaxed italic">
                        "{aiInsight || 'Synthesizing institutional data...'}"
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Registry Email</label>
                        <input
                          type="email" required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@university.edu"
                          className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                        <div className="relative group">
                          <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={16} />
                          <input
                            type={showPassword ? 'text' : 'password'} required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min. 8 characters"
                            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || password.length < 8}
                      className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl flex items-center justify-center space-x-2 transition-all active:scale-[0.98] text-[10px] uppercase tracking-[0.2em] shadow-xl disabled:opacity-30"
                    >
                      {loading ? <Loader2 className="animate-spin" size={16} /> : (
                        <><span>Create Account</span><CheckCircle2 size={16} /></>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}
            
            {mode === 'forgot' && (
              <div className="animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-8">
                  <button onClick={() => setMode('login')} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight leading-none">Access Recovery</h2>
                </div>
                <div className="space-y-6">
                  <p className="text-[11px] text-slate-500 leading-relaxed font-bold">A reset link will be dispatched to your primary institutional endpoint.</p>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Registered Endpoint</label>
                    <input
                      type="email" required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@university.edu"
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all font-medium"
                    />
                  </div>
                  <button 
                    onClick={() => setMode('reset-sent')}
                    className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-[0.3em] shadow-lg shadow-indigo-100"
                  >
                    Dispatch Link
                  </button>
                </div>
              </div>
            )}

            {mode === 'reset-sent' && (
              <div className="flex flex-col items-center justify-center text-center py-6 animate-in zoom-in duration-300">
                <div className="w-16 h-16 bg-emerald-50 rounded-3xl flex items-center justify-center text-emerald-600 border border-emerald-100 mb-6 shadow-sm">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Recovery Sent</h3>
                <p className="text-slate-500 text-[10px] mt-2 font-bold uppercase tracking-widest leading-relaxed">Check your terminal for instructions.</p>
                <button onClick={() => setMode('login')} className="mt-8 px-10 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-[9px] uppercase tracking-widest hover:bg-slate-200 transition-all">Back to Portal</button>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Navigation Toggles */}
        {mode === 'login' && (
          <div className="mt-8 text-center animate-in fade-in duration-700 delay-300">
            <button 
              onClick={() => setMode('signup')}
              className="text-[10px] font-black text-slate-400 hover:text-indigo-600 uppercase tracking-[0.3em] flex items-center justify-center space-x-2 mx-auto group transition-colors"
            >
              <span>Need account provision?</span>
              <UserPlus size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        {/* Global Security Disclaimer */}
        <div className="mt-10 flex items-center justify-center space-x-3 opacity-25 hover:opacity-100 transition-opacity">
          <Globe size={11} className="text-slate-900" />
          <p className="text-[8px] font-black uppercase tracking-[0.4em] text-slate-500">Institutional Registry Node 2.7</p>
        </div>
      </div>
    </div>
  );
};

export default Login;