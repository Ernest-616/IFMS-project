import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, ChevronRight, Tag, X, CheckCircle2,
  Clock, AlertCircle, MessageSquare, Sparkles, RefreshCw, Send,
  User as UserIcon, Shield, Check, ListChecks, Zap, BrainCircuit
} from 'lucide-react';
import { User, Issue, IssueStatus, IssuePriority, UserRole, Comment, AuditAction } from '../types';
import { ISSUE_CATEGORIES, INITIAL_ISSUES } from '../constants';
import { summarizeIssue, generateResolutionPlan, analyzeIssuePriority } from '../lib/gemini';
import { createAuditEntry } from '../lib/audit';

interface IssueCenterProps {
  user: User;
}

const IssueCenter: React.FC<IssueCenterProps> = ({ user }) => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [showNewIssueModal, setShowNewIssueModal] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'assigned' | 'resolved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiRoadmap, setAiRoadmap] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingRoadmap, setLoadingRoadmap] = useState(false);
  const [isAnalyzingPriority, setIsAnalyzingPriority] = useState(false);
  const [newComment, setNewComment] = useState('');
  
  const [newIssue, setNewIssue] = useState({
    title: '',
    category: ISSUE_CATEGORIES[0],
    description: ''
  });

  useEffect(() => {
    const stored = localStorage.getItem('intel_faculty_issues');
    if (stored) {
      setIssues(JSON.parse(stored));
    } else {
      setIssues(INITIAL_ISSUES as Issue[]);
      localStorage.setItem('intel_faculty_issues', JSON.stringify(INITIAL_ISSUES));
    }
  }, []);

  const saveIssues = (updated: Issue[]) => {
    setIssues(updated);
    localStorage.setItem('intel_faculty_issues', JSON.stringify(updated));
  };

  const handleClaimIssue = () => {
    if (!selectedIssue) return;
    handleUpdateStatus(selectedIssue.id, IssueStatus.ASSIGNED);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedIssue) return;

    const comment: Comment = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      userName: user.name,
      text: newComment,
      timestamp: new Date().toISOString()
    };

    const updated = issues.map(i => {
      if (i.id === selectedIssue.id) {
        return { ...i, comments: [...(i.comments || []), comment], updatedAt: new Date().toISOString() };
      }
      return i;
    });

    saveIssues(updated);
    createAuditEntry(user, AuditAction.ISSUE_COMMENTED, `Added official commentary to resolution node.`, { id: selectedIssue.id, name: selectedIssue.title });
    
    setSelectedIssue(updated.find(i => i.id === selectedIssue.id) || null);
    setNewComment('');
  };

  const fetchAiInsights = async (issue: Issue) => {
    setLoadingSummary(true);
    const summary = await summarizeIssue(issue.title, issue.description);
    setAiSummary(summary);
    setLoadingSummary(false);
  };

  const fetchAiRoadmap = async (issue: Issue) => {
    setLoadingRoadmap(true);
    const roadmap = await generateResolutionPlan(issue.title, issue.description);
    setAiRoadmap(roadmap);
    setLoadingRoadmap(false);
  };

  useEffect(() => {
    if (selectedIssue) {
      setAiSummary(null);
      setAiRoadmap(null);
      fetchAiInsights(selectedIssue);
    }
  }, [selectedIssue]);

  const handleCreateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzingPriority(true);
    
    try {
      // Intelligent Priority Assignment
      const aiPriority = await analyzeIssuePriority(newIssue.title, newIssue.description);
      
      const issue: Issue = {
        id: Math.random().toString(36).substr(2, 9),
        studentId: user.id,
        studentName: user.name,
        title: newIssue.title,
        description: newIssue.description,
        category: newIssue.category,
        priority: aiPriority,
        status: IssueStatus.SUBMITTED,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        comments: []
      };
      
      saveIssues([issue, ...issues]);
      createAuditEntry(user, AuditAction.ISSUE_CREATED, `Provisioned resolution request node with AI priority: ${aiPriority}`, { id: issue.id, name: issue.title });
      
      setShowNewIssueModal(false);
      setNewIssue({ title: '', category: ISSUE_CATEGORIES[0], description: '' });
    } finally {
      setIsAnalyzingPriority(false);
    }
  };

  const handleUpdateStatus = (issueId: string, newStatus: IssueStatus) => {
    const updated = issues.map(i => {
      if (i.id === issueId) {
        return { 
          ...i, 
          status: newStatus, 
          updatedAt: new Date().toISOString(),
          assignedTo: user.id,
          assignedName: user.name
        };
      }
      return i;
    });
    
    const issueObj = issues.find(i => i.id === issueId);
    if (issueObj) {
      createAuditEntry(user, AuditAction.ISSUE_UPDATED, `Transitioned resolution node status to ${newStatus}.`, { id: issueId, name: issueObj.title });
    }
    
    saveIssues(updated);
    if (selectedIssue?.id === issueId) {
      setSelectedIssue(updated.find(i => i.id === issueId) || null);
    }
  };

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         issue.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const isStudent = user.role === UserRole.STUDENT;
    if (isStudent && issue.studentId !== user.id) return false;
    
    if (activeTab === 'assigned' && issue.status !== IssueStatus.ASSIGNED && issue.status !== IssueStatus.IN_PROGRESS) return false;
    if (activeTab === 'resolved' && issue.status !== IssueStatus.RESOLVED && issue.status !== IssueStatus.CLOSED) return false;
    
    return matchesSearch;
  });

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Resolutions</h1>
          <p className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Registry node tracking</p>
        </div>
        {user.role === UserRole.STUDENT && (
          <button 
            onClick={() => setShowNewIssueModal(true)}
            className="flex items-center justify-center space-x-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-sm hover:opacity-90 transition-all active:scale-95"
          >
            <Plus size={18} />
            <span>Create Request</span>
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-6 items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full md:w-auto">
            {['all', 'assigned', 'resolved'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === tab ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative flex-1 md:max-w-xs w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by title..." 
              className="w-full pl-11 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-slate-900/5 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredIssues.length > 0 ? (
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 text-[10px] uppercase tracking-widest font-bold">
                <tr>
                  <th className="px-8 py-4">Reference</th>
                  <th className="px-8 py-4">Context Node</th>
                  <th className="px-8 py-4">Requester</th>
                  <th className="px-8 py-4 text-center">Urgency (AI Assessed)</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredIssues.map((issue) => (
                  <tr 
                    key={issue.id} 
                    onClick={() => setSelectedIssue(issue)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors cursor-pointer group"
                  >
                    <td className="px-8 py-6 text-xs font-bold text-slate-400 tabular-nums">#ISS-{issue.id.slice(0, 4).toUpperCase()}</td>
                    <td className="px-8 py-6">
                      <p className="text-sm font-bold text-slate-800 dark:text-white">{issue.title}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{issue.category}</p>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-3">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${issue.studentName}&size=32`} className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" alt="" />
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{issue.studentName}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg border ${
                          issue.priority === 'CRITICAL' ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 border-rose-100 dark:border-rose-900' : 
                          issue.priority === 'HIGH' ? 'bg-orange-50 dark:bg-orange-950/30 text-orange-600 border-orange-100 dark:border-orange-900' :
                          issue.priority === 'MEDIUM' ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 border-blue-100 dark:border-blue-900' :
                          'bg-slate-50 dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800'
                        }`}>
                          {issue.priority}
                        </span>
                        <BrainCircuit size={12} className="text-indigo-400 opacity-60" />
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`text-[10px] font-bold uppercase ${
                         issue.status === 'RESOLVED' ? 'text-emerald-500' : 'text-indigo-500'
                      }`}>
                        {issue.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <ChevronRight size={18} className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">No records detected in terminal</div>
          )}
        </div>
      </div>

      {selectedIssue && (
        <div className="fixed inset-0 z-[100] flex items-center justify-end">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in" onClick={() => setSelectedIssue(null)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-xl h-full shadow-2xl overflow-hidden animate-in slide-in-from-right duration-300 flex flex-col border-l border-slate-200 dark:border-slate-800 font-sans">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
              <div className="flex items-center space-x-3">
                 <div className="w-8 h-8 bg-slate-900 dark:bg-white rounded-lg flex items-center justify-center text-white dark:text-slate-900">
                    <Shield size={16} />
                 </div>
                 <h3 className="text-sm font-bold text-slate-800 dark:text-white tracking-tight">Reference #ISS-{selectedIssue.id.slice(0, 4).toUpperCase()}</h3>
              </div>
              <button onClick={() => setSelectedIssue(null)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors">
                <X size={20} className="text-slate-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-10 pb-32">
              <div className="space-y-4">
                <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/30 p-6 rounded-2xl">
                  <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 mb-3">
                    <Sparkles size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Logic Insight</span>
                  </div>
                  <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300 leading-relaxed italic">
                    {loadingSummary ? 'Parsing node metadata...' : aiSummary}
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <BrainCircuit size={20} className="text-indigo-500" />
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Automated Priority</p>
                      <p className="text-sm font-black text-slate-800 dark:text-white mt-1">{selectedIssue.priority}</p>
                    </div>
                  </div>
                  <div className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
                    <span className="text-[9px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">AI Classified</span>
                  </div>
                </div>

                {user.role !== UserRole.STUDENT && (
                  <div className="bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/20 p-6 rounded-2xl group">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400">
                        <ListChecks size={16} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Resolution Roadmap</span>
                      </div>
                      {!aiRoadmap && !loadingRoadmap && (
                        <button 
                          onClick={() => fetchAiRoadmap(selectedIssue)}
                          className="text-[8px] font-bold uppercase tracking-widest bg-emerald-600 text-white px-2 py-1 rounded-md transition-all active:scale-95"
                        >
                          Generate Plan
                        </button>
                      )}
                    </div>
                    {loadingRoadmap ? (
                      <div className="flex items-center space-x-2 py-2">
                        <RefreshCw size={12} className="animate-spin text-emerald-500" />
                        <span className="text-[10px] font-bold text-emerald-500 uppercase">Calculating Strategy...</span>
                      </div>
                    ) : aiRoadmap ? (
                      <div className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300 whitespace-pre-line leading-relaxed">
                        {aiRoadmap}
                      </div>
                    ) : (
                      <p className="text-[10px] font-bold text-slate-400 uppercase italic">Institutional resolution planning available.</p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{selectedIssue.title}</h2>
                <div className="flex items-center space-x-4 mt-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                   <span>{new Date(selectedIssue.createdAt).toLocaleDateString()}</span>
                   <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                   <span>{selectedIssue.category}</span>
                </div>
              </div>

              <div className="space-y-4">
                 <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Primary Context</h4>
                 <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{selectedIssue.description}</p>
                 </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Correspondence Audit</h4>
                <div className="space-y-4">
                  {selectedIssue.comments && selectedIssue.comments.map((comment) => (
                    <div key={comment.id} className={`flex space-x-3 ${comment.userId === user.id ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.userName}&size=32`} className="w-8 h-8 rounded-lg shrink-0 border border-slate-200 dark:border-slate-800" alt="" />
                      <div className={`p-4 rounded-2xl text-xs max-w-[85%] ${comment.userId === user.id ? 'bg-slate-900 text-white rounded-tr-none' : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-tl-none border border-slate-100 dark:border-slate-700'}`}>
                        <p className="text-[9px] font-bold opacity-60 mb-1 uppercase tracking-widest">{comment.userName} • {new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        <p className="font-medium leading-relaxed">{comment.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {user.role !== UserRole.STUDENT && (
                <div className="pt-8 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Institutional Directives</h4>
                  {selectedIssue.status === IssueStatus.SUBMITTED ? (
                    <button 
                      onClick={handleClaimIssue}
                      className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl text-xs uppercase tracking-widest flex items-center justify-center space-x-2 active:scale-[0.98] transition-all"
                    >
                      <Check size={16} />
                      <span>Assign to self</span>
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {[IssueStatus.IN_PROGRESS, IssueStatus.RESOLVED].map(status => (
                        <button
                          key={status}
                          onClick={() => handleUpdateStatus(selectedIssue.id, status)}
                          className={`py-3 text-[10px] font-bold rounded-xl border transition-all uppercase tracking-widest ${
                            selectedIssue.status === status ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-400'
                          }`}
                        >
                          {status.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 shrink-0">
               <form onSubmit={handleAddComment} className="flex items-center space-x-2">
                 <input 
                  type="text" 
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Record institutional input..."
                  className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-4 focus:ring-slate-900/5 dark:text-white transition-all"
                 />
                 <button type="submit" className="w-12 h-12 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl flex items-center justify-center hover:opacity-90 active:scale-95 transition-all">
                   <Send size={18} />
                 </button>
               </form>
            </div>
          </div>
        </div>
      )}

      {showNewIssueModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in" onClick={() => setShowNewIssueModal(false)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 border border-slate-200 dark:border-slate-800">
            {isAnalyzingPriority && (
              <div className="absolute inset-0 z-[110] bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center space-y-6">
                 <div className="relative">
                    <RefreshCw size={48} className="animate-spin text-indigo-600" />
                    <BrainCircuit size={24} className="absolute inset-0 m-auto text-indigo-600" />
                 </div>
                 <div className="text-center">
                    <p className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">Portal AI Classifying Node</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Analyzing Urgency & Institutional Impact...</p>
                 </div>
              </div>
            )}
            
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-widest">Provision Request</h3>
              <button onClick={() => setShowNewIssueModal(false)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors">
                <X size={20} className="text-slate-400" />
              </button>
            </div>
            
            <form onSubmit={handleCreateIssue} className="p-8 space-y-6">
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Category</label>
                  <select 
                    value={newIssue.category}
                    onChange={(e) => setNewIssue({...newIssue, category: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm dark:text-white outline-none focus:ring-4 focus:ring-slate-900/5 transition-all"
                  >
                    {ISSUE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>

                <div className="p-4 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-900/20 flex items-center space-x-3">
                   <div className="p-2 bg-indigo-600 text-white rounded-lg">
                      <Zap size={14} />
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Smart Priority Analysis</p>
                      <p className="text-[9px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">Urgency will be automatically assigned via institutional reasoning.</p>
                   </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Title</label>
                  <input 
                    type="text" required
                    value={newIssue.title}
                    onChange={(e) => setNewIssue({...newIssue, title: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm dark:text-white outline-none focus:ring-4 focus:ring-slate-900/5 transition-all" 
                    placeholder="Summarize context..."
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Full Statement</label>
                  <textarea 
                    rows={4} required
                    value={newIssue.description}
                    onChange={(e) => setNewIssue({...newIssue, description: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm dark:text-white outline-none focus:ring-4 focus:ring-slate-900/5 transition-all"
                    placeholder="Provide all metadata relevant to this request..."
                  ></textarea>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isAnalyzingPriority}
                className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-sm transition-all active:scale-[0.98] text-[11px] uppercase tracking-widest flex items-center justify-center space-x-2"
              >
                <span>Authorize & Classified Submission</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssueCenter;