import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import DashboardLayout from './components/DashboardLayout';
import Overview from './pages/Overview';
import IssueCenter from './pages/IssueCenter';
import Appointments from './pages/Appointments';
import UserManagement from './pages/UserManagement';
import AuditTrail from './pages/AuditTrail';
import Settings from './pages/Settings';
import DocumentVault from './pages/DocumentVault';
import PortalAI from './components/PortalAI';
import { User, UserRole } from './types';
import { validateSession, terminateSession } from './lib/auth';
import { MOCK_USERS } from './constants';

const SYSTEM_VERSION = '2.7.0';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentVersion = localStorage.getItem('intel_faculty_version');
    
    if (currentVersion !== SYSTEM_VERSION) {
      const theme = localStorage.getItem('intel_faculty_theme');
      localStorage.clear();
      
      if (theme) localStorage.setItem('intel_faculty_theme', theme);
      localStorage.setItem('intel_faculty_directory', JSON.stringify(MOCK_USERS));
      localStorage.setItem('intel_faculty_version', SYSTEM_VERSION);
      
      setTimeout(() => setLoading(false), 500);
      return;
    }

    const authenticatedUser = validateSession();
    if (authenticatedUser) {
      setUser(authenticatedUser);
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('intel_faculty_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    terminateSession();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-indigo-600"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-2 h-2 bg-indigo-600 rounded-full animate-ping"></div>
            </div>
          </div>
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em] animate-pulse">Establishing Secure Node</p>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      {user && <PortalAI user={user} />}
      
      <Routes>
        <Route 
          path="/login" 
          element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" replace />} 
        />
        
        <Route 
          path="/" 
          element={user ? <DashboardLayout user={user} onLogout={handleLogout} /> : <Navigate to="/login" replace />}
        >
          <Route index element={<Overview user={user!} />} />
          <Route path="issues" element={<IssueCenter user={user!} />} />
          <Route path="vault" element={<DocumentVault user={user!} />} />
          <Route path="appointments" element={<Appointments user={user!} />} />
          <Route 
            path="users" 
            element={
              [UserRole.ADMIN, UserRole.DEAN].includes(user?.role!) 
                ? <UserManagement /> 
                : <Navigate to="/" replace />
            } 
          />
          <Route 
            path="audit" 
            element={
              user?.role === UserRole.ADMIN
                ? <AuditTrail /> 
                : <Navigate to="/" replace />
            } 
          />
          <Route path="settings" element={<Settings user={user!} />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default App;