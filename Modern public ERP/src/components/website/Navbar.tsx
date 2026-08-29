'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { GraduationCap, Phone, Mail, MapPin, UserCheck, Menu, X, Sparkles, BookOpen } from 'lucide-react';

export default function Navbar() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Admissions', href: '/admissions' },
    { label: 'Academics', href: '/academics' },
    { label: 'Facilities', href: '/facilities' },
    { label: 'Achievements', href: '/achievements' },
    { label: 'Faculty', href: '/faculty' },
    { label: 'Career', href: '/career' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full transition-all">
      {/* Top Utility Bar */}
      <div className="bg-brand-950 text-slate-200 text-xs py-2 px-4 sm:px-8 border-b border-brand-800 flex justify-between items-center">
        <div className="flex items-center space-x-6">
          <span className="flex items-center space-x-1">
            <Phone className="w-3.5 h-3.5 text-brand-400" />
            <span>+91 11 2730 1980</span>
          </span>
          <span className="hidden md:flex items-center space-x-1">
            <Mail className="w-3.5 h-3.5 text-brand-400" />
            <span>admissions@modernpublic.edu.in</span>
          </span>
          <span className="hidden lg:flex items-center space-x-1">
            <MapPin className="w-3.5 h-3.5 text-brand-400" />
            <span>Pitampura, New Delhi - 110034</span>
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="bg-brand-800 text-brand-200 px-2 py-0.5 rounded text-[11px] font-semibold tracking-wide">
            CBSE Affiliation No: 2730198
          </span>
          <Link
            href="/login"
            className="flex items-center space-x-1 bg-brand-600 hover:bg-brand-500 text-white px-2.5 py-1 rounded transition text-xs font-medium"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>ERP Portal Login</span>
          </Link>
        </div>
      </div>

      {/* Main Glass Navbar */}
      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm px-4 sm:px-8 py-3 flex justify-between items-center">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-700 via-brand-500 to-brand-400 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="font-extrabold text-lg sm:text-xl text-slate-900 dark:text-white tracking-tight leading-none group-hover:text-brand-600 transition-colors">
              Modern Public School
            </div>
            <div className="text-[11px] font-medium text-brand-600 dark:text-brand-400 tracking-wider uppercase">
              EduSphere 360 Ecosystem
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center space-x-6 text-sm font-medium text-slate-700 dark:text-slate-200">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors py-1 relative group"
            >
              {link.label}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-brand-600 transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        {/* CTA Button */}
        <div className="hidden sm:flex items-center space-x-3">
          <Link
            href="/admissions"
            className="flex items-center space-x-2 bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-500 hover:to-brand-600 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-brand-500/20 hover:shadow-brand-500/40 transition-all transform hover:-translate-y-0.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>Apply Online 2026</span>
          </Link>
        </div>

        {/* Mobile Hamburger toggle */}
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="xl:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="xl:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 space-y-3 animate-fade-in shadow-xl">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsMobileOpen(false)}
              className="block text-slate-700 dark:text-slate-200 font-medium py-2 hover:text-brand-600 border-b border-slate-100 dark:border-slate-800"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 flex flex-col space-y-2">
            <Link
              href="/admissions"
              onClick={() => setIsMobileOpen(false)}
              className="w-full text-center bg-brand-600 text-white py-2.5 rounded-xl font-semibold text-sm shadow"
            >
              Apply Online 2026
            </Link>
            <Link
              href="/login"
              onClick={() => setIsMobileOpen(false)}
              className="w-full text-center bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white py-2.5 rounded-xl font-semibold text-sm"
            >
              ERP Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
