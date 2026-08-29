'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  GraduationCap,
  CreditCard,
  CalendarCheck,
  TrendingUp,
  Award,
  Bus,
  BookOpen,
  FileText,
  Clock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Megaphone,
  UserCheck,
  Plus,
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  Building2,
  Search,
  Check,
  X,
  UserPlus,
  ChevronRight,
  Power,
  Edit2,
  Trash2
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [schools, setSchools] = useState<any[]>([]);
  const [selectedSchoolWorkspace, setSelectedSchoolWorkspace] = useState<any | null>(null);
  const [editingSchool, setEditingSchool] = useState<any | null>(null);
  const [deletingSchool, setDeletingSchool] = useState<any | null>(null);
  const [schoolSearchTerm, setSchoolSearchTerm] = useState('');
  const [showCreateSchoolModal, setShowCreateSchoolModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // New School Form state with clean inputs
  const [newSchool, setNewSchool] = useState({
    name: '',
    code: '',
    address: '',
    city: '',
    state: '',
    phone: '',
    email: '',
    principalName: '',
    principalEmail: '',
    principalPhone: '',
  });

  const fetchSchools = () => {
    fetch('/api/schools')
      .then(res => res.json())
      .then(data => {
        if (data.schools) setSchools(data.schools);
      })
      .catch(() => {});
  };

  useEffect(() => {
    const cachedUser = localStorage.getItem('edusphere_user');
    let currentUser = null;
    if (cachedUser) {
      try {
        currentUser = JSON.parse(cachedUser);
      } catch (e) {}
    }

    if (!currentUser) {
      window.location.href = '/login';
      return;
    }
    setUser(currentUser);

    fetchSchools();

    fetch(`/api/dashboard/stats`)
      .then(res => res.json())
      .then(data => {
        setDashboardData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/schools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSchool),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create school');

      alert(`School Onboarded Successfully! ${data.school.name} (${data.school.code})`);
      setShowCreateSchoolModal(false);
      setNewSchool({
        name: '',
        code: '',
        address: '',
        city: '',
        state: '',
        phone: '',
        email: '',
        principalName: '',
        principalEmail: '',
        principalPhone: '',
      });
      fetchSchools();
    } catch (err: any) {
      alert(err.message || 'Creation failed');
    }
  };

  const handleUpdateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSchool) return;
    try {
      const res = await fetch('/api/schools', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingSchool),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update school');

      alert('School details updated successfully');
      setEditingSchool(null);
      fetchSchools();
    } catch (err: any) {
      alert(err.message || 'Update failed');
    }
  };

  const handleDeleteSchool = (school: any) => {
    if (school.id === 'school-default-mps') {
      alert('The primary system school (Modern Public School) cannot be deleted.');
      return;
    }
    setDeletingSchool(school);
  };

  const confirmDeleteSchool = async () => {
    if (!deletingSchool) return;
    try {
      const res = await fetch(`/api/schools?id=${deletingSchool.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete school');

      alert(`School "${deletingSchool.name}" deleted successfully!`);
      setDeletingSchool(null);
      fetchSchools();
    } catch (err: any) {
      alert(err.message || 'Failed to delete school');
    }
  };

  const handleToggleSchoolStatus = async (schoolId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    try {
      const res = await fetch('/api/schools', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: schoolId, status: nextStatus }),
      });
      if (res.ok) fetchSchools();
    } catch (e) {}
  };

  const role = user?.role || 'SUPER_ADMIN';
  const stats = dashboardData?.stats || {
    totalStudents: 0,
    totalTeachers: 0,
    feeCollectedThisMonth: 0,
    attendanceTodayPercent: 96.4,
    activeBusRoutes: 0,
    visitorsCountToday: 0
  };

  const filteredSchools = schools.filter(s =>
    s.name?.toLowerCase().includes(schoolSearchTerm.toLowerCase()) ||
    s.code?.toLowerCase().includes(schoolSearchTerm.toLowerCase()) ||
    s.city?.toLowerCase().includes(schoolSearchTerm.toLowerCase()) ||
    s.address?.toLowerCase().includes(schoolSearchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Top Banner Greeting */}
      <div className="bg-gradient-to-r from-brand-950 via-slate-900 to-brand-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 bg-brand-500/20 text-brand-300 border border-brand-400/30 px-3 py-1 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span>Multi-Tenant Platform SaaS Engine • Session 2026-27 Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name || 'Super Admin'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Role Workspace: <strong className="text-brand-400 uppercase">{role.replace('_', ' ')}</strong> • EduSphere360 Enterprise Multi-School Management
          </p>
        </div>

        {/* Super Admin Quick Actions */}
        {role === 'SUPER_ADMIN' && (
          <button
            onClick={() => setShowCreateSchoolModal(true)}
            className="bg-brand-600 hover:bg-brand-500 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-lg transition flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Onboard New School</span>
          </button>
        )}
      </div>

      {/* =========================================================================
          VIEW 1: SUPER ADMIN MULTI-SCHOOL MANAGEMENT DASHBOARD
         ========================================================================= */}
      {role === 'SUPER_ADMIN' && (
        <div className="space-y-6">
          
          {/* Platform KPI Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total SaaS Schools</span>
                <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-slate-800 text-brand-600 flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{schools.length}</div>
                <div className="text-xs text-emerald-600 font-semibold flex items-center space-x-1 mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Isolated School Databases</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Platform Students</span>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-slate-800 text-emerald-600 flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{stats.totalStudents}</div>
                <div className="text-xs text-slate-500 mt-1">Across All Schools</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Platform Faculty</span>
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-slate-800 text-purple-600 flex items-center justify-center font-bold">
                  <GraduationCap className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{stats.totalTeachers}</div>
                <div className="text-xs text-emerald-600 font-semibold mt-1">Active Staff Members</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Enterprise Status</span>
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-slate-800 text-amber-600 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">100% Active</div>
                <div className="text-xs text-emerald-600 font-semibold mt-1">RBAC Multi-Tenant Engine</div>
              </div>
            </div>

          </div>

          {/* School Search & Filter Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4 shadow-xs">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={schoolSearchTerm}
                onChange={(e) => setSchoolSearchTerm(e.target.value)}
                placeholder="Search school by name, code, city, or address..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="text-xs font-semibold text-slate-500">
              Showing <strong>{filteredSchools.length}</strong> Registered Schools
            </div>
          </div>

          {/* School Cards Grid */}
          <div className="space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">School Management Registry (Click Card to Enter School Workspace)</h3>

            {filteredSchools.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-4 shadow-xs">
                <Building2 className="w-12 h-12 text-slate-400 mx-auto" />
                <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-200">No matching schools found</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">Create and onboard your school to configure classes, principals, teachers, and student rosters.</p>
                <button
                  onClick={() => setShowCreateSchoolModal(true)}
                  className="bg-brand-600 text-white font-bold px-4 py-2.5 rounded-xl shadow text-xs inline-flex items-center space-x-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Onboard New School</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSchools.map((s) => (
                  <div
                    key={s.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 dark:hover:border-brand-500 rounded-3xl p-6 space-y-5 shadow-xs hover:shadow-xl transition-all relative overflow-hidden group"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-3">
                        <img src={s.logo} alt={s.name} className="w-12 h-12 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 shadow-xs" />
                        <div>
                          <strong className="block text-base font-extrabold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                            {s.name}
                          </strong>
                          <span className="text-[11px] font-mono text-brand-600 dark:text-brand-400 font-bold">{s.code} • {s.city}</span>
                        </div>
                      </div>

                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                        s.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300' : 'bg-rose-100 text-rose-800 border-rose-300'
                      }`}>
                        {s.status}
                      </span>
                    </div>

                    {/* Principal Info */}
                    <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl text-xs space-y-1">
                      <span className="text-[11px] text-slate-400 block font-semibold">Assigned Principal</span>
                      <strong className="block text-slate-800 dark:text-slate-200 font-bold">{s.principal?.name}</strong>
                      <span className="text-[11px] text-slate-500">{s.principal?.phone} • {s.principal?.email}</span>
                    </div>

                    {/* School Metrics */}
                    <div className="grid grid-cols-3 gap-2 text-center text-xs border-y border-slate-100 dark:border-slate-800 py-3">
                      <div>
                        <span className="text-[11px] text-slate-400 block">Students</span>
                        <strong className="text-sm font-extrabold text-brand-600 dark:text-brand-400">{s.totalStudents}</strong>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-400 block">Teachers</span>
                        <strong className="text-sm font-extrabold text-purple-600">{s.totalTeachers}</strong>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-400 block">Classes</span>
                        <strong className="text-sm font-extrabold text-emerald-600">{s.totalClasses}</strong>
                      </div>
                    </div>

                    {/* Action Footer with complete CRUD */}
                    <div className="flex justify-between items-center pt-1 text-xs">
                      <button
                        onClick={() => {
                          setSelectedSchoolWorkspace(s);
                          if (typeof window !== 'undefined') {
                            localStorage.setItem('edusphere_selected_school', s.id);
                            document.cookie = `edusphere_school_id=${s.id}; path=/`;
                          }
                        }}
                        className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center space-x-1 transition shadow-xs"
                      >
                        <span>Workspace</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>

                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => setEditingSchool(s)}
                          title="Edit School Details"
                          className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-600 text-slate-500 transition"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleToggleSchoolStatus(s.id, s.status)}
                          title="Toggle Disable/Enable Access"
                          className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 hover:text-amber-600 text-slate-500 transition"
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteSchool(s)}
                          title="Delete School Workspace"
                          className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-500 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* =========================================================================
          SELECTED SCHOOL WORKSPACE MODAL / DRAWER
         ========================================================================= */}
      {selectedSchoolWorkspace && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-2xl w-full space-y-6 shadow-2xl relative animate-fade-in">
            <button onClick={() => setSelectedSchoolWorkspace(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <img src={selectedSchoolWorkspace.logo} alt={selectedSchoolWorkspace.name} className="w-16 h-16 rounded-2xl object-cover border shadow-sm" />
              <div>
                <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">{selectedSchoolWorkspace.name}</h3>
                <span className="text-xs text-brand-600 font-mono font-bold">{selectedSchoolWorkspace.code} • {selectedSchoolWorkspace.address}, {selectedSchoolWorkspace.city}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <span className="text-slate-400 block">Total Students</span>
                <strong className="text-base font-extrabold text-brand-600">{selectedSchoolWorkspace.totalStudents}</strong>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <span className="text-slate-400 block">Faculty Members</span>
                <strong className="text-base font-extrabold text-purple-600">{selectedSchoolWorkspace.totalTeachers}</strong>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <span className="text-slate-400 block">Active Classes</span>
                <strong className="text-base font-extrabold text-emerald-600">{selectedSchoolWorkspace.totalClasses}</strong>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <span className="text-slate-400 block">Status</span>
                <strong className="text-base font-extrabold text-emerald-600">{selectedSchoolWorkspace.status}</strong>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white">Assigned Principal Info</h4>
              <p><strong>Name:</strong> {selectedSchoolWorkspace.principal?.name}</p>
              <p><strong>Email:</strong> {selectedSchoolWorkspace.principal?.email}</p>
              <p><strong>Phone:</strong> {selectedSchoolWorkspace.principal?.phone}</p>
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <Link
                href={`/students?schoolId=${selectedSchoolWorkspace.id}`}
                className="flex-1 bg-brand-600 text-white font-bold py-2.5 rounded-xl text-center shadow text-xs"
              >
                Inspect Student Roster
              </Link>
              <button onClick={() => setSelectedSchoolWorkspace(null)} className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 font-bold rounded-xl text-xs">
                Close Workspace
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          EDIT SCHOOL MODAL (SUPER ADMIN ONLY)
         ========================================================================= */}
      {editingSchool && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setEditingSchool(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Edit School Details</h3>
            <form onSubmit={handleUpdateSchool} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">School Full Name *</label>
                <input type="text" required value={editingSchool.name} onChange={(e) => setEditingSchool({ ...editingSchool, name: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">School Code *</label>
                  <input type="text" required value={editingSchool.code} onChange={(e) => setEditingSchool({ ...editingSchool, code: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-mono uppercase" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">City *</label>
                  <input type="text" required value={editingSchool.city} onChange={(e) => setEditingSchool({ ...editingSchool, city: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">State</label>
                <input type="text" value={editingSchool.state} onChange={(e) => setEditingSchool({ ...editingSchool, state: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Campus Address</label>
                <input type="text" value={editingSchool.address} onChange={(e) => setEditingSchool({ ...editingSchool, address: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Phone</label>
                  <input type="text" value={editingSchool.phone} onChange={(e) => setEditingSchool({ ...editingSchool, phone: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Email</label>
                  <input type="email" value={editingSchool.email} onChange={(e) => setEditingSchool({ ...editingSchool, email: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
              </div>
              <button type="submit" className="w-full bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow text-xs mt-2">
                Save School Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          CREATE SCHOOL MODAL (SUPER ADMIN ONLY)
         ========================================================================= */}
      {showCreateSchoolModal && role === 'SUPER_ADMIN' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setShowCreateSchoolModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Onboard New SaaS School (Super Admin)</h3>
            <form onSubmit={handleCreateSchool} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">School Full Name *</label>
                <input type="text" required value={newSchool.name} onChange={(e) => setNewSchool({ ...newSchool, name: e.target.value })} placeholder="e.g. Reva University" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">School Code *</label>
                  <input type="text" required value={newSchool.code} onChange={(e) => setNewSchool({ ...newSchool, code: e.target.value })} placeholder="REVA-BLR-01" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-mono uppercase" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">City *</label>
                  <input type="text" required value={newSchool.city} onChange={(e) => setNewSchool({ ...newSchool, city: e.target.value })} placeholder="Bangalore" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">State</label>
                  <input type="text" value={newSchool.state} onChange={(e) => setNewSchool({ ...newSchool, state: e.target.value })} placeholder="Karnataka" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Campus Phone</label>
                  <input type="text" value={newSchool.phone} onChange={(e) => setNewSchool({ ...newSchool, phone: e.target.value })} placeholder="+91 80 1234 5678" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800 pt-2 space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-white">Principal Credentials</h4>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Principal Full Name *</label>
                  <input type="text" required value={newSchool.principalName} onChange={(e) => setNewSchool({ ...newSchool, principalName: e.target.value })} placeholder="Dr. Ramesh Kumar" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Principal Email Login *</label>
                  <input type="email" required value={newSchool.principalEmail} onChange={(e) => setNewSchool({ ...newSchool, principalEmail: e.target.value })} placeholder="principal@reva.edu.in" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2" />
                </div>
              </div>
              <button type="submit" className="w-full bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow text-xs mt-2">
                Onboard School & Generate 20 Curriculum Classes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete School Confirmation Modal */}
      {deletingSchool && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative animate-fade-in">
            <button onClick={() => setDeletingSchool(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 text-rose-600">
              <AlertCircle className="w-7 h-7 shrink-0" />
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Confirm School Deletion</h3>
            </div>

            <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 p-4 rounded-2xl space-y-2 text-xs text-rose-900 dark:text-rose-200">
              <p className="font-bold text-sm">Are you sure you want to permanently delete this school?</p>
              <p><strong>School Name:</strong> {deletingSchool.name} ({deletingSchool.code})</p>
              <p><strong>Location:</strong> {deletingSchool.city || 'N/A'}, {deletingSchool.state || 'N/A'}</p>
              <p className="text-[11px] text-rose-700 dark:text-rose-300 pt-1">
                ⚠️ Warning: This action will permanently remove all isolated class, student, teacher, and workspace records associated with this school.
              </p>
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <button
                onClick={confirmDeleteSchool}
                className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 rounded-xl shadow text-xs transition"
              >
                Yes, Permanently Delete School
              </button>
              <button
                onClick={() => setDeletingSchool(null)}
                className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl text-xs transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
