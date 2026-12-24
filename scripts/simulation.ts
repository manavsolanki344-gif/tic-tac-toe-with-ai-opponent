// ---------------------------------------------------------------------------
// Win-rate simulation across every difficulty level.
//
// Run with:  npx tsx scripts/simulation.ts
//
// Uses the *exact* same game logic as the app (src/game.ts), so the numbers
// here describe what actually happens in the browser.
// ---------------------------------------------------------------------------
import {
  calculateWinner,
  getAIMove,
  getBestMove,
  type Board,
  type Difficulty,
  type Mark,
} from '../src/game';

type MoveFn = (board: Board) => number;

const GAMES = 50_000;
const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const HUMANS: { id: string; label: string; fn: MoveFn }[] = [
  { id: 'random', label: 'Random', fn: b => randomMove(b) },
  { id: 'smart', label: 'Decent', fn: b => smartMove(b, 'X') },
  { id: 'perfect', label: 'Perfect', fn: b => getBestMove(b, 'X') },
];

// --- Player strategies -----------------------------------------------------

function emptyCells(board: Board): number[] {
  const out: number[] = [];
  for (let i = 0; i < 9; i++) if (!board[i]) out.push(i);
  return out;
}

/** Plays a uniformly random legal move. */
function randomMove(board: Board): number {
  const cells = emptyCells(board);
  return cells[Math.floor(Math.random() * cells.length)];
}

/** Returns a cell where `p` would complete a line, or -1. */
function winningCell(board: Board, p: Mark): number {
  for (const i of emptyCells(board)) {
    board[i] = p;
    const won = calculateWinner(board);
    board[i] = null;
    if (won) return i;
  }
  return -1;
}

/**
 * A decent human: take an immediate win, otherwise block an immediate loss,
 * otherwise grab the centre, otherwise play randomly.
 */
function smartMove(board: Board, p: Mark): number {
  const win = winningCell(board, p);
  if (win >= 0) return win;
  const block = winningCell(board, p === 'X' ? 'O' : 'X');
  if (block >= 0) return block;
  if (!board[4]) return 4;
  return randomMove(board);
}

// --- Game runner ------------------------------------------------------------

function play(xMove: MoveFn, oMove: MoveFn): Mark | 'draw' {
  const board: Board = Array(9).fill(null);
  let turn: Mark = 'X';
  for (let m = 0; m < 9; m++) {
    const i = turn === 'X' ? xMove(board) : oMove(board);
    if (i < 0 || board[i]) throw new Error('strategy produced an illegal move');
    board[i] = turn;
    const result = calculateWinner(board);
    if (result) return result.winner;
    turn = turn === 'X' ? 'O' : 'X';
  }
  return 'draw';
}

interface Cell {
  human: number;
  ai: number;
  draw: number;
}

function run(xMove: MoveFn, oMove: MoveFn, games: number): Cell {
  let human = 0;
  let ai = 0;
  let draw = 0;
  for (let g = 0; g < games; g++) {
    const r = play(xMove, oMove);
    if (r === 'X') human++;
    else if (r === 'O') ai++;
    else draw++;
  }
  return { human, ai, draw };
}

const p = (n: number, total: number) =>
  total === 0 ? '  —  ' : `${((n / total) * 100).toFixed(1).padStart(5)}%`;

// --- Report -----------------------------------------------------------------

console.log('='.repeat(84));
console.log('  TIC-TAC-TOE DIFFICULTY LADDER — WIN RATES');
console.log(`  ${GAMES.toLocaleString()} games per cell   ·   identical logic to src/game.ts`);
console.log('='.repeat(84));
console.log('');

// Matrix: rows = difficulty, columns = human skill
const matrix = new Map<string, Map<string, Cell>>();

for (const d of DIFFICULTIES) {
  const row = new Map<string, Cell>();
  for (const h of HUMANS) {
    const cell = run(h.fn, b => getAIMove(b, d), GAMES);
    row.set(h.id, cell);
    const label = d.padEnd(7);
    console.log(
      `${label} vs ${h.label.padEnd(7)}  ` +
        `human ${p(cell.human, GAMES)}  ·  AI ${p(cell.ai, GAMES)}  ·  draw ${p(
          cell.draw,
          GAMES
        )}`
    );
  }
  matrix.set(d, row);
  console.log('');
}

// --- Summary table ----------------------------------------------------------

console.log('-'.repeat(84));
console.log('HUMAN (X) WIN % — how often YOU beat the AI');
console.log('-'.repeat(84));
const header = ['Difficulty'.padEnd(12), ...HUMANS.map(h => h.label.padStart(10))].join('');
console.log(header);
console.log('-'.repeat(84));
for (const d of DIFFICULTIES) {
  const row = matrix.get(d)!;
  const cells = HUMANS.map(h => p(row.get(h.id)!.human, GAMES).padStart(10)).join('');
  console.log(d.padEnd(12) + cells);
}
console.log('-'.repeat(84));
console.log('');
console.log('AI (O) WIN % — how often the AI beats YOU');
console.log('-'.repeat(84));
console.log(header);
console.log('-'.repeat(84));
for (const d of DIFFICULTIES) {
  const row = matrix.get(d)!;
  const cells = HUMANS.map(h => p(row.get(h.id)!.ai, GAMES).padStart(10)).join('');
  console.log(d.padEnd(12) + cells);
}
console.log('-'.repeat(84));
console.log('');

// --- Integrity check --------------------------------------------------------

const expertVsPerfect = matrix.get('expert')!.get('perfect')!;
const expertTotalLosses = expertVsPerfect.human + expertVsPerfect.ai;
console.log(
  `Integrity check — Expert AI vs Perfect human: ` +
    `${expertVsPerfect.human} human wins, ${expertVsPerfect.ai} AI wins ` +
    `(${p(expertVsPerfect.draw, GAMES)} draws)`
);
console.log(
  expertTotalLosses === 0
    ? '✅ Expert AI is genuinely unbeatable (0 losses across the run).'
    : '❌ Expert AI LOST a game — minimax is broken!'
);
