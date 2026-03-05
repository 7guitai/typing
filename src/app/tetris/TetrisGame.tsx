"use client";

import React, { useEffect, useRef, useCallback, useState } from "react";

const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

const COLORS: Record<string, string> = {
  I: "#00f0f0",
  O: "#f0f000",
  T: "#a000f0",
  S: "#00f000",
  Z: "#f00000",
  J: "#0000f0",
  L: "#f0a000",
};

const SHAPES: Record<string, number[][][]> = {
  I: [
    [[0,1],[1,1],[2,1],[3,1]],
    [[2,0],[2,1],[2,2],[2,3]],
    [[0,2],[1,2],[2,2],[3,2]],
    [[1,0],[1,1],[1,2],[1,3]],
  ],
  O: [[[1,0],[2,0],[1,1],[2,1]]],
  T: [
    [[0,1],[1,1],[2,1],[1,0]],
    [[1,0],[1,1],[1,2],[2,1]],
    [[0,1],[1,1],[2,1],[1,2]],
    [[1,0],[1,1],[1,2],[0,1]],
  ],
  S: [
    [[0,1],[1,1],[1,0],[2,0]],
    [[1,0],[1,1],[2,1],[2,2]],
    [[0,2],[1,2],[1,1],[2,1]],
    [[0,0],[0,1],[1,1],[1,2]],
  ],
  Z: [
    [[0,0],[1,0],[1,1],[2,1]],
    [[2,0],[2,1],[1,1],[1,2]],
    [[0,1],[1,1],[1,2],[2,2]],
    [[0,1],[0,2],[1,0],[1,1]],
  ],
  J: [
    [[0,0],[0,1],[1,1],[2,1]],
    [[1,0],[2,0],[1,1],[1,2]],
    [[0,1],[1,1],[2,1],[2,2]],
    [[1,0],[1,1],[0,2],[1,2]],
  ],
  L: [
    [[2,0],[0,1],[1,1],[2,1]],
    [[1,0],[1,1],[1,2],[2,2]],
    [[0,1],[1,1],[2,1],[0,2]],
    [[0,0],[1,0],[1,1],[1,2]],
  ],
};

const SCORE_TABLE: Record<number, number> = { 0:0, 1:100, 2:300, 3:500, 4:800 };
const KINDS = Object.keys(SHAPES);

type Board = { color: string | null }[][];

function emptyBoard(): Board {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ color: null }))
  );
}

interface Piece {
  kind: string;
  rot: number;
  x: number;
  y: number;
}

function newPiece(): Piece {
  return {
    kind: KINDS[Math.floor(Math.random() * KINDS.length)],
    rot: 0,
    x: COLS / 2 - 2,
    y: 0,
  };
}

function cells(p: Piece): [number, number][] {
  const shape = SHAPES[p.kind][p.rot % SHAPES[p.kind].length];
  return shape.map(([dx, dy]) => [p.x + dx, p.y + dy]);
}

function valid(board: Board, p: Piece, dx = 0, dy = 0, dr = 0): boolean {
  const rot = (p.rot + dr + 4) % SHAPES[p.kind].length;
  const shape = SHAPES[p.kind][rot];
  for (const [cx, cy] of shape) {
    const nx = p.x + dx + cx;
    const ny = p.y + dy + cy;
    if (nx < 0 || nx >= COLS || ny >= ROWS) return false;
    if (ny >= 0 && board[ny][nx].color !== null) return false;
  }
  return true;
}

function ghostY(board: Board, p: Piece): number {
  let dy = 0;
  while (valid(board, p, 0, dy + 1)) dy++;
  return p.y + dy;
}

interface GameState {
  board: Board;
  current: Piece;
  next: Piece;
  score: number;
  level: number;
  lines: number;
  over: boolean;
}

function initState(): GameState {
  return {
    board: emptyBoard(),
    current: newPiece(),
    next: newPiece(),
    score: 0,
    level: 1,
    lines: 0,
    over: false,
  };
}

function lockPiece(state: GameState): GameState {
  const board = state.board.map(row => row.map(c => ({ ...c })));
  let over = false;
  for (const [x, y] of cells(state.current)) {
    if (y < 0) { over = true; break; }
    board[y][x] = { color: COLORS[state.current.kind] };
  }
  if (over) return { ...state, over: true };

  // Clear lines
  const kept = board.filter(row => row.some(c => c.color === null));
  const cleared = ROWS - kept.length;
  const newBoard = [
    ...Array.from({ length: cleared }, () =>
      Array.from({ length: COLS }, () => ({ color: null }))
    ),
    ...kept,
  ];
  const newLines = state.lines + cleared;
  const newLevel = Math.floor(newLines / 10) + 1;
  const newScore = state.score + SCORE_TABLE[cleared] * state.level;

  const current = state.next;
  const next = newPiece();
  if (!valid(newBoard, current)) return { ...state, board: newBoard, over: true };

  return {
    board: newBoard,
    current,
    next,
    score: newScore,
    level: newLevel,
    lines: newLines,
    over: false,
  };
}

// --- Canvas drawing ---
function drawBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  size = BLOCK
) {
  ctx.fillStyle = color;
  ctx.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fillRect(x * size + 1, y * size + 1, size - 2, 4);
  ctx.fillRect(x * size + 1, y * size + 1, 4, size - 2);
}

function drawCanvas(
  ctx: CanvasRenderingContext2D,
  state: GameState
) {
  const W = COLS * BLOCK;
  const H = ROWS * BLOCK;

  // Background
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, W, H);

  // Grid
  ctx.strokeStyle = "#1f2937";
  ctx.lineWidth = 0.5;
  for (let c = 0; c <= COLS; c++) {
    ctx.beginPath(); ctx.moveTo(c * BLOCK, 0); ctx.lineTo(c * BLOCK, H); ctx.stroke();
  }
  for (let r = 0; r <= ROWS; r++) {
    ctx.beginPath(); ctx.moveTo(0, r * BLOCK); ctx.lineTo(W, r * BLOCK); ctx.stroke();
  }

  // Board
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (state.board[r][c].color) {
        drawBlock(ctx, c, r, state.board[r][c].color!);
      }
    }
  }

  // Ghost
  const gy = ghostY(state.board, state.current);
  if (gy !== state.current.y) {
    const shape = SHAPES[state.current.kind][state.current.rot % SHAPES[state.current.kind].length];
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    for (const [dx, dy] of shape) {
      const bx = (state.current.x + dx) * BLOCK + 1;
      const by = (gy + dy) * BLOCK + 1;
      ctx.fillRect(bx, by, BLOCK - 2, BLOCK - 2);
    }
  }

  // Current piece
  for (const [x, y] of cells(state.current)) {
    if (y >= 0) drawBlock(ctx, x, y, COLORS[state.current.kind]);
  }
}

const NEXT_SIZE = 5;
const NEXT_BLOCK = 24;

function drawNext(ctx: CanvasRenderingContext2D, kind: string) {
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, NEXT_SIZE * NEXT_BLOCK, NEXT_SIZE * NEXT_BLOCK);
  const shape = SHAPES[kind][0];
  const color = COLORS[kind];
  for (const [dx, dy] of shape) {
    ctx.fillStyle = color;
    ctx.fillRect(dx * NEXT_BLOCK + 1, dy * NEXT_BLOCK + 1, NEXT_BLOCK - 2, NEXT_BLOCK - 2);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fillRect(dx * NEXT_BLOCK + 1, dy * NEXT_BLOCK + 1, NEXT_BLOCK - 2, 4);
    ctx.fillRect(dx * NEXT_BLOCK + 1, dy * NEXT_BLOCK + 1, 4, NEXT_BLOCK - 2);
  }
}

// --- Main component ---
export default function TetrisGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nextRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(initState());
  const lastFallRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const [display, setDisplay] = useState({ score: 0, level: 1, lines: 0, over: false });

  // Touch tracking
  const touchStart = useRef<{ x: number; y: number; time: number } | null>(null);

  const syncDisplay = useCallback(() => {
    const s = stateRef.current;
    setDisplay({ score: s.score, level: s.level, lines: s.lines, over: s.over });
  }, []);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const next = nextRef.current;
    if (!canvas || !next) return;
    const ctx = canvas.getContext("2d")!;
    const nctx = next.getContext("2d")!;
    drawCanvas(ctx, stateRef.current);
    drawNext(nctx, stateRef.current.next.kind);
  }, []);

  const tryMove = useCallback((dx = 0, dy = 0, dr = 0) => {
    const s = stateRef.current;
    if (s.over) return false;
    if (valid(s.board, s.current, dx, dy, dr)) {
      stateRef.current = {
        ...s,
        current: {
          ...s.current,
          x: s.current.x + dx,
          y: s.current.y + dy,
          rot: (s.current.rot + dr + 4) % SHAPES[s.current.kind].length,
        },
      };
      redraw();
      return true;
    }
    return false;
  }, [redraw]);

  const hardDrop = useCallback(() => {
    const s = stateRef.current;
    if (s.over) return;
    const gy = ghostY(s.board, s.current);
    stateRef.current = {
      ...s,
      current: { ...s.current, y: gy },
    };
    stateRef.current = lockPiece(stateRef.current);
    syncDisplay();
    redraw();
  }, [redraw, syncDisplay]);

  const softDrop = useCallback(() => {
    if (!tryMove(0, 1)) {
      stateRef.current = lockPiece(stateRef.current);
      syncDisplay();
      redraw();
    }
  }, [tryMove, redraw, syncDisplay]);

  const restart = useCallback(() => {
    stateRef.current = initState();
    lastFallRef.current = performance.now();
    syncDisplay();
    redraw();
  }, [redraw, syncDisplay]);

  // Game loop
  useEffect(() => {
    lastFallRef.current = performance.now();
    redraw();

    function loop(ts: number) {
      const s = stateRef.current;
      if (!s.over) {
        const interval = Math.max(50, 500 - (s.level - 1) * 40);
        if (ts - lastFallRef.current >= interval) {
          lastFallRef.current = ts;
          if (!valid(s.board, s.current, 0, 1)) {
            stateRef.current = lockPiece(s);
            syncDisplay();
          } else {
            stateRef.current = { ...s, current: { ...s.current, y: s.current.y + 1 } };
          }
          redraw();
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [redraw, syncDisplay]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (display.over) {
        if (e.key === "r" || e.key === "R") restart();
        return;
      }
      switch (e.key) {
        case "ArrowLeft":  e.preventDefault(); tryMove(-1); break;
        case "ArrowRight": e.preventDefault(); tryMove(1);  break;
        case "ArrowDown":  e.preventDefault(); softDrop();  break;
        case "ArrowUp":    e.preventDefault(); tryMove(0, 0, 1); break;
        case " ":          e.preventDefault(); hardDrop();  break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tryMove, softDrop, hardDrop, restart, display.over]);

  // Touch
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY, time: Date.now() };
  }, []);

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    const dt = Date.now() - touchStart.current.time;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 15 && dt < 300) {
      // Tap → rotate
      tryMove(0, 0, 1);
    } else if (dist >= 15) {
      if (Math.abs(dx) > Math.abs(dy)) {
        tryMove(dx > 0 ? 1 : -1);
      } else {
        if (dy > 0) softDrop();
        else hardDrop();
      }
    }
    touchStart.current = null;
  }, [tryMove, softDrop, hardDrop]);

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-950 text-white select-none">
      {/* Header */}
      <h1 className="text-3xl font-bold tracking-widest mt-4 mb-2 text-cyan-400">TETRIS</h1>

      <div className="flex gap-4 items-start">
        {/* Board */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={COLS * BLOCK}
            height={ROWS * BLOCK}
            className="border-2 border-gray-700 rounded"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          />
          {display.over && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 rounded">
              <p className="text-3xl font-bold text-red-400 mb-2">GAME OVER</p>
              <p className="text-lg mb-4">Score: {display.score}</p>
              <button
                className="px-6 py-2 bg-cyan-500 hover:bg-cyan-400 rounded-lg font-bold text-black"
                onClick={restart}
              >
                Restart
              </button>
            </div>
          )}
        </div>

        {/* Side panel */}
        <div className="flex flex-col gap-4 min-w-[100px]">
          <div className="bg-gray-900 rounded-lg p-3 border border-gray-700">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Score</p>
            <p className="text-xl font-bold text-cyan-300">{display.score}</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-3 border border-gray-700">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Level</p>
            <p className="text-xl font-bold text-yellow-300">{display.level}</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-3 border border-gray-700">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Lines</p>
            <p className="text-xl font-bold text-green-300">{display.lines}</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-3 border border-gray-700">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Next</p>
            <canvas
              ref={nextRef}
              width={NEXT_SIZE * NEXT_BLOCK}
              height={NEXT_SIZE * NEXT_BLOCK}
              className="mt-1"
            />
          </div>
        </div>
      </div>

      {/* Mobile controls */}
      <div className="mt-4 flex flex-col items-center gap-2 w-full max-w-xs px-4 pb-6">
        {/* Top row: rotate + hard drop */}
        <div className="flex gap-3 w-full justify-center">
          <button
            className="flex-1 py-4 bg-purple-700 hover:bg-purple-600 active:bg-purple-500 rounded-xl text-2xl font-bold"
            onTouchStart={e => { e.preventDefault(); tryMove(0, 0, 1); }}
            onClick={() => tryMove(0, 0, 1)}
            aria-label="Rotate"
          >
            ↺
          </button>
          <button
            className="flex-1 py-4 bg-cyan-700 hover:bg-cyan-600 active:bg-cyan-500 rounded-xl text-2xl font-bold"
            onTouchStart={e => { e.preventDefault(); hardDrop(); }}
            onClick={() => hardDrop()}
            aria-label="Hard drop"
          >
            ⬇⬇
          </button>
        </div>
        {/* Bottom row: left, soft drop, right */}
        <div className="flex gap-3 w-full justify-center">
          <button
            className="flex-1 py-4 bg-gray-700 hover:bg-gray-600 active:bg-gray-500 rounded-xl text-2xl font-bold"
            onTouchStart={e => { e.preventDefault(); tryMove(-1); }}
            onClick={() => tryMove(-1)}
            aria-label="Left"
          >
            ←
          </button>
          <button
            className="flex-1 py-4 bg-gray-700 hover:bg-gray-600 active:bg-gray-500 rounded-xl text-2xl font-bold"
            onTouchStart={e => { e.preventDefault(); softDrop(); }}
            onClick={() => softDrop()}
            aria-label="Down"
          >
            ↓
          </button>
          <button
            className="flex-1 py-4 bg-gray-700 hover:bg-gray-600 active:bg-gray-500 rounded-xl text-2xl font-bold"
            onTouchStart={e => { e.preventDefault(); tryMove(1); }}
            onClick={() => tryMove(1)}
            aria-label="Right"
          >
            →
          </button>
        </div>
      </div>

      {/* PC hint */}
      <p className="hidden md:block text-xs text-gray-600 mb-4">
        ← → 移動 ｜ ↑ 回転 ｜ ↓ ソフトドロップ ｜ Space ハードドロップ
      </p>
    </div>
  );
}
