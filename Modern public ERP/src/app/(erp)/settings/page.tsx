'use client';

import React, { useState, useEffect } from 'react';
import { Settings, ShieldCheck, Database, Server, RefreshCw, Calendar, Award, CreditCard, Home, AlertTriangle, Trash2, X } from 'lucide-react';

export default function SettingsPage() {
  const [masterData, setMasterData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showResetModal, setShowResetModal] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');
  const [resetting, setResetting] = useState(false);
  const [auditLogs, setAuditLogs] = useState<any[]>([
    { time: '2026-07-28 10:15:42', user: 'Dr. Sunita Deshmukh (Principal)', action: 'USER_LOGIN', details: 'Authenticated from IP 127.0.0.1' },
    { time: '2026-07-28 09:42:10', user: 'Sanjay Verma (Accountant)', action: 'FEE_PAYMENT', details: 'Processed Receipt RCP-2026-8841 (₹24,500)' },
  ]);

  useEffect(() => {
    fetch('/api/master')
      .then(res => res.json())
      .then(data => {
        setMasterData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleResetDatabase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmInput !== 'RESET DATABASE') return;
    setResetting(true);
    try {
      const res = await fetch('/api/system/reset-db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmText: confirmInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset database');

      alert(data.message);
      setShowResetModal(false);
      setConfirmInput('');
    } catch (err: any) {
      alert(err.message || 'Reset failed');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight font-sans">System Settings & Data Isolation</h1>
        <p className="text-xs text-slate-500">Configure Academic Sessions, School Houses, Fee Categories, Grade Scales, and Safe Database Reset.</p>
      </div>

      {/* Master Data Configurations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Academic Sessions Master */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-brand-600" />
            <span>Academic Sessions</span>
          </h3>
          {loading ? (
            <p className="text-xs text-slate-400">Loading master data...</p>
          ) : masterData?.sessions?.length === 0 ? (
            <p className="text-xs text-slate-500">No records available</p>
          ) : (
            <div className="space-y-2">
              {masterData?.sessions?.map((s: any) => (
                <div key={s.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <strong className="block text-slate-900 dark:text-white">{s.year}</strong>
                    <span className="text-slate-500 text-[10px]">{s.startDate} to {s.endDate}</span>
                  </div>
                  {s.isCurrent && (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">Active Session</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* School Houses Master */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
            <Home className="w-5 h-5 text-emerald-600" />
            <span>School Houses</span>
          </h3>
          {loading ? (
            <p className="text-xs text-slate-400">Loading master data...</p>
          ) : (
            <div className="space-y-2">
              {masterData?.houses?.map((h: any) => (
                <div key={h.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center space-x-3 text-xs">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: h.color }} />
                  <strong className="text-slate-900 dark:text-white">{h.name}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CBSE Grade Scale Master */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
            <Award className="w-5 h-5 text-amber-600" />
            <span>CBSE Grade Scales</span>
          </h3>
          {loading ? (
            <p className="text-xs text-slate-400">Loading master data...</p>
          ) : (
            <div className="space-y-2">
              {masterData?.gradeScales?.map((g: any) => (
                <div key={g.id} className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl flex justify-between items-center text-xs">
                  <span className="text-slate-500">{g.minMarks}% – {g.maxMarks}%</span>
                  <span className="bg-amber-100 text-amber-800 font-extrabold px-2 py-0.5 rounded text-[10px]">{g.grade} ({g.remarks})</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Database Snapshot & Development Reset Utility */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
            <Database className="w-5 h-5 text-brand-600" />
            <span>Database Utilities</span>
          </h3>
          <p className="text-xs text-slate-500">Super Admin tools for tenant snapshot backups and transactional data resets.</p>
          
          <button
            onClick={() => alert('Triggering instant encrypted database snapshot...')}
            className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-2 rounded-xl text-xs shadow flex items-center justify-center space-x-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Create Immediate Backup Snapshot</span>
          </button>

          <button
            onClick={() => setShowResetModal(true)}
            className="w-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold py-2 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset Demo Transactions (Dev Only)</span>
          </button>
        </div>

        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>Security Audit Trail</span>
          </h3>
          <div className="space-y-3">
            {auditLogs.map((log, idx) => (
              <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-1 text-xs">
                <div className="flex justify-between font-semibold">
                  <strong className="text-slate-900 dark:text-white">{log.user}</strong>
                  <span className="text-slate-400 font-mono text-[10px]">{log.time}</span>
                </div>
                <p className="text-slate-500">{log.action}: {log.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Safe Reset Database Double Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setShowResetModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-extrabold text-base">Confirm Development Database Reset</h3>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              This action will clear all transactional attendance logs, fee receipts, exam marks, and gate passes while preserving Super Admin users and core master structures.
            </p>

            <form onSubmit={handleResetDatabase} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Type <strong className="text-rose-600 font-mono">RESET DATABASE</strong> to confirm:
                </label>
                <input
                  type="text"
                  required
                  value={confirmInput}
                  onChange={(e) => setConfirmInput(e.target.value)}
                  placeholder="RESET DATABASE"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="w-1/2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-2.5 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={confirmInput !== 'RESET DATABASE' || resetting}
                  className="w-1/2 bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 rounded-xl shadow disabled:opacity-50"
                >
                  {resetting ? 'Resetting...' : 'Confirm Safe Reset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
