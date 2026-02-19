import React, { useState, useEffect } from 'react';
import { 
  UserPlus, Search, Mail, Shield, Building, 
  Trash2, Edit2, X, Lock, Key, RefreshCw, 
  Check, ChevronRight, User as UserIcon, AlertCircle
} from 'lucide-react';
import { User, UserRole, AuditAction } from '../types';
import { MOCK_USERS, DEPARTMENTS } from '../constants';
import { hashPassword, validateSession } from '../lib/auth';
import { createAuditEntry } from '../lib/audit';

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState<'add' | 'edit' | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [processing, setProcessing] = useState(false);
  const [currentUser] = useState<User | null>(() => validateSession());
  
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    role: UserRole.STUDENT,
    department: DEPARTMENTS[0],
    password: ''
  });

  useEffect(() => {
    const stored = localStorage.getItem('intel_faculty_directory');
    if (stored) {
      setUsers(JSON.parse(stored));
    } else {
      setUsers(MOCK_USERS as User[]);
      localStorage.setItem('intel_faculty_directory', JSON.stringify(MOCK_USERS));
    }
  }, []);

  const saveUsers = (updated: User[]) => {
    setUsers(updated);
    localStorage.setItem('intel_faculty_directory', JSON.stringify(updated));
  };

  const resetForm = () => {
    setUserForm({
      name: '',
      email: '',
      role: UserRole.STUDENT,
      department: DEPARTMENTS[0],
      password: ''
    });
    setSelectedUser(null);
    setShowModal(null);
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    
    const passwordToUse = userForm.password || 'password123';
    const passwordHash = await hashPassword(passwordToUse);
    
    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: userForm.name,
      email: userForm.email,
      role: userForm.role,
      department: userForm.department,
      passwordHash
    };

    setTimeout(() => {
      saveUsers([...users, user]);
      if (currentUser) {
        createAuditEntry(
          currentUser, 
          AuditAction.USER_PROVISIONED, 
          `Administratively provisioned new identity node.`, 
          { id: user.id, name: user.name }
        );
      }
      setProcessing(false);
      resetForm();
    }, 800);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setUserForm({
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      password: '' 
    });
    setShowModal('edit');
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setProcessing(true);

    const updatedUsers = users.map(u => {
      if (u.id === selectedUser.id) {
        return {
          ...u,
          name: userForm.name,
          email: userForm.email,
          role: userForm.role,
          department: userForm.department
        };
      }
      return u;
    });

    setTimeout(() => {
      saveUsers(updatedUsers);
      setProcessing(false);
      resetForm();
    }, 600);
  };

  const handleDeleteUser = (id: string) => {
    const userToDelete = users.find(u => u.id === id);
    if (!userToDelete) return;

    if (window.confirm('Terminate institutional access for this identity node?')) {
      saveUsers(users.filter(u => u.id !== id));
      if (currentUser) {
        createAuditEntry(
          currentUser, 
          AuditAction.USER_DELETED, 
          'Administratively terminated identity node access.', 
          { id: userToDelete.id, name: userToDelete.name }
        );
      }
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleBadge = (role: string) => {
    const base = "px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ";
    switch (role) {
      case UserRole.ADMIN: return base + "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700";
      case UserRole.DEAN: return base + "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30";
      case UserRole.HOD: return base + "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/30";
      default: return base + "bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-slate-800";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
            <Shield size={12} className="text-indigo-500" />
            <span>Identity Node Management</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Institutional Registry</h1>
        </div>
        <button 
          onClick={() => setShowModal('add')}
          className="flex items-center justify-center space-x-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-sm hover:opacity-90 transition-all active:scale-95"
        >
          <UserPlus size={16} />
          <span>Provision Account</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email or department..." 
              className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-4 focus:ring-slate-900/5 dark:text-white transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/30 text-slate-400 text-[10px] uppercase tracking-widest font-bold">
              <tr>
                <th className="px-8 py-4">Identity</th>
                <th className="px-8 py-4">Department</th>
                <th className="px-8 py-4">Clearance</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-700">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${u.name}&size=40`} alt="" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{u.name}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{u.department}</span>
                  </td>
                  <td className="px-8 py-5">
                    <span className={getRoleBadge(u.role)}>
                      {u.role.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <button 
                        onClick={() => handleEditUser(u)}
                        className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredUsers.length === 0 && (
            <div className="py-20 text-center">
              <UserIcon size={40} className="mx-auto text-slate-200 dark:text-slate-800 mb-4" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No identity records matched your query</p>
            </div>
          )}
        </div>
      </div>

      {(showModal === 'add' || showModal === 'edit') && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in" onClick={resetForm}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 border border-slate-200 dark:border-slate-800">
            {processing && (
              <div className="absolute inset-0 bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm z-[110] flex flex-col items-center justify-center space-y-4">
                <RefreshCw className="animate-spin text-slate-900 dark:text-white" size={32} />
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Updating Registry Node</p>
              </div>
            )}
            
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{showModal === 'add' ? 'Provision Identity' : 'Update Clearance'}</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Node Config Entry</p>
              </div>
              <button onClick={resetForm} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors">
                <X size={20} className="text-slate-400" />
              </button>
            </div>
            
            <form onSubmit={showModal === 'add' ? handleAddUser : handleUpdateUser} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">Full Identity Name</label>
                  <input 
                    type="text" required
                    value={userForm.name}
                    onChange={(e) => setUserForm({...userForm, name: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-4 focus:ring-slate-900/5 dark:text-white outline-none transition-all"
                    placeholder="e.g. John Doe"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">Work Email</label>
                  <input 
                    type="email" required
                    value={userForm.email}
                    onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-4 focus:ring-slate-900/5 dark:text-white outline-none transition-all"
                    placeholder="name@uni.edu"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">Clearance Level</label>
                    <select 
                      value={userForm.role}
                      onChange={(e) => setUserForm({...userForm, role: e.target.value as UserRole})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-4 focus:ring-slate-900/5 dark:text-white"
                    >
                      {Object.values(UserRole).map(role => (
                        <option key={role} value={role}>{role.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">Branch</label>
                    <select 
                      value={userForm.department}
                      onChange={(e) => setUserForm({...userForm, department: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-4 focus:ring-slate-900/5 dark:text-white"
                    >
                      {DEPARTMENTS.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {showModal === 'add' && (
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">Initial Secret Credential</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="text"
                        value={userForm.password}
                        onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                        className="w-full pl-10 pr-12 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-4 focus:ring-slate-900/5 dark:text-white transition-all"
                        placeholder="Manual entry required"
                      />
                      <button 
                        type="button" 
                        onClick={() => setUserForm({...userForm, password: Math.random().toString(36).substring(2, 10)})}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg hover:text-indigo-600 transition-all"
                        title="Generate Random Key"
                      >
                        <Key size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2 flex flex-col space-y-3">
                <button 
                  type="submit"
                  className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl flex items-center justify-center space-x-2 transition-all active:scale-[0.98] text-xs uppercase tracking-widest"
                >
                  <Check size={16} />
                  <span>{showModal === 'add' ? 'Authorize Provisioning' : 'Save Changes'}</span>
                </button>
                <div className="flex items-center justify-center space-x-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <AlertCircle size={10} />
                  <span>This action will be logged in the audit trail</span>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;