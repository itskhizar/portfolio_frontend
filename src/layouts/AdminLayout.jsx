import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  ShieldCheck, Inbox, FolderKanban, Receipt, MailWarning,
  FileCode2, Milestone, MessageSquareDiff, BookOpenText,
  TrendingUp, Settings, Users, LogOut, Menu, X, Bell,
  ChevronLeft, ChevronRight
} from 'lucide-react';

export const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileImage, setProfileImage] = useState(null);

  useEffect(() => {
    api.get('/profile').then(res => {
      if (res.data?.profile_image_url) setProfileImage(res.data.profile_image_url);
    }).catch(() => {});
  }, []);

  const handleLogoutClick = () => {
    logout();
    navigate('/');
  };

  const adminLinks = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: ShieldCheck },
    { label: 'Project Requests', path: '/admin/requests', icon: Inbox },
    { label: 'Active Projects', path: '/admin/projects', icon: FolderKanban },
    { label: 'Invoices', path: '/admin/invoices', icon: Receipt },
    { label: 'Clients', path: '/admin/clients', icon: Users },
    { label: 'Email Templates', path: '/admin/templates', icon: MailWarning },
    { label: 'Portfolio CMS', path: '/admin/cms', icon: FileCode2 },
    { label: 'Dev Strategy', path: '/admin/strategy', icon: Milestone },
    { label: 'Reviews', path: '/admin/reviews', icon: MessageSquareDiff },
    { label: 'Blog Manager', path: '/admin/blog', icon: BookOpenText },
    { label: 'Analytics', path: '/admin/analytics', icon: TrendingUp },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-cyan-500/20 flex-shrink-0">
            A
          </div>
          {isSidebarOpen && (
            <div className="overflow-hidden">
              <span className="text-sm font-bold text-white tracking-wide whitespace-nowrap block">Admin Console</span>
              <span className="text-[10px] text-slate-500 whitespace-nowrap block">Control Panel</span>
            </div>
          )}
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="hidden lg:flex w-6 h-6 items-center justify-center text-slate-500 hover:text-slate-300 transition rounded-md hover:bg-white/5"
        >
          {isSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2.5 flex flex-col gap-0.5 overflow-y-auto scrollbar-thin">
        {isSidebarOpen && (
          <div className="px-2 pb-2">
            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.15em]">Navigation</span>
          </div>
        )}
        {adminLinks.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={() => setMobileOpen(false)}
              title={!isSidebarOpen ? link.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-200 group relative ${
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-500 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                } ${!isSidebarOpen ? 'justify-center' : ''}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-cyan-400 rounded-full" />
                  )}
                  <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                  {isSidebarOpen && <span className="text-sm truncate">{link.label}</span>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-white/5 flex-shrink-0">
        {isSidebarOpen ? (
          <div className="bg-white/3 rounded-xl p-3 flex items-center gap-3 mb-2 border border-white/5">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-white/15" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white text-sm flex-shrink-0">
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
            )}
            <div className="overflow-hidden flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
        ) : null}
        <button
          onClick={handleLogoutClick}
          className={`w-full flex items-center gap-2.5 px-3 py-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition font-medium text-sm border border-transparent hover:border-rose-500/20 ${!isSidebarOpen ? 'justify-center' : ''}`}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {isSidebarOpen && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen flex overflow-hidden" style={{ background: 'rgb(8, 10, 18)' }}>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-white/5 transition-all duration-300 ${
          isSidebarOpen ? 'w-60' : 'w-[68px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        style={{ background: 'rgb(10, 12, 22)' }}
      >
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <div
        className={`flex-1 flex flex-col h-screen min-w-0 transition-all duration-300 ${
          isSidebarOpen ? 'lg:ml-60' : 'lg:ml-[68px]'
        }`}
      >
        {/* Top Header */}
        <header
          className="h-14 sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 border-b border-white/5 backdrop-blur-xl"
          style={{ background: 'rgba(8,10,18,0.85)' }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-slate-500 hover:text-slate-200 rounded-lg hover:bg-white/5 transition"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-xs text-slate-600">/</span>
              <span className="text-sm font-semibold text-slate-300">Control Panel</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 text-slate-500 hover:text-slate-200 hover:bg-white/5 rounded-lg transition">
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50" />
            </button>
            <div className="w-px h-5 bg-white/10" />
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-medium text-slate-400 hidden sm:block">{user?.name}</span>
              {profileImage ? (
                <img src={profileImage} alt="Profile" className="w-8 h-8 rounded-full object-cover border border-white/15" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white text-xs">
                  {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
