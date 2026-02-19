

import React, { useState, useEffect } from 'react';
import { 
  FileText, File as FileIcon, Search, Download, Trash2, 
  Sparkles, Upload, MoreVertical, X, Loader2, Database,
  Eye, Clock, ShieldCheck, Filter, ChevronRight, LayoutGrid, List,
  HardDrive, Share2, Info
} from 'lucide-react';
import { AcademicDocument, User, UserRole } from '../types';
import { INITIAL_DOCUMENTS } from '../constants';
import { summarizeIssue } from '../lib/gemini';

const DocumentVault: React.FC<{ user: User }> = ({ user }) => {
  const [docs, setDocs] = useState<AcademicDocument[]>([]);
  const [search, setSearch] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<AcademicDocument | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const stored = localStorage.getItem('intel_faculty_docs');
    if (stored) {
      setDocs(JSON.parse(stored));
    } else {
      setDocs(INITIAL_DOCUMENTS);
      localStorage.setItem('intel_faculty_docs', JSON.stringify(INITIAL_DOCUMENTS));
    }
  }, []);

  const handleSummarize = async (doc: AcademicDocument) => {
    if (doc.summary) return;
    setIsSummarizing(true);
    const summary = await summarizeIssue(doc.name, `Institutional document category: ${doc.category}. Content analysis required.`);
    const updated = docs.map(d => d.id === doc.id ? { ...d, summary } : d);
    setDocs(updated);
    localStorage.setItem('intel_faculty_docs', JSON.stringify(updated));
    setSelectedDoc({ ...doc, summary });
    setIsSummarizing(false);
  };

  const filteredDocs = docs.filter(d => 
    (user.role === UserRole.STUDENT ? d.ownerId === user.id : true) &&
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'PDF': return 'text-rose-500 bg-rose-50 dark:bg-rose-950/20';
      case 'DOCX': return 'text-blue-500 bg-blue-50 dark:bg-blue-950/20';
      case 'IMAGE': return 'text-amber-500 bg-amber-50 dark:bg-amber-950/20';
      default: return 'text-slate-500 bg-slate-50 dark:bg-slate-950/20';
    }
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-2">
            <HardDrive size={12} className="text-indigo-500" />
            <span>Encrypted Institutional Storage</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Digital Vault</h1>
        </div>
        <button className="flex items-center space-x-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-xl">
          <Upload size={18} />
          <span>Provision File Node</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
        <div className="relative flex-1 w-full lg:max-w-xl">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vault registry..." 
            className="w-full pl-14 pr-4 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/5 dark:text-white transition-all"
          />
        </div>
        <div className="flex items-center space-x-3 bg-slate-100 dark:bg-slate-800/50 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner">
          <button onClick={() => setViewMode('grid')} className={`p-2.5 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-400'}`}>
            <LayoutGrid size={18} />
          </button>
          <button onClick={() => setViewMode('list')} className={`p-2.5 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-400'}`}>
            <List size={18} />
          </button>
          <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>
          <button className="px-5 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500">Filter Registry</button>
        </div>
      </div>

      <div className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">
        <span>Institutional Root</span>
        <ChevronRight size={12} />
        <span className="text-indigo-600">Secure Vault Cluster</span>
      </div>

      <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-4"}>
        {filteredDocs.map((doc) => (
          <div 
            key={doc.id}
            onClick={() => setSelectedDoc(doc)}
            className={`
              bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 transition-all cursor-pointer group hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1
              ${viewMode === 'grid' ? 'p-8' : 'p-4 flex items-center justify-between'}
            `}
          >
            <div className={`flex items-start justify-between ${viewMode === 'grid' ? 'mb-8' : 'w-full'}`}>
              <div className="flex items-center space-x-4">
                <div className={`p-4 rounded-2xl transition-all group-hover:scale-110 ${getTypeColor(doc.type)}`}>
                  {doc.type === 'PDF' ? <FileText size={24} /> : <FileIcon size={24} />}
                </div>
                {/* Fixed unintentional comparison of boolean and string */}
                {viewMode !== 'grid' && (
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-[200px]">{doc.name}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{doc.category} • {doc.size}</p>
                  </div>
                )}
              </div>
              {viewMode === 'grid' && (
                <button className="p-2 text-slate-300 hover:text-slate-600 transition-colors opacity-0 group-hover:opacity-100">
                  <MoreVertical size={16} />
                </button>
              )}
            </div>
            
            {viewMode === 'grid' && (
              <>
                <h3 className="text-sm font-black text-slate-800 dark:text-white mb-1 truncate leading-tight">{doc.name}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{doc.category} • {doc.size}</p>
                <div className="mt-8 pt-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/40"></div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Verified</span>
                  </div>
                  {doc.summary && <Sparkles size={14} className="text-indigo-500 animate-pulse" />}
                </div>
              </>
            )}
            {viewMode === 'list' && (
              <div className="flex items-center space-x-12 px-6">
                 <span className="text-[10px] font-black text-slate-400 uppercase w-32">{new Date(doc.uploadedAt).toLocaleDateString()}</span>
                 <span className="text-[10px] font-black text-indigo-500 uppercase w-24">Encrypted</span>
                 <ChevronRight size={18} className="text-slate-300" />
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedDoc && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md animate-in fade-in" onClick={() => setSelectedDoc(null)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-4xl h-[80vh] rounded-[3.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row">
             
             {/* Main Preview Area */}
             <div className="flex-1 p-10 flex flex-col">
                <div className="flex justify-between items-center mb-12">
                  <div className="flex items-center space-x-5">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${getTypeColor(selectedDoc.type)}`}>
                      {selectedDoc.type === 'PDF' ? <FileText size={28} /> : <FileIcon size={28} />}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{selectedDoc.name}</h3>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">Registry node mapping: {selectedDoc.id}</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedDoc(null)} className="p-4 bg-slate-100 dark:bg-slate-800 rounded-3xl transition-all hover:rotate-90">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>

                <div className="flex-1 bg-slate-50 dark:bg-slate-950 rounded-[3rem] border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center p-12 group">
                   <div className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl group-hover:scale-105 transition-transform duration-500">
                     <FileText size={80} className="text-slate-100 dark:text-slate-800 mb-6" />
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Encrypted Document Preview Unavailable</p>
                     <p className="text-[9px] text-slate-400 mt-2 uppercase tracking-tight">Access restricted to authorized endpoints only.</p>
                   </div>
                </div>

                <div className="mt-10 flex space-x-4">
                  <button className="flex-1 py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black rounded-[1.5rem] text-[10px] uppercase tracking-[0.3em] shadow-xl flex items-center justify-center space-x-3 transition-all active:scale-95">
                    <Download size={18} />
                    <span>Download Official Node</span>
                  </button>
                  <button className="p-5 bg-slate-100 dark:bg-slate-800 rounded-[1.5rem] hover:text-indigo-600 transition-all">
                    <Share2 size={20} />
                  </button>
                  <button className="p-5 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-[1.5rem] hover:bg-rose-100 transition-all">
                    <Trash2 size={20} />
                  </button>
                </div>
             </div>

             {/* Intelligence Sidebar */}
             <div className="w-full md:w-80 bg-slate-50 dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 p-10 overflow-y-auto">
               <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-10 flex items-center">
                 <Sparkles size={16} className="mr-3 text-indigo-500" /> Intelligence
               </h4>

               <div className="space-y-8">
                 <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <Info size={14} className="text-indigo-500" />
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Contextual Meta</span>
                    </div>
                    <div className="space-y-3">
                      {[
                        { label: 'Integrity', val: 'Verified' },
                        { label: 'Clearance', val: 'Level 2' },
                        { label: 'Cluster', val: selectedDoc.category },
                      ].map(meta => (
                        <div key={meta.label} className="flex justify-between items-center p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                          <span className="text-[9px] font-black text-slate-400 uppercase">{meta.label}</span>
                          <span className="text-[10px] font-black text-slate-800 dark:text-slate-100">{meta.val}</span>
                        </div>
                      ))}
                    </div>
                 </div>

                 <div className="pt-8 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Automated Summary</span>
                      {!selectedDoc.summary && !isSummarizing && (
                        <button 
                          onClick={() => handleSummarize(selectedDoc)}
                          className="text-[8px] font-black uppercase tracking-widest bg-indigo-600 text-white px-2 py-1 rounded-md shadow-lg"
                        >
                          Scan
                        </button>
                      )}
                    </div>
                    {isSummarizing ? (
                      <div className="flex flex-col items-center space-y-3 py-6 text-center">
                        <Loader2 size={24} className="animate-spin text-indigo-500" />
                        <p className="text-[10px] font-bold text-indigo-400 italic">Analyzing Node Pattern...</p>
                      </div>
                    ) : selectedDoc.summary ? (
                      <div className="p-4 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-2xl border border-indigo-100 dark:border-indigo-900/20">
                        <p className="text-xs font-medium text-indigo-800 dark:text-indigo-300 leading-relaxed italic line-clamp-10">{selectedDoc.summary}</p>
                      </div>
                    ) : (
                      <div className="text-center py-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                         <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Analysis Node Idle</p>
                      </div>
                    )}
                 </div>

                 <div className="pt-8 space-y-3">
                   <button className="w-full py-4 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-black rounded-xl text-[9px] uppercase tracking-widest transition-all hover:bg-slate-300">
                     Extract Entities
                   </button>
                   <button className="w-full py-4 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-black rounded-xl text-[9px] uppercase tracking-widest transition-all hover:bg-slate-300">
                     Cross-Reference
                   </button>
                 </div>
               </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentVault;
