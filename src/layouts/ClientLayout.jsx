import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Milestone,
  FolderDown,
  Receipt,
  RotateCw,
  MessageSquare,
  User,
  LogOut,
  Menu,
  X,
  Bell
} from 'lucide-react';

export const ClientLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleLogoutClick = () => {
    logout();
    navigate('/');
  };

  const clientLinks = [
    { label: 'Dashboard', path: '/client/dashboard', icon: LayoutDashboard },
    { label: 'Project Milestones', path: '/client/milestones', icon: Milestone },
    { label: 'Files & Assets', path: '/client/files', icon: FolderDown },
    { label: 'Invoices & Billing', path: '/client/invoices', icon: Receipt },
    { label: 'Progress Updates', path: '/client/updates', icon: RotateCw },
    { label: 'Live Chat', path: '/client/messages', icon: MessageSquare },
    { label: 'Account Profile', path: '/client/profile', icon: User }
  ];

  return (
    <div className="min-h-screen bg-[#0c141f] text-[#dce3f3] flex font-sans antialiased overflow-x-hidden relative">
      {/* Background Matrix Grid */}
      <div className="absolute inset-0 dot-matrix pointer-events-none z-0"></div>

      {/* ────────────────────────────────────────── SIDEBAR ────────────────────────────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-[#070e19] text-[#dce3f3] border-r border-[#1E3A5F] transition-all duration-300 flex flex-col ${
          isSidebarOpen ? 'w-64' : 'w-20'
        } -translate-x-full lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-[#1E3A5F]">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#6cd3f7] to-[#044dd3] flex items-center justify-center font-bold text-[#001f28] shadow-md flex-shrink-0">
              K
            </div>
            {isSidebarOpen && (
              <span className="text-sm font-bold tracking-wider text-[#F1F5F9] whitespace-nowrap uppercase font-heading" style={{ fontFamily: "'Syne', sans-serif" }}>
                Client portal
              </span>
            )}
          </div>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="hidden lg:block text-[#bdc8ce] hover:text-[#6cd3f7] transition"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="flex-grow py-6 px-3 flex flex-col gap-1.5 overflow-y-auto">
          {clientLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-3.5 py-3 rounded-xl font-medium tracking-wide transition duration-200 group ${
                    isActive
                      ? 'bg-[#6cd3f7] text-[#003543] font-semibold shadow-[0_0_15px_rgba(108,211,247,0.3)]'
                      : 'text-[#bdc8ce] hover:text-[#6cd3f7] hover:bg-[#0F2236]/40'
                  }`
                }
              >
                <Icon className={`w-5 h-5 flex-shrink-0 transition duration-200`} />
                {isSidebarOpen && <span className="text-sm truncate">{link.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* User Footer Panel */}
        <div className="p-4 border-t border-[#1E3A5F] bg-[#070e19]/40 flex flex-col gap-2.5">
          {isSidebarOpen && (
            <div className="flex items-center gap-3 px-1.5 py-1">
              <div className="w-9 h-9 rounded-full bg-[#0F2236] border border-[#1E3A5F] flex items-center justify-center font-semibold text-[#6cd3f7]">
                {user?.name?.charAt(0) || 'C'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-[#F1F5F9] truncate">{user?.name}</p>
                <p className="text-[10px] text-[#bdc8ce] truncate">{user?.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogoutClick}
            className="w-full flex items-center justify-center gap-2.5 px-3 py-2.5 text-[#bdc8ce] hover:text-[#F1F5F9] bg-[#0F2236]/20 hover:bg-rose-950/30 hover:text-rose-300 rounded-xl transition font-semibold"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {isSidebarOpen && <span className="text-sm">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* ────────────────────────────────────────── MAIN CONTAINER ────────────────────────────────────────── */}
      <div
        className={`flex-grow flex flex-col min-h-screen transition-all duration-300 relative z-10 ${
          isSidebarOpen ? 'lg:pl-64' : 'lg:pl-20'
        }`}
      >
        {/* Top Header Bar */}
        <header className="h-16 bg-[#0c141f]/95 border-b border-[#1E3A5F] sticky top-0 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between backdrop-blur-md">
          <div className="flex items-center gap-4">
            {/* Mobile Nav Toggle */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 text-[#bdc8ce] hover:text-[#6cd3f7] rounded-xl hover:bg-[#0F2236]/45 transition"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-md sm:text-lg font-bold text-[#F1F5F9] tracking-tight font-heading" style={{ fontFamily: "'Syne', sans-serif" }}>
              Portal Workspace
            </h2>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            {/* Notification Icon */}
            <button className="relative p-2 text-[#bdc8ce] hover:text-[#6cd3f7] hover:bg-[#0F2236]/60 rounded-full transition">
              <Bell className="w-5.5 h-5.5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6cd3f7] shadow-md shadow-[#6cd3f7]/50 animate-pulse"></span>
            </button>
            
            <div className="w-px h-6 bg-[#1E3A5F]"></div>

            {/* User Profile Thumbnail */}
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-semibold text-[#bdc8ce] hidden sm:inline">{user?.name}</span>
              <div className="w-9 h-9 rounded-full bg-[#0F2236] border border-[#1E3A5F] flex items-center justify-center font-bold text-[#6cd3f7]">
                {user?.name?.charAt(0) || 'C'}
              </div>
            </div>
          </div>
        </header>

        {/* Content Outlet Canvas */}
        <main className="flex-grow p-4 sm:p-6 lg:p-8 relative z-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
