import React, { useState, useEffect } from 'react';
import { Radio, ShieldAlert } from 'lucide-react';

const ThreatRadar = ({ liveAlerts = [] }) => {
  const [logs, setLogs] = useState([
    "SYS_INIT: Decoupled rate-limit algorithms online.",
    "NETWORK: Auditing incoming port requests on socket 8000...",
    "ML_ENGINE: Loaded Naive Bayes & Random Forest models.",
    "Aegis threat monitor actively scanning..."
  ]);

  // Keep a scrolling simulation of raw threat monitoring logs
  useEffect(() => {
    const logInterval = setInterval(() => {
      const phrases = [
        "PORT CHECK: Scanned incoming SSL session keys.",
        "DB_MONITOR: Counted active collection indexing.",
        "GATEWAY: Handshaking CORS preflight headers.",
        "ML_ENGINE: Extracted lexical URL coefficients successfully.",
        "SEC_CHECK: All core sandboxes operational.",
        "AUDIT: Logged security query from local operator."
      ];
      const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
      const timestamp = new Date().toLocaleTimeString();
      
      setLogs(prev => [
        `[${timestamp}] ${randomPhrase}`,
        ...prev.slice(0, 5)
      ]);
    }, 4500);

    return () => clearInterval(logInterval);
  }, []);

  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col h-full justify-between shadow-xl">
      <div>
        <div className="flex justify-between items-center mb-6 border-b border-slate-800/40 pb-4">
          <h3 className="font-sans text-sm font-semibold tracking-wider text-slate-300 uppercase flex items-center gap-2">
            <Radio className="h-4.5 w-4.5 text-indigo-400 animate-pulse" />
            Live Threat Radar
          </h3>
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            ONLINE
          </span>
        </div>

        {/* Center Sonar Graphic */}
        <div className="flex justify-center my-8 relative">
          <div className="relative w-48 h-48 rounded-full border border-indigo-500/15 flex items-center justify-center overflow-hidden bg-slate-950/45 shadow-inner">
            {/* Concentric crosshair lines */}
            <div className="absolute w-full h-[1px] bg-indigo-500/10"></div>
            <div className="absolute h-full w-[1px] bg-indigo-500/10"></div>

            {/* Concentric rings */}
            <div className="absolute w-36 h-36 rounded-full border border-indigo-500/10"></div>
            <div className="absolute w-24 h-24 rounded-full border border-indigo-500/5"></div>
            <div className="absolute w-12 h-12 rounded-full border border-indigo-500/5"></div>
            
            {/* Sonar sweep line */}
            <div className="absolute w-1/2 h-1/2 bg-gradient-to-tr from-indigo-500/20 to-transparent origin-bottom-right bottom-1/2 right-1/2 animate-sweep"></div>
            
            {/* Glowing critical threat flag dots */}
            {liveAlerts.length > 0 && (
              <>
                <div className="absolute w-3 h-3 rounded-full bg-rose-500 top-10 right-14 animate-ping"></div>
                <div className="absolute w-3 h-3 rounded-full bg-rose-500 top-10 right-14 shadow-lg shadow-rose-500/50"></div>
                
                {liveAlerts.length > 1 && (
                  <>
                    <div className="absolute w-2.5 h-2.5 rounded-full bg-amber-500 bottom-16 left-12 animate-ping"></div>
                    <div className="absolute w-2.5 h-2.5 rounded-full bg-amber-500 bottom-16 left-12 shadow-lg shadow-amber-500/50"></div>
                  </>
                )}
              </>
            )}

            <ShieldAlert className={`h-10 w-10 ${liveAlerts.length > 0 ? 'text-rose-400 animate-bounce' : 'text-indigo-400'} opacity-90 z-10`} />
          </div>
        </div>
      </div>

      {/* Dynamic Terminal Output Console */}
      <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 mt-4 h-36 font-mono text-[10px] text-indigo-300/90 overflow-hidden relative shadow-inner">
        <div className="absolute top-0 right-0 w-full h-full pointer-events-none bg-gradient-to-b from-transparent to-slate-950/60"></div>
        <div className="space-y-1.5 select-text">
          {logs.map((log, idx) => (
            <p key={idx} className="truncate tracking-wide leading-relaxed">
              {log}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ThreatRadar;
