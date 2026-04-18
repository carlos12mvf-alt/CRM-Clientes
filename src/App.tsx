/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import Simulator from './components/Simulator';
import FlowSettings from './components/FlowSettings';
import { LayoutDashboard, MessageSquare, Settings } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'simulator' | 'settings'>('dashboard');

  return (
    <div className="flex flex-col h-screen bg-[#F9FAFB] overflow-hidden">
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center bg-white/90 backdrop-blur-xl border border-white/20 p-1.5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] z-[100] ring-1 ring-slate-900/5 transition-all hover:scale-[1.02]">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all relative",
            activeTab === 'dashboard' 
              ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20" 
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/50"
          )}
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('simulator')}
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all",
            activeTab === 'simulator' 
              ? "bg-[#075E54] text-white shadow-lg shadow-emerald-900/20" 
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/50"
          )}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Simulador
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all",
            activeTab === 'settings' 
              ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/50"
          )}
        >
          <Settings className="w-3.5 h-3.5" />
          Configurações
        </button>
      </div>

      <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'settings' && <FlowSettings />}
        {activeTab === 'simulator' && (
          <div className="h-full flex items-center justify-center p-4 sm:p-8 bg-slate-100 min-h-screen">
            <div className="w-full max-w-[400px] h-[85vh] sm:h-[750px] border border-slate-300 rounded-3xl overflow-hidden shadow-2xl bg-[#E5DDD5] mb-16">
              <Simulator />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
