import React from 'react';
import { Award, GraduationCap, ShieldCheck, Heart, Users, Target } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-950 via-slate-900 to-brand-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl space-y-4">
        <span className="bg-brand-500/20 text-brand-300 px-3 py-1 rounded-full text-xs font-semibold border border-brand-400/20">
          Established 1994 • Delhi NCR
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          About Modern Public School
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Over three decades of shaping young minds, fostering innovation, and building an institution rooted in ethics, academic brilliance, and global technology.
        </p>
      </div>

      {/* Vision & Mission */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-slate-800 text-brand-600 flex items-center justify-center font-bold">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Our Vision</h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            To be a beacon of educational excellence that nurtures inquisitive, responsible, and visionary global citizens equipped with critical thinking, ethical integrity, and digital prowess.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-slate-800 text-emerald-600 flex items-center justify-center font-bold">
            <Heart className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Our Mission</h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            To deliver holistic education by combining CBSE curriculum standards with hands-on STEM robotics, athletic development, performing arts, and a transparent digital SaaS ERP ecosystem for parents.
          </p>
        </div>
      </div>

      {/* Accreditations */}
      <div className="bg-slate-100 dark:bg-slate-900 rounded-3xl p-8 space-y-6">
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white text-center">
          Accreditations & CBSE Affiliation
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
            <ShieldCheck className="w-8 h-8 text-brand-600 mx-auto mb-2" />
            <strong className="block text-slate-900 dark:text-white text-sm">CBSE Affiliated</strong>
            <span className="text-xs text-slate-500">Affiliation No. 2730198</span>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
            <Award className="w-8 h-8 text-gold-500 mx-auto mb-2" />
            <strong className="block text-slate-900 dark:text-white text-sm">ISO 9001:2015</strong>
            <span className="text-xs text-slate-500">Certified Quality Management</span>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
            <Users className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <strong className="block text-slate-900 dark:text-white text-sm">EduSphere 360</strong>
            <span className="text-xs text-slate-500">Enterprise ERP Ecosystem</span>
          </div>
        </div>
      </div>

    </div>
  );
}
