import React from 'react';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Modern Public School • EduSphere 360 Ecosystem',
  description: 'Premier CBSE Senior Secondary School and SaaS ERP Ecosystem in New Delhi',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth h-full">
      <body className="antialiased font-sans bg-slate-950 text-slate-100 min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
