
import { Tetromino } from './types';

export const COLS = 10;
export const ROWS = 20;
export const INITIAL_DROP_SPEED = 800;
export const SPEED_INCREMENT = 0.9;

export const TETROMINOS: Record<string, Tetromino> = {
  I: {
    id: 'I',
    color: 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]',
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  J: {
    id: 'J',
    color: 'bg-blue-500 shadow-[0_0_10px_#3b82f6]',
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  L: {
    id: 'L',
    color: 'bg-orange-500 shadow-[0_0_10px_#f97316]',
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  O: {
    id: 'O',
    color: 'bg-yellow-400 shadow-[0_0_10px_#facc15]',
    shape: [
      [1, 1],
      [1, 1],
    ],
  },
  S: {
    id: 'S',
    color: 'bg-green-500 shadow-[0_0_10px_#22c55e]',
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
  },
  T: {
    id: 'T',
    color: 'bg-purple-500 shadow-[0_0_10px_#a855f7]',
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  Z: {
    id: 'Z',
    color: 'bg-red-500 shadow-[0_0_10px_#ef4444]',
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
  },
};

export const getRandomTetromino = (): Tetromino => {
  const keys = Object.keys(TETROMINOS);
  const randomKey = keys[Math.floor(Math.random() * keys.length)];
  return TETROMINOS[randomKey];
};
