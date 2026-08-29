'use client';

import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Users,
  Plus,
  Search,
  Edit2,
  Trash2,
  Power,
  Key,
  GraduationCap,
  Building2,
  CheckCircle2,
  XCircle,
  X
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function HRPage() {
  const [activeTab, setActiveTab] = useState<'TEACHERS' | 'PRINCIPALS'>('TEACHERS');
  const [teachers, setTeachers] = useState<any[]>([]);
  const [principals, setPrincipals] = useState<any[]>([]);
  const [schools, setSchools] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const [showAddPrincipalModal, setShowAddPrincipalModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  // Form States
  const [newTeacher, setNewTeacher] = useState({
    name: '',
    email: '',
    phone: '',
    employeeId: '',
    qualification: 'M.Sc, B.Ed',
    designation: 'PGT Senior Teacher',
    department: 'Academics',
    salary: '65000',
    schoolId: '',
    assignedClassId: '',
  });

  const [newPrincipal, setNewPrincipal] = useState({
    name: '',
    email: '',
    phone: '',
    schoolId: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tRes, pRes, sRes, cRes] = await Promise.all([
        fetch('/api/teachers'),
        fetch('/api/principals'),
        fetch('/api/schools'),
        fetch('/api/classes'),
      ]);

      const tData = await tRes.json();
      const pData = await pRes.json();
      const sData = await sRes.json();
      const cData = await cRes.json();

      if (tData.teachers) setTeachers(tData.teachers);
      if (pData.principals) setPrincipals(pData.principals);
      if (sData.schools) {
        setSchools(sData.schools);
        if (sData.schools.length > 0) {
          setNewTeacher(prev => ({ ...prev, schoolId: sData.schools[0].id }));
          setNewPrincipal(prev => ({ ...prev, schoolId: sData.schools[0].id }));
        }
      }
      if (cData.classes) setClasses(cData.classes);
    } catch (e) {
      console.error('Fetch HR Data Error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTeacher),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create teacher');

      alert(`Teacher ${newTeacher.name} Onboarded Successfully!`);
      setShowAddTeacherModal(false);
      setNewTeacher({
        name: '',
        email: '',
        phone: '',
        employeeId: '',
        qualification: 'M.Sc, B.Ed',
        designation: 'PGT Senior Teacher',
        department: 'Academics',
        salary: '65000',
        schoolId: schools[0]?.id || '',
        assignedClassId: '',
      });
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Teacher creation failed');
    }
  };

  const handleCreatePrincipal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/principals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPrincipal),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create principal');

      alert(`Principal ${newPrincipal.name} Onboarded Successfully! Credentials sent.`);
      setShowAddPrincipalModal(false);
      setNewPrincipal({ name: '', email: '', phone: '', schoolId: schools[0]?.id || '' });
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Principal creation failed');
    }
  };

  const handleUpdateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const isTeacher = activeTab === 'TEACHERS';
    const endpoint = isTeacher ? '/api/teachers' : '/api/principals';

    try {
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingItem),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update record');

      alert('Record updated successfully');
      setEditingItem(null);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Update failed');
    }
  };

  const handleToggleStatus = async (item: any) => {
    const isTeacher = activeTab === 'TEACHERS';
    const nextStatus = item.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    const endpoint = isTeacher ? '/api/teachers' : '/api/principals';
    const payload = isTeacher ? { userId: item.userId, status: nextStatus } : { id: item.id, status: nextStatus };

    try {
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) fetchData();
    } catch (e) {}
  };

  const handleResetPassword = async (item: any) => {
    const isTeacher = activeTab === 'TEACHERS';
    const endpoint = isTeacher ? '/api/teachers' : '/api/principals';
    const payload = isTeacher ? { userId: item.userId, password: 'password123' } : { id: item.id, password: 'password123' };

    if (!confirm(`Reset password to 'password123' for ${item.name}?`)) return;

    try {
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) alert(`Password for ${item.name} has been reset to password123`);
    } catch (e) {}
  };

  const handleDeleteItem = async (item: any) => {
    if (!confirm(`Are you sure you want to delete ${item.name}?`)) return;
    const isTeacher = activeTab === 'TEACHERS';
    const url = isTeacher ? `/api/teachers?userId=${item.userId}` : `/api/principals?id=${item.id}`;

    try {
      const res = await fetch(url, { method: 'DELETE' });
      if (res.ok) {
        alert('Account deleted successfully');
        fetchData();
      }
    } catch (e) {}
  };

  const filteredTeachers = teachers.filter(t =>
    t.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPrincipals = principals.filter(p =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.school?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Faculty & HR Desk</h1>
          <p className="text-xs text-slate-500">Dynamic employee directory, principal management, teacher class assignments, and credential control.</p>
        </div>

        <div className="flex items-center space-x-2">
          {activeTab === 'TEACHERS' ? (
            <button
              onClick={() => setShowAddTeacherModal(true)}
              className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-4 py-2.5 rounded-xl shadow text-xs flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Onboard New Teacher</span>
            </button>
          ) : (
            <button
              onClick={() => setShowAddPrincipalModal(true)}
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 py-2.5 rounded-xl shadow text-xs flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Onboard New Principal</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs & Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4 shadow-xs">
        
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full md:w-auto">
          <button
            onClick={() => setActiveTab('TEACHERS')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'TEACHERS' ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Faculty & Teachers ({teachers.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('PRINCIPALS')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'PRINCIPALS' ? 'bg-white dark:bg-slate-900 text-purple-600 shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>School Principals ({principals.length})</span>
          </button>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search ${activeTab.toLowerCase()} by name, email, dept...`}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
          />
        </div>

      </div>

      {/* Directory Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
        
        {activeTab === 'TEACHERS' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase border-b border-slate-200 dark:border-slate-800">
                  <th className="p-3">Emp ID</th>
                  <th className="p-3">Teacher Name</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">School</th>
                  <th className="p-3">Assigned Class</th>
                  <th className="p-3">Salary</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTeachers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-500">
                      No teacher records found in database directory. Click "Onboard New Teacher" to add.
                    </td>
                  </tr>
                ) : (
                  filteredTeachers.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-mono font-bold text-brand-600">{t.employeeId}</td>
                      <td className="p-3 font-bold text-slate-900 dark:text-white">
                        <div>{t.name}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{t.email} • {t.phone}</div>
                      </td>
                      <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">{t.department}</td>
                      <td className="p-3 font-medium text-slate-500">{t.schoolName}</td>
                      <td className="p-3">
                        {t.assignedClass ? (
                          <span className="bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 border border-brand-200 dark:border-brand-800 px-2.5 py-1 rounded-full text-[10px] font-bold">
                            {t.assignedClass.name} (Sec {t.assignedClass.section})
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="p-3 font-bold text-emerald-600">{formatCurrency(t.salary)}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          t.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          <button onClick={() => setEditingItem(t)} title="Edit & Assign Class" className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-brand-600">
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleResetPassword(t)} title="Reset Password" className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-amber-600">
                            <Key className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleToggleStatus(t)} title="Toggle Status" className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-purple-600">
                            <Power className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDeleteItem(t)} title="Delete Teacher" className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-rose-600">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase border-b border-slate-200 dark:border-slate-800">
                  <th className="p-3">Principal Name</th>
                  <th className="p-3">Email Login</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Assigned School</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredPrincipals.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No principal records found in directory. Click "Onboard New Principal" to add.
                    </td>
                  </tr>
                ) : (
                  filteredPrincipals.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-bold text-slate-900 dark:text-white">{p.name}</td>
                      <td className="p-3 font-mono text-purple-600 font-semibold">{p.email}</td>
                      <td className="p-3 text-slate-500">{p.phone || '+91 98765 43210'}</td>
                      <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">
                        {p.school ? `${p.school.name} (${p.school.code})` : 'Unassigned'}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          <button onClick={() => setEditingItem(p)} title="Edit Principal" className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-brand-600">
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleResetPassword(p)} title="Reset Password" className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-amber-600">
                            <Key className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleToggleStatus(p)} title="Toggle Status" className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-purple-600">
                            <Power className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDeleteItem(p)} title="Delete Principal" className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-rose-600">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* =========================================================================
          ADD TEACHER MODAL
         ========================================================================= */}
      {showAddTeacherModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setShowAddTeacherModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Onboard New Faculty Teacher</h3>
            <form onSubmit={handleCreateTeacher} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Teacher Full Name *</label>
                <input type="text" required value={newTeacher.name} onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })} placeholder="e.g. Anita Roy" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Email Login *</label>
                  <input type="email" required value={newTeacher.email} onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })} placeholder="anita.roy@school.edu.in" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Phone</label>
                  <input type="text" value={newTeacher.phone} onChange={(e) => setNewTeacher({ ...newTeacher, phone: e.target.value })} placeholder="+91 98765 43210" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Employee ID</label>
                  <input type="text" value={newTeacher.employeeId} onChange={(e) => setNewTeacher({ ...newTeacher, employeeId: e.target.value })} placeholder="EMP-2026-088" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-mono" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Department</label>
                  <input type="text" value={newTeacher.department} onChange={(e) => setNewTeacher({ ...newTeacher, department: e.target.value })} placeholder="Physics Dept" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Target School *</label>
                  <select value={newTeacher.schoolId} onChange={(e) => setNewTeacher({ ...newTeacher, schoolId: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2">
                    {schools.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Assign Class Teacher</label>
                  <select value={newTeacher.assignedClassId} onChange={(e) => setNewTeacher({ ...newTeacher, assignedClassId: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2">
                    <option value="">Unassigned</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name} (Sec {c.section})</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow text-xs mt-2">
                Create Teacher & Issue Credentials
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          ADD PRINCIPAL MODAL
         ========================================================================= */}
      {showAddPrincipalModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setShowAddPrincipalModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Onboard New School Principal</h3>
            <form onSubmit={handleCreatePrincipal} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Principal Full Name *</label>
                <input type="text" required value={newPrincipal.name} onChange={(e) => setNewPrincipal({ ...newPrincipal, name: e.target.value })} placeholder="Dr. Anita Roy" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Principal Email Login *</label>
                <input type="email" required value={newPrincipal.email} onChange={(e) => setNewPrincipal({ ...newPrincipal, email: e.target.value })} placeholder="principal@school.edu.in" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Phone</label>
                  <input type="text" value={newPrincipal.phone} onChange={(e) => setNewPrincipal({ ...newPrincipal, phone: e.target.value })} placeholder="+91 98765 43210" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Assigned School *</label>
                  <select value={newPrincipal.schoolId} onChange={(e) => setNewPrincipal({ ...newPrincipal, schoolId: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2">
                    {schools.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full bg-purple-600 text-white font-bold py-2.5 rounded-xl shadow text-xs mt-2">
                Onboard Principal & Issue Access
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          EDIT MODAL
         ========================================================================= */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setEditingItem(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Edit Record Details</h3>
            <form onSubmit={handleUpdateItem} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Full Name *</label>
                <input type="text" required value={editingItem.name} onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Phone Number</label>
                <input type="text" value={editingItem.phone || ''} onChange={(e) => setEditingItem({ ...editingItem, phone: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              {activeTab === 'TEACHERS' && (
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Assigned Class Teacher</label>
                  <select value={editingItem.assignedClassId || ''} onChange={(e) => setEditingItem({ ...editingItem, assignedClassId: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2">
                    <option value="">Unassigned</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name} (Sec {c.section})</option>)}
                  </select>
                </div>
              )}
              <button type="submit" className="w-full bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow text-xs mt-2">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
