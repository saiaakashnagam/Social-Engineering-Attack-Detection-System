import React from 'react';
import { 
  Shield, 
  LayoutDashboard, 
  MailWarning, 
  Link2, 
  MessageSquare, 
  BarChart3, 
  Sliders, 
  LogOut 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ currentPage, setCurrentPage }) => {
  const { user, logout } = useAuth();
  
  const navItems = [
    { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard, role: 'user' },
    { id: 'email', label: 'Phishing Shield', icon: MailWarning, role: 'user' },
    { id: 'url', label: 'Domain Scan', icon: Link2, role: 'user' },
    { id: 'message', label: 'SMS Analyzer', icon: MessageSquare, role: 'user' },
    { id: 'analytics', label: 'Threat Intelligence', icon: BarChart3, role: 'user' },
    { id: 'admin', label: 'SecOps Console', icon: Sliders, role: 'admin' }
  ];

  const filteredItems = navItems.filter(item => {
    if (item.role === 'admin') {
      return user?.role === 'admin';
    }
    return true;
  });

  return (
    <aside className="w-72 bg-[#0c0e1a] border-r border-slate-800/80 flex flex-col h-screen select-none transition-all duration-300">
      {/* Brand Header */}
      <div className="p-8 border-b border-slate-800/60 flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20 text-white">
          <Shield className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-sans font-bold text-base tracking-wide text-white uppercase">
            Aegis Shield
          </h1>
          <span className="text-[10px] text-indigo-400 font-mono tracking-wider font-semibold">
            DETECTION CORE v1.0
          </span>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-4 py-8 space-y-2">
        {filteredItems.map(item => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 font-sans text-sm rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-600/35 border border-indigo-500/40' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <Icon className={`h-4.5 w-4.5 transition-transform duration-200 ${isActive ? 'scale-110' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Operator User Card */}
      <div className="p-6 border-t border-slate-800/60 bg-slate-900/45">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="min-w-0">
            <p className="text-sm font-sans font-semibold text-slate-200 truncate">
              {user?.username || 'SecOps Officer'}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {user?.email || 'officer@aegis.io'}
            </p>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[9px] font-mono tracking-wider font-bold uppercase shrink-0 ${
            user?.role === 'admin' 
              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
          }`}>
            {user?.role || 'USER'}
          </span>
        </div>
        
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-3 border border-slate-800 hover:border-rose-500/30 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 font-sans font-medium text-xs rounded-xl transition-all duration-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          DISCONNECT SESSION
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
