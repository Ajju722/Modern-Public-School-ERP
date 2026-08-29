'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Bell, User, LogOut, Sparkles, Moon, Sun } from 'lucide-react';

interface HeaderProps {
  user?: any;
}

export default function Header({ user }: HeaderProps) {
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = async () => {
    localStorage.removeItem('edusphere_user');
    localStorage.removeItem('edusphere_token');
    
    // Call server API to delete the httpOnly cookie
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {}

    router.push('/login');
  };

  const userName = user?.name || 'Dr. Sunita Deshmukh';
  const userRole = user?.role || 'PRINCIPAL';

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      
      {/* Search Input */}
      <div className="flex items-center space-x-3 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Global Search (Students, Teachers, Invoices, Buses...) [Ctrl+K]"
            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-4">
        
        {/* Date Display */}
        <div className="hidden md:flex flex-col text-right text-xs">
          <span className="font-bold text-slate-800 dark:text-slate-200">Modern Public School</span>
          <span className="text-slate-500">Pitampura, New Delhi</span>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 relative transition"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-brand-500 rounded-full border-2 border-white dark:border-slate-900" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 space-y-3 z-50 text-xs animate-fade-in">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-bold text-slate-900 dark:text-white">ERP Notifications</span>
                <span className="bg-brand-100 text-brand-700 px-2 py-0.5 rounded font-semibold text-[10px]">3 New</span>
              </div>
              <div className="space-y-2">
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <strong className="block text-slate-800 dark:text-white">Fee Paid: RCP-2026-8841</strong>
                  <span className="text-slate-500">Aarav Gupta (10-A) paid ₹24,500 via Online UPI.</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <strong className="block text-slate-800 dark:text-white">New Gate Visitor Logged</strong>
                  <span className="text-slate-500">Ramesh K. Saxena requested admission enquiry.</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Pill */}
        <div className="flex items-center space-x-3 pl-2 border-l border-slate-200 dark:border-slate-800">
          <div className="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-sm shadow">
            {userName.charAt(0)}
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{userName}</span>
            <span className="text-[10px] text-brand-600 dark:text-brand-400 font-semibold">{userRole}</span>
          </div>
          <button
            onClick={handleLogout}
            title="Logout of ERP"
            className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </div>

    </header>
  );
}
