
import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, Calendar, CheckCircle, TrendingUp,
  Users, Activity, Database, ShieldCheck, Cpu, 
  Clock, GraduationCap, RefreshCw, Sparkles, Megaphone, AlertTriangle,
  Plus, X, Send, Shield
} from 'lucide-react';
import { User, Issue, Appointment, IssueStatus, UserRole, Notice } from '../types';
import { analyzeInstitutionalHealth } from '../lib/gemini';
import { useNavigate } from 'react-router-dom';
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
  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 transition-all hover:border-slate-300 dark:hover:border-slate-700">
    <div className="flex items-center justify-between mb-3">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color} bg-opacity-10 dark:bg-opacity-20`}>
        <Icon className={color.replace('bg-', 'text-')} size={18} />
      </div>
      {trend && <span className="text-[9px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider">{trend}</span>}
    </div>
    <div>
      <p className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-widest">{label}</p>
      <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tracking-tight">{value}</p>
    </div>
  </div>
);

const NoticeBoard = ({ notices }: { notices: Notice[] }) => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden h-full flex flex-col">
    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/30 dark:bg-slate-800/20">
      <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
        <Megaphone size={14} className="mr-2 text-indigo-500" /> Administrative Directives
      </h3>
    </div>
    <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1 overflow-y-auto">
      {notices.length > 0 ? notices.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map(notice => (
        <div key={notice.id} className="p-5 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-all cursor-pointer">
          <div className="flex items-center justify-between mb-1.5">
             <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
               notice.category === 'URGENT' ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 border border-rose-100 dark:border-rose-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
             }`}>
               {notice.category}
             </span>
             <span className="text-[9px] text-slate-400 uppercase font-medium">{new Date(notice.timestamp).toLocaleDateString()}</span>
          </div>
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{notice.title}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">{notice.content}</p>
        </div>
      )) : (
        <div className="p-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">Feed is quiet</div>
      )}
    </div>
  </div>
);

const StudentDashboard: React.FC<DashboardProps> = ({ user, issues, appointments, notices }) => {
  const navigate = useNavigate();
  const myIssues = issues.filter(i => i.studentId === user.id);
  const myPending = myIssues.filter(i => i.status !== IssueStatus.CLOSED && i.status !== IssueStatus.RESOLVED);
  const nextAppt = appointments
    .filter(a => a.studentId === user.id && new Date(a.startTime) > new Date())
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Requests" value={myPending.length} icon={MessageSquare} color="bg-indigo-500" trend="Realtime" />
        <StatCard label="Academic Path" value="86%" icon={GraduationCap} color="bg-emerald-500" />
        <StatCard label="Term Credits" value="18" icon={CheckCircle} color="bg-blue-500" />
        <StatCard label="Institutional GPA" value="3.82" icon={TrendingUp} color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Temporal Engagement</p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{nextAppt ? nextAppt.title : 'No active sessions'}</h3>
              </div>
            </div>
            <button 
              onClick={() => navigate('/appointments')}
              className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold uppercase tracking-widest shadow-sm hover:opacity-90 transition-all active:scale-95"
            >
              Calendar Context
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Current Resolutions</h3>
              <button onClick={() => navigate('/issues')} className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">System Feed</button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {myPending.slice(0, 3).map(issue => (
                <div key={issue.id} className="p-6 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-all cursor-pointer" onClick={() => navigate('/issues')}>
                  <div className="flex items-center space-x-4">
                    <div className={`w-2 h-2 rounded-full ${issue.priority === 'CRITICAL' ? 'bg-rose-500' : 'bg-indigo-400'}`}></div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-white">{issue.title}</p>
                      <p className="text-[10px] text-slate-400 uppercase font-bold mt-1 tracking-wider">{issue.category}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-md uppercase tracking-widest">{issue.status}</span>
                </div>
              ))}
              {myPending.length === 0 && (
                <div className="p-12 text-center text-slate-400 font-bold text-xs uppercase tracking-widest">All institutional requests resolved</div>
              )}
            </div>
          </div>
        </div>

        <div className="h-full">
           <NoticeBoard notices={notices} />
        </div>
      </div>
    </div>
  );
};

const AdminDashboard: React.FC<DashboardProps> = ({ users, issues }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Network Uptime" value="99.98%" icon={Activity} color="bg-indigo-500" trend="Stable" />
        <StatCard label="Identity Nodes" value={users.length} icon={Users} color="bg-emerald-500" />
        <StatCard label="System Resolve" value={`${Math.round((issues.filter(i => i.status === 'RESOLVED').length / (issues.length || 1)) * 100)}%`} icon={Database} color="bg-amber-500" />
        <StatCard label="Security Core" value="Active" icon={ShieldCheck} color="bg-slate-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center">
            <Cpu size={14} className="mr-2 text-indigo-500" /> Infrastructure Node Status
          </h3>
          <div className="space-y-4">
            {[
              { name: 'Core API Gateway', status: 'Online', load: '12%' },
              { name: 'Distributed Registry', status: 'Online', load: '32%' },
              { name: 'Gemini Logic Mesh', status: 'Online', load: '8%' },
            ].map((svc, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-transparent">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{svc.name}</span>
                <div className="flex items-center space-x-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Load: {svc.load}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col h-full">
           <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center">
             System Load Intelligence
           </h3>
           <div className="flex-1 flex flex-col justify-center space-y-6">
              {[
                { label: 'Academic Processing', val: 78, col: 'bg-indigo-500' },
                { label: 'Security Handshakes', val: 42, col: 'bg-emerald-500' },
                { label: 'Data Serialization', val: 12, col: 'bg-amber-500' }
              ].map(item => (
                <div key={item.label}>
                   <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{item.label}</span>
                      <span className="text-[10px] font-bold text-slate-900 dark:text-white tabular-nums">{item.val}%</span>
                   </div>
                   <div className="h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full ${item.col}`} style={{ width: `${item.val}%` }}></div>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};

const LeadershipDashboard: React.FC<DashboardProps> = ({ issues, notices, onNoticeUpdate }) => {
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [newNotice, setNewNotice] = useState({ title: '', content: '', category: 'GENERAL' as any });

  const fetchInsight = async () => {
    setLoadingAi(true);
    const summary = await analyzeInstitutionalHealth(issues);
    setAiInsight(summary);
    setLoadingAi(false);
  };

  const handlePostNotice = (e: React.FormEvent) => {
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
  };

  useEffect(() => {
    fetchInsight();
  }, [issues]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center space-x-2 text-indigo-400">
              <Sparkles size={16} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Logic Insight Engine</span>
            </div>
            <p className="text-white text-sm font-medium leading-relaxed italic">
              {loadingAi ? 'Synthesizing...' : aiInsight || 'Calculating...'}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setShowNoticeModal(true)}
              className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all text-white shadow-lg shadow-indigo-600/20"
            >
              <Plus size={14} />
              <span>Broadcast Directive</span>
            </button>
            <button 
              onClick={fetchInsight}
              disabled={loadingAi}
              className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest border border-white/10 transition-all text-white disabled:opacity-50"
            >
              <RefreshCw size={14} className={loadingAi ? 'animate-spin' : ''} />
              <span>Sync Stats</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Institutional Backlog" value={issues.filter(i => i.status !== 'RESOLVED').length} icon={MessageSquare} color="bg-indigo-500" />
        <StatCard label="Critical Nodes" value={issues.filter(i => i.priority === 'CRITICAL').length} icon={AlertTriangle} color="bg-rose-500" />
        <StatCard label="Registry Sync" value="Nominal" icon={CheckCircle} color="bg-emerald-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
           <NoticeBoard notices={notices} />
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 h-full flex flex-col">
           <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">Department Resilience</h3>
           <div className="flex-1 space-y-6 flex flex-col justify-center">
              {[
                { name: 'Computer Science', load: 85, color: 'bg-indigo-500' },
                { name: 'Engineering', load: 42, color: 'bg-emerald-500' },
                { name: 'Arts & Science', load: 12, color: 'bg-amber-500' }
              ].map((staff, i) => (
                <div key={i}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{staff.name}</span>
                    <span className="text-[10px] font-bold text-slate-500 tabular-nums">{staff.load}%</span>
                  </div>
                  <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${staff.color}`} style={{ width: `${staff.load}%` }}></div>
                  </div>
                </div>
              ))}
           </div>
        </div>
      </div>

      {showNoticeModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in" onClick={() => setShowNoticeModal(false)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 border border-slate-200 dark:border-slate-800">
             <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
               <div className="flex items-center space-x-3">
                 <Shield size={20} className="text-indigo-600" />
                 <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-widest">Post Directive</h3>
               </div>
               <button onClick={() => setShowNoticeModal(false)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors">
                 <X size={18} className="text-slate-400" />
               </button>
             </div>
             <form onSubmit={handlePostNotice} className="p-8 space-y-6">
               <div className="space-y-1.5">
                 <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Directive Category</label>
                 <select 
                   value={newNotice.category}
                   onChange={(e) => setNewNotice({...newNotice, category: e.target.value as any})}
                   className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/5"
                 >
                   <option value="GENERAL">General Announcement</option>
                   <option value="ACADEMIC">Academic Directive</option>
                   <option value="URGENT">Urgent Broadcast</option>
                 </select>
               </div>
               <div className="space-y-1.5">
                 <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Title</label>
                 <input 
                   type="text" required
                   value={newNotice.title}
                   onChange={(e) => setNewNotice({...newNotice, title: e.target.value})}
                   className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/5"
                   placeholder="e.g. Q3 Compliance Measures"
                 />
               </div>
               <div className="space-y-1.5">
                 <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Broadcast Content</label>
                 <textarea 
                   rows={4} required
                   value={newNotice.content}
                   onChange={(e) => setNewNotice({...newNotice, content: e.target.value})}
                   className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/5"
                   placeholder="Provide the full institutional context..."
                 ></textarea>
               </div>
               <button type="submit" className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl text-[11px] uppercase tracking-widest shadow-xl flex items-center justify-center space-x-2">
                 <Send size={14} />
                 <span>Finalize Broadcast</span>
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
    switch (user.role) {
      case UserRole.STUDENT: return <StudentDashboard {...props} />;
      case UserRole.ADMIN: return <AdminDashboard {...props} />;
      default: return <LeadershipDashboard {...props} />;
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
            <span>{user.department}</span>
            <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
            <span className="text-indigo-600 dark:text-indigo-400">Authenticated Node</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight leading-none">
            {user.name.split(' ')[0]}'s Workstation
          </h1>
        </div>
        <div className="text-right">
           <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Temporal Sync</p>
           <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>

      {getDashboard()}
    </div>
  );
};

export default Overview;
