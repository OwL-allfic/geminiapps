
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { COLS, ROWS, getRandomTetromino, INITIAL_DROP_SPEED, SPEED_INCREMENT } from './constants';
import { GameStatus, Grid, ActivePiece, Tetromino, Position } from './types';
import { getGeminiCommentary, GameStateForAI } from './services/geminiService';
import TetrisBoard from './components/TetrisBoard';
import Sidebar from './components/Sidebar';
import Overlay from './components/Overlay';
import MobileControls from './components/MobileControls';

const App: React.FC = () => {
  const [grid, setGrid] = useState<Grid>(Array.from({ length: ROWS }, () => Array(COLS).fill(null)));
  const [activePiece, setActivePiece] = useState<ActivePiece | null>(null);
  const [nextPiece, setNextPiece] = useState<Tetromino>(getRandomTetromino());
  const [holdPiece, setHoldPiece] = useState<Tetromino | null>(null);
  const [canHold, setCanHold] = useState(true);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lines, setLines] = useState(0);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [commentary, setCommentary] = useState("System online. Prepare for descent.");
  const [isAIThinking, setIsAIThinking] = useState(false);

  const dropTimeRef = useRef<number>(INITIAL_DROP_SPEED);
  const lastTimeRef = useRef<number>(0);
  const requestRef = useRef<number>(0);

  // Check collision
  const checkCollision = useCallback((pos: Position, shape: number[][], currentGrid: Grid) => {
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x] !== 0) {
          const newX = pos.x + x;
          const newY = pos.y + y;
          if (
            newX < 0 || 
            newX >= COLS || 
            newY >= ROWS ||
            (newY >= 0 && currentGrid[newY][newX] !== null)
          ) {
            return true;
          }
        }
      }
    }
    return false;
  }, []);

  const spawnPiece = useCallback((currentGrid: Grid) => {
    const piece = nextPiece;
    const startPos = { x: Math.floor(COLS / 2) - Math.floor(piece.shape[0].length / 2), y: 0 };
    
    if (checkCollision(startPos, piece.shape, currentGrid)) {
      setStatus(GameStatus.GAME_OVER);
      return;
    }
    
    setActivePiece({ tetromino: piece, position: startPos });
    setNextPiece(getRandomTetromino());
    setCanHold(true);
  }, [nextPiece, checkCollision]);

  const rotate = (shape: number[][]) => {
    const newShape = shape[0].map((_, index) => shape.map(col => col[index]).reverse());
    return newShape;
  };

  const clearLines = useCallback((currentGrid: Grid) => {
    let linesCleared = 0;
    const newGrid = currentGrid.filter(row => {
      const isFull = row.every(cell => cell !== null);
      if (isFull) linesCleared++;
      return !isFull;
    });

    while (newGrid.length < ROWS) {
      newGrid.unshift(Array(COLS).fill(null));
    }

    if (linesCleared > 0) {
      const linePoints = [0, 100, 300, 500, 800];
      setScore(prev => prev + linePoints[linesCleared] * level);
      setLines(prev => {
        const total = prev + linesCleared;
        const newLevel = Math.floor(total / 10) + 1;
        if (newLevel > level) {
          setLevel(newLevel);
          dropTimeRef.current = INITIAL_DROP_SPEED * Math.pow(SPEED_INCREMENT, newLevel - 1);
        }
        return total;
      });
      return { newGrid, linesCleared };
    }
    return { newGrid, linesCleared: 0 };
  }, [level]);

  const lockPiece = useCallback((currentPiece: ActivePiece, currentGrid: Grid) => {
    const newGrid = [...currentGrid.map(row => [...row])];
    currentPiece.tetromino.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value !== 0) {
          const gridY = currentPiece.position.y + y;
          const gridX = currentPiece.position.x + x;
          if (gridY >= 0) {
            newGrid[gridY][gridX] = currentPiece.tetromino.color;
          }
        }
      });
    });

    const { newGrid: clearedGrid, linesCleared } = clearLines(newGrid);
    setGrid(clearedGrid);
    spawnPiece(clearedGrid);

    if (linesCleared > 0 || Math.random() > 0.8) {
      updateAICommentary(clearedGrid, linesCleared > 0);
    }
  }, [clearLines, spawnPiece]);

  const updateAICommentary = async (currentGrid: Grid, recentClear: boolean) => {
    if (isAIThinking) return;
    setIsAIThinking(true);
    
    let boardHeight = 0;
    for (let y = 0; y < ROWS; y++) {
      if (currentGrid[y].some(cell => cell !== null)) {
        boardHeight = ROWS - y;
        break;
      }
    }

    const aiState: GameStateForAI = {
      score,
      level,
      lines,
      boardHeight,
      recentClear,
      gameOver: status === GameStatus.GAME_OVER
    };

    const text = await getGeminiCommentary(aiState);
    setCommentary(text);
    setIsAIThinking(false);
  };

  const move = useCallback((dir: { x: number, y: number }) => {
    if (!activePiece || status !== GameStatus.PLAYING) return;
    const newPos = { x: activePiece.position.x + dir.x, y: activePiece.position.y + dir.y };
    if (!checkCollision(newPos, activePiece.tetromino.shape, grid)) {
      setActivePiece(prev => prev ? { ...prev, position: newPos } : null);
      return true;
    } else if (dir.y > 0) {
      lockPiece(activePiece, grid);
      return false;
    }
    return false;
  }, [activePiece, grid, checkCollision, lockPiece, status]);

  const hardDrop = useCallback(() => {
    if (!activePiece || status !== GameStatus.PLAYING) return;
    
    let newY = activePiece.position.y;
    while (!checkCollision({ x: activePiece.position.x, y: newY + 1 }, activePiece.tetromino.shape, grid)) {
      newY++;
    }
    
    const finalPiece = {
      ...activePiece,
      position: { ...activePiece.position, y: newY }
    };
    
    lockPiece(finalPiece, grid);
  }, [activePiece, grid, checkCollision, lockPiece, status]);

  const handleRotate = useCallback(() => {
    if (!activePiece || status !== GameStatus.PLAYING) return;
    const rotatedShape = rotate(activePiece.tetromino.shape);
    if (!checkCollision(activePiece.position, rotatedShape, grid)) {
      setActivePiece(prev => prev ? { ...prev, tetromino: { ...prev.tetromino, shape: rotatedShape } } : null);
    } else {
      // Wall kick simples
      if (!checkCollision({ x: activePiece.position.x - 1, y: activePiece.position.y }, rotatedShape, grid)) {
        setActivePiece(prev => prev ? { ...prev, position: { ...prev.position, x: prev.position.x - 1 }, tetromino: { ...prev.tetromino, shape: rotatedShape } } : null);
      } else if (!checkCollision({ x: activePiece.position.x + 1, y: activePiece.position.y }, rotatedShape, grid)) {
        setActivePiece(prev => prev ? { ...prev, position: { ...prev.position, x: prev.position.x + 1 }, tetromino: { ...prev.tetromino, shape: rotatedShape } } : null);
      }
    }
  }, [activePiece, grid, checkCollision, status]);

  const handleHold = useCallback(() => {
    if (!canHold || status !== GameStatus.PLAYING || !activePiece) return;
    if (holdPiece) {
      const current = activePiece.tetromino;
      const startPos = { x: Math.floor(COLS / 2) - Math.floor(holdPiece.shape[0].length / 2), y: 0 };
      setActivePiece({ tetromino: holdPiece, position: startPos });
      setHoldPiece(current);
    } else {
      setHoldPiece(activePiece.tetromino);
      spawnPiece(grid);
    }
    setCanHold(false);
  }, [canHold, holdPiece, activePiece, spawnPiece, status, grid]);

  // Ghost piece calculation
  const ghostPosition = useMemo(() => {
    if (!activePiece || status !== GameStatus.PLAYING) return null;
    let ghostY = activePiece.position.y;
    while (!checkCollision({ x: activePiece.position.x, y: ghostY + 1 }, activePiece.tetromino.shape, grid)) {
      ghostY++;
    }
    return { x: activePiece.position.x, y: ghostY };
  }, [activePiece, grid, checkCollision, status]);

  const animate = useCallback((time: number) => {
    if (status === GameStatus.PLAYING) {
      if (time - lastTimeRef.current > dropTimeRef.current) {
        move({ x: 0, y: 1 });
        lastTimeRef.current = time;
      }
    }
    requestRef.current = requestAnimationFrame(animate);
  }, [move, status]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [animate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== GameStatus.PLAYING) return;
      const key = e.key.toLowerCase();
      
      switch (key) {
        case 'a':
        case 'arrowleft': move({ x: -1, y: 0 }); break;
        case 'd':
        case 'arrowright': move({ x: 1, y: 0 }); break;
        case 's':
        case 'arrowdown': move({ x: 0, y: 1 }); break;
        case 'w':
        case 'arrowup': handleRotate(); break;
        case ' ': e.preventDefault(); hardDrop(); break;
        case 'c': handleHold(); break;
        case 'p': setStatus(GameStatus.PAUSED); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [move, handleRotate, hardDrop, handleHold, status]);

  const startGame = () => {
    const initialGrid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    setGrid(initialGrid);
    setScore(0);
    setLevel(1);
    setLines(0);
    setHoldPiece(null);
    setCanHold(true);
    dropTimeRef.current = INITIAL_DROP_SPEED;
    setStatus(GameStatus.PLAYING);
    setNextPiece(getRandomTetromino());
    
    const first = getRandomTetromino();
    const startPos = { x: Math.floor(COLS / 2) - Math.floor(first.shape[0].length / 2), y: 0 };
    setActivePiece({ tetromino: first, position: startPos });
    setCommentary("Ignition sequence complete. Drop away.");
  };

  const handleReset = () => {
    if (confirm("Reset current simulation? All progress will be lost.")) {
      startGame();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden select-none">
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-600 rounded-full blur-[120px]"></div>
      </div>

      <header className="mb-6 z-10 text-center">
        <h1 className="text-4xl md:text-5xl font-orbitron font-bold text-white tracking-widest neon-text-purple">
          NEON TETRIS <span className="text-cyan-400">AI</span>
        </h1>
      </header>

      <div className="flex flex-col md:flex-row gap-8 items-start justify-center z-10 w-full max-w-6xl">
        <div className="hidden md:flex flex-col gap-4 w-48">
          <Sidebar title="HOLD" piece={holdPiece} />
          
          <div className="neon-border rounded-xl p-4 bg-slate-900/50 backdrop-blur-md">
            <h2 className="text-xs text-purple-400 font-orbitron mb-1">SCORE</h2>
            <div className="text-2xl font-orbitron text-white">{score.toLocaleString()}</div>
          </div>
          
          <div className="neon-border rounded-xl p-4 bg-slate-900/50 backdrop-blur-md">
            <h2 className="text-xs text-purple-400 font-orbitron mb-1">LEVEL</h2>
            <div className="text-2xl font-orbitron text-white">{level}</div>
          </div>

          <button 
            onClick={handleReset}
            className={`mt-2 p-3 rounded-xl border border-cyan-500/50 bg-cyan-950/20 text-cyan-400 font-orbitron text-[10px] tracking-widest transition-all hover:bg-cyan-500/20 active:scale-95 shadow-[0_0_10px_rgba(34,211,238,0.2)]`}
          >
            RESET GAME
          </button>
        </div>

        <div className="relative group">
          <TetrisBoard grid={grid} activePiece={activePiece} ghostPosition={ghostPosition} />
          {status !== GameStatus.PLAYING && (
            <Overlay status={status} onStart={startGame} onResume={() => setStatus(GameStatus.PLAYING)} />
          )}
        </div>

        <div className="flex flex-col gap-6 w-full md:w-64">
          <Sidebar title="NEXT" piece={nextPiece} />
          
          <div className="neon-border rounded-xl p-4 bg-slate-900/50 backdrop-blur-md flex-1 min-h-[150px]">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-2 h-2 rounded-full ${isAIThinking ? 'bg-purple-500 animate-pulse' : 'bg-green-500'}`}></div>
              <h2 className="text-xs text-cyan-400 font-orbitron uppercase">Gemini AI Coach</h2>
            </div>
            <p className="text-sm text-slate-300 italic leading-relaxed">
              "{commentary}"
            </p>
          </div>

          <button 
            onClick={handleReset}
            className="md:hidden w-full p-3 rounded-xl border border-cyan-500/50 bg-cyan-950/20 text-cyan-400 font-orbitron text-[10px] tracking-widest mb-2"
          >
            RESET GAME
          </button>

          <div className="md:hidden grid grid-cols-3 gap-2 text-center">
             <div className="bg-slate-900/50 p-2 rounded border border-slate-800">
               <div className="text-[10px] text-purple-400 font-orbitron">SCORE</div>
               <div className="text-lg font-orbitron">{score}</div>
             </div>
             <div className="bg-slate-900/50 p-2 rounded border border-slate-800">
               <div className="text-[10px] text-purple-400 font-orbitron">LEVEL</div>
               <div className="text-lg font-orbitron">{level}</div>
             </div>
             <div className="bg-slate-900/50 p-2 rounded border border-slate-800">
               <div className="text-[10px] text-purple-400 font-orbitron">LINES</div>
               <div className="text-lg font-orbitron">{lines}</div>
             </div>
          </div>
        </div>
      </div>

      <MobileControls 
        onMoveLeft={() => move({ x: -1, y: 0 })}
        onMoveRight={() => move({ x: 1, y: 0 })}
        onMoveDown={() => move({ x: 0, y: 1 })}
        onRotate={handleRotate}
        onHardDrop={hardDrop}
        onHold={handleHold}
      />

      <footer className="mt-auto pt-6 text-slate-500 text-xs tracking-widest font-orbitron">
        VIRTUAL PILOT INTERFACE v2.2
      </footer>
    </div>
  );
};

export default App;
