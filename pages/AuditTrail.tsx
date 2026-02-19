import React, { useState, useEffect } from 'react';
import { 
  Shield, Search, Filter, Clock, User as UserIcon, 
  Terminal, ArrowRight, Download, RefreshCw, AlertCircle,
  FileText, ShieldCheck, Activity, ChevronRight
} from 'lucide-react';
import { AuditLog, AuditAction } from '../types';
import { getAuditLogs, clearAuditLogs } from '../lib/audit';

const AuditTrail: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState<string>('ALL');

  const loadLogs = () => {
    setLogs(getAuditLogs());
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.description.toLowerCase().includes(search.toLowerCase()) ||
      log.userName.toLowerCase().includes(search.toLowerCase()) ||
      log.targetName?.toLowerCase().includes(search.toLowerCase());
    
    const matchesAction = filterAction === 'ALL' || log.action === filterAction;
    
    return matchesSearch && matchesAction;
  });

  const getActionColor = (action: AuditAction) => {
    switch (action) {
      case AuditAction.LOGIN: return 'text-emerald-500';
      case AuditAction.USER_DELETED: return 'text-rose-500';
      case AuditAction.USER_PROVISIONED: return 'text-indigo-500';
      case AuditAction.ISSUE_CREATED: return 'text-amber-500';
      case AuditAction.NOTICE_BROADCAST: return 'text-purple-500';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] mb-2">
            <Shield size={12} className="text-rose-500" />
            <span>Institutional Surveillance Node</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Audit Trail</h1>
        </div>
        <div className="flex items-center space-x-3">
          <button onClick={loadLogs} className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 transition-all text-slate-500">
            <RefreshCw size={18} />
          </button>
          <button className="flex items-center space-x-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl">
            <Download size={16} />
            <span>Export Archive</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 flex items-center space-x-4">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Events</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{logs.length}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 flex items-center space-x-4">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Security Status</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Nominal</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 flex items-center space-x-4">
          <div className="w-12 h-12 bg-rose-50 dark:bg-rose-900/20 text-rose-600 rounded-2xl flex items-center justify-center">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Anomalies Detected</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">0</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col lg:flex-row gap-6 items-center justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search registry logs..." 
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/5 dark:text-white"
            />
          </div>
          <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl overflow-x-auto w-full lg:w-auto">
            {['ALL', ...Object.values(AuditAction)].map((action) => (
              <button 
                key={action}
                onClick={() => setFilterAction(action)}
                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${filterAction === action ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-400'}`}
              >
                {action.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/30 text-slate-400 text-[9px] uppercase tracking-[0.2em] font-black">
              <tr>
                <th className="px-10 py-5">Timestamp</th>
                <th className="px-10 py-5">Originator Node</th>
                <th className="px-10 py-5">Directive Type</th>
                <th className="px-10 py-5">Contextual Description</th>
                <th className="px-10 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors group">
                  <td className="px-10 py-6">
                    <div className="flex items-center space-x-3 text-slate-400">
                      <Clock size={14} />
                      <span className="text-[11px] font-black tabular-nums">{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                      <span className="text-[10px] font-bold opacity-60">{new Date(log.timestamp).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                        <UserIcon size={14} className="text-slate-400" />
                      </div>
                      <span className="text-xs font-black text-slate-900 dark:text-white tracking-tight">{log.userName}</span>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <span className={`text-[10px] font-black uppercase tracking-widest ${getActionColor(log.action)}`}>
                      {log.action.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex items-center space-x-2">
                      <Terminal size={14} className="text-slate-300 shrink-0" />
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-400 tracking-tight">{log.description}</p>
                    </div>
                    {log.targetName && (
                      <div className="flex items-center mt-1 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <span className="mr-2">Affected Entity:</span>
                        <span className="text-indigo-500">{log.targetName}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-10 py-6 text-right">
                    <button className="p-2 opacity-0 group-hover:opacity-100 transition-all hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                      <ChevronRight size={18} className="text-slate-300" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredLogs.length === 0 && (
            <div className="py-24 text-center">
              <FileText size={48} className="mx-auto text-slate-100 dark:text-slate-800 mb-6" />
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em]">No activity detected in filtered registry</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuditTrail;