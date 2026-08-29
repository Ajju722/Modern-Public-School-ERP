'use client';

import React from 'react';
import { Home, Utensils, Users } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function HostelPage() {
  const rooms = [
    { room: 'A-204', block: 'Tagore Block (Boys)', cap: '2/3 Occupied', fee: 35000 },
    { room: 'B-102', block: 'Gargi Block (Girls)', cap: '3/3 Full', fee: 35000 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Hostel Boarding & Mess Management</h1>
        <p className="text-xs text-slate-500">Room allotment, warden gate pass approval, and weekly mess nutrition menu.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
            <Home className="w-5 h-5 text-brand-600" />
            <span>Hostel Room Allotment</span>
          </h3>
          <div className="space-y-3">
            {rooms.map((r, idx) => (
              <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <strong className="block text-slate-900 dark:text-white text-sm">Room {r.room}</strong>
                  <span className="text-slate-500">{r.block}</span>
                </div>
                <span className="font-bold text-brand-600">{r.cap}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
            <Utensils className="w-5 h-5 text-amber-600" />
            <span>Mess Weekly Menu Schedule</span>
          </h3>
          <div className="space-y-2 text-xs">
            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg"><strong>Breakfast:</strong> Stuffed Paratha, Sprouts, Milk, Tea</div>
            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg"><strong>Lunch:</strong> Rajma Chawal, Paneer Butter Masala, Roti, Salad</div>
            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg"><strong>Dinner:</strong> Dal Tadka, Seasonal Veg, Rice, Gulab Jamun</div>
          </div>
        </div>
      </div>
    </div>
  );
}
