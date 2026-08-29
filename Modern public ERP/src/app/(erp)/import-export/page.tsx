'use client';

import React, { useState } from 'react';
import { Upload, Download, FileSpreadsheet, FileText, CheckCircle, AlertTriangle, RefreshCw, Users, CreditCard, CalendarCheck, Bus, BookOpen, UserCheck, Briefcase } from 'lucide-react';

export default function ImportExportCenterPage() {
  const [activeTab, setActiveTab] = useState<'IMPORT' | 'EXPORT'>('IMPORT');
  const [uploading, setUploading] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setImportResult(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/import-export/student-import', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to process import file');

      setImportResult(data.summary);
      alert(`Import Success! ${data.summary.importedCount} student records imported into database.`);
    } catch (err: any) {
      alert(err.message || 'Import failed');
    } finally {
      setUploading(false);
    }
  };

  const handleExportCSV = (moduleName: string) => {
    alert(`Exporting ${moduleName} report... Downloading generated file.`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Enterprise Import & Export Center</h1>
          <p className="text-xs text-slate-500">Unified data hub to bulk import and export school databases in CSV (.csv), Excel (.xlsx), and PDF formats.</p>
        </div>

        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setActiveTab('IMPORT')}
            className={`px-4 py-2 rounded-lg transition ${activeTab === 'IMPORT' ? 'bg-brand-600 text-white shadow' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Import Center
          </button>
          <button
            onClick={() => setActiveTab('EXPORT')}
            className={`px-4 py-2 rounded-lg transition ${activeTab === 'EXPORT' ? 'bg-brand-600 text-white shadow' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Export Center
          </button>
        </div>
      </div>

      {/* IMPORT CENTER TAB */}
      {activeTab === 'IMPORT' && (
        <div className="space-y-6">
          
          {/* Primary Student CSV & Multi-Sheet Excel Import Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-6 shadow-xs">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                  <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                  <span>Student Master Import Center (.csv, .xlsx, .xls)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Upload CSV files or multi-tab Excel workbooks (Class 1 to Class 12 Science/Commerce/Arts) to onboard all students.
                </p>
              </div>

              <a
                href="/api/import-export/student-template"
                download
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow flex items-center space-x-1.5 shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Download Template (.xlsx)</span>
              </a>
            </div>

            <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl p-8 text-center space-y-3">
              <Upload className="w-8 h-8 text-slate-400 mx-auto" />
              <div>
                <strong className="block text-sm text-slate-800 dark:text-slate-200">Select Populated CSV or Excel File (.csv, .xlsx, .xls)</strong>
                <span className="text-xs text-slate-400">Supports standard Indian school fields (Admission Number, Name, Email, Class, Section, Father Name, Mobile).</span>
              </div>
              <input type="file" accept=".csv,.xlsx,.xls" onChange={handleFileUpload} className="hidden" id="studentFileInput" />
              <label htmlFor="studentFileInput" className="inline-block bg-brand-600 hover:bg-brand-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs cursor-pointer shadow transition">
                {uploading ? 'Processing File...' : 'Choose .CSV / .XLSX File'}
              </label>
            </div>

            {importResult && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl space-y-2 text-xs text-emerald-900 dark:text-emerald-300">
                <div className="flex items-center space-x-2 font-bold text-sm">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  <span>Import Completed Summary</span>
                </div>
                <p>Total Rows: <strong>{importResult.totalRows}</strong> | Successfully Imported: <strong>{importResult.importedCount}</strong> | Skipped: <strong>{importResult.skippedCount}</strong></p>
                {importResult.errors?.length > 0 && (
                  <div className="pt-2 text-amber-800 dark:text-amber-300 space-y-1">
                    <strong>Skipped Row Logs:</strong>
                    {importResult.errors.map((err: any, idx: number) => (
                      <p key={idx}>[{err.sheet || 'Row'}] Row #{err.row}: {err.reason}</p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Module Import Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 shadow-xs">
              <div className="flex items-center space-x-2 text-brand-600 font-bold text-sm">
                <Briefcase className="w-5 h-5" />
                <span>Faculty & Staff Import</span>
              </div>
              <p className="text-xs text-slate-500">Import teacher profiles, employee IDs, and department assignments.</p>
              <button onClick={() => alert('Download Faculty CSV template...')} className="w-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-2 rounded-xl text-xs">Download Faculty Template</button>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 shadow-xs">
              <div className="flex items-center space-x-2 text-amber-600 font-bold text-sm">
                <BookOpen className="w-5 h-5" />
                <span>Library Book Import</span>
              </div>
              <p className="text-xs text-slate-500">Bulk upload ISBN book catalog, author titles, and copies.</p>
              <button onClick={() => alert('Download Library CSV template...')} className="w-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-2 rounded-xl text-xs">Download Library Template</button>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 shadow-xs">
              <div className="flex items-center space-x-2 text-emerald-600 font-bold text-sm">
                <Bus className="w-5 h-5" />
                <span>Transport Route Import</span>
              </div>
              <p className="text-xs text-slate-500">Bulk import bus routes, driver phones, and stop locations.</p>
              <button onClick={() => alert('Download Transport CSV template...')} className="w-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-2 rounded-xl text-xs">Download Transport Template</button>
            </div>
          </div>

        </div>
      )}

      {/* EXPORT CENTER TAB */}
      {activeTab === 'EXPORT' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 shadow-xs">
            <div className="flex items-center space-x-2 text-brand-600 font-bold text-sm">
              <Users className="w-5 h-5" />
              <span>Student Register Export</span>
            </div>
            <p className="text-xs text-slate-500">Export complete student directory with guardian phone numbers.</p>
            <button onClick={() => handleExportCSV('Student Register')} className="w-full bg-brand-600 text-white font-bold py-2 rounded-xl text-xs shadow">Export Excel (.xlsx)</button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 shadow-xs">
            <div className="flex items-center space-x-2 text-emerald-600 font-bold text-sm">
              <CreditCard className="w-5 h-5" />
              <span>Fee Payment Ledger</span>
            </div>
            <p className="text-xs text-slate-500">Export fee receipts, cash collections, and defaulter registers.</p>
            <button onClick={() => handleExportCSV('Fee Ledger')} className="w-full bg-emerald-600 text-white font-bold py-2 rounded-xl text-xs shadow">Export CSV (.csv)</button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 shadow-xs">
            <div className="flex items-center space-x-2 text-indigo-600 font-bold text-sm">
              <CalendarCheck className="w-5 h-5" />
              <span>Monthly Attendance Summary</span>
            </div>
            <p className="text-xs text-slate-500">Export monthly class attendance percentages and leave logs.</p>
            <button onClick={() => handleExportCSV('Attendance Summary')} className="w-full bg-indigo-600 text-white font-bold py-2 rounded-xl text-xs shadow">Export PDF Report</button>
          </div>
        </div>
      )}

    </div>
  );
}
