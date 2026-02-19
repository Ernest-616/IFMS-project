import React, { useState, useEffect, useMemo } from 'react';
// Changed from react-router-dom to react-router for unified package compatibility
import { Outlet, Link, useLocation, useNavigate } from 'react-router';
import { 
  LayoutDashboard, MessageSquare, Calendar, Users, 
  Settings as SettingsIcon, LogOut, Bell, Menu, X,
  ShieldCheck, Lock, ShieldAlert, Sun, Moon, Search,
  Database, Eye
} from 'lucide-react';
import { User, UserRole } from '../types';

interface DashboardLayoutProps {
  user: User;
  onLogout: () => void;
}

interface NavItemConfig {
  label: string;
  path: string;
  icon: any;
  requiredRoles: UserRole[];
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ user, onLogout }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('intel_faculty_theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  const location = useLocation();
  const navigate = useNavigate();

  const navItems: NavItemConfig[] = useMemo(() => [
    { label: 'Workstation', path: '/', icon: LayoutDashboard, requiredRoles: Object.values(UserRole) },
    { label: 'Resolutions', path: '/issues', icon: MessageSquare, requiredRoles: Object.values(UserRole) },
    { label: 'Digital Vault', path: '/vault', icon: Database, requiredRoles: Object.values(UserRole) },
    { label: 'Schedule', path: '/appointments', icon: Calendar, requiredRoles: Object.values(UserRole) },
    { label: 'Directory', path: '/users', icon: Users, requiredRoles: [UserRole.ADMIN, UserRole.DEAN] },
    { label: 'Audit Trail', path: '/audit', icon: Eye, requiredRoles: [UserRole.ADMIN] },
    { label: 'Settings', path: '/settings', icon: SettingsIcon, requiredRoles: Object.values(UserRole) },
  ], []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    localStorage.setItem('intel_faculty_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const currentNavItem = navItems.find(item => item.path === location.pathname);
  const hasAccessToCurrentRoute = currentNavItem ? currentNavItem.requiredRoles.includes(user.role) : true;
  const userAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}&backgroundColor=f1f5f9`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex transition-colors duration-300 font-sans">
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)}></div>
      )}

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-300
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-8">
          <div className="flex items-center space-x-3 mb-10">
            <div className="w-8 h-8 bg-slate-900 dark:bg-white rounded-lg flex items-center justify-center text-white dark:text-slate-900">
              <ShieldCheck size={20} />
            </div>
            <span className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Portal Core</span>
          </div>
          
          <div className="px-2 py-1 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 text-center mb-8">
             <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
               {user.role.replace(/_/g, ' ')}
             </span>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const hasAccess = item.requiredRoles.includes(user.role);
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={hasAccess ? item.path : location.pathname}
                  onClick={(e) => {
                    if (!hasAccess) {
                      e.preventDefault();
                      setAccessError(`Restricted Access: ${item.label}`);
                      setTimeout(() => setAccessError(null), 3000);
                    } else {
                      setSidebarOpen(false);
                    }
                  }}
                  className={`
                    flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-all group text-sm
                    ${isActive 
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold' 
                      : !hasAccess 
                        ? 'text-slate-300 dark:text-slate-700 cursor-not-allowed' 
                        : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium'}
                  `}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {!hasAccess && <Lock size={12} className="ml-auto" />}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100 dark:border-slate-800">
          <button 
            onClick={onLogout}
            className="flex items-center space-x-3 px-4 py-2 w-full text-slate-400 hover:text-rose-600 transition-all font-bold text-xs uppercase tracking-widest"
          >
            <LogOut size={16} />
            <span>End Session</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {accessError && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top-2">
            <div className="bg-slate-900 text-white px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest flex items-center space-x-3 shadow-xl">
              <ShieldAlert size={14} className="text-rose-500" />
              <span>{accessError}</span>
            </div>
          </div>
        )}

        <header className="h-16 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-6 lg:px-10 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-500">
              <Menu size={20} />
            </button>
            <div className="hidden sm:block relative">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
               <input type="text" placeholder="Institutional search..." className="pl-9 pr-4 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs outline-none focus:border-slate-400 w-48" />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button onClick={toggleTheme} className="text-slate-400 hover:text-slate-600 transition-colors">
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button className="text-slate-400 hover:text-slate-600 relative">
              <Bell size={18} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-950"></span>
            </button>
            <div className="w-px h-6 bg-slate-200 dark:border-slate-800"></div>
            <div className="flex items-center space-x-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-900 dark:text-white leading-none">{user.name}</p>
              </div>
              <img src={userAvatar} className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-800" alt="" />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth">
          {!hasAccessToCurrentRoute && (
            <div className="absolute inset-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-6 text-center">
              <div className="max-w-xs animate-in zoom-in duration-300">
                <ShieldAlert size={40} className="text-rose-500 mx-auto mb-6" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Access Restriced</h3>
                <p className="text-slate-500 text-xs font-medium mb-6">Insufficient clearance for this administrative node.</p>
                <button onClick={() => navigate('/')} className="px-6 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold uppercase tracking-widest rounded-lg transition-all">Go Home</button>
              </div>
            </div>
          )}
          
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;