'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarCheck,
  CreditCard,
  BookOpen,
  Calendar,
  FileText,
  Clock,
  Briefcase,
  Bus,
  Home,
  UserCheck,
  Sparkles,
  Settings,
  Bell,
  LogOut,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Download
} from 'lucide-react';

interface SidebarProps {
  userRole?: string;
}

export default function Sidebar({ userRole = 'PRINCIPAL' }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);

  // Strict Permission Matrix per Role
  const menuItems = [
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      roles: ['SUPER_ADMIN', 'SCHOOL_OWNER', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT', 'ACCOUNTANT', 'RECEPTIONIST', 'HR_MANAGER', 'TRANSPORT_MANAGER', 'HOSTEL_MANAGER', 'LIBRARIAN']
    },
    {
      label: 'Import & Export Center',
      href: '/import-export',
      icon: FileSpreadsheet,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'ACCOUNTANT']
    },
    {
      label: 'CSV Onboarding',
      href: '/onboarding',
      icon: Download,
      roles: ['SUPER_ADMIN', 'PRINCIPAL']
    },
    {
      label: 'Student Directory',
      href: '/students',
      icon: Users,
      roles: ['SUPER_ADMIN', 'SCHOOL_OWNER', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'ACCOUNTANT', 'RECEPTIONIST']
    },
    {
      label: 'Faculty & HR',
      href: '/hr',
      icon: Briefcase,
      roles: ['SUPER_ADMIN', 'SCHOOL_OWNER', 'PRINCIPAL', 'HR_MANAGER', 'ACCOUNTANT']
    },
    {
      label: 'Attendance Register',
      href: '/attendance',
      icon: CalendarCheck,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT']
    },
    {
      label: 'Fee Collection',
      href: '/fees',
      icon: CreditCard,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'ACCOUNTANT', 'PARENT', 'STUDENT']
    },
    {
      label: 'Exams & Marks',
      href: '/exams',
      icon: FileText,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT']
    },
    {
      label: 'Timetable',
      href: '/timetable',
      icon: Clock,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT']
    },
    {
      label: 'Digital Homework',
      href: '/homework',
      icon: BookOpen,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT']
    },
    {
      label: 'Transport & GPS',
      href: '/transport',
      icon: Bus,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'TRANSPORT_MANAGER', 'PARENT', 'STUDENT']
    },
    {
      label: 'Hostel & Mess',
      href: '/hostel',
      icon: Home,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOSTEL_MANAGER', 'STUDENT', 'PARENT']
    },
    {
      label: 'Library Desk',
      href: '/library',
      icon: BookOpen,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'LIBRARIAN', 'TEACHER', 'STUDENT']
    },
    {
      label: 'Visitor Desk',
      href: '/visitors',
      icon: UserCheck,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'RECEPTIONIST']
    },
    {
      label: 'AI Analytics',
      href: '/ai-insights',
      icon: Sparkles,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'TEACHER']
    },
    {
      label: 'Notice Board',
      href: '/notices',
      icon: Bell,
      roles: ['SUPER_ADMIN', 'PRINCIPAL', 'TEACHER', 'STUDENT', 'PARENT', 'ACCOUNTANT', 'RECEPTIONIST', 'HR_MANAGER', 'TRANSPORT_MANAGER', 'HOSTEL_MANAGER', 'LIBRARIAN']
    },
    {
      label: 'System Settings',
      href: '/settings',
      icon: Settings,
      roles: ['SUPER_ADMIN', 'PRINCIPAL']
    },
  ];

  // Completely filter out inaccessible modules for role
  const filteredItems = menuItems.filter(item => 
    item.roles.includes(userRole)
  );

  return (
    <aside
      className={`${
        collapsed ? 'w-20' : 'w-64'
      } bg-slate-900 text-slate-300 border-r border-slate-800 transition-all duration-300 flex flex-col shrink-0 h-screen sticky top-0 z-40`}
    >
      {/* Header Logo */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800">
        <Link href="/dashboard" className="flex items-center space-x-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white shrink-0 font-bold shadow-md">
            <GraduationCap className="w-6 h-6" />
          </div>
          {!collapsed && (
            <div className="truncate">
              <span className="font-extrabold text-white text-base tracking-tight leading-none block">EduSphere360</span>
              <span className="text-[10px] text-brand-400 font-semibold uppercase">Multi-Tenant SaaS</span>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Role Badge Indicator */}
      {!collapsed && (
        <div className="px-4 py-3 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">
              {userRole.replace('_', ' ')}
            </span>
          </div>
          <span className="text-[9px] bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded font-mono border border-brand-400/20">
            ISOLATED TENANT
          </span>
        </div>
      )}

      {/* Filtered Module Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                  : 'hover:bg-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer Exit */}
      <div className="p-3 border-t border-slate-800">
        <Link
          href="/"
          className="flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <LogOut className="w-4 h-4 text-red-400 shrink-0" />
          {!collapsed && <span>Exit to School Website</span>}
        </Link>
      </div>
    </aside>
  );
}
