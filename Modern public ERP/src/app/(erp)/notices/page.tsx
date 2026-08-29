'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Plus, Megaphone, AlertCircle, X } from 'lucide-react';

export default function NoticesPage() {
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetRole, setTargetRole] = useState('ALL');
  const [priority, setPriority] = useState('HIGH');

  const fetchNotices = () => {
    setLoading(true);
    fetch('/api/notices')
      .then(res => res.json())
      .then(data => {
        if (data.notices) setNotices(data.notices);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, targetRole, priority, authorName: 'Principal Desk' })
      });
      alert('Notice published to Database!');
      setShowAddModal(false);
      setTitle('');
      setContent('');
      fetchNotices();
    } catch (e) {
      alert('Failed to publish notice');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Digital Notice Board</h1>
          <p className="text-xs text-slate-500">Publish school-wide circulars to parents, students, or faculty stored in database.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-4 py-2 rounded-xl shadow text-xs flex items-center space-x-1"
        >
          <Plus className="w-4 h-4" />
          <span>Publish New Notice</span>
        </button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400">Loading notices from database...</div>
      ) : notices.length === 0 ? (
        <div className="p-12 bg-white dark:bg-slate-900 border rounded-2xl text-center space-y-2">
          <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">No records available</h4>
          <p className="text-xs text-slate-500">No active circulars published on the notice board.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((n) => (
            <div key={n.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex justify-between items-start">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="bg-brand-100 text-brand-700 text-[10px] font-bold px-2 py-0.5 rounded">{n.targetRole}</span>
                  <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-2 py-0.5 rounded">{n.priority}</span>
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">{n.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{n.content}</p>
                <p className="text-[11px] text-slate-400">Published by {n.authorName} on {n.date}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Notice Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Publish Digital Circular</h3>
            <form onSubmit={handlePublishNotice} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Notice Title *</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Annual Sports Meet 2026 Announcement" className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Notice Content *</label>
                <textarea rows={3} required value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write details..." className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Target Audience</label>
                  <select value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2">
                    <option value="ALL">ALL (School Wide)</option>
                    <option value="PARENT">PARENTS Only</option>
                    <option value="TEACHER">TEACHERS Only</option>
                    <option value="STUDENT">STUDENTS Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Priority</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-3 py-2">
                    <option value="HIGH">HIGH Priority</option>
                    <option value="URGENT">URGENT Priority</option>
                    <option value="NORMAL">NORMAL</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full bg-brand-600 text-white font-bold py-2.5 rounded-xl shadow text-xs mt-2">
                Publish Notice to Database
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
