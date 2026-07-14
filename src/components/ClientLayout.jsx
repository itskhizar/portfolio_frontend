import React from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Milestone, FolderDown, Receipt, RotateCw, MessageSquare, User, Plus
} from 'lucide-react';
import { PortalShell } from '../layouts/PortalShell';

const NAV_ITEMS = [
  { path: '/client/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/client/milestones', label: 'Milestones', icon: Milestone },
  { path: '/client/files', label: 'Files & Assets', icon: FolderDown },
  { path: '/client/invoices', label: 'Finances', icon: Receipt },
  { path: '/client/updates', label: 'Progress Updates', icon: RotateCw },
  { path: '/client/messages', label: 'Messages', icon: MessageSquare },
  { path: '/client/profile', label: 'Account Profile', icon: User },
];

export default function ClientLayout() {
  return (
    <PortalShell
      brand="KHIZAR"
      brandSub="Client Portal"
      workspaceLabel="Client Workspace"
      navLinks={NAV_ITEMS}
      footerAction={
        <Link
          to="/start-project"
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold rounded-xl transition shadow-lg shadow-cyan-500/20"
        >
          <Plus className="w-4 h-4" />
          New Request
        </Link>
      }
    />
  );
}
