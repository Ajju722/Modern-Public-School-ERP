'use client';

import React, { useState } from 'react';
import { Upload, Download, CheckCircle, AlertTriangle, FileSpreadsheet, Building2, Calendar, ArrowRight, RefreshCw, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function OnboardingWizardPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [schoolName, setSchoolName] = useState('Modern Public School (Delhi Branch)');
  const [schoolCode, setSchoolCode] = useState('MPS-DELHI-01');
  const [academicSession, setAcademicSession] = useState('2026-27');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);

  // Robust SheetJS CSV/Excel parser
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheet = workbook.SheetNames[0];
        const rows: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: '' });
        setParsedRows(rows);
      } catch (err) {
        alert('Failed to parse CSV/Excel file. Please ensure it is a valid format.');
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleRunImport = async () => {
    if (parsedRows.length === 0) return;
    setImporting(true);
    try {
      const res = await fetch('/api/onboarding/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows: parsedRows, schoolId: schoolCode }),
      });
      const data = await res.json();
      setImportResult(data.summary);
      setCurrentStep(5);
    } catch (err: any) {
      alert(err.message || 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Enterprise School Onboarding & CSV Wizard</h1>
        <p className="text-xs text-slate-500">Super Admin 5-step wizard to register a new school tenant and bulk import student databases.</p>
      </div>

      {/* Step Stepper Indicator */}
      <div className="grid grid-cols-5 gap-2 text-center text-xs font-bold">
        {[
          { step: 1, label: '1. School Setup' },
          { step: 2, label: '2. Academic Structure' },
          { step: 3, label: '3. CSV Upload' },
          { step: 4, label: '4. Verification' },
          { step: 5, label: '5. Import Summary' },
        ].map((s) => (
          <div
            key={s.step}
            className={`p-3 rounded-xl border transition ${
              currentStep === s.step
                ? 'bg-brand-600 text-white border-brand-600 shadow-md'
                : currentStep > s.step
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-white dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-800'
            }`}
          >
            {s.label}
          </div>
        ))}
      </div>

      {/* STEP 1: SCHOOL REGISTRATION */}
      {currentStep === 1 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-6 shadow-xs">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-brand-600" />
            <span>Step 1: School Tenant Registration</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">School Full Name *</label>
              <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5" />
            </div>
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Unique School Code *</label>
              <input type="text" value={schoolCode} onChange={(e) => setSchoolCode(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 font-mono" />
            </div>
          </div>

          <button onClick={() => setCurrentStep(2)} className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-6 py-2.5 rounded-xl shadow text-xs flex items-center space-x-2 ml-auto">
            <span>Proceed to Academic Setup</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 2: ACADEMIC SETUP */}
      {currentStep === 2 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-6 shadow-xs">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-brand-600" />
            <span>Step 2: Configurable Academic Session & Structure</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Active Academic Session Year *</label>
              <input type="text" value={academicSession} onChange={(e) => setAcademicSession(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 max-w-sm" />
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-2">
              <strong className="block text-slate-900 dark:text-white">Assigned Default Class Structure:</strong>
              <p className="text-slate-500">Classes: Class 1 to Class 12 • Sections: A, B, C • Grading: CBSE Standard Scale A1 to E</p>
            </div>
          </div>

          <div className="flex justify-between">
            <button onClick={() => setCurrentStep(1)} className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold px-6 py-2.5 rounded-xl text-xs">Back</button>
            <button onClick={() => setCurrentStep(3)} className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-6 py-2.5 rounded-xl shadow text-xs flex items-center space-x-2">
              <span>Proceed to CSV Upload</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: CSV UPLOAD & TEMPLATE DOWNLOAD */}
      {currentStep === 3 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-6 shadow-xs">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
              <span>Step 3: CSV Student Import File</span>
            </h3>

            <a
              href="/api/onboarding/template"
              download
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl text-xs shadow flex items-center space-x-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Download CSV Template (.csv)</span>
            </a>
          </div>

          <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl p-10 text-center space-y-4">
            <Upload className="w-10 h-10 text-slate-400 mx-auto" />
            <div>
              <p className="font-bold text-sm text-slate-800 dark:text-slate-200">Upload Student Master CSV File</p>
              <p className="text-xs text-slate-400">Drag & drop your formatted CSV or choose a file from your computer.</p>
            </div>
            <input type="file" accept=".csv,.xlsx,.xls" onChange={handleFileUpload} className="hidden" id="csvFileInput" />
            <label htmlFor="csvFileInput" className="inline-block bg-brand-600 hover:bg-brand-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs cursor-pointer shadow">
              Select CSV / Excel File
            </label>
          </div>

          {parsedRows.length > 0 && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex justify-between items-center text-xs text-emerald-800 dark:text-emerald-300 font-bold">
              <span>✓ Successfully parsed {parsedRows.length} student records from CSV file.</span>
              <button onClick={() => setCurrentStep(4)} className="bg-emerald-600 text-white px-4 py-1.5 rounded-lg">Verify Rows</button>
            </div>
          )}
        </div>
      )}

      {/* STEP 4: VERIFICATION & PREVIEW */}
      {currentStep === 4 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-6 shadow-xs">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-brand-600" />
            <span>Step 4: Verification & Preview ({parsedRows.length} Rows)</span>
          </h3>

          <div className="max-h-64 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                  <th className="p-3">#</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Admission No</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Guardian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {parsedRows.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="p-3 font-mono font-bold text-slate-400">{i + 1}</td>
                    <td className="p-3 font-bold">{r['Student Name'] || r['name'] || Object.values(r)[0]}</td>
                    <td className="p-3 font-mono text-brand-600 dark:text-brand-400">{r['Admission Number'] || r['admissionNo'] || Object.values(r)[1]}</td>
                    <td className="p-3">{r['Email'] || r['email'] || Object.values(r)[2]}</td>
                    <td className="p-3">{r['Father Name'] || r['guardianName'] || Object.values(r)[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between">
            <button onClick={() => setCurrentStep(3)} className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold px-6 py-2.5 rounded-xl text-xs">Back</button>
            <button
              onClick={handleRunImport}
              disabled={importing}
              className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-6 py-2.5 rounded-xl shadow text-xs flex items-center space-x-2 disabled:opacity-50"
            >
              {importing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              <span>{importing ? 'Processing Bulk Database Import...' : 'Execute Bulk Student Import'}</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: IMPORT SUMMARY REPORT */}
      {currentStep === 5 && importResult && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-6 shadow-xs text-center">
          <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">School Onboarding & Import Complete!</h3>

          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto text-xs">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
              <span className="block text-slate-400 text-[11px]">Total CSV Rows</span>
              <strong className="text-xl font-extrabold text-slate-900 dark:text-white">{importResult.totalRows}</strong>
            </div>
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 rounded-2xl">
              <span className="block text-[11px]">Imported Students</span>
              <strong className="text-xl font-extrabold">{importResult.importedCount}</strong>
            </div>
            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 rounded-2xl">
              <span className="block text-[11px]">Skipped / Duplicates</span>
              <strong className="text-xl font-extrabold">{importResult.skippedCount}</strong>
            </div>
          </div>

          {importResult.errors?.length > 0 && (
            <div className="text-left bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4 rounded-2xl max-w-xl mx-auto space-y-2 text-xs">
              <strong className="block text-amber-900 dark:text-amber-200 flex items-center space-x-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Skipped Row Logs:</span>
              </strong>
              {importResult.errors.map((err: any, idx: number) => (
                <p key={idx} className="text-amber-800 dark:text-amber-300">Row #{err.row}: {err.reason}</p>
              ))}
            </div>
          )}

          <a href="/students" className="inline-block bg-brand-600 hover:bg-brand-500 text-white font-bold px-6 py-2.5 rounded-xl shadow text-xs">
            Open Student Directory
          </a>
        </div>
      )}

    </div>
  );
}
