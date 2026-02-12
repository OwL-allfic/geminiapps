
import React from 'react';

interface MobileControlsProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onMoveDown: () => void;
  onRotate: () => void;
  onHardDrop: () => void;
  onHold: () => void;
}

const MobileControls: React.FC<MobileControlsProps> = ({
  onMoveLeft,
  onMoveRight,
  onMoveDown,
  onRotate,
  onHardDrop,
  onHold
}) => {
  return (
    <div className="md:hidden fixed bottom-8 left-0 right-0 px-6 flex justify-between items-end pointer-events-none">
      {/* Left side: Movement */}
      <div className="grid grid-cols-3 gap-2 pointer-events-auto">
        <div />
        <button 
          onClick={onRotate}
          className="w-14 h-14 bg-slate-800/80 rounded-full border border-slate-700 flex items-center justify-center text-white active:scale-95 transition-transform"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
        </button>
        <div />
        
        <button 
          onClick={onMoveLeft}
          className="w-14 h-14 bg-slate-800/80 rounded-full border border-slate-700 flex items-center justify-center text-white active:scale-95"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <button 
          onClick={onMoveDown}
          className="w-14 h-14 bg-slate-800/80 rounded-full border border-slate-700 flex items-center justify-center text-white active:scale-95"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
        </button>
        <button 
          onClick={onMoveRight}
          className="w-14 h-14 bg-slate-800/80 rounded-full border border-slate-700 flex items-center justify-center text-white active:scale-95"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      {/* Right side: Action */}
      <div className="flex flex-col gap-4 pointer-events-auto">
        <button 
          onClick={onHold}
          className="w-16 h-10 bg-purple-600/80 rounded-xl border border-purple-500 font-orbitron text-[10px] text-white active:scale-95"
        >
          HOLD
        </button>
        <button 
          onClick={onHardDrop}
          className="w-16 h-16 bg-cyan-600/80 rounded-full border border-cyan-500 flex items-center justify-center text-white active:scale-95 shadow-lg shadow-cyan-500/20"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 13l-7 7-7-7m14-8l-7 7-7-7" /></svg>
        </button>
      </div>
    </div>
  );
};

export default MobileControls;
