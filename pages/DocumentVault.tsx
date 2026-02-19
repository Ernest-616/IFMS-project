
import React, { useState, useEffect } from 'react';
import { 
  FileText, File as FileIcon, Search, Download, Trash2, 
  Sparkles, Upload, MoreVertical, X, Loader2, Database,
  Eye, Clock, ShieldCheck, Filter
} from 'lucide-react';
import { AcademicDocument, User, UserRole } from '../types';
import { INITIAL_DOCUMENTS } from '../constants';
import { summarizeIssue } from '../lib/gemini';

const DocumentVault: React.FC<{ user: User }> = ({ user }) => {
  const [docs, setDocs] = useState<AcademicDocument[]>([]);
  const [search, setSearch] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<AcademicDocument | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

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
    // Reusing summarize logic from lib/gemini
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

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">Digital Vault</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Secure institutional repository & document intelligence</p>
        </div>
        <button className="flex items-center space-x-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-xl">
          <Upload size={18} />
          <span>Provision File</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vault index..." 
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm focus:ring-4 focus:ring-slate-900/5 dark:text-white"
          />
        </div>
        <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl">
          <button className="px-4 py-1.5 bg-white dark:bg-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 shadow-sm">All</button>
          <button className="px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">Transcripts</button>
          <button className="px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">Research</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredDocs.map((doc) => (
          <div 
            key={doc.id}
            onClick={() => setSelectedDoc(doc)}
            className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-400 transition-all cursor-pointer group hover:shadow-2xl hover:shadow-indigo-500/10"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 transition-colors">
                {doc.type === 'PDF' ? <FileText className="text-rose-500" /> : <FileIcon className="text-blue-500" />}
              </div>
              <button className="p-2 text-slate-300 hover:text-slate-600">
                <MoreVertical size={16} />
              </button>
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-1 truncate">{doc.name}</h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{doc.category} • {doc.size}</p>
            <div className="mt-6 pt-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{new Date(doc.uploadedAt).toLocaleDateString()}</span>
              {doc.summary && <Sparkles size={14} className="text-indigo-500 animate-pulse" />}
            </div>
          </div>
        ))}
      </div>

      {selectedDoc && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md animate-in fade-in" onClick={() => setSelectedDoc(null)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-slate-200 dark:border-slate-800">
             <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/50">
               <div className="flex items-center space-x-4">
                 <div className="w-12 h-12 bg-slate-900 dark:bg-white rounded-2xl flex items-center justify-center text-white dark:text-slate-900">
                    <Database size={24} />
                 </div>
                 <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">{selectedDoc.name}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{selectedDoc.category} Index Node</p>
                 </div>
               </div>
               <button onClick={() => setSelectedDoc(null)} className="p-3 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-2xl transition-all">
                 <X size={20} className="text-slate-400" />
               </button>
             </div>
             
             <div className="p-10 space-y-8">
               <div className="grid grid-cols-3 gap-4">
                 <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-center">
                   <Clock size={16} className="mx-auto mb-2 text-slate-400" />
                   <p className="text-[9px] font-black text-slate-400 uppercase">Uploaded</p>
                   <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">{new Date(selectedDoc.uploadedAt).toLocaleDateString()}</p>
                 </div>
                 <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-center">
                   <ShieldCheck size={16} className="mx-auto mb-2 text-emerald-500" />
                   <p className="text-[9px] font-black text-slate-400 uppercase">Status</p>
                   <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">Verified</p>
                 </div>
                 <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-center">
                   <Filter size={16} className="mx-auto mb-2 text-indigo-500" />
                   <p className="text-[9px] font-black text-slate-400 uppercase">Format</p>
                   <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">{selectedDoc.type}</p>
                 </div>
               </div>

               <div className="bg-indigo-50 dark:bg-indigo-900/10 rounded-[2rem] p-8 border border-indigo-100 dark:border-indigo-900/30">
                 <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3 text-indigo-600 dark:text-indigo-400">
                      <Sparkles size={18} />
                      <span className="text-[10px] font-black uppercase tracking-widest">Document Intelligence</span>
                    </div>
                    {!selectedDoc.summary && !isSummarizing && (
                      <button 
                        onClick={() => handleSummarize(selectedDoc)}
                        className="text-[9px] font-black uppercase tracking-widest bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-900 shadow-sm"
                      >
                        Analyze Content
                      </button>
                    )}
                 </div>
                 {isSummarizing ? (
                   <div className="flex items-center space-x-3 py-4">
                     <Loader2 size={16} className="animate-spin text-indigo-500" />
                     <p className="text-xs font-bold text-indigo-400 italic">Performing deep contextual scan...</p>
                   </div>
                 ) : selectedDoc.summary ? (
                   <p className="text-sm font-medium text-indigo-800 dark:text-indigo-300 leading-relaxed">{selectedDoc.summary}</p>
                 ) : (
                   <p className="text-xs font-medium text-slate-400 italic">Summarization engine ready for this node.</p>
                 )}
               </div>

               <div className="flex space-x-4">
                 <button className="flex-1 py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black rounded-3xl text-xs uppercase tracking-widest shadow-xl flex items-center justify-center space-x-3">
                   <Download size={18} />
                   <span>Download Original</span>
                 </button>
                 <button className="p-5 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-3xl hover:bg-rose-100 transition-all border border-rose-100 dark:border-rose-900/30">
                   <Trash2 size={20} />
                 </button>
               </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentVault;
