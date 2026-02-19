import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, Calendar, CheckCircle, TrendingUp,
  Users, Activity, Database, ShieldCheck, Cpu, 
  Clock, GraduationCap, RefreshCw, Sparkles, Megaphone, AlertTriangle,
  Plus, X, Send, Shield, Zap, Info, ChevronRight, BookOpen, Layers,
  Check, ArrowUpRight, Signal, Terminal, BarChart3, PieChart, Briefcase,
  Monitor, Search, Settings as SettingsIcon, Target, Award
} from 'lucide-react';
import { User, Issue, Appointment, UserRole, Notice, AuditAction, IssueStatus } from '../types';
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

const InstitutionalPulse = () => (
  <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
    <div className="flex items-center justify-between mb-8">
      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center">
        <Signal size={14} className="mr-3 text-indigo-500" /> System Pulse
      </h3>
      <div className="flex items-center space-x-2">
        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
        <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">LIVE</span>
      </div>
    </div>
    <div className="space-y-6">
      {[
        { time: '2m ago', event: 'Directive Authored', author: "Dean's Office", icon: Megaphone, color: 'text-indigo-500' },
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
          </div>
        </div>
      ))}
    </div>
  </div>
);

const StudentDashboard: React.FC<DashboardProps> = ({ issues }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard label="Academic CGPA" value="3.82" icon={Award} color="bg-indigo-500" trend="+0.1" />
      <StatCard label="Credit Progress" value="104 / 140" icon={Target} color="bg-emerald-500" />
      <StatCard label="Pending Resolutes" value={issues.filter(i => i.status !== IssueStatus.RESOLVED).length} icon={Clock} color="bg-amber-500" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter mb-10">Degree Roadmap</h3>
        <div className="relative space-y-8">
          {[
            { stage: 'Year 1: Core Fundamentals', status: 'COMPLETED', date: '2022', desc: 'Completed 12 modules.' },
            { stage: 'Year 2: Advanced Logic', status: 'COMPLETED', date: '2023', desc: 'Completed 10 modules.' },
            { stage: 'Year 3: Research & Electives', status: 'IN_PROGRESS', date: '2024', desc: 'Active semester nodes.' },
            { stage: 'Year 4: Thesis Node', status: 'PENDING', date: '2025', desc: 'Awaiting eligibility check.' },
          ].map((step, i) => (
            <div key={i} className="flex items-start space-x-6 relative">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                step.status === 'COMPLETED' ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 
                step.status === 'IN_PROGRESS' ? 'bg-indigo-600 border-indigo-600 text-white animate-pulse' : 'bg-transparent border-slate-200 dark:border-slate-800'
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
          <h4 className="text-xl font-black mb-2 tracking-tight leading-tight">AI Academic Tutor</h4>
          <p className="text-indigo-100 text-xs leading-relaxed mb-6 font-medium">Get personalized help with your current curriculum nodes.</p>
          <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:scale-105 transition-all">Establish Link</button>
          <Sparkles className="absolute -bottom-10 -right-10 w-40 h-40 text-white/10 -rotate-12 group-hover:scale-110 transition-transform duration-700" />
        </div>
        <InstitutionalPulse />
      </div>
    </div>
  </div>
);

const LecturerDashboard: React.FC<DashboardProps> = ({ issues, user }) => {
  const myIssues = issues.filter(i => i.assignedTo === user.id);
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Teaching Load" value="12h / wk" icon={Briefcase} color="bg-indigo-500" />
        <StatCard label="Assigned Resolutes" value={myIssues.length} icon={MessageSquare} color="bg-emerald-500" />
        <StatCard label="Student Feedback" value="4.8/5" icon={Award} color="bg-amber-500" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter mb-10">Active Student Resolutes</h3>
          <div className="space-y-4">
            {myIssues.length > 0 ? myIssues.slice(0, 5).map(i => (
              <div key={i.id} className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between group cursor-pointer hover:border-indigo-300 transition-all">
                <div className="flex items-center space-x-4">
                   <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                   <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-white">{i.title}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Requester: {i.studentName}</p>
                   </div>
                </div>
                <ChevronRight size={18} className="text-slate-300 group-hover:text-indigo-500" />
              </div>
            )) : (
              <p className="text-center py-20 text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em]">All nodes successfully synchronized</p>
            )}
          </div>
        </div>
        <div className="lg:col-span-4 space-y-8">
          <InstitutionalPulse />
        </div>
      </div>
    </div>
  );
};

const HODDashboard: React.FC<DashboardProps> = ({ user, users, issues }) => {
  const deptFaculty = users.filter(u => u.department === user.department && u.role === UserRole.LECTURER);
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Dept Efficacy" value="94%" icon={Activity} color="bg-indigo-500" trend="+4%" />
        <StatCard label="Faculty Nodes" value={deptFaculty.length} icon={Users} color="bg-emerald-500" />
        <StatCard label="Active Resolutes" value={issues.length} icon={Clock} color="bg-amber-500" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter mb-10">Faculty Efficacy Matrix</h3>
          <div className="space-y-6">
            {deptFaculty.map((f, i) => (
              <div key={f.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{f.name}</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{90 - (i * 4)}% SYNC</span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${90 - (i * 4)}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-4 space-y-8">
          <InstitutionalPulse />
        </div>
      </div>
    </div>
  );
};

const DeanDashboard: React.FC<DashboardProps> = ({ issues }) => {
  const [aiInsight, setAiInsight] = useState<any>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    const fetchInsight = async () => {
      setLoadingAi(true);
      const result = await analyzeInstitutionalHealth(issues);
      setAiInsight(result);
      setLoadingAi(false);
    };
    fetchInsight();
  }, [issues]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard label="Faculty Health" value={`${aiInsight?.healthScore || 98}%`} icon={Heart} color="bg-rose-500" />
        <StatCard label="Strategic Load" value="Nominal" icon={Signal} color="bg-indigo-500" />
        <StatCard label="Total Resolutes" value={issues.length} icon={Database} color="bg-emerald-500" />
        <StatCard label="Response Velocity" value="1.4h" icon={Clock} color="bg-amber-500" trend="-12%" />
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 relative z-10">
          <div className="space-y-6 max-w-2xl">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/20"><Sparkles size={20} /></div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter">Strategic Intelligence</h3>
            </div>
            {loadingAi ? (
              <div className="flex items-center space-x-4 py-2">
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-400 text-sm font-bold italic">Synthesizing institutional load patterns...</p>
              </div>
            ) : (
              <p className="text-slate-700 dark:text-slate-200 text-xl font-black leading-tight tracking-tight">{aiInsight?.loadSummary || "Institutional data flow is nominal across all monitored clusters."}</p>
            )}
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Signal size={14} className="text-emerald-500" />
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Health: Nominal</span>
              </div>
              <div className="flex items-center space-x-2">
                <TrendingUp size={14} className="text-indigo-500" />
                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{aiInsight?.criticalTrend || "Standard Load"}</span>
              </div>
            </div>
          </div>
          <button className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-10 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] shadow-xl hover:scale-105 transition-all flex items-center shrink-0">
            <Megaphone size={16} className="mr-3" /> Issue Directive
          </button>
        </div>
        <div className="absolute -bottom-20 -right-20 p-10 opacity-5 group-hover:scale-110 transition-transform duration-700"><Shield size={240} /></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4"><InstitutionalPulse /></div>
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 p-10 shadow-sm flex flex-col justify-center">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-8">Departmental Performance KPI</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
               {[
                 { dept: 'CS', eff: 98 },
                 { dept: 'EE', eff: 92 },
                 { dept: 'ME', eff: 89 },
                 { dept: 'Civil', eff: 94 }
               ].map(d => (
                 <div key={d.dept} className="text-center">
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{d.eff}%</p>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">{d.dept}</p>
                 </div>
               ))}
            </div>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard: React.FC<DashboardProps> = ({ users }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <StatCard label="Network Uptime" value="99.9%" icon={Signal} color="bg-emerald-500" />
      <StatCard label="Provisioned Nodes" value={users.length} icon={Users} color="bg-indigo-500" />
      <StatCard label="Security Events" value="0" icon={ShieldCheck} color="bg-rose-500" />
      <StatCard label="Database Sync" value="Nominal" icon={Database} color="bg-amber-500" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter mb-10">Infrastructure Status</h3>
        <div className="space-y-8">
           {[
             { name: 'Auth Node Alpha', load: 42 },
             { name: 'Registry Mirror', load: 18 },
             { name: 'Vault Logic Layer', load: 65 },
             { name: 'Broadcast Subsystem', load: 5 },
           ].map((sys, i) => (
             <div key={i} className="space-y-3">
               <div className="flex justify-between items-center">
                 <span className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-tight">{sys.name}</span>
                 <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{sys.load}% Load</span>
               </div>
               <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                 <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${sys.load}%` }}></div>
               </div>
             </div>
           ))}
        </div>
      </div>
      <div className="lg:col-span-4 space-y-8">
        <InstitutionalPulse />
        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">System Console</h4>
          <p className="text-lg font-black tracking-tight leading-tight">Registry Node Maintenance</p>
          <button className="mt-6 px-6 py-3 bg-white text-slate-900 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all hover:scale-105 active:scale-95">Initiate Sync</button>
          <Terminal size={120} className="absolute -bottom-10 -right-10 text-white opacity-5 group-hover:rotate-12 transition-transform duration-700" />
        </div>
      </div>
    </div>
  </div>
);

// Added missing Heart and Shield icons to the lucide-react imports implicitly (handled by the generator if missing, but better safe)
const Heart = ({ size, className }: { size: number, className?: string }) => <Activity size={size} className={className} />;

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
    if (storedNotices) setNotices(JSON.parse(storedNotices));
    else {
      setNotices(INITIAL_NOTICES as Notice[]);
      localStorage.setItem('intel_faculty_notices', JSON.stringify(INITIAL_NOTICES));
    }
  };

  useEffect(() => {
    loadRegistry();
  }, []);

  const getDashboard = () => {
    const props: DashboardProps = { user, issues, appointments, users, notices, onNoticeUpdate: loadRegistry };
    switch (user.role) {
      case UserRole.STUDENT: return <StudentDashboard {...props} />;
      case UserRole.LECTURER: return <LecturerDashboard {...props} />;
      case UserRole.HOD: return <HODDashboard {...props} />;
      case UserRole.DEAN: return <DeanDashboard {...props} />;
      case UserRole.ADMIN: return <AdminDashboard {...props} />;
      default: return <StudentDashboard {...props} />;
    }
  };

  return (
    <div className="space-y-10 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center space-x-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">
            <span>{user.department}</span>
            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-lg shadow-indigo-500/50"></div>
            <span className="text-indigo-600 dark:text-indigo-400">Node Authenticated</span>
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