'use client';

import React, { useState, useEffect } from 'react';
import { CalendarCheck, QrCode, CheckCircle2, XCircle, Clock, AlertTriangle, Send, AlertCircle, RefreshCw, CheckSquare, XSquare } from 'lucide-react';

export default function AttendancePage() {
  const [activeTab, setActiveTab] = useState<'grid' | 'qr'>('grid');
  const [classesList, setClassesList] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSection, setSelectedSection] = useState<string>('A');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [attendances, setAttendances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchClasses = () => {
    fetch('/api/classes')
      .then(res => res.json())
      .then(data => {
        if (data.classes && data.classes.length > 0) {
          setClassesList(data.classes);
          if (!selectedClassId) setSelectedClassId(data.classes[0].id);
        }
      })
      .catch(() => {});
  };

  const fetchAttendance = (classId?: string, sec?: string, dt?: string) => {
    const targetClassId = classId || selectedClassId;
    const targetSec = sec !== undefined ? sec : selectedSection;
    const targetDt = dt || selectedDate;

    if (!targetClassId) return;

    setLoading(true);
    fetch(`/api/attendance?classId=${encodeURIComponent(targetClassId)}&section=${encodeURIComponent(targetSec)}&date=${encodeURIComponent(targetDt)}`)
      .then(res => res.json())
      .then(data => {
        if (data.attendances) setAttendances(data.attendances);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (classesList.length > 0) {
      fetchAttendance();
    }
  }, [classesList, selectedClassId, selectedSection, selectedDate]);

  const handleClassChange = (classId: string) => {
    setSelectedClassId(classId);
    fetchAttendance(classId, selectedSection, selectedDate);
  };

  const handleSectionChange = (sec: string) => {
    setSelectedSection(sec);
    fetchAttendance(selectedClassId, sec, selectedDate);
  };

  const toggleStudentStatus = (studentId: string) => {
    setAttendances(prev => prev.map(a => {
      if (a.studentId === studentId) {
        // Cycle PRESENT -> ABSENT -> LEAVE -> PRESENT
        const nextStatus = a.status === 'PRESENT' ? 'ABSENT' : a.status === 'ABSENT' ? 'LEAVE' : 'PRESENT';
        return { ...a, status: nextStatus };
      }
      return a;
    }));
  };

  const handleBulkSetStatus = (status: 'PRESENT' | 'ABSENT' | 'LEAVE') => {
    setAttendances(prev => prev.map(a => ({ ...a, status })));
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    try {
      const bulkUpdates = attendances.map(a => ({
        studentId: a.studentId,
        status: a.status,
        remarks: a.remarks || 'Marked via Class Register'
      }));

      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          bulkUpdates,
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save attendance');

      alert(`Attendance Register Saved! Dispatched SMS alerts to parents of ${absentCount} absent students.`);
      fetchAttendance();
    } catch (e: any) {
      alert(e.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const simulateQRScan = () => {
    setScannedResult('MPS-2026-1001 (Vivaan Desai) - MARKED PRESENT AT GATE AT 07:48 AM');
  };

  const presentCount = attendances.filter(a => a.status === 'PRESENT').length;
  const absentCount = attendances.filter(a => a.status === 'ABSENT').length;
  const leaveCount = attendances.filter(a => a.status === 'LEAVE').length;
  const totalCount = attendances.length || 1;
  const attendancePercent = Math.round((presentCount / totalCount) * 100);

  const activeClassName = classesList.find(c => c.id === selectedClassId)?.name || 'Class';

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Class Attendance & Biometric Terminal</h1>
          <p className="text-xs text-slate-500">Class & Section student registers, bulk status controls, and instant SMS alerts.</p>
        </div>

        <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('grid')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'grid' ? 'bg-white dark:bg-slate-900 text-brand-600 shadow' : 'text-slate-500'
            }`}
          >
            Class Register
          </button>
          <button
            onClick={() => setActiveTab('qr')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1 ${
              activeTab === 'qr' ? 'bg-white dark:bg-slate-900 text-brand-600 shadow' : 'text-slate-500'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>QR / Biometric Terminal</span>
          </button>
        </div>
      </div>

      {activeTab === 'grid' ? (
        <div className="space-y-6">
          
          {/* Filter Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Select Class */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Select Class</label>
                  <select
                    value={selectedClassId}
                    onChange={(e) => handleClassChange(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    {classesList.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.totalStudents} Students)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Select Section */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Select Section</label>
                  <select
                    value={selectedSection}
                    onChange={(e) => handleSectionChange(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    <option value="ALL">All Sections</option>
                    <option value="A">Section A</option>
                    <option value="B">Section B</option>
                    <option value="C">Section C</option>
                    <option value="D">Section D</option>
                  </select>
                </div>

                {/* Date Picker */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Attendance Date</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Bulk Quick Actions & Save Button */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleBulkSetStatus('PRESENT')}
                  className="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold px-3 py-2 rounded-xl text-xs flex items-center space-x-1 transition"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Mark All Present</span>
                </button>

                <button
                  onClick={() => handleBulkSetStatus('ABSENT')}
                  className="bg-rose-100 hover:bg-rose-200 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-bold px-3 py-2 rounded-xl text-xs flex items-center space-x-1 transition"
                >
                  <XSquare className="w-3.5 h-3.5" />
                  <span>Mark All Absent</span>
                </button>

                <button
                  onClick={handleSaveAttendance}
                  disabled={saving}
                  className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-4 py-2 rounded-xl text-xs shadow flex items-center space-x-1.5 transition disabled:opacity-50"
                >
                  {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>{saving ? 'Saving...' : 'Save & Dispatch SMS Alerts'}</span>
                </button>
              </div>
            </div>

            {/* Live Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-slate-500 font-semibold block text-[11px]">Total Class Roster</span>
                <strong className="text-base font-extrabold text-slate-900 dark:text-white">{attendances.length} Students</strong>
              </div>

              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 space-y-1">
                <span className="text-emerald-700 dark:text-emerald-300 font-semibold block text-[11px]">Present</span>
                <strong className="text-base font-extrabold text-emerald-600">{presentCount} Students ({attendancePercent}%)</strong>
              </div>

              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-800 space-y-1">
                <span className="text-rose-700 dark:text-rose-300 font-semibold block text-[11px]">Absent</span>
                <strong className="text-base font-extrabold text-rose-600">{absentCount} Students</strong>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800 space-y-1">
                <span className="text-amber-700 dark:text-amber-300 font-semibold block text-[11px]">On Leave</span>
                <strong className="text-base font-extrabold text-amber-600">{leaveCount} Students</strong>
              </div>
            </div>
          </div>

          {/* Student Register Grid */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {activeClassName} (Section {selectedSection}) Roster • Click Card to Cycle Status
              </h3>
              <span className="text-xs text-slate-500">Statuses: PRESENT → ABSENT → LEAVE</span>
            </div>

            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400">Loading student roster from database...</div>
            ) : attendances.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">No students found</h4>
                <p className="text-xs text-slate-500">No student profiles assigned to {activeClassName} (Section {selectedSection}).</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {attendances.map((a) => (
                  <div
                    key={a.studentId}
                    onClick={() => toggleStudentStatus(a.studentId)}
                    className={`p-4 rounded-xl border cursor-pointer transition flex items-center justify-between shadow-xs hover:shadow-md ${
                      a.status === 'PRESENT'
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                        : a.status === 'ABSENT'
                        ? 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-300 dark:border-rose-800'
                        : 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800'
                    }`}
                  >
                    <div>
                      <strong className="block text-xs font-bold text-slate-900 dark:text-white">
                        {a.student?.user?.name || 'Student'}
                      </strong>
                      <span className="text-[11px] text-slate-500 font-mono">
                        Roll #{a.student?.rollNumber} • {a.student?.admissionNo}
                      </span>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider ${
                        a.status === 'PRESENT'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : a.status === 'ABSENT'
                          ? 'bg-rose-600 text-white shadow-xs'
                          : 'bg-amber-600 text-white shadow-xs'
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 max-w-xl mx-auto text-center space-y-6 shadow-md">
          <div className="w-16 h-16 rounded-full bg-brand-100 dark:bg-brand-950 text-brand-600 flex items-center justify-center mx-auto">
            <QrCode className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">QR Code / Barcode Gate Scanner</h3>
            <p className="text-xs text-slate-500 mt-1">Scan student ID card barcodes for gate entry telemetry.</p>
          </div>

          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-white space-y-4">
            <div className="w-48 h-48 border-2 border-dashed border-brand-400 rounded-xl mx-auto flex items-center justify-center relative overflow-hidden">
              <span className="text-xs text-brand-300 animate-pulse">Camera Telemetry Active...</span>
            </div>
            <button
              onClick={simulateQRScan}
              className="bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold px-4 py-2 rounded-xl shadow"
            >
              Simulate Gate Scan
            </button>
          </div>

          {scannedResult && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-bold animate-fade-in">
              {scannedResult}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
