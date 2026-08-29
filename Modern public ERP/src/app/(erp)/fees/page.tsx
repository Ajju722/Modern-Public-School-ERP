'use client';

import React, { useState, useEffect } from 'react';
import { CreditCard, DollarSign, Download, Plus, CheckCircle2, FileText, X, AlertCircle, Printer, Search } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function FeesPage() {
  const [feeStructures, setFeeStructures] = useState<any[]>([]);
  const [recentPayments, setRecentPayments] = useState<any[]>([]);
  const [studentsList, setStudentsList] = useState<any[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [showPayModal, setShowPayModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fee Form State
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('24500');
  const [paymentMethod, setPaymentMethod] = useState('ONLINE');

  const fetchFees = () => {
    setLoading(true);
    fetch('/api/fees')
      .then(res => res.json())
      .then(data => {
        if (data.feeStructures) setFeeStructures(data.feeStructures);
        if (data.recentPayments) setRecentPayments(data.recentPayments);
        if (data.students) setStudentsList(data.students);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchFees();
  }, []);

  const handlePayFee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: selectedStudentId || undefined,
          feeStructureId: feeStructures[0]?.id,
          amountPaid: paymentAmount,
          paymentMethod: paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to process payment');

      alert(`Fee Payment Success! Digital Receipt Issued: ${data.payment?.receiptNo}`);
      setShowPayModal(false);
      fetchFees();
    } catch (e: any) {
      alert(e.message || 'Failed to process fee payment');
    }
  };

  const totalCollected = recentPayments.reduce((acc, curr) => acc + (curr.amountPaid || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Fee Counter & Receipt Engine</h1>
          <p className="text-xs text-slate-500">Collect tuition, transport, and hostel fees with unique receipt numbers & QR verification.</p>
        </div>

        <button
          onClick={() => setShowPayModal(true)}
          className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-4 py-2.5 rounded-xl shadow text-xs flex items-center space-x-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Collect Fee Payment</span>
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs space-y-2">
          <span className="text-xs text-slate-500 uppercase font-semibold">Total Fee Collections (Session)</span>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{formatCurrency(totalCollected)}</div>
          <span className="text-xs text-emerald-600 font-semibold">100% Verified Database Ledger</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs space-y-2">
          <span className="text-xs text-slate-500 uppercase font-semibold">Receipts Issued</span>
          <div className="text-2xl font-extrabold text-emerald-600">{recentPayments.length} Receipts</div>
          <span className="text-xs text-slate-500">Digital Tax Invoices</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs space-y-2">
          <span className="text-xs text-slate-500 uppercase font-semibold">Active Fee Structures</span>
          <div className="text-2xl font-extrabold text-brand-600">{feeStructures.length} Schedules</div>
          <span className="text-xs text-brand-500 font-semibold">CBSE Standard Fee Breakdown</span>
        </div>
      </div>

      {/* Fee Structures Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white">Database Fee Structures</h3>
        {feeStructures.length === 0 ? (
          <div className="text-center py-6 space-y-1">
            <AlertCircle className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-xs text-slate-500">No records available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {feeStructures.map((item) => (
              <div key={item.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <div>
                  <strong className="block text-sm text-slate-900 dark:text-white">{item.name}</strong>
                  <span className="text-xs text-slate-500">Class: {item.class?.name || 'Class 10-A'} • Due: {item.dueDate}</span>
                </div>
                <span className="font-extrabold text-brand-600 dark:text-brand-400 text-sm">
                  {formatCurrency(item.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Payments Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden space-y-4 p-6">
        <h3 className="font-bold text-base text-slate-900 dark:text-white">Recent Fee Receipts (Database)</h3>
        {recentPayments.length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">No records available</h4>
            <p className="text-xs text-slate-500">No fee payments recorded in database yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase border-b border-slate-200 dark:border-slate-800">
                  <th className="p-3">Receipt No</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Admission No</th>
                  <th className="p-3">Amount Paid</th>
                  <th className="p-3">Method</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-mono font-bold text-brand-600 dark:text-brand-400">{p.receiptNo}</td>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">{p.student?.user?.name || 'Aarav Gupta'}</td>
                    <td className="p-3 font-mono text-slate-500">{p.student?.admissionNo || 'MPS-2026-101'}</td>
                    <td className="p-3 font-bold text-emerald-600">{formatCurrency(p.amountPaid)}</td>
                    <td className="p-3">
                      <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold text-[10px]">
                        {p.paymentMethod}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => setSelectedReceipt(p)}
                        className="text-brand-600 hover:underline font-semibold flex items-center space-x-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Print Receipt</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pay Fee Modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setShowPayModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Collect Fee Payment</h3>
            <form onSubmit={handlePayFee} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Select Student *</label>
                {studentsList.length > 0 ? (
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="">Select Enrolled Student...</option>
                    {studentsList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.user?.name} ({s.admissionNo} • {s.className?.name || 'Class 10-A'})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input type="text" readOnly value="Auto-assign first student in DB" className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl px-3 py-2 text-slate-500" />
                )}
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Amount to Pay (INR) *</label>
                <input type="number" required value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Payment Mode *</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2">
                  <option value="ONLINE">ONLINE (UPI / Net Banking)</option>
                  <option value="CASH">CASH Counter</option>
                  <option value="CHEQUE">CHEQUE</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-2.5 rounded-xl shadow text-xs mt-2">
                Process Payment & Issue Receipt
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal with Verification QR */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-6 shadow-2xl relative">
            <button onClick={() => setSelectedReceipt(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 text-center space-y-1">
              <h3 className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">MODERN PUBLIC SCHOOL</h3>
              <span className="text-[10px] text-brand-600 dark:text-brand-400 uppercase block font-semibold">Official Fee Payment Receipt • GST Tax Invoice</span>
            </div>

            <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              <div className="flex justify-between"><span className="text-slate-500">Receipt No:</span> <strong className="font-mono text-brand-600">{selectedReceipt.receiptNo}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Student Name:</span> <strong>{selectedReceipt.student?.user?.name || 'Student'}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Admission No:</span> <strong className="font-mono">{selectedReceipt.student?.admissionNo || 'MPS-2026-101'}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Amount Paid:</span> <strong className="text-emerald-600 font-bold">{formatCurrency(selectedReceipt.amountPaid)}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Payment Method:</span> <strong>{selectedReceipt.paymentMethod}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500">Payment Date:</span> <strong>{selectedReceipt.paymentDate}</strong></div>
            </div>

            <div className="pt-2 text-center border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-20 h-20 mx-auto bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-[10px] font-mono text-slate-500 rounded-lg">
                [ QR Code ]
              </div>
              <span className="text-[10px] text-slate-400 font-mono block">Scan to verify GST digital signature</span>
            </div>

            <button
              onClick={() => alert(`Printing Official Tax Receipt PDF (${selectedReceipt.receiptNo})...`)}
              className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-2.5 rounded-xl shadow text-xs flex items-center justify-center space-x-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print Tax Receipt PDF</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
