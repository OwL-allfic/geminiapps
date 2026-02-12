
import React from 'react';
import { Tetromino } from '../types';

interface SidebarProps {
  title: string;
  piece: Tetromino | null;
}

const Sidebar: React.FC<SidebarProps> = ({ title, piece }) => {
  return (
    <div className="neon-border rounded-xl p-4 bg-slate-900/50 backdrop-blur-md flex flex-col items-center">
      <h2 className="text-xs text-cyan-400 font-orbitron mb-4 tracking-tighter">{title}</h2>
      <div className="w-24 h-24 flex items-center justify-center relative">
        {piece ? (
          <div 
            className="grid gap-px"
            style={{ 
              gridTemplateColumns: `repeat(${piece.shape[0].length}, 1fr)`,
              width: '100%'
            }}
          >
            {piece.shape.map((row, y) =>
              row.map((cell, x) => (
                <div 
                  key={`${y}-${x}`} 
                  className={`aspect-square ${cell ? piece.color : 'bg-transparent'}`}
                />
              ))
            )}
          </div>
        ) : (
          <div className="text-slate-700 font-orbitron text-xs">EMPTY</div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
