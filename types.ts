
export type Shape = number[][];

export interface Tetromino {
  shape: Shape;
  color: string;
  id: string;
}

export interface Position {
  x: number;
  y: number;
}

export interface ActivePiece {
  tetromino: Tetromino;
  position: Position;
}

export type Grid = (string | null)[][];

export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER'
}
