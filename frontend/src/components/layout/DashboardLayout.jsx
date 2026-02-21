import React, { useState } from 'react';
import { X, Menu as MenuIcon, LogOut } from 'lucide-react';

const DashboardLayout = ({ title, roleIcon: RoleIcon, roleLabel, children, sidebarContent, onLogout, user }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 z-50">
        <div className="flex items-center space-x-2">
          <RoleIcon size={20} className="text-amber-500" />
          <span className="font-bold text-white">{title}</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-slate-300 p-2">
          {isMobileMenuOpen ? <X /> : <MenuIcon />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={`
        fixed inset-0 z-40 transform transition-transform duration-300 md:relative md:translate-x-0 md:flex md:flex-col md:w-64 bg-slate-900 border-r border-slate-800
        ${isMobileMenuOpen ? 'translate-x-0 bg-slate-900/95 backdrop-blur-xl pt-16' : '-translate-x-full'}
      `}>
        <div className="hidden md:flex p-6 border-b border-slate-800 flex-col">
          <div className="flex items-center space-x-2 text-amber-500 mb-1">
            <RoleIcon size={24} />
            <span className="font-bold text-lg text-white">{title}</span>
          </div>
          <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">{roleLabel}</span>
          {user && (
            <span className="text-xs text-slate-400 mt-1">Welcome, {user.username}</span>
          )}
        </div>

        <div className="flex-1 p-4 space-y-2 overflow-y-auto">
          {sidebarContent}
        </div>

        <div className="p-4 border-t border-slate-800 mb-8 md:mb-0">
           <button 
             onClick={onLogout}
             className="w-full flex items-center justify-center space-x-2 text-red-400 hover:text-white hover:bg-red-500/20 p-3 rounded-lg transition-colors"
           >
             <LogOut size={18} /> <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto pt-16 md:pt-0 bg-slate-950 w-full">
        {children}
      </div>
    </div>
  );
};

export default DashboardLayout;