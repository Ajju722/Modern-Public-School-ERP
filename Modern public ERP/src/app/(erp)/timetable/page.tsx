'use client';

import React from 'react';
import { Clock, UserCheck, Calendar } from 'lucide-react';

export default function TimetablePage() {
  const schedule = [
    { period: 'Period 1 (08:00 - 08:45)', mon: 'Mathematics', tue: 'Physics Lab', wed: 'English', thu: 'Chemistry', fri: 'Computer Science' },
    { period: 'Period 2 (08:45 - 09:30)', mon: 'Physics', tue: 'Mathematics', wed: 'Chemistry Lab', thu: 'English', fri: 'Physical Ed' },
    { period: 'Period 3 (09:30 - 10:15)', mon: 'Chemistry', tue: 'English', wed: 'Mathematics', thu: 'Physics', fri: 'Biology' },
    { period: 'Recess (10:15 - 10:45)', mon: 'BREAK', tue: 'BREAK', wed: 'BREAK', thu: 'BREAK', fri: 'BREAK' },
    { period: 'Period 4 (10:45 - 11:30)', mon: 'Computer Science', tue: 'Social Studies', thu: 'Mathematics', wed: 'Physics', fri: 'Hindi' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Class Timetable & Proxy Scheduling</h1>
        <p className="text-xs text-slate-500">Weekly class periods, lab allocations, and absent teacher proxy management.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white">Class 10-A Master Schedule</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase border-b border-slate-200 dark:border-slate-800">
                <th className="p-3">Time Slot</th>
                <th className="p-3">Monday</th>
                <th className="p-3">Tuesday</th>
                <th className="p-3">Wednesday</th>
                <th className="p-3">Thursday</th>
                <th className="p-3">Friday</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {schedule.map((r, idx) => (
                <tr key={idx} className={r.mon === 'BREAK' ? 'bg-amber-50/50 dark:bg-amber-950/20 font-bold text-center' : 'hover:bg-slate-50/50'}>
                  <td className="p-3 font-semibold text-slate-900 dark:text-white">{r.period}</td>
                  <td className="p-3">{r.mon}</td>
                  <td className="p-3">{r.tue}</td>
                  <td className="p-3">{r.wed}</td>
                  <td className="p-3">{r.thu}</td>
                  <td className="p-3">{r.fri}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
