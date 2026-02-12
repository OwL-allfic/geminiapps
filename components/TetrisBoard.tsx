
import React from 'react';
import { COLS, ROWS } from '../constants';
import { Grid, ActivePiece, Position } from '../types';

interface TetrisBoardProps {
  grid: Grid;
  activePiece: ActivePiece | null;
  ghostPosition: Position | null;
}

const TetrisBoard: React.FC<TetrisBoardProps> = ({ grid, activePiece, ghostPosition }) => {
  const renderedGrid = grid.map(row => [...row]);

  // Merge ghost piece into grid (render first to be under active piece)
  if (activePiece && ghostPosition) {
    activePiece.tetromino.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value !== 0) {
          const gridY = ghostPosition.y + y;
          const gridX = ghostPosition.x + x;
          if (gridY >= 0 && gridY < ROWS && gridX >= 0 && gridX < COLS) {
            // Use a special styling indicator for ghost pieces
            if (!renderedGrid[gridY][gridX]) {
              renderedGrid[gridY][gridX] = 'GHOST';
            }
          }
        }
      });
    });
  }

  // Merge active piece into grid
  if (activePiece) {
    activePiece.tetromino.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value !== 0) {
          const gridY = activePiece.position.y + y;
          const gridX = activePiece.position.x + x;
          if (gridY >= 0 && gridY < ROWS && gridX >= 0 && gridX < COLS) {
            renderedGrid[gridY][gridX] = activePiece.tetromino.color;
          }
        }
      });
    });
  }

  return (
    <div className="bg-slate-950 p-2 rounded-lg neon-border">
      <div 
        className="grid grid-cols-10 grid-rows-20 gap-px bg-slate-800 border-2 border-slate-800 overflow-hidden"
        style={{ width: 'min(70vw, 300px)', height: 'min(140vw, 600px)' }}
      >
        {renderedGrid.map((row, y) =>
          row.map((cell, x) => {
            const isGhost = cell === 'GHOST';
            const colorClass = isGhost 
              ? `bg-slate-800 border border-slate-700 opacity-40 shadow-[inset_0_0_10px_rgba(255,255,255,0.1)]` 
              : (cell || 'bg-slate-950');
            
            return (
              <div 
                key={`${y}-${x}`} 
                className={`w-full h-full relative transition-colors duration-100 ${colorClass}`}
              >
                {!cell && (
                  <div className="absolute inset-0 opacity-10 border-[0.5px] border-slate-700"></div>
                )}
                {isGhost && (
                  <div className="absolute inset-0 border-[1px] border-slate-500/20"></div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TetrisBoard;
