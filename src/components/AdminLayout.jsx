import React from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Inbox, Briefcase, FileText, Mail, FileCode, CheckSquare,
  Star, Users, BookOpen, BarChart2, Settings, Plus
} from 'lucide-react';
import { PortalShell } from '../layouts/PortalShell';

const NAV_ITEMS = [
  { path: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/admin/requests', label: 'Requests', icon: Inbox },
  { path: '/admin/projects', label: 'Projects', icon: Briefcase },
  { path: '/admin/invoices', label: 'Finances', icon: FileText },
  { path: '/admin/clients', label: 'Clients', icon: Users },
  { path: '/admin/messages', label: 'Messages', icon: Mail, end: false },
  { path: '/admin/templates', label: 'Templates', icon: Mail },
  { path: '/admin/cms', label: 'Portfolio CMS', icon: FileCode },
  { path: '/admin/strategy', label: 'Strategy Map', icon: CheckSquare },
  { path: '/admin/reviews', label: 'Testimonials', icon: Star },
  { path: '/admin/blog', label: 'Author Blog', icon: BookOpen },
  { path: '/admin/analytics', label: 'Analytics', icon: BarChart2 },
  { path: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  return (
    <PortalShell
      brand="KHIZAR"
      brandSub="Admin Console"
      workspaceLabel="Nexus CRM"
      navLinks={NAV_ITEMS.filter((item) => item.path !== '/admin/messages')}
      footerAction={
        <Link
          to="/admin/projects"
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold rounded-xl transition shadow-lg shadow-cyan-500/20"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Link>
      }
    />
  );
}
