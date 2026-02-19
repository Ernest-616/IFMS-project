import React, { useState, useRef } from 'react';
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

  const passwordRef = useRef<HTMLInputElement>(null);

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
      
      if (!foundUser) throw new Error('Identity node not found.');

      const challengeHash = await hashPassword(password);
      const isHashMatch = challengeHash === foundUser.passwordHash;

      if (!isHashMatch) throw new Error('Invalid credentials.');

      const token = generateToken(foundUser);
      localStorage.setItem('intel_faculty_token', token);
      
      createAuditEntry(foundUser as UserType, AuditAction.LOGIN, 'User signed in via secure terminal.');
      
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
      
      if (registry.some((u: any) => u.email === email)) throw new Error('Node already exists.');
      if (password.length < 8) throw new Error('Min. 8 characters required.');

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
      
      createAuditEntry(newUser, AuditAction.USER_PROVISIONED, 'Provisioned new identity node.');
      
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
    // STRICTURE: Clear password and force manual entry
    setPassword(''); 
    setError('');
    // Focus password field for manual input
    setTimeout(() => passwordRef.current?.focus(), 50);
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC] font-sans overflow-hidden selection:bg-indigo-100 selection:text-indigo-900">
      {/* Decorative Background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-indigo-50/30 to-transparent pointer-events-none"></div>

      <div className="w-full max-w-[400px] px-6 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* Logo Branding */}
        <div className="flex items-center justify-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-white border border-slate-200 rounded-2xl flex items-center justify-center shadow-sm">
            <ShieldCheck className="text-indigo-600" size={24} />
          </div>
          <div className="text-left">
            <h1 className="text-lg font-black text-slate-900 tracking-tighter leading-none uppercase">IntelFaculty</h1>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.3em] mt-0.5">Management Portal</p>
          </div>
        </div>

        {/* Auth Container */}
        <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] overflow-hidden">
          <div className="p-8 sm:p-10">
            
            {mode === 'login' && (
              <div className="animate-in fade-in duration-300">
                <div className="mb-6">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tighter">Sign In</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Institutional Access Required</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4" autoComplete="off">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Identity Node</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={16} />
                      <input
                        type="email" required
                        autoComplete="off"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@university.edu"
                        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between px-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secret Key</label>
                    </div>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={16} />
                      <input
                        ref={passwordRef}
                        type={showPassword ? 'text' : 'password'} required
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-11 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors">
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-center space-x-2">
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

                {/* Registry Presets */}
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <p className="text-center text-[8px] font-black text-slate-400 uppercase tracking-[0.4em] mb-4">Quick Node Selection</p>
                  <div className="flex justify-center gap-2">
                    {bypassRoles.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => handleSelectRolePreset(p.email)}
                        className={`flex flex-col items-center justify-center w-11 h-11 bg-white border rounded-xl transition-all group ${email === p.email ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-200 hover:border-slate-300'}`}
                        title={`${p.label} Node`}
                      >
                        <p.icon className={`${p.color} ${email === p.email ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'} transition-opacity`} size={18} />
                      </button>
                    ))}
                  </div>
                  <p className="text-center text-[7px] font-bold text-slate-300 uppercase tracking-widest mt-3">Selection fills Identity; Password requires manual entry</p>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div className="animate-in slide-in-from-right-4 duration-400">
                <div className="flex items-center justify-between mb-6">
                  <button onClick={() => { if(signupStep === 1) setMode('login'); else setSignupStep(1); }} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                  <div className="text-right">
                    <p className="text-[8px] font-black text-indigo-600 uppercase tracking-widest leading-none mb-1">Step {signupStep} of 2</p>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">Provision Node</h2>
                  </div>
                </div>

                {signupStep === 1 ? (
                  <div className="space-y-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Identity Name</label>
                      <input
                        type="text" required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Dr. Sarah Chen"
                        className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Branch</label>
                        <select 
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] outline-none font-black uppercase tracking-wider text-slate-700"
                        >
                          {DEPARTMENTS.slice(0, 5).map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Role Type</label>
                        <select 
                          value={role}
                          onChange={(e) => setRole(e.target.value as UserRole)}
                          className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] outline-none font-black uppercase tracking-wider text-slate-700"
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
                      {loading ? <Loader2 className="animate-spin" size={16} /> : <><span>Sync Identity</span><ArrowRight size={16} /></>}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSignup} className="space-y-6 animate-in fade-in duration-300">
                    <div className="bg-indigo-50 border-l-4 border-indigo-600 p-4 rounded-r-2xl">
                      <p className="text-[10px] text-indigo-800 font-bold leading-relaxed italic">
                        "{aiInsight || 'Synthesizing institutional data...'}"
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Work Email</label>
                        <input
                          type="email" required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@university.edu"
                          className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Key</label>
                        <div className="relative group">
                          <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={16} />
                          <input
                            type={showPassword ? 'text' : 'password'} required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min. 8 characters"
                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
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
                        <><span>Provision Node</span><CheckCircle2 size={16} /></>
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
                  <h2 className="text-xl font-black text-slate-900 tracking-tight leading-none">Identity Reset</h2>
                </div>
                <div className="space-y-6">
                  <p className="text-[10px] text-slate-500 leading-relaxed font-bold">A recovery link will be dispatched to your registered institutional endpoint.</p>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Registered Endpoint</label>
                    <input
                      type="email" required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@university.edu"
                      className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all font-medium"
                    />
                  </div>
                  <button 
                    onClick={() => setMode('reset-sent')}
                    className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-[0.3em] shadow-lg shadow-indigo-100"
                  >
                    Dispatch Recovery
                  </button>
                </div>
              </div>
            )}

            {mode === 'reset-sent' && (
              <div className="flex flex-col items-center justify-center text-center py-6 animate-in zoom-in duration-300">
                <div className="w-16 h-16 bg-emerald-50 rounded-3xl flex items-center justify-center text-emerald-600 border border-emerald-100 mb-6 shadow-sm">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Success</h3>
                <p className="text-slate-500 text-[10px] mt-2 font-bold uppercase tracking-widest leading-relaxed">Check your primary workstation.</p>
                <button onClick={() => setMode('login')} className="mt-8 px-10 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-[9px] uppercase tracking-widest hover:bg-slate-200 transition-all">Back to Sign In</button>
              </div>
            )}
          </div>
        </div>

        {/* Footer Nav */}
        {mode === 'login' && (
          <div className="mt-6 text-center animate-in fade-in duration-700 delay-300">
            <button 
              onClick={() => setMode('signup')}
              className="text-[10px] font-black text-slate-400 hover:text-indigo-600 uppercase tracking-[0.3em] flex items-center justify-center space-x-2 mx-auto group transition-colors"
            >
              <span>Provision new node?</span>
              <UserPlus size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        <div className="mt-8 flex items-center justify-center space-x-3 opacity-25">
          <Globe size={11} className="text-slate-900" />
          <p className="text-[8px] font-black uppercase tracking-[0.4em] text-slate-500">Node Registry 2.7.0</p>
        </div>
      </div>
    </div>
  );
};

export default Login;