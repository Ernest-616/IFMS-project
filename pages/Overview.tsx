import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, Calendar, CheckCircle, TrendingUp,
  Users, Activity, Database, ShieldCheck, Cpu, 
  Clock, GraduationCap, RefreshCw, Sparkles, Megaphone, AlertTriangle,
  Plus, X, Send, Shield, Zap, Info, ChevronRight, BookOpen, Layers,
  Check, ArrowUpRight, Signal, Terminal
} from 'lucide-react';
import { User, Issue, Appointment, UserRole, Notice, AuditAction } from '../types';
import { analyzeInstitutionalHealth } from '../lib/gemini';
import { INITIAL_NOTICES } from '../constants';
import { createAuditEntry } from '../lib/audit';

interface DashboardProps {
  user: User;
  issues: Issue[];
  appointments: Appointment[];
  users: User[];
  notices: Notice[];
  onNoticeUpdate?: () => void;
}

const StatCard = ({ label, value, icon: Icon, color, trend }: { label: string, value: string | number, icon: any, color: string, trend?: string }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 transition-all hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-2xl hover:shadow-indigo-500/5 group">
    <div className="flex items-center justify-between mb-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color} bg-opacity-10 dark:bg-opacity-20 group-hover:scale-110 transition-transform`}>
        <Icon className={color.replace('bg-', 'text-')} size={24} />
      </div>
      {trend && (
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-lg uppercase tracking-wider flex items-center">
            <ArrowUpRight size={10} className="mr-1" /> {trend}
          </span>
        </div>
      )}
    </div>
    <div>
      <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">{label}</p>
      <p className="text-3xl font-black text-slate-900 dark:text-white mt-1 tracking-tighter">{value}</p>
    </div>
  </div>
);

const MiniLineChart = ({ color }: { color: string }) => (
  <svg className="h-8 w-24 overflow-visible" viewBox="0 0 100 30">
    <path 
      d="M0,25 Q15,5 30,20 T60,10 T100,22" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round"
      className={color}
    />
  </svg>
);

const InstitutionalPulse = () => (
  <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
    <div className="flex items-center justify-between mb-8">
      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
        <Signal size={14} className="mr-3 text-indigo-500" /> System Pulse
      </h3>
      <div className="flex items-center space-x-2">
        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
        <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Live Node</span>
      </div>
    </div>
    <div className="space-y-6">
      {[
        { time: '2m ago', event: 'Directive Authored', author: 'Dean\'s Office', icon: Megaphone, color: 'text-indigo-500' },
        { time: '15m ago', event: 'Registry Resolved', author: 'Dr. Smith', icon: CheckCircle, color: 'text-emerald-500' },
        { time: '1h ago', event: 'Vault Scanned', author: 'System Security', icon: ShieldCheck, color: 'text-amber-500' },
      ].map((pulse, i) => (
        <div key={i} className="flex items-start space-x-4">
          <div className={`p-2 rounded-xl bg-slate-50 dark:bg-slate-800 ${pulse.color}`}>
            <pulse.icon size={14} />
          </div>
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase mb-0.5 tracking-widest">{pulse.time}</p>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-tight">{pulse.event}</p>
            <p className="text-[9px] text-slate-500 uppercase mt-0.5 font-bold tracking-tight">Source: {pulse.author}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const StudentDashboard: React.FC<DashboardProps> = ({ issues, appointments }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard label="Academic Index" value="3.82" icon={TrendingUp} color="bg-indigo-500" trend="+0.1" />
      <StatCard label="Total Credits" value="104" icon={GraduationCap} color="bg-emerald-500" />
      <StatCard label="Pending Resolutes" value={issues.filter(i => i.status !== 'RESOLVED').length} icon={Clock} color="bg-amber-500" />
    </div>
    
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32 transition-transform group-hover:scale-110"></div>
        <div className="flex items-center justify-between mb-10">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter">Academic Roadmap</h3>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Institutional Milestones</p>
          </div>
          <BookOpen className="text-indigo-200" size={32} />
        </div>
        <div className="relative space-y-8">
          {[
            { stage: 'Semester Foundation', status: 'COMPLETED', date: 'Sept 2023', desc: 'Core modules finalized and credits awarded.' },
            { stage: 'Mid-Term Assessment', status: 'COMPLETED', date: 'Nov 2023', desc: 'Examination cluster analysis complete.' },
            { stage: 'Strategic Research', status: 'IN_PROGRESS', date: 'May 2024', desc: 'Thesis node currently in evaluation.' },
            { stage: 'Graduation Node', status: 'PENDING', date: 'July 2024', desc: 'Final clearance pending registry sync.' },
          ].map((step, i) => (
            <div key={i} className="flex items-start space-x-6 relative">
              {i < 3 && <div className="absolute left-[15px] top-10 w-0.5 h-10 bg-slate-100 dark:bg-slate-800"></div>}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                step.status === 'COMPLETED' ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 
                step.status === 'IN_PROGRESS' ? 'bg-indigo-600 border-indigo-600 text-white animate-pulse shadow-lg shadow-indigo-600/20' : 'bg-transparent border-slate-200 dark:border-slate-800'
              }`}>
                {step.status === 'COMPLETED' ? <Check size={14} /> : <div className="w-1.5 h-1.5 rounded-full bg-current"></div>}
              </div>
              <div className="flex-1 pb-2">
                <div className="flex items-center justify-between">
                  <p className={`text-sm font-black ${step.status === 'PENDING' ? 'text-slate-400' : 'text-slate-900 dark:text-white'}`}>{step.stage}</p>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{step.date}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-4 space-y-8">
        <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
          <div className="relative z-10">
            <h4 className="text-xl font-black mb-2 tracking-tight">AI Academic Hub</h4>
            <p className="text-indigo-100 text-xs leading-relaxed font-medium mb-6">Ask Portal AI for guidance on your thesis roadmap or module registration.</p>
            <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:scale-105 transition-all active:scale-95">Open Terminal</button>
          </div>
          <Sparkles className="absolute -bottom-10 -right-10 w-40 h-40 text-white/10 -rotate-12 group-hover:scale-110 transition-transform duration-700" />
        </div>
        <InstitutionalPulse />
      </div>
    </div>
  </div>
);

const AdminDashboard: React.FC<DashboardProps> = ({ users }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <StatCard label="Network Uptime" value="99.9%" icon={Signal} color="bg-emerald-500" />
      <StatCard label="Provisioned Nodes" value={users.length} icon={Users} color="bg-indigo-500" />
      <StatCard label="Registry Sync" value="Optimized" icon={Database} color="bg-slate-500" />
      <StatCard label="Security Logins" value="1.2k" icon={ShieldCheck} color="bg-amber-500" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter">Infrastructure Cluster</h3>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Real-time Node Status</p>
          </div>
          <Cpu className="text-indigo-500" size={24} />
        </div>
        <div className="space-y-8">
           {[
             { name: 'Authentication Engine', load: 42, status: 'NOMINAL' },
             { name: 'Registry Logic Layer', load: 18, status: 'NOMINAL' },
             { name: 'Digital Vault Mirror', load: 65, status: 'SYNCING' },
             { name: 'Broadcast Subsystem', load: 5, status: 'IDLE' },
           ].map((sys, i) => (
             <div key={i} className="space-y-3">
               <div className="flex justify-between items-center">
                 <span className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-tight">{sys.name}</span>
                 <div className="flex items-center space-x-2">
                   <div className={`w-1.5 h-1.5 rounded-full ${sys.status === 'NOMINAL' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                   <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{sys.status}</span>
                 </div>
               </div>
               <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                 <div className={`h-full transition-all duration-1000 ${sys.load > 60 ? 'bg-amber-500' : 'bg-indigo-500'}`} style={{ width: `${sys.load}%` }}></div>
               </div>
             </div>
           ))}
        </div>
      </div>
      <div className="lg:col-span-5 bg-slate-900 rounded-[3rem] p-10 text-white border border-slate-800 relative overflow-hidden group">
         <div className="absolute -bottom-20 -right-20 p-10 opacity-5 group-hover:scale-110 transition-transform duration-700">
           <Terminal size={240} />
         </div>
         <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8">Auth Audit Stream</h3>
         <div className="space-y-6 relative z-10">
           {[
             { log: 'Key Rotation Success', time: '12:04:15', status: 'SECURE' },
             { log: 'Node Access Granted', time: '11:45:02', status: 'VERIFIED' },
             { log: 'Mirror Sync Initiated', time: '10:30:58', status: 'PENDING' },
             { log: 'New Admin Provisioned', time: '09:15:22', status: 'SYSTEM' },
           ].map((log, i) => (
             <div key={i} className="flex items-center justify-between border-b border-white/5 pb-4">
               <div>
                <p className="text-xs font-bold text-slate-200 tracking-tight">{log.log}</p>
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">{log.time}</p>
               </div>
               <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest border border-indigo-400/20 px-2 py-1 rounded-md">{log.status}</span>
             </div>
           ))}
         </div>
         <button className="mt-10 text-[10px] font-black uppercase tracking-[0.3em] text-white hover:text-indigo-400 flex items-center transition-colors">
           Access Full Terminal <ChevronRight size={14} className="ml-1" />
         </button>
      </div>
    </div>
  </div>
);

const LeadershipDashboard: React.FC<DashboardProps> = ({ user: currentUser, issues, notices, onNoticeUpdate }) => {
  const [aiInsight, setAiInsight] = useState<any>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [newNotice, setNewNotice] = useState({ title: '', content: '', category: 'GENERAL' as any });

  const fetchInsight = async () => {
    setLoadingAi(true);
    const result = await analyzeInstitutionalHealth(issues);
    setAiInsight(result);
    setLoadingAi(false);
  };

  useEffect(() => {
    fetchInsight();
  }, [issues]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 relative z-10">
          <div className="space-y-6 max-w-2xl">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">Intelligence Core</h3>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">Portal AI Synthesis</p>
              </div>
            </div>
            {loadingAi ? (
              <div className="flex items-center space-x-4 py-2">
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-400 text-sm font-bold italic">Synthesizing node metadata...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-slate-700 dark:text-slate-200 text-xl font-black leading-tight tracking-tight">
                  {aiInsight?.loadSummary || "Institutional efficacy is nominal. Coordination nodes are operating at peak efficiency levels."}
                </p>
                <div className="flex items-center space-x-6">
                   <div className="flex items-center space-x-2">
                    <Signal size={14} className="text-emerald-500" />
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Health: {aiInsight?.healthScore || 98}%</span>
                   </div>
                   <div className="flex items-center space-x-2">
                    <TrendingUp size={14} className="text-indigo-500" />
                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{aiInsight?.criticalTrend || "Standard Flow"}</span>
                   </div>
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setShowNoticeModal(true)}
              className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl hover:scale-105 transition-all active:scale-95 flex items-center"
            >
              <Megaphone size={16} className="mr-3" /> Broadcast Directive
            </button>
            <button onClick={fetchInsight} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 transition-all">
              <RefreshCw size={20} className={loadingAi ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Pending Resolutes" value={issues.filter(i => i.status !== 'RESOLVED').length} icon={MessageSquare} color="bg-indigo-500" />
        <StatCard label="Response Velocity" value="1.4h" icon={Clock} color="bg-emerald-500" trend="-12%" />
        <StatCard label="Faculty Efficacy" value="94%" icon={GraduationCap} color="bg-amber-500" />
        <StatCard label="Network Uptime" value="Nominal" icon={Signal} color="bg-slate-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="px-10 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Strategic Directives</h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notices.slice(0, 3).map(notice => (
              <div key={notice.id} className="p-10 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-all group">
                <div className="flex items-start justify-between gap-6">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center space-x-4">
                      <span className={`text-[9px] font-black px-3 py-1 rounded-lg border ${
                        notice.category === 'URGENT' ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-slate-100 text-slate-500 border-transparent'
                      }`}>
                        {notice.category}
                      </span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{new Date(notice.timestamp).toLocaleDateString()}</span>
                    </div>
                    <h4 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight group-hover:text-indigo-600 transition-colors">{notice.title}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 font-medium">{notice.content}</p>
                  </div>
                  <ChevronRight size={20} className="text-slate-300 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <InstitutionalPulse />
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center">
              <TrendingUp size={16} className="mr-3 text-indigo-500" /> Resolution Data
            </h3>
            <div className="space-y-6">
              {[
                { dept: 'Comp Sci', val: 92, trend: 'UP' },
                { dept: 'Mech Eng', val: 45, trend: 'DOWN' },
                { dept: 'Business', val: 78, trend: 'STABLE' },
              ].map((d, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">{d.dept}</p>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{d.val}% Efficacy</p>
                  </div>
                  <div className="flex items-end space-x-1">
                    {[30, 45, 60, 55, 70, 85].map((h, idx) => (
                      <div key={idx} className={`w-1 rounded-t-sm ${idx === 5 ? 'bg-indigo-500' : 'bg-slate-100 dark:bg-slate-800'}`} style={{ height: `${h * (d.val / 100)}px` }}></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showNoticeModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in" onClick={() => setShowNoticeModal(false)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-slate-200 dark:border-slate-800">
             <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950/50">
               <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-[0.3em]">Institutional Broadcast</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Strategic Command Interface</p>
               </div>
               <button onClick={() => setShowNoticeModal(false)} className="p-3 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-2xl transition-all">
                 <X size={24} className="text-slate-400" />
               </button>
             </div>
             <form onSubmit={(e) => {
                e.preventDefault();
                const notice: Notice = {
                  id: Math.random().toString(36).substr(2, 9),
                  authorId: currentUser.id,
                  authorName: currentUser.name,
                  title: newNotice.title,
                  content: newNotice.content,
                  category: newNotice.category,
                  timestamp: new Date().toISOString()
                };
                const stored = JSON.parse(localStorage.getItem('intel_faculty_notices') || '[]');
                localStorage.setItem('intel_faculty_notices', JSON.stringify([notice, ...stored]));
                
                createAuditEntry(
                  currentUser, 
                  AuditAction.NOTICE_BROADCAST, 
                  `Broadcasted institutional directive: ${notice.title}`, 
                  { id: notice.id, name: notice.title }
                );
                
                setShowNoticeModal(false);
                setNewNotice({ title: '', content: '', category: 'GENERAL' });
                if (onNoticeUpdate) onNoticeUpdate();
             }} className="p-10 space-y-6">
               <div className="space-y-1.5">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Clearance Level</label>
                 <select 
                   value={newNotice.category}
                   onChange={(e) => setNewNotice({...newNotice, category: e.target.value as any})}
                   className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-bold dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                 >
                   <option value="GENERAL">General Broadcast</option>
                   <option value="ACADEMIC">Academic Node</option>
                   <option value="URGENT">Urgent Directive</option>
                 </select>
               </div>
               <div className="space-y-1.5">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Directive Headline</label>
                 <input 
                   type="text" required
                   value={newNotice.title}
                   onChange={(e) => setNewNotice({...newNotice, title: e.target.value})}
                   className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-bold dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                   placeholder="e.g. Assessment Protocol Q3"
                 />
               </div>
               <div className="space-y-1.5">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Full Context</label>
                 <textarea 
                   rows={4} required
                   value={newNotice.content}
                   onChange={(e) => setNewNotice({...newNotice, content: e.target.value})}
                   className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-bold dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                   placeholder="Enter directive metadata..."
                 ></textarea>
               </div>
               <button type="submit" className="w-full py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black rounded-2xl text-[10px] uppercase tracking-[0.4em] shadow-xl transition-all active:scale-[0.98] mt-4">
                 Authorize Broadcast
               </button>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

const Overview: React.FC<{ user: User }> = ({ user }) => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);

  const loadRegistry = () => {
    const storedIssues = localStorage.getItem('intel_faculty_issues');
    const storedAppts = localStorage.getItem('intel_faculty_appointments');
    const storedUsers = localStorage.getItem('intel_faculty_directory');
    const storedNotices = localStorage.getItem('intel_faculty_notices');

    if (storedIssues) setIssues(JSON.parse(storedIssues));
    if (storedAppts) setAppointments(JSON.parse(storedAppts));
    if (storedUsers) setUsers(JSON.parse(storedUsers));
    
    if (storedNotices) {
      setNotices(JSON.parse(storedNotices));
    } else {
      setNotices(INITIAL_NOTICES as Notice[]);
      localStorage.setItem('intel_faculty_notices', JSON.stringify(INITIAL_NOTICES));
    }
  };

  useEffect(() => {
    loadRegistry();
  }, []);

  const getDashboard = () => {
    const props: DashboardProps = { user, issues, appointments, users, notices, onNoticeUpdate: loadRegistry };
    if (user.role === UserRole.STUDENT) return <StudentDashboard {...props} />; 
    if (user.role === UserRole.ADMIN) return <AdminDashboard {...props} />;
    return <LeadershipDashboard {...props} />;
  };

  return (
    <div className="space-y-10 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center space-x-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">
            <span>{user.department}</span>
            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-500/50"></div>
            <span className="text-indigo-600 dark:text-indigo-400">Registry Hub Verified</span>
          </div>
          <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">
            Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-indigo-400">{user.name.split(' ')[0]}</span>
          </h1>
        </div>
        <div className="text-right hidden sm:block">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] mb-2">Registry Time</p>
           <p className="text-3xl font-black text-slate-900 dark:text-white tabular-nums tracking-tighter">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>

      {getDashboard()}
    </div>
  );
};

export default Overview;