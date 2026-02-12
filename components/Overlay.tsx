
import React from 'react';
import { GameStatus } from '../types';

interface OverlayProps {
  status: GameStatus;
  onStart: () => void;
  onResume: () => void;
}

const Overlay: React.FC<OverlayProps> = ({ status, onStart, onResume }) => {
  if (status === GameStatus.PLAYING) return null;

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm rounded-lg">
      <div className="text-center p-8 bg-slate-900 neon-border rounded-2xl max-w-[80%]">
        {status === GameStatus.IDLE && (
          <>
            <h2 className="text-2xl font-orbitron text-white mb-6">NEURAL LINK READY</h2>
            <button 
              onClick={onStart}
              className="px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white font-orbitron rounded-full transition-all shadow-[0_0_15px_rgba(147,51,234,0.5)]"
            >
              INITIATE
            </button>
          </>
        )}
        {status === GameStatus.PAUSED && (
          <>
            <h2 className="text-2xl font-orbitron text-white mb-6">LINK SUSPENDED</h2>
            <button 
              onClick={onResume}
              className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-orbitron rounded-full transition-all shadow-[0_0_15px_rgba(8,145,178,0.5)]"
            >
              RESUME
            </button>
          </>
        )}
        {status === GameStatus.GAME_OVER && (
          <>
            <h2 className="text-2xl font-orbitron text-red-500 mb-2">SYSTEM CRASH</h2>
            <p className="text-slate-400 text-xs mb-6 font-orbitron tracking-widest">MISSION TERMINATED</p>
            <button 
              onClick={onStart}
              className="px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-orbitron rounded-full transition-all shadow-[0_0_15px_rgba(220,38,38,0.5)]"
            >
              REBOOT
            </button>
          </>
        )}

        <div className="mt-8 text-left text-[10px] text-slate-500 font-mono space-y-1">
          <p className="text-cyan-400">WASD: MOVER / GIRAR</p>
          <p className="text-purple-400">ESPAÇO: QUEDA INSTANTÂNEA</p>
          <p>C: GUARDAR PEÇA</p>
          <p>P: PAUSA</p>
          <p className="opacity-50 mt-2 text-[8px]">SETAS TAMBÉM SUPORTADAS</p>
        </div>
      </div>
    </div>
  );
};

export default Overlay;
