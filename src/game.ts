// ---------------------------------------------------------------------------
// Core Tic-Tac-Toe logic — shared by the React app and the simulation script
// ---------------------------------------------------------------------------

export type Player = 'X' | 'O' | null;
export type Mark = 'X' | 'O';
export type Board = Player[];
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export const LINES: readonly number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/** Returns the winning mark plus the three cells that form the line. */
export function calculateWinner(board: Board): { winner: Mark; line: number[] } | null {
  for (const [a, b, c] of LINES) {
    const v = board[a];
    if (v && v === board[b] && v === board[c]) return { winner: v, line: [a, b, c] };
  }
  return null;
}

export function emptyCells(board: Board): number[] {
  const out: number[] = [];
  for (let i = 0; i < 9; i++) if (!board[i]) out.push(i);
  return out;
}

export function isFull(board: Board): boolean {
  return board.every(c => c !== null);
}

function randomFrom(cells: number[]): number {
  return cells[Math.floor(Math.random() * cells.length)];
}

/** Returns a cell where `p` would complete a line immediately, or -1. */
export function findWinningCell(board: Board, p: Mark): number {
  for (const i of emptyCells(board)) {
    board[i] = p;
    const won = calculateWinner(board);
    board[i] = null;
    if (won) return i;
  }
  return -1;
}

// --- Fork detection (used by the "Hard" heuristic) -------------------------

/** How many lines are exactly one move away from completing for `p`. */
function threatCount(board: Board, p: Mark): number {
  let n = 0;
  for (const [a, b, c] of LINES) {
    const cells = [board[a], board[b], board[c]];
    if (cells.filter(v => v === p).length === 2 && cells.filter(v => v === null).length === 1) {
      n++;
    }
  }
  return n;
}

/**
 * Cells where placing `p` would create two or more simultaneous threats
 * (a "fork"). Creating an unblockable double threat is the key tactic.
 */
function forkCells(board: Board, p: Mark): number[] {
  const out: number[] = [];
  for (const i of emptyCells(board)) {
    board[i] = p;
    const threats = threatCount(board, p);
    board[i] = null;
    if (threats >= 2) out.push(i);
  }
  return out;
}

/** Picks the centre if it is a candidate, otherwise a random candidate. */
function preferCentre(candidates: number[]): number {
  return candidates.includes(4) ? 4 : randomFrom(candidates);
}

// --- Minimax with a transposition table -----------------------------------
// The full 3x3 game tree has only 5,478 reachable positions, so caching every
// evaluated position makes each move effectively instant (< 1ms) while keeping
// the search *exact* — the Expert AI plays a perfect game every time.
//
// Scores are always from O's perspective:
//   O wins -> 10 - depth,  X wins -> depth - 10,  draw -> 0
// `depth` equals the number of filled cells, so it is derivable from the board
// and a key of position + side-to-move is safe to cache.
const memo = new Map<string, number>();

function evaluate(board: Board, turn: Mark, depth: number): number {
  const result = calculateWinner(board);
  if (result) return result.winner === 'O' ? 10 - depth : depth - 10;
  if (isFull(board)) return 0;

  const key = board.map(c => c ?? '-').join('') + turn;
  const cached = memo.get(key);
  if (cached !== undefined) return cached;

  let best: number;
  if (turn === 'O') {
    best = -Infinity; // O maximises
    for (const i of emptyCells(board)) {
      board[i] = 'O';
      const score = evaluate(board, 'X', depth + 1);
      board[i] = null;
      if (score > best) best = score;
    }
  } else {
    best = Infinity; // X minimises
    for (const i of emptyCells(board)) {
      board[i] = 'X';
      const score = evaluate(board, 'O', depth + 1);
      board[i] = null;
      if (score < best) best = score;
    }
  }

  memo.set(key, best);
  return best;
}

/** Perfect play. Returns the optimal index for `player`, or -1 if none. */
export function getBestMove(board: Board, player: Mark = 'O'): number {
  const opponent: Mark = player === 'O' ? 'X' : 'O';
  const maximizing = player === 'O';
  let best = maximizing ? -Infinity : Infinity;
  let move = -1;
  const depth = board.filter(Boolean).length;

  for (const i of emptyCells(board)) {
    board[i] = player;
    const score = evaluate(board, opponent, depth + 1);
    board[i] = null;
    if (maximizing ? score > best : score < best) {
      best = score;
      move = i;
    }
  }
  return move;
}

// --- Difficulty ladder ------------------------------------------------------

/** EASY — mostly random; occasionally spots an obvious win. Never blocks. */
function easyMove(board: Board, p: Mark): number {
  const win = findWinningCell(board, p);
  if (win >= 0 && Math.random() < 0.3) return win;
  return randomFrom(emptyCells(board));
}

/** MEDIUM — always takes a win, usually blocks, likes the centre. */
function mediumMove(board: Board, p: Mark): number {
  const opponent: Mark = p === 'O' ? 'X' : 'O';

  const win = findWinningCell(board, p);
  if (win >= 0) return win;

  const block = findWinningCell(board, opponent);
  if (block >= 0 && Math.random() < 0.6) return block;

  if (!board[4] && Math.random() < 0.5) return 4;
  return randomFrom(emptyCells(board));
}

/**
 * HARD — a full tactical heuristic: win, block, build forks, deny forks,
 * centre, then corners and sides. Strong enough to punish mistakes, but it
 * cannot solve the whole tree, so a precise opponent can still beat it.
 */
function hardMove(board: Board, p: Mark): number {
  const opponent: Mark = p === 'O' ? 'X' : 'O';

  // 1. Win if possible
  const win = findWinningCell(board, p);
  if (win >= 0) return win;

  // 2. Block an opponent win — usually. The occasional miss is deliberate: it
  //    keeps Hard clearly below Expert while still punishing sloppy play.
  const block = findWinningCell(board, opponent);
  if (block >= 0 && Math.random() < 0.9) return block;

  // 3. Create a fork (two threats at once)
  const forks = forkCells(board, p);
  if (forks.length > 0 && Math.random() < 0.85) return preferCentre(forks);

  // 4. Deny the opponent's fork
  const oppForks = forkCells(board, opponent);
  if (oppForks.length > 0 && Math.random() < 0.85) return preferCentre(oppForks);

  // 5. Centre
  if (!board[4]) return 4;

  // 6. Empty corner
  const corners = [0, 2, 6, 8].filter(i => !board[i]);
  if (corners.length > 0) return randomFrom(corners);

  // 7. Empty side
  const sides = [1, 3, 5, 7].filter(i => !board[i]);
  if (sides.length > 0) return randomFrom(sides);

  return -1;
}

/**
 * Returns the best move for `player` at the given difficulty.
 * Falls back to a random legal move if nothing else applies.
 */
export function getAIMove(board: Board, difficulty: Difficulty, player: Mark = 'O'): number {
  let move: number;
  switch (difficulty) {
    case 'easy':
      move = easyMove(board, player);
      break;
    case 'medium':
      move = mediumMove(board, player);
      break;
    case 'hard':
      move = hardMove(board, player);
      break;
    case 'expert':
      move = getBestMove(board, player);
      break;
  }
  if (move === -1 || board[move]) move = randomFrom(emptyCells(board));
  return move;
}

/** Clears the AI's position cache (mainly useful for benchmarks). */
export function clearCache(): void {
  memo.clear();
}
