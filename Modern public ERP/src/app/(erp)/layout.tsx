'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/erp/Sidebar';
import Header from '@/components/erp/Header';

export default function ERPLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Read cached user session
    const cachedUser = localStorage.getItem('edusphere_user');
    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch (e) {}
    }
  }, []);

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      <Sidebar userRole={user?.role || 'PRINCIPAL'} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header user={user} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8">
          {children}
        </main>
      </div>
    </div>
  );
}
