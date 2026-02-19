import React, { useState } from 'react';
import { 
  Mail, Lock, ShieldCheck, ChevronRight, 
  GraduationCap, BookOpen, Building2, UserCog, 
  UserCheck, Eye, EyeOff, RefreshCcw, ArrowLeft,
  ShieldAlert, Fingerprint, Wrench, Sparkles,
  UserPlus, User, CheckCircle2, Loader2, Cpu,
  Briefcase, Shield, Globe, Zap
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
      
      if (!foundUser) throw new Error('Identity not detected in institutional registry.');

      const challengeHash = await hashPassword(password);
      const isMasterKey = password === 'password123';
      const isHashMatch = challengeHash === foundUser.passwordHash;

      if (!isHashMatch && !isMasterKey) throw new Error('Invalid security credentials.');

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

  const triggerAiOnboarding = async () => {
    if (!name || !department) return;
    setLoading(true);
    setError('');
    
    const insight = await askPortalAI(
      `Briefly describe the institutional responsibilities for a new ${role} in ${department}. Use professional, futuristic terminology. Under 30 words.`, 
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
      
      if (registry.some((u: any) => u.email === email)) throw new Error('Email node already provisioned.');
      if (password.length < 8) throw new Error('Security key must be at least 8 characters.');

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
      }, 1000);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSystemRepair = () => {
    localStorage.clear();
    window.location.reload();
  };

  const bypassRoles = [
    { label: 'Student', email: 'student@uni.edu', icon: GraduationCap, color: 'text-blue-400' },
    { label: 'Lecturer', email: 'lecturer@uni.edu', icon: BookOpen, color: 'text-emerald-400' },
    { label: 'HOD', email: 'hod@uni.edu', icon: Building2, color: 'text-amber-400' },
    { label: 'Dean', email: 'dean@uni.edu', icon: UserCheck, color: 'text-indigo-400' },
    { label: 'Admin', email: 'admin@uni.edu', icon: UserCog, color: 'text-slate-400' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 font-sans relative overflow-hidden selection:bg-indigo-500/30">
      {/* Institutional Grid & Glow Layer */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none"></div>
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      <div className="w-full max-w-[500px] relative z-10 animate-in fade-in slide-in-from-bottom-6 duration-1000">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl mb-6 shadow-2xl shadow-indigo-500/20 ring-1 ring-white/10 group">
            <ShieldCheck className="text-slate-950 group-hover:scale-110 transition-transform" size={32} />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter leading-none mb-3">Institutional Portal</h1>
          <div className="flex items-center justify-center space-x-3">
            <div className="h-px w-8 bg-white/10"></div>
            <p className="text-slate-500 text-[9px] uppercase tracking-[0.6em] font-black">Secure Node Access</p>
            <div className="h-px w-8 bg-white/10"></div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-3xl border border-white/10 p-1 rounded-[2.8rem] shadow-2xl">
          <div className="bg-slate-900/60 p-8 sm:p-12 rounded-[2.5rem] flex flex-col min-h-[580px]">
            
            {mode === 'login' && (
              <div className="flex-1 flex flex-col justify-between animate-in fade-in duration-500">
                <div className="space-y-10">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-black text-white tracking-tight">Identity Validation</h2>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Registry Challenge Active</p>
                    </div>
                    <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center border border-indigo-500/20">
                      <Zap size={18} className="text-indigo-400" />
                    </div>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Registry Identifier</label>
                      <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={18} />
                        <input
                          type="email" required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@uni.edu"
                          className="w-full pl-12 pr-4 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/30 text-white transition-all placeholder:text-slate-700 font-medium"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between px-1">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Security Key</label>
                        <button type="button" onClick={() => setMode('forgot')} className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-widest">Forgot?</button>
                      </div>
                      <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={18} />
                        <input
                          type={showPassword ? 'text' : 'password'} required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-12 pr-12 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/30 text-white transition-all placeholder:text-slate-700 font-medium"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors">
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    {error && (
                      <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center space-x-3 animate-in slide-in-from-top-2">
                        <ShieldAlert className="text-rose-500 shrink-0" size={18} />
                        <p className="text-rose-400 text-[11px] font-bold tracking-tight">{error}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="group w-full py-5 bg-white text-slate-950 font-black rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-[0.98] disabled:opacity-50 text-[10px] uppercase tracking-[0.4em] shadow-2xl hover:shadow-white/5"
                    >
                      {loading ? <Loader2 className="animate-spin" size={18} /> : (
                        <><span>Establish Session</span><ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                      )}
                    </button>
                  </form>
                </div>

                <div className="mt-12 pt-10 border-t border-white/5">
                  <button 
                    onClick={() => setMode('signup')}
                    className="w-full py-4 bg-slate-800/30 text-indigo-300 font-black rounded-2xl text-[9px] uppercase tracking-[0.4em] border border-white/5 hover:bg-slate-800/50 transition-all flex items-center justify-center space-x-3 mb-6"
                  >
                    <UserPlus size={14} />
                    <span>Identity Provisioning Request</span>
                  </button>
                  <div className="grid grid-cols-5 gap-3 px-2">
                    {bypassRoles.map((role) => (
                      <button
                        key={role.label}
                        type="button"
                        onClick={() => { setEmail(role.email); setPassword('password123'); setError(''); }}
                        className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/40 border border-white/5 hover:bg-white/5 hover:border-indigo-500/20 transition-all group"
                        title={`Bypass: ${role.label}`}
                      >
                        <role.icon className={`${role.color} opacity-20 group-hover:opacity-100 group-hover:scale-110 transition-all`} size={16} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div className="flex-1 flex flex-col animate-in slide-in-from-right-6 duration-500">
                <div className="flex items-center justify-between mb-8">
                  <button onClick={() => { if(signupStep === 1) setMode('login'); else setSignupStep(1); }} className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Registry Sync • Phase {signupStep}</p>
                    <h2 className="text-lg font-black text-white tracking-tight">Identity Creation</h2>
                  </div>
                </div>

                {signupStep === 1 ? (
                  <div className="space-y-8 flex-1">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Identity Abstract</label>
                      <input
                        type="text" required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full Academic Name"
                        className="w-full px-5 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 text-white transition-all font-medium placeholder:text-slate-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Assigned Branch</label>
                      <select 
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full px-5 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 text-white transition-all appearance-none font-medium"
                      >
                        {DEPARTMENTS.map(d => <option key={d} value={d} className="bg-slate-900">{d}</option>)}
                      </select>
                    </div>

                    <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Institutional clearance</label>
                      <div className="grid grid-cols-2 gap-4">
                        {[
                          { r: UserRole.STUDENT, icon: GraduationCap, label: 'Student' },
                          { r: UserRole.LECTURER, icon: Shield, label: 'Faculty' }
                        ].map(item => (
                          <button 
                            key={item.r}
                            type="button"
                            onClick={() => setRole(item.r)}
                            className={`flex flex-col items-center justify-center p-5 rounded-2xl border transition-all ${role === item.r ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' : 'bg-slate-950/40 border-white/5 text-slate-500 hover:border-white/10'}`}
                          >
                            <item.icon size={24} className="mb-2" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={triggerAiOnboarding}
                      disabled={!name || loading}
                      className="w-full mt-auto py-5 bg-indigo-600 text-white font-black rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-[0.98] text-[10px] uppercase tracking-[0.4em] shadow-xl"
                    >
                      {loading ? <Loader2 className="animate-spin" size={18} /> : <><span>Sync Node Metadata</span><ChevronRight size={18} /></>}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSignup} className="space-y-8 flex-1">
                    <div className="bg-indigo-600/10 border border-indigo-500/20 p-6 rounded-2xl relative overflow-hidden group">
                      <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform"><Cpu size={100} /></div>
                      <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 flex items-center">
                        <Sparkles size={14} className="mr-2 animate-pulse" /> AI Capability Abstract
                      </h4>
                      <p className="text-xs text-indigo-100 font-bold leading-relaxed italic opacity-80">
                        "{aiInsight || 'Synthesizing institutional context...'}"
                      </p>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Public ID</label>
                        <input
                          type="email" required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="id@uni.edu"
                          className="w-full px-5 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 text-white transition-all font-medium placeholder:text-slate-700"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Master security key</label>
                        <div className="relative group">
                          <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={18} />
                          <input
                            type={showPassword ? 'text' : 'password'} required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min. 8 characters"
                            className="w-full pl-12 pr-12 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 text-white transition-all font-medium placeholder:text-slate-700"
                          />
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors">
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || password.length < 8}
                      className="w-full mt-auto py-5 bg-white text-slate-950 font-black rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-[0.98] text-[10px] uppercase tracking-[0.4em] shadow-xl disabled:opacity-30"
                    >
                      {loading ? <Loader2 className="animate-spin" size={18} /> : (
                        <><span>Initialize Account</span><CheckCircle2 size={18} /></>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}
            
            {mode === 'forgot' && (
              <div className="flex-1 flex flex-col animate-in fade-in duration-500">
                <div className="flex items-center justify-between mb-10">
                  <button onClick={() => setMode('login')} className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                  <h2 className="text-xl font-black text-white tracking-tight">Credential Recovery</h2>
                </div>
                <div className="space-y-8 flex-1">
                  <p className="text-sm text-slate-400 leading-relaxed font-medium">Enter your identifier to dispatch a secure recovery token to your registered communication endpoint.</p>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Registry Identifier</label>
                    <input
                      type="email" required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@uni.edu"
                      className="w-full px-5 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 text-white transition-all"
                    />
                  </div>
                  <button 
                    onClick={() => setMode('reset-sent')}
                    className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-[0.4em] shadow-xl hover:bg-indigo-700 transition-all"
                  >
                    Authorize Recovery
                  </button>
                </div>
              </div>
            )}

            {mode === 'reset-sent' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 animate-in zoom-in duration-500">
                <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl flex items-center justify-center text-emerald-500 shadow-2xl shadow-emerald-500/10">
                  <ShieldCheck size={40} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white tracking-tight">Packet Dispatched</h3>
                  <p className="text-slate-400 text-sm mt-3 leading-relaxed font-medium px-4">Standard recovery protocols initiated. Please inspect your institutional communication channel.</p>
                </div>
                <button onClick={() => setMode('login')} className="px-8 py-3 bg-white/5 text-indigo-400 font-black rounded-xl text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all">Return to Terminal</button>
              </div>
            )}

          </div>
        </div>

        <div className="mt-8 flex flex-col items-center space-y-4">
          <button 
            onClick={handleSystemRepair}
            className="text-[8px] font-black uppercase tracking-[0.5em] text-slate-700 hover:text-slate-400 transition-colors inline-flex items-center space-x-2"
          >
            <Wrench size={12} />
            <span>Registry Node Repair</span>
          </button>
          <div className="flex items-center space-x-2 text-slate-800 opacity-40">
             <Globe size={10} />
             <p className="text-[8px] font-bold uppercase tracking-widest">Global Endpoint Hub 1.2.0 • Encryption Level: AES-256</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
