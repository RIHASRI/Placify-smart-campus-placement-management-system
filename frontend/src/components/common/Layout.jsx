import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, User, Briefcase, FileText, BookOpen, 
  Users, Building2, BarChart3, LogOut, Menu, X, ChevronRight,
  GraduationCap, Bell, Settings, Shield
} from 'lucide-react';

const studentNav = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/student' },
  { icon: User, label: 'My Profile', path: '/student/profile' },
  { icon: Briefcase, label: 'Browse Jobs', path: '/student/jobs' },
  { icon: FileText, label: 'Applications', path: '/student/applications' },
  { icon: BookOpen, label: 'Prep Guides', path: '/preparation' },
];

const recruiterNav = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/recruiter' },
  { icon: Building2, label: 'Company Profile', path: '/recruiter/profile' },
  { icon: Briefcase, label: 'My Jobs', path: '/recruiter/jobs' },
  { icon: Users, label: 'Applications', path: '/recruiter/jobs' },
];

const adminNav = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
  { icon: GraduationCap, label: 'Students', path: '/admin/students' },
  { icon: Building2, label: 'Recruiters', path: '/admin/recruiters' },
  { icon: Briefcase, label: 'Jobs', path: '/admin/jobs' },
  { icon: BarChart3, label: 'Analytics', path: '/admin/analytics' },
  { icon: BookOpen, label: 'Prep Content', path: '/admin/preparation' },
];

const navMap = { student: studentNav, recruiter: recruiterNav, admin: adminNav };

export default function Layout({ children }) {
  const { user, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = navMap[role] || [];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleBadgeColor = {
    student: 'bg-brand-600/20 text-brand-300 border-brand-500/20',
    recruiter: 'bg-purple-600/20 text-purple-300 border-purple-500/20',
    admin: 'bg-amber-600/20 text-amber-300 border-amber-500/20',
  };

  const roleIcon = { student: GraduationCap, recruiter: Building2, admin: Shield };
  const RoleIcon = roleIcon[role] || User;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 p-6 border-b border-white/5 ${collapsed ? 'justify-center px-4' : ''}`}>
        <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-brand-900/50">
          <GraduationCap size={20} className="text-white" />
        </div>
        {!collapsed && (
          <span className="font-display text-xl font-bold gradient-text">Placify</span>
        )}
      </div>

      {/* User info */}
      <div className={`p-4 border-b border-white/5 ${collapsed ? 'px-3' : ''}`}>
        <div className={`flex items-center gap-3 p-3 rounded-xl bg-white/5 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-xl bg-brand-600/30 flex items-center justify-center flex-shrink-0">
            <RoleIcon size={16} className="text-brand-400" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <span className={`badge border text-[10px] ${roleBadgeColor[role]}`}>{role}</span>
            </div>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path;
          return (
            <Link key={path} to={path}
              className={`nav-item ${active ? 'active' : ''} ${collapsed ? 'justify-center px-3' : ''}`}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? label : ''}
            >
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
              {!collapsed && active && <ChevronRight size={14} className="ml-auto opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className={`p-3 border-t border-white/5`}>
        <button onClick={handleLogout}
          className={`nav-item w-full text-red-400/70 hover:text-red-400 hover:bg-red-500/10 ${collapsed ? 'justify-center px-3' : ''}`}
        >
          <LogOut size={18} className="flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-surface-950 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col bg-surface-900 border-r border-white/5 transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'} flex-shrink-0 relative`}>
        <SidebarContent />
        <button onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-surface-800 border border-white/10 rounded-full flex items-center justify-center text-white/40 hover:text-white transition-colors z-10"
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronRight size={12} className="rotate-180" />}
        </button>
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 bg-surface-900 border-r border-white/5 h-full z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-surface-900/80 backdrop-blur border-b border-white/5 flex items-center px-6 gap-4 flex-shrink-0">
          <button onClick={() => setMobileOpen(true)} className="md:hidden text-white/60 hover:text-white">
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <button className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors">
              <Bell size={16} className="text-white/60" />
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-surface-950">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
