
import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, Calendar, CheckCircle, TrendingUp,
  Users, Activity, Database, ShieldCheck, Cpu, 
  Clock, GraduationCap, RefreshCw, Sparkles, Megaphone, AlertTriangle,
  Plus, X, Send, Shield, Zap, Info, ChevronRight, BookOpen, Layers,
  Check
} from 'lucide-react';
import { User, Issue, Appointment, IssueStatus, UserRole, Notice } from '../types';
import { analyzeInstitutionalHealth } from '../lib/gemini';
import { INITIAL_NOTICES } from '../constants';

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
      {trend && <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1 rounded-lg uppercase tracking-wider">{trend}</span>}
    </div>
    <div>
      <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">{label}</p>
      <p className="text-3xl font-black text-slate-900 dark:text-white mt-1 tracking-tighter">{value}</p>
    </div>
  </div>
);

const MiniChart = ({ data, color }: { data: number[], color: string }) => (
  <div className="h-10 w-28 flex items-end space-x-1">
    {data.map((v, i) => (
      <div key={i} className={`${color} opacity-40 rounded-t-md w-full`} style={{ height: `${v}%` }}></div>
    ))}
  </div>
);

const ActivityPulse = () => (
  <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8">
    <div className="flex items-center justify-between mb-8">
      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
        <Zap size={16} className="mr-3 text-amber-500" /> Institutional Pulse
      </h3>
      <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Node</span>
      </div>
    </div>
    <div className="space-y-6">
      {[
        { time: '2m ago', event: 'Directive Authored', author: 'Dean Dean' },
        { time: '15m ago', event: 'Registry Resolved', author: 'Dr. Smith' },
        { time: '1h ago', event: 'Vault Scanned', author: 'System Admin' },
      ].map((pulse, i) => (
        <div key={i} className="flex items-start space-x-5">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-2 shrink-0"></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">{pulse.time}</p>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{pulse.event}</p>
            <p className="text-[10px] text-slate-500 uppercase mt-0.5 font-medium tracking-wide">Author: {pulse.author}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const StudentDashboard: React.FC<DashboardProps> = ({ issues, appointments }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard label="GPA Benchmark" value="3.82" icon={TrendingUp} color="bg-indigo-500" trend="+0.1" />
      <StatCard label="Credits Earned" value="104" icon={CheckCircle} color="bg-emerald-500" />
      <StatCard label="Pending Tasks" value={issues.filter(i => i.status !== 'RESOLVED').length} icon={Clock} color="bg-amber-500" />
    </div>
    
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32"></div>
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8">Academic Roadmap</h3>
        <div className="relative space-y-10">
          {[
            { stage: 'Semester Start', status: 'COMPLETED', date: 'Sept 2023' },
            { stage: 'Mid-Term Assessment', status: 'COMPLETED', date: 'Nov 2023' },
            { stage: 'Thesis Defense', status: 'IN_PROGRESS', date: 'May 2024' },
            { stage: 'Graduation Node', status: 'PENDING', date: 'July 2024' },
          ].map((step, i) => (
            <div key={i} className="flex items-center space-x-6 relative">
              {i < 3 && <div className="absolute left-4 top-10 w-0.5 h-10 bg-slate-100 dark:bg-slate-800"></div>}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 ${
                step.status === 'COMPLETED' ? 'bg-emerald-500 border-emerald-500 text-white' : 
                step.status === 'IN_PROGRESS' ? 'bg-indigo-600 border-indigo-600 text-white animate-pulse' : 'bg-transparent border-slate-200 dark:border-slate-800'
              }`}>
                {/* Fixed: Check component is now correctly imported */}
                {step.status === 'COMPLETED' ? <Check size={14} /> : <div className="w-1.5 h-1.5 rounded-full bg-current"></div>}
              </div>
              <div className="flex-1">
                <p className={`text-sm font-bold ${step.status === 'PENDING' ? 'text-slate-400' : 'text-slate-900 dark:text-white'}`}>{step.stage}</p>
                <p className="text-[10px] font-black text-slate-400 uppercase mt-1 tracking-widest">{step.date} • {step.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="lg:col-span-4 space-y-8">
        <ActivityPulse />
        <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white shadow-2xl">
          <BookOpen className="mb-6 opacity-40" size={32} />
          <h4 className="text-xl font-black mb-2 tracking-tight">Need Support?</h4>
          <p className="text-indigo-100 text-xs leading-relaxed font-medium mb-6">Our Portal AI and departmental heads are available for strategic academic consultation.</p>
          <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all">Request Slot</button>
        </div>
      </div>
    </div>
  </div>
);

const AdminDashboard: React.FC<DashboardProps> = ({ users }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <StatCard label="Network Uptime" value="99.9%" icon={Activity} color="bg-emerald-500" />
      <StatCard label="Identity Nodes" value={users.length} icon={Users} color="bg-indigo-500" />
      <StatCard label="Registry Sync" value="Nominal" icon={Database} color="bg-slate-500" />
      <StatCard label="Auth Challenges" value="4.2k" icon={ShieldCheck} color="bg-amber-500" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-10 flex items-center">
          <Cpu size={16} className="mr-3 text-indigo-500" /> Infrastructure Health
        </h3>
        <div className="space-y-8">
           {['Authentication Cluster', 'Document Encryption Engine', 'Logic Layer 3', 'Database Mirroring'].map((sys, i) => (
             <div key={i} className="space-y-3">
               <div className="flex justify-between items-center">
                 <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{sys}</span>
                 <span className="text-[10px] font-black text-emerald-500 uppercase">Operational</span>
               </div>
               <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                 <div className="h-full bg-indigo-500 rounded-full w-[95%]"></div>
               </div>
             </div>
           ))}
        </div>
      </div>
      <div className="lg:col-span-5 bg-slate-900 rounded-[3rem] p-10 text-white border border-slate-800 relative overflow-hidden group">
         <div className="absolute bottom-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform">
           <Layers size={140} />
         </div>
         <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8">System Audit Trail</h3>
         <div className="space-y-6 relative z-10">
           {[
             { log: 'Security Key Rotation Success', time: '12:04' },
             { log: 'New Admin Provisioned', time: '10:15' },
             { log: 'Registry Optimization Complete', time: '09:30' },
             { log: 'Encryption Protocol V2.3 Applied', time: '04:00' },
           ].map((log, i) => (
             <div key={i} className="flex items-center justify-between border-b border-white/5 pb-4">
               <span className="text-xs font-bold text-slate-300">{log.log}</span>
               <span className="text-[10px] font-black text-slate-500 uppercase">{log.time}</span>
             </div>
           ))}
         </div>
         <button className="mt-10 text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 flex items-center">
           View Full Audit <ChevronRight size={14} className="ml-1" />
         </button>
      </div>
    </div>
  </div>
);

const LeadershipDashboard: React.FC<DashboardProps> = ({ issues, notices, onNoticeUpdate }) => {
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
      <div className="bg-slate-900 rounded-[3rem] p-10 border border-slate-800 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full -mr-40 -mt-40 blur-3xl group-hover:bg-indigo-500/20 transition-all duration-700"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 relative z-10">
          <div className="space-y-6 max-w-3xl">
            <div className="flex items-center space-x-3 text-indigo-400">
              <Sparkles size={24} className="animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">Intelligence Core Activated</span>
            </div>
            {loadingAi ? (
              <div className="flex items-center space-x-4 py-2">
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-400 text-base font-medium italic">Synthesizing node metadata from global registry...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-white text-2xl font-black leading-tight tracking-tight">
                  {aiInsight?.loadSummary || "Institutional health is nominal. Strategic nodes are operating at peak efficiency."}
                </p>
                <div className="flex items-center space-x-4">
                   <span className="px-4 py-1.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase rounded-xl border border-emerald-500/20 tracking-widest">Health Index: {aiInsight?.healthScore || 98}%</span>
                   <span className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">• {aiInsight?.criticalTrend || "Observing standard academic flux"}</span>
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button 
              onClick={() => setShowNoticeModal(true)}
              className="flex items-center space-x-3 bg-indigo-600 hover:bg-indigo-700 px-8 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all text-white shadow-2xl shadow-indigo-600/30 hover:scale-105 active:scale-95"
            >
              <Plus size={20} />
              <span>Broadcast Directive</span>
            </button>
            <button onClick={fetchInsight} className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl text-white border border-white/10 transition-all">
              <RefreshCw size={22} className={loadingAi ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Pending Resolutes" value={issues.filter(i => i.status !== 'RESOLVED').length} icon={MessageSquare} color="bg-indigo-500" />
        <StatCard label="Response Velocity" value="1.4h" icon={Clock} color="bg-emerald-500" trend="-12%" />
        <StatCard label="Faculty Efficacy" value="94%" icon={GraduationCap} color="bg-amber-500" />
        <StatCard label="Registry Sync" value="Nominal" icon={ShieldCheck} color="bg-slate-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
           <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
             <div className="px-10 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Strategic Feed</h3>
             </div>
             <div className="divide-y divide-slate-100 dark:divide-slate-800">
               {notices.slice(0, 4).map(notice => (
                 <div key={notice.id} className="p-10 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-all group">
                   <div className="flex items-start justify-between gap-6">
                     <div className="space-y-3 flex-1">
                        <div className="flex items-center space-x-4">
                          <span className={`text-[10px] font-black px-3 py-1 rounded-xl border ${
                            notice.category === 'URGENT' ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 border-rose-100 dark:border-rose-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-transparent'
                          }`}>
                            {notice.category}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(notice.timestamp).toLocaleDateString()}</span>
                        </div>
                        <h4 className="text-xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors tracking-tight">{notice.title}</h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 font-medium">{notice.content}</p>
                     </div>
                     <button className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl opacity-0 group-hover:opacity-100 transition-all">
                       <ChevronRight size={20} className="text-slate-400" />
                     </button>
                   </div>
                 </div>
               ))}
             </div>
           </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
           <ActivityPulse />
           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8">
             <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center">
               <TrendingUp size={16} className="mr-3 text-indigo-500" /> Resolution Velocity
             </h3>
             <div className="space-y-8">
               {[
                 { dept: 'Comp Sci', val: 92, trend: [20, 40, 35, 70, 60, 92] },
                 { dept: 'Mech Eng', val: 45, trend: [80, 70, 65, 50, 45, 45] },
                 { dept: 'Business', val: 78, trend: [30, 45, 60, 55, 70, 78] },
               ].map((d, i) => (
                 <div key={i} className="flex items-center justify-between">
                   <div>
                     <p className="text-xs font-black text-slate-700 dark:text-slate-300">{d.dept}</p>
                     <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-widest">{d.val}% Efficacy</p>
                   </div>
                   <MiniChart data={d.trend} color={d.val > 80 ? 'bg-indigo-500' : d.val > 60 ? 'bg-emerald-500' : 'bg-amber-500'} />
                 </div>
               ))}
             </div>
           </div>
        </div>
      </div>

      {showNoticeModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm animate-in fade-in" onClick={() => setShowNoticeModal(false)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-slate-200 dark:border-slate-800">
             <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/50">
               <div className="flex items-center space-x-4">
                 <div className="w-12 h-12 bg-slate-900 dark:bg-white rounded-[1.25rem] flex items-center justify-center text-white dark:text-slate-900">
                    <Megaphone size={24} />
                 </div>
                 <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-[0.2em]">Publish Directive</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Strategic Broadcast Node</p>
                 </div>
               </div>
               <button onClick={() => setShowNoticeModal(false)} className="p-3 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-2xl transition-all">
                 <X size={24} className="text-slate-400" />
               </button>
             </div>
             <form onSubmit={(e) => {
                e.preventDefault();
                const notice: Notice = {
                  id: Math.random().toString(36).substr(2, 9),
                  authorId: 'leadership',
                  authorName: 'Faculty Leadership',
                  title: newNotice.title,
                  content: newNotice.content,
                  category: newNotice.category,
                  timestamp: new Date().toISOString()
                };
                const stored = JSON.parse(localStorage.getItem('intel_faculty_notices') || '[]');
                localStorage.setItem('intel_faculty_notices', JSON.stringify([notice, ...stored]));
                setShowNoticeModal(false);
                setNewNotice({ title: '', content: '', category: 'GENERAL' });
                if (onNoticeUpdate) onNoticeUpdate();
             }} className="p-12 space-y-8">
               <div className="space-y-3">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Classification</label>
                 <select 
                   value={newNotice.category}
                   onChange={(e) => setNewNotice({...newNotice, category: e.target.value as any})}
                   className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] text-sm font-bold dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all appearance-none"
                 >
                   <option value="GENERAL">General Broadcast</option>
                   <option value="ACADEMIC">Academic Node</option>
                   <option value="URGENT">Urgent Override</option>
                 </select>
               </div>
               <div className="space-y-3">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Directive Headline</label>
                 <input 
                   type="text" required
                   value={newNotice.title}
                   onChange={(e) => setNewNotice({...newNotice, title: e.target.value})}
                   className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] text-sm font-bold dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                   placeholder="e.g. Q3 Assessment Compliance"
                 />
               </div>
               <div className="space-y-3">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Strategic Context</label>
                 <textarea 
                   rows={4} required
                   value={newNotice.content}
                   onChange={(e) => setNewNotice({...newNotice, content: e.target.value})}
                   className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] text-sm font-bold dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                   placeholder="Provide the full strategic context..."
                 ></textarea>
               </div>
               <button type="submit" className="w-full py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black rounded-[2rem] text-xs uppercase tracking-[0.4em] shadow-2xl transition-all active:scale-[0.98] mt-6">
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
            <div className="w-2 h-2 bg-indigo-500 rounded-full shadow-lg shadow-indigo-500/50"></div>
            <span className="text-indigo-600 dark:text-indigo-400">Node Sync Verified</span>
          </div>
          <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">
            Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-indigo-400">{user.name.split(' ')[0]}</span>
          </h1>
        </div>
        <div className="text-right">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] mb-2">Temporal Lock</p>
           <p className="text-3xl font-black text-slate-900 dark:text-white tabular-nums tracking-tighter">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>

      {getDashboard()}
    </div>
  );
};

export default Overview;
