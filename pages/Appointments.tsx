
import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, Clock, Video, User as UserIcon, Check, X, 
  Plus, ExternalLink, Sparkles, RefreshCw, FileText, ChevronRight, Zap
} from 'lucide-react';
import { User, Appointment, UserRole } from '../types';
import { INITIAL_APPOINTMENTS, MOCK_USERS } from '../constants';
import { generateMeetingAgenda } from '../lib/gemini';

interface AppointmentsProps {
  user: User;
}

const Appointments: React.FC<AppointmentsProps> = ({ user }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [view, setView] = useState<'upcoming' | 'past'>('upcoming');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [aiAgenda, setAiAgenda] = useState<string | null>(null);
  const [loadingAgenda, setLoadingAgenda] = useState(false);
  const [newRequest, setNewRequest] = useState({
    title: '',
    facultyId: '',
    date: '',
    time: '',
    context: ''
  });

  useEffect(() => {
    const stored = localStorage.getItem('intel_faculty_appointments');
    if (stored) {
      setAppointments(JSON.parse(stored));
    } else {
      setAppointments(INITIAL_APPOINTMENTS as Appointment[]);
      localStorage.setItem('intel_faculty_appointments', JSON.stringify(INITIAL_APPOINTMENTS));
    }
  }, []);

  const saveAppointments = (updated: Appointment[]) => {
    setAppointments(updated);
    localStorage.setItem('intel_faculty_appointments', JSON.stringify(updated));
  };

  const handleStatusChange = (id: string, newStatus: Appointment['status']) => {
    const updated = appointments.map(a => a.id === id ? { ...a, status: newStatus } : a);
    saveAppointments(updated);
  };

  const handleGenerateAgenda = async () => {
    if (!newRequest.title) return;
    setLoadingAgenda(true);
    const agenda = await generateMeetingAgenda(newRequest.title, newRequest.context);
    setAiAgenda(agenda);
    setLoadingAgenda(false);
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const faculty = MOCK_USERS.find(u => u.id === newRequest.facultyId);
    if (!faculty) return;

    const start = new Date(`${newRequest.date}T${newRequest.time}`);
    const end = new Date(start.getTime() + 1800000);

    const appt: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      title: newRequest.title,
      studentId: user.id,
      facultyId: faculty.id,
      studentName: user.name,
      facultyName: faculty.name,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      status: 'PENDING',
      meetingLink: 'https://meet.google.com/new-meeting-id'
    };

    saveAppointments([appt, ...appointments]);
    setShowRequestModal(false);
    setNewRequest({ title: '', facultyId: '', date: '', time: '', context: '' });
    setAiAgenda(null);
  };

  const filteredAppointments = appointments.filter(a => {
    const isOwner = a.studentId === user.id || a.facultyId === user.id;
    if (!isOwner) return false;
    const isUpcoming = new Date(a.startTime) > new Date();
    return view === 'upcoming' ? isUpcoming : !isUpcoming;
  });

  const facultyList = MOCK_USERS.filter(u => u.role !== UserRole.STUDENT && u.role !== UserRole.ADMIN);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Institutional Calendar</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Coordinate faculty-student consultations and defense sessions</p>
        </div>
        {user.role === UserRole.STUDENT && (
          <button 
            onClick={() => setShowRequestModal(true)}
            className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-black text-sm transition-all shadow-xl shadow-indigo-600/20 active:scale-95"
          >
            <Plus size={20} />
            <span>Book Consultation</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <div className="flex bg-slate-100 dark:bg-slate-800/50 p-1 rounded-2xl w-fit">
            {['upcoming', 'past'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setView(tab as any)}
                className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${view === tab ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-lg' : 'text-slate-500 dark:text-slate-500 hover:text-slate-700'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredAppointments.length > 0 ? filteredAppointments.map((appt) => (
              <div key={appt.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div className="flex items-start space-x-5">
                    <div className={`p-4 rounded-2xl shrink-0 transition-transform group-hover:scale-110 ${
                      appt.status === 'ACCEPTED' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 
                      appt.status === 'PENDING' ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    }`}>
                      <CalendarIcon size={28} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-xl tracking-tight">{appt.title}</h3>
                      <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3">
                        <div className="flex items-center text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                          <UserIcon size={14} className="mr-2 text-indigo-500" />
                          <span>With {user.id === appt.studentId ? appt.facultyName : appt.studentName}</span>
                        </div>
                        <div className="flex items-center text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                          <Clock size={14} className="mr-2 text-amber-500" />
                          <span>{new Date(appt.startTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                        </div>
                        <div className="flex items-center text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                          <Video size={14} className="mr-2 text-rose-500" />
                          <span>Virtual Environment</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    {appt.status === 'PENDING' && user.id === appt.facultyId ? (
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleStatusChange(appt.id, 'ACCEPTED')}
                          className="flex items-center space-x-2 px-6 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 shadow-xl shadow-emerald-500/20 transition-all font-black text-xs uppercase tracking-widest"
                        >
                          <Check size={16} />
                          <span>Approve</span>
                        </button>
                        <button 
                          onClick={() => handleStatusChange(appt.id, 'CANCELLED')}
                          className="p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 rounded-xl hover:bg-rose-100 transition-all"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    ) : appt.status === 'ACCEPTED' ? (
                      <a href={appt.meetingLink} target="_blank" rel="noreferrer" className="flex items-center space-x-3 px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black rounded-2xl text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl active:scale-95">
                        <ExternalLink size={16} />
                        <span>Establish Link</span>
                      </a>
                    ) : (
                      <div className={`text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest border ${
                        appt.status === 'PENDING' ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-100 dark:border-amber-500/20' : 'text-slate-400 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}>
                        {appt.status}
                      </div>
                    )}
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
              </div>
            )) : (
              <div className="py-24 bg-white dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col items-center justify-center text-center">
                <CalendarIcon size={56} className="text-slate-200 dark:text-slate-800 mb-6" />
                <h4 className="text-xl font-black text-slate-800 dark:text-white">Clear Itinerary</h4>
                <p className="text-slate-500 dark:text-slate-500 text-sm max-w-xs mx-auto mt-3">No consultations are detected in this temporal window.</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="bg-indigo-600 dark:bg-indigo-700 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
            <h3 className="text-lg font-black mb-6 flex items-center">
              <Sparkles size={20} className="mr-3 text-indigo-300" />
              Institutional Resources
            </h3>
            <div className="space-y-4 relative z-10">
              <div className="p-4 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm">
                <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-1">Office Hours</p>
                <p className="text-sm font-bold">Mon-Fri: 09:00 - 16:00</p>
              </div>
              <div className="p-4 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm">
                <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-1">Support SLA</p>
                <p className="text-sm font-bold">Standard 24h Response</p>
              </div>
            </div>
            {/* Added Zap icon to the imports and used it here */}
            <Zap className="absolute -bottom-10 -right-10 w-40 h-40 text-white/5 -rotate-12" />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
            <h3 className="font-black text-slate-900 dark:text-white text-lg mb-6 flex items-center">
              <FileText size={20} className="mr-3 text-indigo-500" />
              Quick Documentation
            </h3>
            <div className="space-y-2">
              {['Project Guidelines', 'Code of Conduct', 'Consultation Policy'].map(item => (
                <button key={item} className="w-full text-left p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all flex items-center justify-between group">
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">{item}</span>
                  <ChevronRight size={16} className="text-slate-300 group-hover:translate-x-1 transition-transform" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showRequestModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-md animate-in fade-in" onClick={() => setShowRequestModal(false)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-slate-200 dark:border-slate-800">
            <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black tracking-tight">Consultation Request</h3>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Institutional Node Provisioning</p>
              </div>
              <button onClick={() => setShowRequestModal(false)} className="p-3 hover:bg-white/10 rounded-2xl transition-colors">
                <X size={28} />
              </button>
            </div>
            
            <form onSubmit={handleSubmitRequest} className="p-10 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Meeting Objective</label>
                  <input 
                    type="text" required
                    value={newRequest.title}
                    onChange={(e) => setNewRequest({...newRequest, title: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                    placeholder="e.g. Dissertation Review"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Target Faculty</label>
                  <select 
                    required
                    value={newRequest.facultyId}
                    onChange={(e) => setNewRequest({...newRequest, facultyId: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  >
                    <option value="">Select Official...</option>
                    {facultyList.map(f => <option key={f.id} value={f.id}>{f.name} — {f.department}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Context / Background</label>
                <textarea 
                  rows={3}
                  value={newRequest.context}
                  onChange={(e) => setNewRequest({...newRequest, context: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  placeholder="Summarize the core questions or data points to be discussed..."
                ></textarea>
              </div>

              {/* AI Agenda Section */}
              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-200 dark:border-slate-700/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-indigo-600 dark:text-indigo-400">
                    <Sparkles size={18} />
                    <span className="text-xs font-black uppercase tracking-widest">AI Agenda Generator</span>
                  </div>
                  <button 
                    type="button"
                    onClick={handleGenerateAgenda}
                    disabled={!newRequest.title || loadingAgenda}
                    className="text-[10px] font-black uppercase tracking-widest bg-white dark:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 disabled:opacity-50 hover:bg-indigo-50 transition-all flex items-center"
                  >
                    {loadingAgenda ? <RefreshCw size={12} className="animate-spin mr-2" /> : <RefreshCw size={12} className="mr-2" />}
                    {aiAgenda ? 'Re-Generate' : 'Generate Proposed Agenda'}
                  </button>
                </div>
                {aiAgenda && (
                  <div className="text-sm font-bold text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed border-t border-slate-200 dark:border-slate-700 pt-4">
                    {aiAgenda}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Target Date</label>
                  <input 
                    type="date" required
                    value={newRequest.date}
                    onChange={(e) => setNewRequest({...newRequest, date: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Preferred Time</label>
                  <input 
                    type="time" required
                    value={newRequest.time}
                    onChange={(e) => setNewRequest({...newRequest, time: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                </div>
              </div>
              <button type="submit" className="w-full py-5 bg-indigo-600 text-white font-black rounded-3xl shadow-2xl shadow-indigo-600/20 hover:bg-indigo-700 transition-all active:scale-95 text-sm uppercase tracking-[0.2em] mt-4">Submit Consultation Request</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
