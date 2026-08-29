'use client';

import React, { useState } from 'react';
import { Bus, MapPin, Phone, ShieldCheck, Navigation, Play, Pause } from 'lucide-react';

export default function TransportPage() {
  const [isSimulating, setIsSimulating] = useState(true);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Live Fleet Transport & GPS Telematics</h1>
          <p className="text-xs text-slate-500">Track 18 AC school buses live, monitor speed alerts, driver logs, and route stops.</p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsSimulating(!isSimulating)}
            className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-4 py-2 rounded-xl shadow text-xs flex items-center space-x-1.5"
          >
            {isSimulating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isSimulating ? 'Pause Live GPS Signal' : 'Resume GPS Feed'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Map Simulation Area */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-3xl p-6 text-white space-y-4 shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-3">
              <Bus className="w-6 h-6 text-amber-400" />
              <div>
                <strong className="block text-sm">Route 1: Rohini & Pitampura Express</strong>
                <span className="text-xs text-slate-400">Bus DL 01 EX 4589 • Speed: 38 km/h</span>
              </div>
            </div>
            <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-semibold animate-pulse">
              Live Satellite Sync
            </span>
          </div>

          {/* Interactive Map Visual */}
          <div className="h-80 bg-slate-900 rounded-2xl border border-slate-800 relative flex items-center justify-center p-6 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(#0c8de9_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />
            
            {/* Animated Bus Icon Marker */}
            <div className={`transition-all duration-1000 ${isSimulating ? 'translate-x-12' : ''} flex flex-col items-center z-10`}>
              <div className="bg-amber-500 text-slate-950 px-3 py-1 rounded-full text-xs font-extrabold shadow-lg flex items-center space-x-1 mb-2">
                <Bus className="w-4 h-4" />
                <span>Bus #1 En Route</span>
              </div>
              <div className="w-4 h-4 bg-brand-500 rounded-full animate-ping" />
            </div>

            {/* Route Stops visual */}
            <div className="absolute bottom-4 left-4 right-4 bg-slate-950/80 backdrop-blur-md p-3 rounded-xl border border-slate-800 flex justify-between text-[11px] text-slate-300">
              <span>📍 Rohini Sec 15 (07:10 AM)</span>
              <span>📍 Pitampura Metro (07:25 AM)</span>
              <span className="text-emerald-400 font-bold">🏫 School Gate (ETA 07:42 AM)</span>
            </div>
          </div>
        </div>

        {/* Driver & Telematics Info */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Driver & Attendant Info</h3>
            
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-1">
                <strong className="block text-slate-900 dark:text-white text-sm">Balwan Singh (Senior Driver)</strong>
                <p className="text-slate-500">License: DL-2015-894120 • Exp: 14 Years</p>
                <p className="text-brand-600 font-semibold pt-1">📞 Mobile: +91 98112 33445</p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-1">
                <strong className="block text-slate-900 dark:text-white text-sm">Sunita Devi (Bus Attendant)</strong>
                <p className="text-slate-500">Staff ID: ATT-2024-09</p>
              </div>
            </div>
          </div>

          <div className="bg-emerald-950 text-emerald-200 border border-emerald-800 p-4 rounded-2xl text-xs space-y-1">
            <strong className="block text-emerald-100 text-sm font-bold">Safety Compliance Verified</strong>
            <p>CCTV Cameras active • Speed Governor capped at 40 km/h • First Aid Kit Checked.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
