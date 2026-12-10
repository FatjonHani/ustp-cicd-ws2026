export const COLUMNS = 10;
export const ROWS = 20;

export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
export type Matrix = number[][];
export type Piece = { type: PieceType; matrix: Matrix; x: number; y: number };
export type Board = (PieceType | null)[][];

export const SHAPES: Record<PieceType, Matrix> = {
  I: [[1, 1, 1, 1]],
  O: [[1, 1], [1, 1]],
  T: [[0, 1, 0], [1, 1, 1]],
  S: [[0, 1, 1], [1, 1, 0]],
  Z: [[1, 1, 0], [0, 1, 1]],
  J: [[1, 0, 0], [1, 1, 1]],
  L: [[0, 0, 1], [1, 1, 1]],
};

export const PIECE_TYPES = Object.keys(SHAPES) as PieceType[];

const LINE_REWARDS = [0, 100, 300, 500, 800];

export function createBoard(rows = ROWS, columns = COLUMNS): Board {
  return Array.from({ length: rows }, () => Array<PieceType | null>(columns).fill(null));
}

/** Returns all seven piece types in random order (the "7-bag" randomizer). */
export function shuffledBag(random: () => number = Math.random): PieceType[] {
  const types = [...PIECE_TYPES];
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }
  return types;
}

export function createPiece(type: PieceType, columns = COLUMNS): Piece {
  const matrix = SHAPES[type].map((row) => [...row]);
  return { type, matrix, x: Math.floor((columns - matrix[0].length) / 2), y: 0 };
}

/** Rotates a matrix 90 degrees clockwise without changing the input. */
export function rotate(matrix: Matrix): Matrix {
  return matrix[0].map((_, column) => matrix.map((row) => row[column]).reverse());
}

export function collides(board: Board, piece: Piece, dx = 0, dy = 0, matrix = piece.matrix): boolean {
  const rows = board.length;
  const columns = board[0]?.length ?? 0;
  return matrix.some((row, rowIndex) => row.some((value, columnIndex) => {
    if (!value) return false;
    const x = piece.x + columnIndex + dx;
    const y = piece.y + rowIndex + dy;
    return x < 0 || x >= columns || y >= rows || (y >= 0 && board[y][x] !== null);
  }));
}

/** Tries the rotation in place first, then with small sideways "wall kicks". Returns null if nothing fits. */
export function tryRotate(board: Board, piece: Piece): Piece | null {
  const rotated = rotate(piece.matrix);
  for (const offset of [0, -1, 1, -2, 2]) {
    if (!collides(board, piece, offset, 0, rotated)) {
      return { ...piece, matrix: rotated, x: piece.x + offset };
    }
  }
  return null;
}

/** How many rows the piece can fall before it lands. */
export function dropDistance(board: Board, piece: Piece): number {
  let distance = 0;
  while (!collides(board, piece, 0, distance + 1)) distance++;
  return distance;
}

/** Writes the piece into a copy of the board. */
export function mergePiece(board: Board, piece: Piece): Board {
  const next = board.map((row) => [...row]);
  piece.matrix.forEach((row, y) => row.forEach((value, x) => {
    const boardY = piece.y + y;
    if (value && boardY >= 0) next[boardY][piece.x + x] = piece.type;
  }));
  return next;
}

/** Removes full rows and adds empty rows on top. */
export function clearLines(board: Board): { board: Board; cleared: number } {
  const columns = board[0]?.length ?? COLUMNS;
  const remaining = board.filter((row) => row.some((cell) => cell === null));
  const cleared = board.length - remaining.length;
  const emptyRows = Array.from({ length: cleared }, () => Array<PieceType | null>(columns).fill(null));
  return { board: [...emptyRows, ...remaining], cleared };
}

export function lineClearScore(cleared: number, level: number): number {
  if (cleared <= 0) return 0;
  return (LINE_REWARDS[cleared] ?? 800) * level;
}

export function levelForLines(lines: number): number {
  return Math.floor(lines / 10) + 1;
}

export function dropInterval(level: number): number {
  return Math.max(90, 800 - (level - 1) * 65);
}
