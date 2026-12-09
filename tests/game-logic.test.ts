import { describe, expect, it } from 'vitest';
import {
  COLUMNS, PIECE_TYPES, ROWS, SHAPES, type Board, type Piece,
  clearLines, collides, createBoard, createPiece, dropDistance, dropInterval,
  levelForLines, lineClearScore, mergePiece, rotate, shuffledBag, tryRotate,
} from '../src/game-logic';

function fillRow(board: Board, y: number, except: number[] = []): void {
  for (let x = 0; x < COLUMNS; x++) board[y][x] = except.includes(x) ? null : 'I';
}

describe('createBoard', () => {
  it('creates an empty 20 x 10 board', () => {
    const board = createBoard();
    expect(board).toHaveLength(ROWS);
    board.forEach((row) => {
      expect(row).toHaveLength(COLUMNS);
      expect(row.every((cell) => cell === null)).toBe(true);
    });
  });

  it('creates independent rows', () => {
    const board = createBoard();
    board[0][0] = 'T';
    expect(board[1][0]).toBeNull();
  });
});

describe('shuffledBag', () => {
  it('contains every piece type exactly once', () => {
    const bag = shuffledBag();
    expect(bag).toHaveLength(7);
    expect([...bag].sort()).toEqual([...PIECE_TYPES].sort());
  });

  it('uses the given random source', () => {
    const order = shuffledBag(() => 0);
    expect(shuffledBag(() => 0)).toEqual(order);
  });
});

describe('createPiece', () => {
  it('spawns centered at the top', () => {
    const piece = createPiece('I');
    expect(piece.y).toBe(0);
    expect(piece.x).toBe(3);
    expect(createPiece('O').x).toBe(4);
  });

  it('copies the shape so the template is never modified', () => {
    const piece = createPiece('T');
    piece.matrix[0][0] = 9;
    expect(SHAPES.T[0][0]).toBe(0);
  });
});

describe('rotate', () => {
  it('rotates clockwise', () => {
    expect(rotate([[0, 1, 0], [1, 1, 1]])).toEqual([[1, 0], [1, 1], [1, 0]]);
  });

  it('turns the I piece vertical', () => {
    expect(rotate(SHAPES.I)).toEqual([[1], [1], [1], [1]]);
  });

  it('returns to the original shape after four rotations', () => {
    const start = SHAPES.L;
    expect(rotate(rotate(rotate(rotate(start))))).toEqual(start);
  });
});

describe('collides', () => {
  it('detects the left and right walls', () => {
    const board = createBoard();
    const piece: Piece = { ...createPiece('O'), x: 0 };
    expect(collides(board, piece, -1, 0)).toBe(true);
    expect(collides(board, { ...piece, x: COLUMNS - 2 }, 1, 0)).toBe(true);
    expect(collides(board, piece, 1, 0)).toBe(false);
  });

  it('detects the floor', () => {
    const board = createBoard();
    const piece: Piece = { ...createPiece('O'), y: ROWS - 2 };
    expect(collides(board, piece, 0, 1)).toBe(true);
    expect(collides(board, piece)).toBe(false);
  });

  it('detects blocks that are already placed', () => {
    const board = createBoard();
    board[5][4] = 'Z';
    const piece: Piece = { ...createPiece('O'), x: 4, y: 3 };
    expect(collides(board, piece, 0, 1)).toBe(true);
  });

  it('allows cells above the visible board', () => {
    const board = createBoard();
    const piece: Piece = { ...createPiece('I'), y: -1 };
    expect(collides(board, piece)).toBe(false);
  });
});

describe('tryRotate', () => {
  it('rotates in free space', () => {
    const board = createBoard();
    const piece: Piece = { ...createPiece('T'), y: 5 };
    expect(tryRotate(board, piece)?.matrix).toEqual(rotate(SHAPES.T));
  });

  it('kicks away from the wall when needed', () => {
    const board = createBoard();
    const vertical: Piece = { type: 'I', matrix: rotate(SHAPES.I), x: COLUMNS - 2, y: 5 };
    const rotated = tryRotate(board, vertical);
    expect(rotated).not.toBeNull();
    expect(rotated!.x).toBe(COLUMNS - 4);
  });

  it('returns null when there is no room', () => {
    const board = createBoard();
    for (let y = 0; y < ROWS; y++) fillRow(board, y, [4]);
    const vertical: Piece = { type: 'I', matrix: rotate(SHAPES.I), x: 4, y: 0 };
    expect(tryRotate(board, vertical)).toBeNull();
  });
});

describe('dropDistance', () => {
  it('drops to the floor on an empty board', () => {
    const board = createBoard();
    expect(dropDistance(board, createPiece('O'))).toBe(ROWS - 2);
  });

  it('stops on top of existing blocks', () => {
    const board = createBoard();
    fillRow(board, ROWS - 1);
    expect(dropDistance(board, createPiece('O'))).toBe(ROWS - 3);
  });
});

describe('mergePiece', () => {
  it('writes the piece into a new board', () => {
    const board = createBoard();
    const piece: Piece = { ...createPiece('O'), x: 0, y: 0 };
    const merged = mergePiece(board, piece);
    expect(merged[0][0]).toBe('O');
    expect(merged[1][1]).toBe('O');
    expect(board[0][0]).toBeNull();
  });

  it('ignores cells above the board', () => {
    const board = createBoard();
    const merged = mergePiece(board, { ...createPiece('O'), y: -1 });
    expect(merged[0][4]).toBe('O');
    expect(merged).toHaveLength(ROWS);
  });
});

describe('clearLines', () => {
  it('does nothing without full rows', () => {
    const board = createBoard();
    fillRow(board, ROWS - 1, [0]);
    const result = clearLines(board);
    expect(result.cleared).toBe(0);
    expect(result.board).toEqual(board);
  });

  it('removes full rows and shifts the rest down', () => {
    const board = createBoard();
    fillRow(board, ROWS - 1);
    fillRow(board, ROWS - 2);
    board[ROWS - 3][0] = 'T';
    const result = clearLines(board);
    expect(result.cleared).toBe(2);
    expect(result.board).toHaveLength(ROWS);
    expect(result.board[ROWS - 1][0]).toBe('T');
    expect(result.board[0].every((cell) => cell === null)).toBe(true);
  });
});

describe('scoring', () => {
  it('rewards more lines with more points', () => {
    expect(lineClearScore(0, 1)).toBe(0);
    expect(lineClearScore(1, 1)).toBe(100);
    expect(lineClearScore(2, 1)).toBe(300);
    expect(lineClearScore(3, 1)).toBe(500);
    expect(lineClearScore(4, 1)).toBe(800);
  });

  it('multiplies by the level', () => {
    expect(lineClearScore(4, 3)).toBe(2400);
  });

  it('levels up every ten lines', () => {
    expect(levelForLines(0)).toBe(1);
    expect(levelForLines(9)).toBe(1);
    expect(levelForLines(10)).toBe(2);
    expect(levelForLines(25)).toBe(3);
  });

  it('speeds up with higher levels but never below 90 ms', () => {
    expect(dropInterval(1)).toBe(800);
    expect(dropInterval(2)).toBe(735);
    expect(dropInterval(50)).toBe(90);
  });
});
