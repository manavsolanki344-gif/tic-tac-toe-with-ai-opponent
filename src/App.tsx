import { useState, useEffect } from 'react';
import {
  calculateWinner,
  getAIMove,
  type Board,
  type Difficulty,
  type Player,
} from './game';

type GameMode = 'pvp' | 'ai';

interface GameStats {
  x: number;
  o: number;
  draws: number;
}

const EMPTY: GameStats = { x: 0, o: 0, draws: 0 };

/** The difficulty ladder: each tier plays a genuinely different strategy. */
const DIFFICULTIES: {
  id: Difficulty;
  label: string;
  emoji: string;
  hint: string;
  active: string;
  hover: string;
}[] = [
  {
    id: 'easy',
    label: 'Easy',
    emoji: '🌱',
    hint: 'Mostly random — you should win',
    active: 'bg-white text-emerald-600 shadow-sm',
    hover: 'text-slate-600 hover:text-emerald-600',
  },
  {
    id: 'medium',
    label: 'Medium',
    emoji: '🌿',
    hint: 'Takes wins, sometimes blocks',
    active: 'bg-white text-sky-600 shadow-sm',
    hover: 'text-slate-600 hover:text-sky-600',
  },
  {
    id: 'hard',
    label: 'Hard',
    emoji: '🔥',
    hint: 'Forks and blocks — tough',
    active: 'bg-white text-orange-600 shadow-sm',
    hover: 'text-slate-600 hover:text-orange-600',
  },
  {
    id: 'expert',
    label: 'Expert',
    emoji: '💀',
    hint: 'Minimax — cannot lose',
    active: 'bg-white text-rose-600 shadow-sm',
    hover: 'text-slate-600 hover:text-rose-600',
  },
];

export default function App() {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState<Player>(null);
  const [winningLine, setWinningLine] = useState<number[]>([]);
  const [isDraw, setIsDraw] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode>('pvp');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [stats, setStats] = useState<GameStats>(EMPTY);
  const [isAiThinking, setIsAiThinking] = useState(false);

  const currentPlayer = isXNext ? 'X' : 'O';

  // Detect winner / draw and record the result once per game
  useEffect(() => {
    const result = calculateWinner(board);
    if (result) {
      setWinner(result.winner);
      setWinningLine(result.line);
      const key = result.winner.toLowerCase() as 'x' | 'o';
      setStats(prev => ({ ...prev, [key]: prev[key] + 1 }));
    } else if (board.every(cell => cell !== null)) {
      setIsDraw(true);
      setStats(prev => ({ ...prev, draws: prev.draws + 1 }));
    }
  }, [board]);

  // AI move — plays as O after the human's turn
  useEffect(() => {
    if (gameMode !== 'ai' || isXNext || winner || isDraw) return;

    let cancelled = false;
    setIsAiThinking(true);

    const timer = setTimeout(() => {
      if (cancelled) return;
      // Each difficulty plays a genuinely different strategy (see src/game.ts)
      const move = getAIMove(board, difficulty, 'O');
      if (move !== -1) {
        const newBoard = [...board];
        newBoard[move] = 'O';
        setBoard(newBoard);
        setIsXNext(true);
      }
      setIsAiThinking(false);
      // A beatable tier pauses a little longer so its blunders feel human
    }, difficulty === 'expert' ? 380 : 520);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      setIsAiThinking(false);
    };
  }, [isXNext, gameMode, winner, isDraw, board, difficulty]);

  const handleCellClick = (index: number) => {
    if (board[index] || winner || isDraw || isAiThinking) return;
    if (gameMode === 'ai' && !isXNext) return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);
    setIsXNext(!isXNext);
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine([]);
    setIsDraw(false);
  };

  const changeGameMode = (mode: GameMode) => {
    setGameMode(mode);
    resetGame();
  };

  const changeDifficulty = (d: Difficulty) => {
    setDifficulty(d);
    resetGame();
  };

  // ---- Win-rate maths -----------------------------------------------------
  const total = stats.x + stats.o + stats.draws;
  const share = (n: number) => (total === 0 ? 0 : (n / total) * 100);
  const pct = (n: number) => (total === 0 ? '—' : `${Math.round(share(n))}%`);

  // In vs-AI mode the human plays X, so the headline is how often you win.
  const humanWins = stats.x;
  const currentTier = DIFFICULTIES.find(t => t.id === difficulty);
  const aiLabel = `${currentTier?.label ?? 'AI'} AI`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4">
      <div className="w-full max-w-md space-y-5 rounded-3xl bg-white/95 backdrop-blur-sm p-8 shadow-2xl">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Tic-Tac-Toe
          </h1>
          <p className="text-slate-600">
            {winner
              ? `🎉 ${winner} Wins!`
              : isDraw
                ? "🤝 It's a Draw!"
                : isAiThinking ? (
                    <span className="inline-flex items-center gap-1">
                      🤖 AI is thinking
                      <span className="dot" style={{ animationDelay: '0ms' }}>
                        .
                      </span>
                      <span className="dot" style={{ animationDelay: '150ms' }}>
                        .
                      </span>
                      <span className="dot" style={{ animationDelay: '300ms' }}>
                        .
                      </span>
                    </span>
                  ) : (
                    `${currentPlayer}'s Turn`
                  )}
          </p>
        </div>

        {/* Game Mode Selector */}
        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => changeGameMode('pvp')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
              gameMode === 'pvp'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            👥 Player vs Player
          </button>
          <button
            onClick={() => changeGameMode('ai')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
              gameMode === 'ai'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🤖 vs AI
          </button>
        </div>

        {/* Difficulty ladder — only in vs-AI mode */}
        {gameMode === 'ai' && (
          <div className="space-y-1.5">
            <div className="grid grid-cols-4 gap-1.5 p-1.5 bg-slate-100 rounded-xl">
              {DIFFICULTIES.map(tier => {
                const active = difficulty === tier.id;
                return (
                  <button
                    key={tier.id}
                    onClick={() => changeDifficulty(tier.id)}
                    aria-pressed={active}
                    className={`rounded-lg px-1 py-2 text-sm font-semibold transition-all ${
                      active ? tier.active : tier.hover
                    }`}
                  >
                    <span className="block text-base leading-none">{tier.emoji}</span>
                    {tier.label}
                  </button>
                );
              })}
            </div>
            {/* Shows what the selected tier actually does */}
            <p className="text-center text-xs text-slate-500">
              {DIFFICULTIES.find(t => t.id === difficulty)?.hint}
            </p>
          </div>
        )}

        {/* Game Board */}
        <div className="grid grid-cols-3 gap-3 p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl">
          {board.map((cell, index) => (
            <button
              key={index}
              onClick={() => handleCellClick(index)}
              disabled={!!cell || !!winner || isDraw || isAiThinking}
              className={`aspect-square rounded-xl text-5xl font-bold transition-all duration-200 ${
                cell
                  ? winningLine.includes(index)
                    ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-lg scale-95 animate-win'
                    : cell === 'X'
                      ? 'bg-gradient-to-br from-blue-400 to-indigo-500 text-white shadow-md'
                      : 'bg-gradient-to-br from-pink-400 to-rose-500 text-white shadow-md'
                  : 'bg-white hover:bg-slate-50 hover:shadow-md hover:scale-105 active:scale-95'
              } disabled:cursor-not-allowed disabled:hover:scale-100`}
            >
              {cell && <span className="inline-block animate-pop">{cell}</span>}
            </button>
          ))}
        </div>

        {/* ---- Live win rate ------------------------------------------ */}
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Win rate · this session
            </h2>
            <span className="text-xs text-slate-400">
              {total} game{total === 1 ? '' : 's'} played
            </span>
          </div>

          {/* Stacked proportion bar */}
          <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
              style={{ width: `${share(stats.x)}%` }}
            />
            <div
              className="h-full bg-slate-300 transition-all duration-500"
              style={{ width: `${share(stats.draws)}%` }}
            />
            <div
              className="h-full bg-gradient-to-r from-rose-400 to-pink-500 transition-all duration-500"
              style={{ width: `${share(stats.o)}%` }}
            />
          </div>

          {/* Percentage cards */}
          <div className="grid grid-cols-3 gap-3">
            <StatCard
              value={pct(stats.x)}
              sub={`${stats.x} wins`}
              label={gameMode === 'ai' ? 'You (X)' : 'X wins'}
              tone="indigo"
            />
            <StatCard
              value={pct(stats.draws)}
              sub={`${stats.draws} draws`}
              label="Draws"
              tone="slate"
            />
            <StatCard
              value={pct(stats.o)}
              sub={`${stats.o} wins`}
              label={gameMode === 'ai' ? `${aiLabel} (O)` : 'O wins'}
              tone="rose"
            />
          </div>

          {total > 0 && gameMode === 'ai' && (
            <p className="text-center text-xs text-slate-500">
              {difficulty === 'expert' ? (
                <>
                  The Expert AI is unbeatable — best you can manage is{' '}
                  <span className="font-semibold text-indigo-600">{pct(stats.draws)}</span>{' '}
                  draws.
                </>
              ) : (
                <>
                  You’ve beaten the {currentTier?.label.toLowerCase()} AI{' '}
                  <span className="font-semibold text-indigo-600">{pct(humanWins)}</span> of
                  the time.
                </>
              )}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={resetGame}
            className="flex-1 py-3 px-6 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium rounded-xl hover:from-indigo-600 hover:to-purple-600 active:scale-95 transition-all shadow-md"
          >
            🔄 New Game
          </button>
          <button
            onClick={() => setStats(EMPTY)}
            className="py-3 px-6 bg-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-300 active:scale-95 transition-all"
          >
            📊 Reset Stats
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Small stat tile
// ---------------------------------------------------------------------------
const TONES = {
  indigo: 'from-blue-50 to-indigo-50 text-indigo-600',
  slate: 'from-slate-50 to-slate-100 text-slate-600',
  rose: 'from-pink-50 to-rose-50 text-rose-600',
} as const;

function StatCard({
  value,
  sub,
  label,
  tone,
}: {
  value: string;
  sub: string;
  label: string;
  tone: keyof typeof TONES;
}) {
  return (
    <div className={`bg-gradient-to-br ${TONES[tone]} rounded-xl p-3 text-center`}>
      <div className="text-xl font-bold tabular-nums">{value}</div>
      <div className="text-[11px] font-medium text-slate-600">{label}</div>
      <div className="text-[10px] text-slate-400 tabular-nums">{sub}</div>
    </div>
  );
}
