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
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex bg-white/80 backdrop-blur-xl border border-slate-200 p-1.5 rounded-2xl shadow-2xl z-50">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={cn(
            "flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
            activeTab === 'dashboard' 
              ? "bg-slate-900 text-white shadow-lg" 
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          )}
        >
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('simulator')}
          className={cn(
            "flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
            activeTab === 'simulator' 
              ? "bg-[#075E54] text-white shadow-lg" 
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          )}
        >
          <MessageSquare className="w-4 h-4" />
          Simulador
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={cn(
            "flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
            activeTab === 'settings' 
              ? "bg-blue-600 text-white shadow-lg" 
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          )}
        >
          <Settings className="w-4 h-4" />
          Configurações
        </button>
      </div>

      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'settings' && <FlowSettings />}
        {activeTab === 'simulator' && (
          <div className="h-full flex items-center justify-center p-8 bg-slate-100 min-h-screen">
            <div className="w-full max-w-md h-full max-h-[800px] border border-slate-300 rounded-3xl overflow-hidden shadow-2xl bg-[#E5DDD5]">
              <Simulator />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
