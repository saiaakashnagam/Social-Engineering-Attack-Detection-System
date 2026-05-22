import React from 'react';
import { X, ShieldAlert, AlertTriangle } from 'lucide-react';

const AlertBanner = ({ alert, onClose }) => {
  if (!alert) return null;

  const isCritical = alert.severity === 'critical';

  return (
    <div className={`fixed bottom-6 right-6 z-50 max-w-md w-full glass-panel border ${
      isCritical ? 'border-cyber-crimson shadow-glow-crimson' : 'border-cyber-amber shadow-glow-amber'
    } p-5 rounded animate-bounce flex gap-4 transition-all duration-500`}>
      <div className={`p-3 rounded-full h-11 w-11 flex items-center justify-center ${
        isCritical ? 'bg-cyber-crimson bg-opacity-15 text-cyber-crimson' : 'bg-cyber-amber bg-opacity-15 text-cyber-amber'
      }`}>
        {isCritical ? <ShieldAlert className="h-5 w-5 animate-pulse" /> : <AlertTriangle className="h-5 w-5 animate-pulse" />}
      </div>
      
      <div className="flex-1">
        <div className="flex justify-between items-start">
          <span className={`text-[10px] font-mono font-bold tracking-widest uppercase ${
            isCritical ? 'text-cyber-crimson' : 'text-cyber-amber'
          }`}>
            REAL-TIME SYSTEM ALARM
          </span>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        
        <p className="text-xs font-mono font-semibold text-slate-100 mt-1 uppercase tracking-wide">
          {alert.type?.toUpperCase()} Attack Detected!
        </p>
        <p className="text-[11px] text-slate-300 mt-2 leading-relaxed">
          {alert.message}
        </p>
        
        <div className="mt-3 flex gap-2">
          <span className="text-[9px] font-mono bg-slate-800 text-slate-200 px-2 py-0.5 rounded border border-cyber-border">
            CONFIDENCE: {(alert.confidence_score * 100).toFixed(0)}%
          </span>
          <span className="text-[9px] font-mono bg-slate-800 text-slate-200 px-2 py-0.5 rounded border border-cyber-border uppercase">
            SEVERITY: {alert.severity}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AlertBanner;
