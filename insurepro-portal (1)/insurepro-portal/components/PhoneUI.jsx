import React from 'react';

export const StatusBar = ({ dark = false }) => (
  <div className={`h-12 flex justify-between items-center px-8 pt-4 ${dark ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
    <span className="text-sm font-bold">9:41</span>
    <div className="flex gap-1.5 items-center">
      <span className="material-icons text-sm">signal_cellular_alt</span>
      <span className="material-icons text-sm">wifi</span>
      <span className="material-icons text-sm">battery_full</span>
    </div>
  </div>
);

export const IconButton = ({ icon, onClick, className }) => (
  <button 
    onClick={onClick}
    className={`w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 active:scale-95 transition-all ${className}`}
  >
    <span className="material-icons">{icon}</span>
  </button>
);
