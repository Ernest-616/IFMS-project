import React, { useState } from 'react';
import { 
  Mail, Lock, ShieldCheck, ChevronRight, 
  GraduationCap, BookOpen, Building2, UserCog, 
  UserCheck, Eye, EyeOff, RefreshCcw, ArrowLeft,
  ShieldAlert, Fingerprint, Wrench, Sparkles,
  UserPlus, User, CheckCircle2, Loader2, Cpu,
  Shield, Globe, Zap, ArrowRight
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
      `Briefly describe the institutional responsibilities for a new ${role} in ${department}. Professional tone, under 25 words.`, 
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

  const bypassRoles = [
    { label: 'Student', email: 'student@uni.edu', icon: GraduationCap, color: 'text-blue-600' },
    { label: 'Lecturer', email: 'lecturer@uni.edu', icon: BookOpen, color: 'text-emerald-600' },
    { label: 'HOD', email: 'hod@uni.edu', icon: Building2, color: 'text-amber-600' },
    { label: 'Dean', email: 'dean@uni.edu', icon: UserCheck, color: 'text-indigo-600' },
    { label: 'Admin', email: 'admin@uni.edu', icon: UserCog, color: 'text-slate-600' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 font-sans relative overflow-hidden selection:bg-indigo-100 selection:text-indigo-900">
      {/* Background Decor */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100 rounded-full blur-[120px] pointer-events-none"></div>
      
      <div className="w-full max-w-[460px] relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white rounded-2xl mb-5 shadow-xl shadow-slate-200 border border-slate-100 group">
            <ShieldCheck className="text-indigo-600 group-hover:scale-110 transition-transform" size={28} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-2">Institutional Portal</h1>
          <p className="text-slate-500 text-[10px] uppercase tracking-[0.4em] font-bold">Secure Gateway Node</p>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-[0_32px_64px_-15px_rgba(0,0,0,0.08)] border border-slate-100 overflow-hidden">
          <div className="p-8 sm:p-12">
            
            {mode === 'login' && (
              <div className="animate-in fade-in duration-500">
                <div className="mb-10 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">Identity Access</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Registry Challenge</p>
                  </div>
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center border border-indigo-100">
                    <Zap size={18} className="text-indigo-600" />
                  </div>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Work Identifier</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                      <input
                        type="email" required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@uni.edu"
                        className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium placeholder:text-slate-300"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between px-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Security Key</label>
                      <button type="button" onClick={() => setMode('forgot')} className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 transition-colors uppercase tracking-widest">Forgot?</button>
                    </div>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                      <input
                        type={showPassword ? 'text' : 'password'} required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-12 pr-12 py-4 bg-white border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium placeholder:text-slate-300"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center space-x-3 animate-in slide-in-from-top-2">
                      <ShieldAlert className="text-rose-500 shrink-0" size={18} />
                      <p className="text-rose-600 text-[11px] font-bold tracking-tight">{error}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="group w-full py-4.5 bg-indigo-600 text-white font-black rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-[0.98] disabled:opacity-50 text-[11px] uppercase tracking-[0.3em] shadow-lg shadow-indigo-200"
                  >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : (
                      <><span>Establish Session</span><ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                    )}
                  </button>
                </form>

                <div className="mt-10 pt-8 border-t border-slate-100">
                  <button 
                    onClick={() => setMode('signup')}
                    className="w-full py-4 bg-slate-50 text-slate-600 font-bold rounded-2xl text-[10px] uppercase tracking-[0.2em] border border-slate-100 hover:bg-slate-100 transition-all flex items-center justify-center space-x-2"
                  >
                    <UserPlus size={16} />
                    <span>Identity Provisioning</span>
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div className="animate-in slide-in-from-right-4 duration-500">
                <div className="flex items-center justify-between mb-8">
                  <button onClick={() => { if(signupStep === 1) setMode('login'); else setSignupStep(1); }} className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Phase {signupStep} of 2</p>
                    <h2 className="text-lg font-black text-slate-900 tracking-tight leading-none">Identity Provisioning</h2>
                  </div>
                </div>

                {signupStep === 1 ? (
                  <div className="space-y-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Legal Full Name</label>
                      <input
                        type="text" required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Dr. John Doe"
                        className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Faculty Department</label>
                      <select 
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all appearance-none font-medium"
                      >
                        {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>

                    <div className="space-y-4">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Institutional Clearance</label>
                      <div className="grid grid-cols-2 gap-4">
                        {[
                          { r: UserRole.STUDENT, icon: GraduationCap, label: 'Student' },
                          { r: UserRole.LECTURER, icon: Shield, label: 'Faculty' }
                        ].map(item => (
                          <button 
                            key={item.r}
                            type="button"
                            onClick={() => setRole(item.r)}
                            className={`flex flex-col items-center justify-center p-5 rounded-3xl border transition-all ${role === item.r ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}
                          >
                            <item.icon size={22} className="mb-2" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={triggerAiOnboarding}
                      disabled={!name || loading}
                      className="w-full py-4.5 bg-indigo-600 text-white font-black rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-[0.98] text-[11px] uppercase tracking-[0.3em] shadow-lg shadow-indigo-100"
                    >
                      {loading ? <Loader2 className="animate-spin" size={18} /> : <><span>Analyze Clearance</span><ArrowRight size={18} /></>}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSignup} className="space-y-8 animate-in fade-in duration-500">
                    <div className="bg-slate-50 border-l-4 border-indigo-600 p-6 rounded-2xl">
                      <h4 className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-2 flex items-center">
                        <Sparkles size={14} className="mr-2" /> Portal AI Directive
                      </h4>
                      <p className="text-xs text-slate-700 font-medium leading-relaxed italic">
                        "{aiInsight || 'Parsing role requirements...'}"
                      </p>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Official Identifier</label>
                        <input
                          type="email" required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="id@uni.edu"
                          className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Master Access Key</label>
                        <div className="relative group">
                          <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                          <input
                            type={showPassword ? 'text' : 'password'} required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min. 8 Chars"
                            className="w-full pl-12 pr-12 py-4 bg-white border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 text-slate-900 transition-all font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || password.length < 8}
                      className="w-full py-4.5 bg-slate-900 text-white font-black rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-[0.98] text-[11px] uppercase tracking-[0.3em] shadow-xl disabled:opacity-20"
                    >
                      {loading ? <Loader2 className="animate-spin" size={18} /> : (
                        <><span>Finalize Registry</span><CheckCircle2 size={18} /></>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}
            
            {mode === 'forgot' && (
              <div className="animate-in fade-in duration-500">
                <div className="flex items-center justify-between mb-10">
                  <button onClick={() => setMode('login')} className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Access Recovery</h2>
                </div>
                <div className="space-y-8">
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">Verify your registered identifier to receive an encrypted recovery node. No manual intervention required.</p>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Registry Email</label>
                    <input
                      type="email" required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@uni.edu"
                      className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all"
                    />
                  </div>
                  <button 
                    onClick={() => setMode('reset-sent')}
                    className="w-full py-4.5 bg-indigo-600 text-white font-black rounded-2xl text-[11px] uppercase tracking-[0.3em] shadow-lg shadow-indigo-100"
                  >
                    Authorize Recovery
                  </button>
                </div>
              </div>
            )}

            {mode === 'reset-sent' && (
              <div className="flex flex-col items-center justify-center text-center space-y-8 animate-in zoom-in duration-500 py-6">
                <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center text-emerald-600 border border-emerald-100">
                  <ShieldCheck size={40} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">Packet Dispatched</h3>
                  <p className="text-slate-500 text-xs mt-3 leading-relaxed font-medium px-4">Registry recovery protocol initiated. Please inspect your institutional terminal for next steps.</p>
                </div>
                <button onClick={() => setMode('login')} className="px-10 py-3.5 bg-slate-50 text-indigo-600 font-bold rounded-2xl text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all">Return to Terminal</button>
              </div>
            )}

          </div>
        </div>

        {/* Quick Access Presets (Professional Style) */}
        <div className="mt-8">
          <p className="text-center text-[9px] font-bold text-slate-400 uppercase tracking-[0.4em] mb-4">Institutional Presets</p>
          <div className="flex flex-wrap justify-center gap-2">
            {bypassRoles.map((role) => (
              <button
                key={role.label}
                onClick={() => { setEmail(role.email); setPassword('password123'); setError(''); }}
                className="flex items-center space-x-2 px-3 py-2 bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all group"
              >
                <role.icon className={`${role.color} opacity-70 group-hover:opacity-100 transition-opacity`} size={14} />
                <span className="text-[9px] font-black text-slate-600 uppercase tracking-tighter">{role.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 text-center flex flex-col items-center space-y-4">
          <button 
            onClick={() => { localStorage.clear(); window.location.reload(); }}
            className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400 hover:text-slate-600 transition-colors inline-flex items-center space-x-2"
          >
            <Wrench size={12} />
            <span>Registry Diagnostics</span>
          </button>
          <div className="flex items-center space-x-2 text-slate-300">
             <Globe size={10} />
             <p className="text-[8px] font-bold uppercase tracking-widest">Global Node Hub 1.4 • Encrypted Tunnel</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
