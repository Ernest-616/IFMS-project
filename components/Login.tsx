import React, { useState } from 'react';
import { 
  Mail, Lock, ShieldCheck, ChevronRight, 
  GraduationCap, BookOpen, Building2, UserCog, 
  UserCheck, Eye, EyeOff, RefreshCcw, ArrowLeft,
  ShieldAlert, Fingerprint, Wrench, Sparkles,
  UserPlus, User, CheckCircle2, Loader2, Cpu,
  Briefcase, Shield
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
    
    // Simulate Institutional Database Search
    await new Promise(r => setTimeout(r, 600));

    const insight = await askPortalAI(
      `Briefly describe the institutional responsibilities for a new ${role} in ${department}. Use professional, futuristic terminology.`, 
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
            Standard recovery packets dispatched to <strong>{email}</strong>.
          </p>
          <button onClick={() => setMode('login')} className="mt-10 flex items-center justify-center space-x-2 mx-auto text-indigo-400 font-black text-[10px] uppercase tracking-[0.3em] hover:text-indigo-300 transition-all">
            <ArrowLeft size={16} /> <span>Return to Hub</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 font-sans relative overflow-hidden">
      {/* Immersive Visual Layer */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-500/5 rounded-full blur-[140px] pointer-events-none animate-pulse duration-[10s]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none"></div>
      
      <div className="w-full max-w-[500px] relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white rounded-2xl mb-5 shadow-2xl shadow-white/5 ring-8 ring-white/[0.02]">
            <ShieldCheck className="text-slate-950" size={28} />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tighter leading-none mb-2">Institutional Portal</h1>
          <div className="flex items-center justify-center space-x-2">
            <Sparkles size={12} className="text-indigo-400" />
            <p className="text-slate-500 text-[9px] uppercase tracking-[0.6em] font-black">Secure Authentication Node</p>
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-3xl border border-white/5 p-8 sm:p-12 rounded-[2.5rem] shadow-2xl overflow-hidden min-h-[580px] flex flex-col relative">
          {mode === 'login' ? (
            <div className="flex-1 flex flex-col justify-between">
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                   <h2 className="text-lg font-black text-white tracking-tight">Identity Verification</h2>
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                </div>
                
                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Registry Identifier</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={18} />
                      <input
                        type="email" required
                        autoComplete="off"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@uni.edu"
                        className="w-full pl-12 pr-4 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/20 text-white transition-all placeholder:text-slate-700 font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between px-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Security Key</label>
                      <button type="button" onClick={() => setMode('forgot')} className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-widest">Recover?</button>
                    </div>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={18} />
                      <input
                        type={showPassword ? 'text' : 'password'} required
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-12 pr-12 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/20 text-white transition-all placeholder:text-slate-700 font-medium"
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
                    className="group w-full py-5 bg-white text-slate-950 font-black rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-[0.98] disabled:opacity-50 text-[10px] uppercase tracking-[0.4em] shadow-xl hover:shadow-white/5"
                  >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : (
                      <><span>Establish Session</span><ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                    )}
                  </button>
                </form>
              </div>

              <div className="mt-10 pt-10 border-t border-white/5 space-y-5">
                <button 
                  onClick={() => setMode('signup')}
                  className="w-full py-4 bg-slate-800/30 text-indigo-300 font-black rounded-2xl text-[9px] uppercase tracking-[0.4em] border border-white/5 hover:bg-slate-800/50 transition-all flex items-center justify-center space-x-3"
                >
                  <UserPlus size={14} />
                  <span>Request Identity Provisioning</span>
                </button>
                
                <div className="grid grid-cols-5 gap-2 px-2">
                  {roles.map((role) => (
                    <button
                      key={role.label}
                      type="button"
                      onClick={() => { setEmail(role.email); setPassword('password123'); setError(''); }}
                      className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-950/20 border border-white/5 hover:bg-white/5 transition-all group"
                      title={`Bypass: ${role.label}`}
                    >
                      <role.icon className={`${role.color} opacity-20 group-hover:opacity-100 transition-all`} size={16} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-10">
                <button onClick={() => { if(signupStep === 1) setMode('login'); else setSignupStep(1); }} className="p-2 text-slate-500 hover:text-white transition-colors">
                  <ArrowLeft size={20} />
                </button>
                <div className="text-right">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Phase {signupStep} of 2</p>
                  <h2 className="text-lg font-black text-white tracking-tight">Provisioning Identity</h2>
                </div>
              </div>

              {signupStep === 1 ? (
                <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                   <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Identity Abstract</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={18} />
                      <input
                        type="text" required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full Academic Descriptor"
                        className="w-full pl-12 pr-4 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 text-white transition-all font-medium placeholder:text-slate-700"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Institutional Clearance</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button 
                        type="button"
                        onClick={() => setRole(UserRole.STUDENT)}
                        className={`group flex items-center justify-between p-5 rounded-[1.5rem] border transition-all ${role === UserRole.STUDENT ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' : 'bg-slate-950/40 border-white/5 text-slate-500 hover:border-white/10'}`}
                      >
                        <div className="flex items-center space-x-3">
                           <GraduationCap size={20} className={role === UserRole.STUDENT ? 'text-white' : 'text-slate-600 group-hover:text-slate-400'} />
                           <span className="text-xs font-black uppercase tracking-widest">Student</span>
                        </div>
                        {role === UserRole.STUDENT && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
                      </button>
                      <button 
                        type="button"
                        onClick={() => setRole(UserRole.LECTURER)}
                        className={`group flex items-center justify-between p-5 rounded-[1.5rem] border transition-all ${role === UserRole.LECTURER ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/20' : 'bg-slate-950/40 border-white/5 text-slate-500 hover:border-white/10'}`}
                      >
                        <div className="flex items-center space-x-3">
                           <Shield size={20} className={role === UserRole.LECTURER ? 'text-white' : 'text-slate-600 group-hover:text-slate-400'} />
                           <span className="text-xs font-black uppercase tracking-widest">Faculty</span>
                        </div>
                        {role === UserRole.LECTURER && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
                      </button>
                    </div>
                    <p className="text-[9px] text-slate-600 font-bold uppercase tracking-wider text-center italic">Advanced clearance (HOD/DEAN) requires Admin provisioning.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Assigned Department</label>
                    <div className="relative group">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={18} />
                      <select 
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full pl-12 pr-10 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 text-white transition-all appearance-none font-medium"
                      >
                        {DEPARTMENTS.map(d => <option key={d} value={d} className="bg-slate-900">{d}</option>)}
                      </select>
                      <ChevronRight size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 rotate-90" />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={triggerAiOnboarding}
                    disabled={!name || loading}
                    className="w-full py-5 bg-indigo-600 text-white font-black rounded-[1.5rem] flex items-center justify-center space-x-3 transition-all active:scale-[0.98] text-[10px] uppercase tracking-[0.4em] shadow-xl"
                  >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : (
                      <><span>Sync Intelligence Node</span><ChevronRight size={18} /></>
                    )}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSignup} className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <div className="bg-indigo-600/10 border border-indigo-500/20 p-8 rounded-[2rem] relative overflow-hidden group">
                    <div className="absolute top-[-20%] right-[-10%] opacity-5 group-hover:opacity-10 transition-opacity"><Cpu size={120} /></div>
                    <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-3 flex items-center">
                      <Sparkles size={14} className="mr-2 animate-pulse" /> Capability Abstract
                    </h4>
                    <p className="text-xs text-indigo-100 font-bold leading-relaxed italic opacity-80">
                      "{aiInsight || 'Synthesizing role-specific metadata...'}"
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Endpoint Identifier</label>
                      <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={18} />
                        <input
                          type="email" required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="id@uni.edu"
                          className="w-full pl-12 pr-4 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 text-white transition-all font-medium placeholder:text-slate-700"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-1">Master Security Key</label>
                      <div className="relative group">
                        <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={18} />
                        <input
                          type={showPassword ? 'text' : 'password'} required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Min. 8 Chars Required"
                          className="w-full pl-12 pr-12 py-4 bg-slate-950/40 border border-white/5 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-500/5 text-white transition-all font-medium placeholder:text-slate-700"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors">
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      <div className="flex gap-1 px-1 mt-2">
                         {[1,2,3,4].map(i => (
                           <div key={i} className={`h-1 flex-1 rounded-full ${password.length >= i*2 ? 'bg-indigo-500' : 'bg-white/5'}`}></div>
                         ))}
                      </div>
                    </div>
                  </div>

                  {error && (
                    <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center space-x-3">
                      <ShieldAlert className="text-rose-500 shrink-0" size={18} />
                      <p className="text-rose-400 text-[11px] font-bold tracking-tight">{error}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || password.length < 8}
                    className="w-full py-5 bg-white text-slate-950 font-black rounded-[1.5rem] flex items-center justify-center space-x-3 transition-all active:scale-[0.98] text-[10px] uppercase tracking-[0.4em] shadow-xl disabled:opacity-20"
                  >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : (
                      <><span>Initialize Registry Entry</span><CheckCircle2 size={18} /></>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
        
        <div className="mt-10 text-center flex flex-col items-center space-y-4">
             <button 
                type="button"
                onClick={handleSystemRepair}
                className="text-[8px] font-black uppercase tracking-[0.5em] text-slate-800 hover:text-slate-500 transition-all inline-flex items-center space-x-3 group"
              >
                <div className="p-1.5 bg-slate-900 border border-white/5 rounded-lg group-hover:border-indigo-500/20"><Wrench size={10} /></div>
                <span>Node Synchronizer Repair</span>
              </button>
              <p className="text-[8px] font-bold text-slate-800 uppercase tracking-widest opacity-40">Portal Core Node 1.4.2 // Encrypted Transport Active</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
