import React from 'react';

const StatCard = ({ title, value, subtext, icon: Icon, colorClass = 'blue' }) => {
  const colorMap = {
    green: {
      border: 'border-b-2 border-emerald-500/35',
      text: 'text-emerald-400',
      glow: 'shadow-emerald-500/5',
      iconBg: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
    },
    blue: {
      border: 'border-b-2 border-indigo-500/35',
      text: 'text-indigo-400',
      glow: 'shadow-indigo-500/5',
      iconBg: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/25'
    },
    crimson: {
      border: 'border-b-2 border-rose-500/35',
      text: 'text-rose-400',
      glow: 'shadow-rose-500/5',
      iconBg: 'bg-rose-500/10 text-rose-400 border border-rose-500/25'
    },
    amber: {
      border: 'border-b-2 border-amber-500/35',
      text: 'text-amber-400',
      glow: 'shadow-amber-500/5',
      iconBg: 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
    }
  };

  const scheme = colorMap[colorClass] || colorMap.blue;

  return (
    <div className={`glass-panel p-6 rounded-2xl ${scheme.border} ${scheme.glow} hover:translate-y-[-2px] transition-all duration-300`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-sans font-semibold tracking-wider text-slate-400 uppercase">
            {title}
          </p>
          <h3 className={`text-3xl font-sans font-extrabold tracking-tight mt-2.5 ${scheme.text}`}>
            {value}
          </h3>
        </div>
        <div className={`p-3.5 rounded-xl ${scheme.iconBg} shadow-md`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      
      {subtext && (
        <div className="mt-4 flex items-center border-t border-slate-800/40 pt-3.5">
          <span className="text-[11px] font-sans text-slate-400 tracking-wide">
            STATUS: <span className="font-semibold text-slate-200">{subtext}</span>
          </span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
