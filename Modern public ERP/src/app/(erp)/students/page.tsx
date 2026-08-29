'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Filter,
  Download,
  UserCheck,
  Eye,
  CreditCard,
  Shield,
  FileText,
  X,
  AlertCircle,
  ShieldAlert,
  BookOpen,
  Users,
  ArrowLeft,
  ChevronRight,
  UserPlus,
  Edit2,
  Trash2,
  FileSpreadsheet
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function StudentsPage() {
  const [classesList, setClassesList] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<any | null>(null);
  const [selectedSection, setSelectedSection] = useState<string>('ALL');
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals & Edit States
  const [selectedStudentProfile, setSelectedStudentProfile] = useState<any>(null);
  const [showIdCard, setShowIdCard] = useState<any>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [userRole, setUserRole] = useState('PRINCIPAL');

  // New Student Form state
  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    rollNumber: '',
    admissionNo: '',
    guardianName: '',
    guardianPhone: '',
    gender: 'Male',
    dob: '2009-08-14',
    classId: '',
    section: 'A',
  });

  const getActiveSchoolId = () => {
    if (typeof window === 'undefined') return null;
    const urlParams = new URLSearchParams(window.location.search);
    const paramSchool = urlParams.get('schoolId');
    if (paramSchool && paramSchool !== 'null' && paramSchool !== 'undefined') return paramSchool;
    const localSchool = localStorage.getItem('edusphere_selected_school');
    if (localSchool && localSchool !== 'null' && localSchool !== 'undefined') return localSchool;
    return null;
  };

  const fetchClasses = (targetSchoolId?: string) => {
    const sId = targetSchoolId || getActiveSchoolId();
    const url = sId ? `/api/classes?schoolId=${encodeURIComponent(sId)}` : '/api/classes';
    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (data.classes) setClassesList(data.classes);
      })
      .catch(() => {});
  };

  const fetchStudents = (classIdFilter?: string, sectionFilter?: string, queryStr?: string, targetSchoolId?: string) => {
    setLoading(true);
    const sId = targetSchoolId || getActiveSchoolId();
    let url = '/api/students?';
    if (sId) url += `schoolId=${encodeURIComponent(sId)}&`;
    if (classIdFilter && classIdFilter !== 'ALL') url += `classId=${encodeURIComponent(classIdFilter)}&`;
    if (sectionFilter && sectionFilter !== 'ALL') url += `section=${encodeURIComponent(sectionFilter)}&`;
    if (queryStr) url += `q=${encodeURIComponent(queryStr)}&`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (data.students) setStudents(data.students);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    const cachedUser = localStorage.getItem('edusphere_user');
    if (cachedUser) {
      try {
        const u = JSON.parse(cachedUser);
        if (u.role) setUserRole(u.role);
      } catch (e) {}
    }
    const sId = getActiveSchoolId();
    fetchClasses(sId || undefined);
    fetchStudents(undefined, undefined, undefined, sId || undefined);
  }, []);

  const handleSelectClassCard = (cls: any) => {
    setSelectedClass(cls);
    setSelectedSection('ALL');
    fetchStudents(cls.id, 'ALL', searchTerm);
  };

  const handleBackToCards = () => {
    setSelectedClass(null);
    setSelectedSection('ALL');
    fetchStudents(undefined, undefined, searchTerm);
  };

  const handleSectionTabChange = (sec: string) => {
    setSelectedSection(sec);
    if (selectedClass) {
      fetchStudents(selectedClass.id, sec, searchTerm);
    } else {
      fetchStudents('ALL', sec, searchTerm);
    }
  };

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    fetchStudents(selectedClass ? selectedClass.id : 'ALL', selectedSection, val);
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create student');
      }

      alert(`Student User Account Created Successfully! ${data.studentProfile?.user?.name}`);
      setShowAddModal(false);
      setNewStudent({
        name: '',
        email: '',
        rollNumber: '',
        admissionNo: '',
        guardianName: '',
        guardianPhone: '',
        gender: 'Male',
        dob: '2009-08-14',
        classId: '',
        section: 'A',
      });
      fetchClasses();
      fetchStudents(selectedClass?.id, selectedSection, searchTerm);
    } catch (err: any) {
      alert(err.message || 'Creation failed');
    }
  };

  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    try {
      const res = await fetch('/api/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingStudent.id,
          userId: editingStudent.userId,
          name: editingStudent.user?.name,
          admissionNo: editingStudent.admissionNo,
          rollNumber: editingStudent.rollNumber,
          guardianName: editingStudent.guardianName,
          guardianPhone: editingStudent.guardianPhone,
          section: editingStudent.section,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update student');

      alert('Student profile updated successfully');
      setEditingStudent(null);
      fetchStudents(selectedClass?.id, selectedSection, searchTerm);
    } catch (err: any) {
      alert(err.message || 'Update failed');
    }
  };

  const handleDeleteStudent = async (s: any) => {
    if (!confirm(`Are you sure you want to delete student ${s.user?.name} (Adm #${s.admissionNo})?`)) return;
    try {
      const res = await fetch(`/api/students?id=${s.id}&userId=${s.userId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        alert('Student deleted successfully');
        fetchClasses();
        fetchStudents(selectedClass?.id, selectedSection, searchTerm);
      }
    } catch (e) {
      alert('Failed to delete student');
    }
  };

  const handleExportCSV = () => {
    if (students.length === 0) {
      alert('No student records available to export');
      return;
    }
    const headers = ['Admission No', 'Student Name', 'Class', 'Section', 'Roll No', 'Gender', 'Guardian Name', 'Guardian Phone'];
    const rows = students.map(s => [
      `"${s.admissionNo || ''}"`,
      `"${s.user?.name || ''}"`,
      `"${s.className?.name || ''}"`,
      `"${s.section || 'A'}"`,
      `"${s.rollNumber || ''}"`,
      `"${s.gender || ''}"`,
      `"${s.guardianName || ''}"`,
      `"${s.guardianPhone || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Student_Roster_${selectedClass ? selectedClass.name : 'Master'}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalSchoolStudents = classesList.reduce((acc, c) => acc + (c.totalStudents || 0), 0);
  const isSuperAdmin = userRole === 'SUPER_ADMIN' || userRole === 'PRINCIPAL';

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs text-brand-600 dark:text-brand-400 font-semibold mb-1">
            <span>CBSE Senior Secondary Curriculum</span>
            <span>•</span>
            <span>Academic Session 2026-27</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Student Management & Class Registry</h1>
          <p className="text-xs text-slate-500">Comprehensive student directory, class breakdown, section tabs, digital ID cards, and CSV export.</p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={handleExportCSV}
            className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold px-3.5 py-2.5 rounded-xl text-xs flex items-center space-x-1.5 transition border border-slate-200 dark:border-slate-700"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          {isSuperAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-4 py-2.5 rounded-xl shadow text-xs flex items-center space-x-1.5 transition"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add New Student</span>
            </button>
          )}
        </div>
      </div>

      {/* Global Search & Class Selector Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4 shadow-xs">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Global search by Admission No, Name, Mobile, Class, Section..."
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex items-center space-x-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>Total School Students: <strong className="text-brand-600 dark:text-brand-400 text-sm font-extrabold">{totalSchoolStudents}</strong></span>
          <span>Classes: <strong className="text-slate-900 dark:text-white">{classesList.length}</strong></span>
        </div>
      </div>

      {/* =========================================================================
          VIEW 1: CLASS CARDS OVERVIEW GRID (WHEN NO SPECIFIC CLASS CARD IS SELECTED)
         ========================================================================= */}
      {!selectedClass && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Class-Wise Master Cards (Select Class to Inspect Students)</h3>
            <span className="text-xs text-slate-500">Indian School Curriculum Structure</span>
          </div>

          {classesList.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-3 shadow-xs">
              <Users className="w-12 h-12 text-slate-400 mx-auto" />
              <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-200">No classes configured for this school</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">Create classes via system configuration or onboarding to populate student rosters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {classesList.map((cls) => (
                <div
                  key={cls.id}
                  onClick={() => handleSelectClassCard(cls)}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 dark:hover:border-brand-500 rounded-2xl p-5 space-y-4 shadow-xs hover:shadow-lg transition-all cursor-pointer group relative overflow-hidden"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <strong className="block text-base font-extrabold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                        {cls.name}
                      </strong>
                      <span className="text-[11px] text-slate-400">Grade Level {cls.grade}</span>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800">
                      Active
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Total Students</span>
                      <strong className="text-sm font-extrabold text-brand-600 dark:text-brand-400">{cls.totalStudents}</strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block">Gender Ratio</span>
                      <strong className="text-slate-800 dark:text-slate-200">{cls.boysCount}B / {cls.girlsCount}G</strong>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center space-x-1 text-slate-500">
                      <span>Sections:</span>
                      <strong className="text-slate-800 dark:text-slate-200">
                        {cls.sections?.map((s: string) => `Sec ${s}`).join(', ')}
                      </strong>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          VIEW 2: DETAILED CLASS & SECTION STUDENT LIST DESK (WHEN A CLASS CARD IS CLICKED)
         ========================================================================= */}
      {selectedClass && (
        <div className="space-y-6">
          
          {/* Back Button & Class Title Header */}
          <div className="bg-gradient-to-r from-brand-950 via-slate-900 to-brand-900 text-white rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <button
                onClick={handleBackToCards}
                className="inline-flex items-center space-x-1.5 text-xs text-brand-300 hover:text-white font-bold bg-white/10 px-3 py-1 rounded-lg border border-white/20 mb-2 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Class Cards Overview</span>
              </button>
              <h2 className="text-2xl font-extrabold tracking-tight">
                {selectedClass.name} Student Master Directory
              </h2>
              <p className="text-xs text-slate-300">
                Grade {selectedClass.grade} • Total Enrolled: <strong className="text-brand-400">{selectedClass.totalStudents} Students</strong> ({selectedClass.boysCount} Boys, {selectedClass.girlsCount} Girls)
              </p>
            </div>

            {/* Section Tabs inside Class */}
            <div className="flex bg-white/10 backdrop-blur-md p-1.5 rounded-2xl border border-white/20 text-xs font-bold space-x-1">
              <button
                onClick={() => handleSectionTabChange('ALL')}
                className={`px-3 py-1.5 rounded-xl transition ${selectedSection === 'ALL' ? 'bg-brand-500 text-white shadow' : 'text-slate-300 hover:text-white'}`}
              >
                All Sections
              </button>
              {selectedClass.sections?.map((sec: string) => (
                <button
                  key={sec}
                  onClick={() => handleSectionTabChange(sec)}
                  className={`px-3.5 py-1.5 rounded-xl transition ${selectedSection === sec ? 'bg-brand-500 text-white shadow' : 'text-slate-300 hover:text-white'}`}
                >
                  Section {sec}
                </button>
              ))}
            </div>
          </div>

          {/* Student Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400">Loading student directory for {selectedClass.name}...</div>
            ) : students.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">No students found</h4>
                <p className="text-xs text-slate-500">No student profiles registered for {selectedClass.name} (Section {selectedSection}).</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase border-b border-slate-200 dark:border-slate-800">
                      <th className="p-4">Student Info</th>
                      <th className="p-4">Admission No</th>
                      <th className="p-4">Class & Sec</th>
                      <th className="p-4">Roll No</th>
                      <th className="p-4">Parent Details</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {students.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                              {s.user?.name?.charAt(0) || 'S'}
                            </div>
                            <div>
                              <strong className="block text-slate-900 dark:text-white">{s.user?.name}</strong>
                              <span className="text-[11px] text-slate-400">{s.gender} • DOB: {s.dob}</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 font-mono font-semibold text-brand-600 dark:text-brand-400">{s.admissionNo}</td>
                        <td className="p-4">
                          <span className="bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-900 px-2.5 py-1 rounded-md font-semibold">
                            {s.className?.name || selectedClass.name} - Sec {s.section || 'A'}
                          </span>
                        </td>
                        <td className="p-4 font-bold">{s.rollNumber}</td>
                        <td className="p-4">
                          <div>
                            <strong className="block text-slate-800 dark:text-slate-200">{s.guardianName}</strong>
                            <span className="text-slate-400 text-[11px]">{s.guardianPhone}</span>
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            <button
                              onClick={() => setSelectedStudentProfile(s)}
                              title="View Full Profile"
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 text-slate-600 dark:text-slate-300 transition"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingStudent(s)}
                              title="Edit Student Details"
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-purple-50 hover:text-purple-600 text-slate-600 dark:text-slate-300 transition"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setShowIdCard(s)}
                              title="Generate Digital ID Card"
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 hover:text-emerald-600 text-slate-600 dark:text-slate-300 transition"
                            >
                              <CreditCard className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteStudent(s)}
                              title="Delete Student"
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-600 dark:text-slate-300 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      )}

      {/* Student Profile Modal */}
      {selectedStudentProfile && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setSelectedStudentProfile(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Student Master Profile</h3>
            <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
              <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Student Name:</span> <strong>{selectedStudentProfile.user?.name}</strong></div>
              <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Admission No:</span> <strong className="font-mono text-brand-600">{selectedStudentProfile.admissionNo}</strong></div>
              <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Assigned Class:</span> <strong>{selectedStudentProfile.className?.name || selectedClass?.name} (Sec {selectedStudentProfile.section})</strong></div>
              <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Roll Number:</span> <strong>#{selectedStudentProfile.rollNumber}</strong></div>
              <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Guardian Name:</span> <strong>{selectedStudentProfile.guardianName}</strong></div>
              <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Guardian Phone:</span> <strong>{selectedStudentProfile.guardianPhone}</strong></div>
              <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Email:</span> <strong>{selectedStudentProfile.user?.email}</strong></div>
            </div>
            <button onClick={() => setSelectedStudentProfile(null)} className="w-full bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow text-xs">
              Close Profile
            </button>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setEditingStudent(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Edit Student Details</h3>
            <form onSubmit={handleUpdateStudent} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Student Full Name *</label>
                <input type="text" required value={editingStudent.user?.name || ''} onChange={(e) => setEditingStudent({ ...editingStudent, user: { ...editingStudent.user, name: e.target.value } })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Admission No *</label>
                  <input type="text" required value={editingStudent.admissionNo || ''} onChange={(e) => setEditingStudent({ ...editingStudent, admissionNo: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-mono" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Roll Number *</label>
                  <input type="text" required value={editingStudent.rollNumber || ''} onChange={(e) => setEditingStudent({ ...editingStudent, rollNumber: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Guardian Name</label>
                  <input type="text" value={editingStudent.guardianName || ''} onChange={(e) => setEditingStudent({ ...editingStudent, guardianName: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Guardian Phone</label>
                  <input type="text" value={editingStudent.guardianPhone || ''} onChange={(e) => setEditingStudent({ ...editingStudent, guardianPhone: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
              </div>
              <button type="submit" className="w-full bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow text-xs mt-2">
                Save Student Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ID Card Modal */}
      {showIdCard && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-6 shadow-2xl animate-fade-in relative">
            <button onClick={() => setShowIdCard(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="bg-gradient-to-br from-brand-950 via-slate-900 to-brand-900 text-white rounded-2xl p-6 space-y-4 border border-brand-400/30 text-center relative overflow-hidden shadow-xl">
              <div className="border-b border-white/20 pb-3">
                <h3 className="font-extrabold text-base tracking-tight">MODERN PUBLIC SCHOOL</h3>
                <span className="text-[10px] text-brand-300 block uppercase">CBSE Affiliation 2730198 • New Delhi</span>
              </div>

              <div className="w-20 h-20 rounded-full bg-brand-600 text-white font-bold text-2xl flex items-center justify-center mx-auto border-2 border-brand-300 shadow-md">
                {showIdCard.user?.name?.charAt(0)}
              </div>

              <div>
                <h4 className="font-extrabold text-lg">{showIdCard.user?.name}</h4>
                <span className="text-xs bg-brand-500/30 text-brand-200 px-3 py-0.5 rounded-full font-semibold">
                  {showIdCard.className?.name || 'Class Student'} • Roll #{showIdCard.rollNumber}
                </span>
              </div>

              <div className="text-xs text-slate-300 space-y-1 text-left pt-2 border-t border-white/10">
                <p><strong>Adm No:</strong> {showIdCard.admissionNo}</p>
                <p><strong>Guardian:</strong> {showIdCard.guardianName}</p>
                <p><strong>Emergency:</strong> {showIdCard.guardianPhone}</p>
              </div>

              <div className="pt-2 text-[10px] text-brand-400 font-mono">
                [||| ||||||| ||||||| |||||||]
              </div>
            </div>

            <button
              onClick={() => alert(`Printing Student ID Card for ${showIdCard.user?.name}...`)}
              className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-2.5 rounded-xl shadow text-xs transition"
            >
              Print ID Card PDF
            </button>
          </div>
        </div>
      )}

      {/* Add Student Modal - ONLY FOR SUPER ADMIN / PRINCIPAL */}
      {showAddModal && isSuperAdmin && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Add New Student</h3>
            <form onSubmit={handleAddStudent} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Student Full Name *</label>
                <input type="text" required value={newStudent.name} onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })} placeholder="e.g. Rahul Sharma" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Student Email Address *</label>
                <input type="email" required value={newStudent.email} onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })} placeholder="rahul@modernpublic.edu.in" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Assign Class *</label>
                  <select
                    required
                    value={newStudent.classId}
                    onChange={(e) => setNewStudent({ ...newStudent, classId: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="">Select Class...</option>
                    {classesList.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Assign Section *</label>
                  <select
                    required
                    value={newStudent.section}
                    onChange={(e) => setNewStudent({ ...newStudent, section: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="A">Section A</option>
                    <option value="B">Section B</option>
                    <option value="C">Section C</option>
                    <option value="D">Section D</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Admission No *</label>
                  <input type="text" required value={newStudent.admissionNo} onChange={(e) => setNewStudent({ ...newStudent, admissionNo: e.target.value })} placeholder="MPS-2026-1102" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Roll Number *</label>
                  <input type="text" required value={newStudent.rollNumber} onChange={(e) => setNewStudent({ ...newStudent, rollNumber: e.target.value })} placeholder="1025" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Guardian Name</label>
                  <input type="text" required value={newStudent.guardianName} onChange={(e) => setNewStudent({ ...newStudent, guardianName: e.target.value })} placeholder="Vivek Sharma" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Guardian Phone</label>
                  <input type="tel" required value={newStudent.guardianPhone} onChange={(e) => setNewStudent({ ...newStudent, guardianPhone: e.target.value })} placeholder="+91 98765 43210" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
              </div>
              <button type="submit" className="w-full bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow text-xs mt-2">
                Create Student Account & Save Profile
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
