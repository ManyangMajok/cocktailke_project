import React from 'react';
import { Wine, Navigation, Shield } from 'lucide-react';

const AuthSelector = ({ onSelectRole }) => (
  <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
    {/* Background Decorations */}
    <div className="absolute top-0 left-0 w-96 h-96 bg-purple-600/20 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
    <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-600/10 rounded-full blur-[100px] translate-x-1/2 translate-y-1/2 pointer-events-none"></div>

    <div className="text-center mb-12 z-10">
      <div className="inline-flex items-center justify-center p-5 bg-gradient-to-br from-amber-400 to-amber-600 rounded-3xl mb-6 shadow-2xl shadow-amber-500/30 transform rotate-3">
        <Wine size={48} className="text-black drop-shadow-sm" />
      </div>
      <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight mb-2">CocktailKe</h1>
      <p className="text-slate-400 text-lg md:text-xl font-light">The Nightlife Operating System</p>
      <p className="text-slate-500 text-sm mt-4 max-w-md mx-auto">
        Discover the best cocktail spots, happy hours, and nightlife experiences across Kenya
      </p>
    </div>

    <div className="grid md:grid-cols-3 gap-6 w-full max-w-5xl z-10">
      {/* Card 1: Guest */}
      <button 
        onClick={() => onSelectRole('guest')} 
        className="bg-slate-900/80 backdrop-blur-sm border border-slate-800 p-8 rounded-3xl hover:border-amber-500 transition-all duration-300 group text-left hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/10"
      >
        <div className="bg-slate-800 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-500 transition-colors duration-300 shadow-inner">
          <Navigation className="text-slate-300 group-hover:text-black" size={28} />
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">I'm a Guest</h3>
        <p className="text-sm text-slate-400 leading-relaxed">Explore the city's best bars, find happy hours in real-time, and read verified reviews.</p>
      </button>

      {/* Card 2: Owner */}
      <button 
        onClick={() => onSelectRole('owner')} 
        className="bg-slate-900/80 backdrop-blur-sm border border-slate-800 p-8 rounded-3xl hover:border-blue-500 transition-all duration-300 group text-left hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/10"
      >
        <div className="bg-slate-800 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-500 transition-colors duration-300 shadow-inner">
          <Wine className="text-slate-300 group-hover:text-white" size={28} />
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">Bar Owner</h3>
        <p className="text-sm text-slate-400 leading-relaxed">Manage your venue profile, update digital menus instantly, and track visitor analytics.</p>
      </button>

      {/* Card 3: Admin */}
      <button 
        onClick={() => onSelectRole('admin')} 
        className="bg-slate-900/80 backdrop-blur-sm border border-slate-800 p-8 rounded-3xl hover:border-red-500 transition-all duration-300 group text-left hover:-translate-y-1 hover:shadow-2xl hover:shadow-red-500/10"
      >
        <div className="bg-slate-800 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-red-500 transition-colors duration-300 shadow-inner">
          <Shield className="text-slate-300 group-hover:text-white" size={28} />
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">Super Admin</h3>
        <p className="text-sm text-slate-400 leading-relaxed">System-wide control panel for verifying venues, managing users, and global settings.</p>
      </button>
    </div>
    
    <div className="mt-16 flex items-center gap-2 text-slate-600 text-xs font-mono bg-slate-900/50 px-4 py-2 rounded-full border border-slate-800">
       <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
       Production Ready v2.0.0
    </div>
  </div>
);

export default AuthSelector;