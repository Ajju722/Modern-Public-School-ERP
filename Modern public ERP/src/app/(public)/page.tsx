import React from 'react';
import Link from 'next/link';
import { Sparkles, GraduationCap, Award, Bus, BookOpen, ShieldCheck, Users, ArrowRight, CheckCircle2, Calendar, Megaphone, ChevronRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-20 pb-16">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-slate-900 to-brand-900 text-white pt-20 pb-28">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-500/20 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6 text-left">
              <div className="inline-flex items-center space-x-2 bg-brand-500/20 border border-brand-400/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-brand-300">
                <Sparkles className="w-4 h-4 text-brand-400" />
                <span>Admissions Open for Academic Session 2026-27</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Nurturing Visionary Leaders for Tomorrow.
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
                Welcome to <strong className="text-white">Modern Public School</strong>, Pitampura. A premier CBSE Senior Secondary institution combining academic excellence, innovative STEM labs, holistic character development, and state-of-the-art ERP digital ecosystem.
              </p>
              
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <Link
                  href="/admissions"
                  className="flex items-center justify-center space-x-2 bg-brand-500 hover:bg-brand-400 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-brand-500/30 transition transform hover:-translate-y-0.5 text-sm sm:text-base"
                >
                  <span>Apply Online 2026</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/login"
                  className="flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-6 py-3.5 rounded-xl transition text-sm sm:text-base"
                >
                  <GraduationCap className="w-5 h-5 text-brand-400" />
                  <span>Access ERP Portal</span>
                </Link>
              </div>

              {/* Highlights badge */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-800 text-xs">
                <div>
                  <span className="block font-bold text-lg text-white">100%</span>
                  <span className="text-slate-400">CBSE Board Pass Rate</span>
                </div>
                <div>
                  <span className="block font-bold text-lg text-white">1200+</span>
                  <span className="text-slate-400">Active Students</span>
                </div>
                <div>
                  <span className="block font-bold text-lg text-white">18+</span>
                  <span className="text-slate-400">GPS AC School Buses</span>
                </div>
              </div>
            </div>

            {/* Right Card Representation */}
            <div className="relative">
              <div className="relative z-10 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
                <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-2xl bg-brand-600/30 border border-brand-500/30 flex items-center justify-center text-brand-400 font-bold text-xl">
                      MPS
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base">Modern Public School</h3>
                      <span className="text-xs text-brand-400">Delhi NCR • CBSE Code 2730198</span>
                    </div>
                  </div>
                  <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-semibold">
                    Live ERP Connected
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/50 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Award className="w-6 h-6 text-gold-400" />
                      <div>
                        <span className="text-xs text-slate-400 block">CBSE Board Exam Benchmark</span>
                        <span className="text-sm font-semibold text-white">School Topper: 98.6% Marks</span>
                      </div>
                    </div>
                    <span className="text-xs bg-brand-500/30 text-brand-300 px-2.5 py-1 rounded">2025-26</span>
                  </div>

                  <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/50 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Bus className="w-6 h-6 text-brand-400" />
                      <div>
                        <span className="text-xs text-slate-400 block">Fleet Transport Status</span>
                        <span className="text-sm font-semibold text-white">Live GPS Tracker Integrated</span>
                      </div>
                    </div>
                    <span className="text-xs bg-emerald-500/30 text-emerald-300 px-2.5 py-1 rounded">18 Routes Active</span>
                  </div>

                  <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/50 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <BookOpen className="w-6 h-6 text-accent-500" />
                      <div>
                        <span className="text-xs text-slate-400 block">Digital Library & E-Learning</span>
                        <span className="text-sm font-semibold text-white">15,000+ Titles & Barcode Issues</span>
                      </div>
                    </div>
                    <span className="text-xs bg-purple-500/30 text-purple-300 px-2.5 py-1 rounded">24/7 Digital Desk</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Principal Welcome Message */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4 flex flex-col items-center text-center space-y-3">
            <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-brand-600 to-brand-400 p-1 shadow-xl">
              <div className="w-full h-full rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-2xl text-brand-700">
                Dr. SD
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Dr. Sunita Deshmukh</h3>
              <p className="text-xs text-brand-600 dark:text-brand-400 font-semibold">Principal & Academic Director</p>
              <p className="text-xs text-slate-500 mt-1">Ph.D. Education, M.Sc. Physics (Delhi University)</p>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600 bg-brand-50 dark:bg-brand-950 px-3 py-1 rounded-full border border-brand-200 dark:border-brand-900">
              Leadership Message
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              "Education is not the learning of facts, but the training of the mind to think."
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              At Modern Public School, we nurture curious minds into compassionate, disciplined, and technologically adept citizens. Our curriculum seamlessly merges rigorous CBSE board standards with modern STEM innovation, robotics, performing arts, and athletic development.
            </p>
            <div className="pt-2">
              <Link href="/about" className="inline-flex items-center space-x-1.5 text-brand-600 font-semibold text-sm hover:underline">
                <span>Read Full Message & School Vision</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Pillars / Facilities Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Why Choose Modern Public School?
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Empowering students with 360-degree growth across academics, sports, leadership, and digital technology.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: GraduationCap,
              title: 'CBSE Academic Rigor',
              desc: 'Structured curriculum with dedicated PGT faculty, regular mock exams, and personalized remedial coaching.',
              badge: 'Pre-Nursery to XII'
            },
            {
              icon: Sparkles,
              title: 'AI & Robotics STEM Lab',
              desc: 'State-of-the-art tinkering labs, 3D printing equipment, Python programming, and automated robotics kits.',
              badge: 'Modern Infrastructure'
            },
            {
              icon: Bus,
              title: 'GPS Tracked AC Fleet',
              desc: 'Dedicated transport with live app-based route tracking, CCTV surveillance, and trained female attendants.',
              badge: '18 Bus Routes'
            },
          ].map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 hover:shadow-xl transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-slate-800 text-brand-600 dark:text-brand-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <IconComponent className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-2.5 py-0.5 rounded-md">
                    {item.badge}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Digital Notice Board & Latest News */}
      <section className="bg-slate-100 dark:bg-slate-900/60 py-12 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          
          {/* Left: Digital Notice Board */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-300 dark:border-slate-800 pb-3">
              <Megaphone className="w-5 h-5 text-brand-600" />
              <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">Digital Notice Board</h3>
            </div>
            <div className="space-y-3">
              {[
                {
                  date: '28 JUL 2026',
                  title: '🏆 CBSE Inter-School Science & AI Robotics Olympiad 2026',
                  detail: 'Registrations open for Grade 9 to 12. Submit your entry on or before 5th August.',
                  urgent: true
                },
                {
                  date: '26 JUL 2026',
                  title: '📢 Parent-Teacher Meeting (PTM) Schedule for Term 1',
                  detail: 'Scheduled for Saturday 10th August. Attendance is mandatory for all parents.',
                  urgent: false
                },
                {
                  date: '22 JUL 2026',
                  title: '🚌 New Transport Bus Stop Added in Shalimar Bagh Route',
                  detail: 'Updated bus route timings available in Parent ERP portal under Transport tab.',
                  urgent: false
                },
              ].map((notice, idx) => (
                <div key={idx} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex space-x-4 shadow-sm">
                  <div className="bg-brand-950 text-brand-300 px-3 py-2 rounded-lg text-center font-bold text-xs shrink-0 flex flex-col justify-center">
                    <span>{notice.date.split(' ')[0]}</span>
                    <span className="text-[10px] text-slate-400">{notice.date.split(' ')[1]}</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{notice.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">{notice.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Quick Online Admission Teaser */}
          <div className="bg-gradient-to-br from-brand-900 via-brand-800 to-slate-900 rounded-3xl p-8 text-white space-y-6 flex flex-col justify-between shadow-xl">
            <div className="space-y-4">
              <span className="bg-brand-500/30 text-brand-200 text-xs px-3 py-1 rounded-full font-semibold border border-brand-400/20">
                Enrollment Open 2026-27
              </span>
              <h3 className="text-2xl font-extrabold leading-snug">
                Join the Legacy of Academic Distinction & Innovation
              </h3>
              <p className="text-sm text-brand-100 leading-relaxed">
                Seamless digital admissions with instant document validation, fee calculators, and AI assistance.
              </p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-xs text-brand-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Zero hassle digital form submission</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-brand-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Scholarships available for Merit & Sports achievers</span>
              </div>

              <Link
                href="/admissions"
                className="block text-center bg-white text-brand-900 font-extrabold py-3.5 rounded-xl shadow hover:bg-brand-50 transition text-sm mt-4"
              >
                Fill Admission Form Now
              </Link>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
