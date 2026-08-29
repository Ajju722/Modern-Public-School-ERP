'use client';

import React, { useState, useEffect } from 'react';
import { UserCheck, ShieldCheck, Printer, Plus, AlertCircle, X } from 'lucide-react';

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [visitorName, setVisitorName] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState('');
  const [personToMeet, setPersonToMeet] = useState('Admission Officer / Principal');

  const fetchVisitors = () => {
    setLoading(true);
    fetch('/api/visitors')
      .then(res => res.json())
      .then(data => {
        if (data.visitors) setVisitors(data.visitors);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  const handleAddVisitor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/visitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorName, phone, purpose, personToMeet })
      });
      const data = await res.json();
      alert(`Gate Pass Created! Number: ${data.visitor?.gatePassNo}`);
      setShowAddModal(false);
      setVisitorName('');
      setPhone('');
      setPurpose('');
      fetchVisitors();
    } catch (e) {
      alert('Failed to log visitor gate pass');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Visitor Management & Gate Pass Desk</h1>
          <p className="text-xs text-slate-500">Record campus visitors in database, generate digital gate passes, and log entry/exit telemetry.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-4 py-2 rounded-xl shadow text-xs flex items-center space-x-1"
        >
          <Plus className="w-4 h-4" />
          <span>New Visitor Gate Pass</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white">Campus Visitors Today (Database)</h3>
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading visitor logs from database...</div>
        ) : visitors.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">No records available</h4>
            <p className="text-xs text-slate-500">No visitor entries recorded in the database today.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase border-b border-slate-200 dark:border-slate-800">
                  <th className="p-3">Gate Pass No</th>
                  <th className="p-3">Visitor Name</th>
                  <th className="p-3">Purpose</th>
                  <th className="p-3">Person to Meet</th>
                  <th className="p-3">In Time</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visitors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-mono font-bold text-brand-600">{v.gatePassNo}</td>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">{v.visitorName}</td>
                    <td className="p-3 text-slate-500">{v.purpose}</td>
                    <td className="p-3">{v.personToMeet}</td>
                    <td className="p-3">{v.inTime}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold ${v.status === 'INSIDE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                        {v.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Gate Pass Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Create Visitor Gate Pass</h3>
            <form onSubmit={handleAddVisitor} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Visitor Full Name *</label>
                <input type="text" required value={visitorName} onChange={(e) => setVisitorName(e.target.value)} placeholder="e.g. Ramesh Saxena" className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Phone Number *</label>
                <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Purpose of Visit *</label>
                <input type="text" required value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Admission Enquiry Grade XI" className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Person / Officer to Meet</label>
                <input type="text" required value={personToMeet} onChange={(e) => setPersonToMeet(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2" />
              </div>
              <button type="submit" className="w-full bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow text-xs mt-2">
                Generate & Save Gate Pass
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
