'use client';

import React from 'react';
import Link from 'next/link';
import { GraduationCap, ShieldCheck, MapPin, Phone, Mail, Clock, ArrowRight, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          
          {/* Col 1: School Identity */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bold">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xl font-extrabold text-white tracking-tight">Modern Public School</span>
                <span className="block text-xs text-brand-400 font-medium">CBSE Affiliated Senior Secondary</span>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Empowering global leaders with academic rigor, innovation, character building, and world-class digital infrastructure. Powered by EduSphere 360 Enterprise ERP.
            </p>
            <div className="inline-flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>ISO 9001:2015 Certified Educational Institution</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4 border-l-4 border-brand-500 pl-3">Quick Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { name: 'Online Admission Portal 2026', href: '/admissions' },
                { name: 'CBSE Curriculum & Subjects', href: '/academics' },
                { name: 'Smart Infrastructure & Labs', href: '/facilities' },
                { name: 'School Faculty Directory', href: '/faculty' },
                { name: 'Student Code of Conduct', href: '/about' },
                { name: 'Career Openings & Recruitments', href: '/career' },
                { name: 'ERP SaaS Login Portal', href: '/login' },
              ].map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="hover:text-brand-400 transition-colors flex items-center space-x-1.5">
                    <ArrowRight className="w-3.5 h-3.5 text-brand-500" />
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Contact & Location */}
          <div className="space-y-3">
            <h3 className="text-white font-semibold text-base mb-4 border-l-4 border-brand-500 pl-3">Contact & Visit Us</h3>
            <div className="flex items-start space-x-3 text-sm">
              <MapPin className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
              <span>Block SU, Pitampura, Near TV Tower, New Delhi - 110034</span>
            </div>
            <div className="flex items-center space-x-3 text-sm">
              <Phone className="w-4 h-4 text-brand-400 shrink-0" />
              <span>+91 11 2730 1980 / +91 98765 43212</span>
            </div>
            <div className="flex items-center space-x-3 text-sm">
              <Mail className="w-4 h-4 text-brand-400 shrink-0" />
              <span>info@modernpublic.edu.in</span>
            </div>
            <div className="flex items-center space-x-3 text-sm">
              <Clock className="w-4 h-4 text-brand-400 shrink-0" />
              <span>Mon - Sat: 8:00 AM - 3:30 PM</span>
            </div>
          </div>

          {/* Col 4: Newsletter & WhatsApp */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-base mb-4 border-l-4 border-brand-500 pl-3">School Newsletter</h3>
            <p className="text-xs text-slate-400">Subscribe for admission alerts, event updates, and circulars.</p>
            <form onSubmit={(e) => e.preventDefault()} className="space-y-2">
              <input
                type="email"
                placeholder="Enter parent email address"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-500 text-white font-medium py-2 rounded-lg text-sm transition shadow"
              >
                Subscribe Now
              </button>
            </form>
            <div className="pt-2">
              <a
                href="https://wa.me/919876543212"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center space-x-2 w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg text-xs font-semibold transition"
              >
                <span>Connect via Official WhatsApp</span>
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <div>
            © {new Date().getFullYear()} Modern Public School, Pitampura. All Rights Reserved.
          </div>
          <div className="flex items-center space-x-1">
            <span>Powered by</span>
            <span className="text-brand-400 font-semibold">EduSphere 360 Enterprise ERP</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
