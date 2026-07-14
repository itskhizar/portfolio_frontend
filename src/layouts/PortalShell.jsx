import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Search, Bell, LogOut, Menu, X, ChevronLeft, ChevronRight, Moon
} from 'lucide-react';

const SIDEBAR_BG = 'rgb(10, 12, 22)';
const PAGE_BG = 'rgb(8, 10, 18)';

export function PortalShell({
  brand = 'KHIZAR',
  brandSub = 'Nexus CRM',
  navLinks = [],
  footerAction,
  workspaceLabel = 'Workspace',
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : brand.slice(0, 2).toUpperCase();

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-black text-white text-sm shadow-lg shadow-cyan-500/20 flex-shrink-0">
            {brand.charAt(0)}
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <span className="text-sm font-black text-white tracking-wide whitespace-nowrap block">{brand}</span>
              <span className="text-[10px] text-slate-500 whitespace-nowrap block">{brandSub}</span>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden lg:flex w-7 h-7 items-center justify-center text-slate-500 hover:text-slate-300 rounded-md hover:bg-white/5 transition"
        >
          {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 py-4 px-2.5 flex flex-col gap-0.5 overflow-y-auto">
        {sidebarOpen && (
          <div className="px-2 pb-2">
            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.15em]">Navigation</span>
          </div>
        )}
        {navLinks.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.end}
              onClick={() => setMobileOpen(false)}
              title={!sidebarOpen ? link.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-200 group relative ${
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-500 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                } ${!sidebarOpen ? 'justify-center' : ''}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-cyan-400 rounded-full" />
                  )}
                  <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                  {sidebarOpen && <span className="text-sm truncate">{link.label}</span>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {footerAction && sidebarOpen && (
        <div className="px-3 pb-2">{footerAction}</div>
      )}

      <div className="p-3 border-t border-white/5 flex-shrink-0">
        {sidebarOpen ? (
          <div className="bg-white/3 rounded-xl p-3 flex items-center gap-3 mb-2 border border-white/5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white text-xs flex-shrink-0">
              {initials}
            </div>
            <div className="overflow-hidden flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate">{user?.name || 'User'}</p>
              <p className="text-[10px] text-slate-500 truncate capitalize">{user?.role || 'member'}</p>
            </div>
          </div>
        ) : null}
        <button
          type="button"
          onClick={handleLogout}
          className={`w-full flex items-center gap-2.5 px-3 py-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition font-medium text-sm border border-transparent hover:border-rose-500/20 ${!sidebarOpen ? 'justify-center' : ''}`}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {sidebarOpen && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background: PAGE_BG }}>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-white/5 transition-all duration-300 ${
          sidebarOpen ? 'w-60' : 'w-[68px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        style={{ background: SIDEBAR_BG }}
      >
        <SidebarContent />
      </aside>

      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          sidebarOpen ? 'lg:ml-60' : 'lg:ml-[68px]'
        }`}
      >
        <header
          className="h-14 sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 border-b border-white/5 backdrop-blur-xl gap-4"
          style={{ background: 'rgba(8,10,18,0.85)' }}
        >
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-slate-500 hover:text-slate-200 rounded-lg hover:bg-white/5 transition"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          <div className="hidden md:flex flex-1 max-w-xl mx-auto">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
              <input
                type="search"
                placeholder="Search resources, projects, or clients..."
                className="w-full bg-white/5 border border-white/8 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500/30 focus:bg-white/8 transition"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <button type="button" className="hidden sm:flex p-2 text-slate-500 hover:text-slate-200 hover:bg-white/5 rounded-lg transition">
              <Moon className="w-4.5 h-4.5" />
            </button>
            <button type="button" className="relative p-2 text-slate-500 hover:text-slate-200 hover:bg-white/5 rounded-lg transition">
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50" />
            </button>
            <div className="w-px h-5 bg-white/10 hidden sm:block" />
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold text-slate-400 hidden sm:block">{workspaceLabel}</span>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white text-[10px]">
                {initials}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default PortalShell;
