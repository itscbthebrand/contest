/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Leaderboard from './components/Leaderboard';
import AdminPanel from './components/AdminPanel';
import { Home, ShieldCheck } from 'lucide-react';

type Page = 'home' | 'admin';

export default function App() {
  const [page, setPage] = useState<Page>('home');

  return (
    <div className="min-h-screen bg-vibrant-bg selection:bg-vibrant-yellow selection:text-vibrant-dark">
      {/* Navigation - Mostly hidden/simple */}
      <nav className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40">
        <div className="bg-white/40 backdrop-blur-2xl border border-white/20 p-2 rounded-full shadow-2xl flex items-center gap-1">
          <button 
            onClick={() => setPage('home')}
            className={`p-3 rounded-full transition-all flex items-center gap-2 font-black uppercase tracking-widest text-[10px] ${
              page === 'home' ? 'bg-vibrant-red text-white shadow-lg shadow-vibrant-red/20' : 'text-vibrant-dark/60 hover:bg-white/40'
            }`}
          >
            <Home size={18} />
            {page === 'home' && <span className="pr-2">Home</span>}
          </button>
          
          {page === 'admin' && (
            <button 
              onClick={() => setPage('admin')}
              className="p-3 rounded-full transition-all flex items-center gap-2 font-black uppercase tracking-widest text-[10px] bg-vibrant-teal text-vibrant-dark shadow-lg shadow-vibrant-teal/20"
            >
              <ShieldCheck size={18} />
              <span className="pr-2">Admin Panel</span>
            </button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="pb-24">
        {page === 'home' ? (
          <Leaderboard onSecretCode={() => setPage('admin')} />
        ) : (
          <AdminPanel />
        )}
      </main>

      {/* Footer Status Bar */}
      <footer className="fixed bottom-0 w-full h-10 bg-white/80 backdrop-blur-md border-t border-vibrant-dark/5 px-8 flex items-center justify-between text-[10px] text-vibrant-dark/40 font-black uppercase tracking-widest z-30">
        <div className="flex gap-6">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-vibrant-teal"></span>
            Server: Online
          </span>
          <span className="hidden md:inline">Last Sync: Just Now</span>
        </div>
        <div className="flex items-center gap-2">
          <span>Creative Competition v2.0</span>
          <div className="w-1 h-1 rounded-full bg-vibrant-red"></div>
          <span>Secure Admin Access</span>
        </div>
      </footer>
    </div>
  );
}

