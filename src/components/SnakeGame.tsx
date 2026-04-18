import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Tv, RefreshCcw, Gamepad2 } from 'lucide-react';
import { Direction, Point } from '../types';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;
const MIN_SPEED = 60;
const SPEED_INCREMENT = 1.5;

export default function SnakeGame({ onScoreUpdate }: { onScoreUpdate: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [isGameOver, setIsGameOver] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);
  const nextDirectionRef = useRef<Direction>('RIGHT');

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Check if food spawned inside snake
      const insideSnake = currentSnake.some(seg => seg.x === newFood.x && seg.y === newFood.y);
      if (!insideSnake) break;
    }
    setFood(newFood);
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection('RIGHT');
    nextDirectionRef.current = 'RIGHT';
    setIsGameOver(false);
    setIsStarted(false);
    setScore(0);
    onScoreUpdate(0);
    generateFood([{ x: 10, y: 10 }]);
  };

  const startGame = () => {
    setIsStarted(true);
    setIsGameOver(false);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
        if (direction !== 'DOWN') nextDirectionRef.current = 'UP';
        break;
      case 'ArrowDown':
      case 's':
        if (direction !== 'UP') nextDirectionRef.current = 'DOWN';
        break;
      case 'ArrowLeft':
      case 'a':
        if (direction !== 'RIGHT') nextDirectionRef.current = 'LEFT';
        break;
      case 'ArrowRight':
      case 'd':
        if (direction !== 'LEFT') nextDirectionRef.current = 'RIGHT';
        break;
    }
  }, [direction]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const update = useCallback(() => {
    if (!isStarted || isGameOver) return;

    setDirection(nextDirectionRef.current);
    const head = { ...snake[0] };

    switch (nextDirectionRef.current) {
      case 'UP': head.y -= 1; break;
      case 'DOWN': head.y += 1; break;
      case 'LEFT': head.x -= 1; break;
      case 'RIGHT': head.x += 1; break;
    }

    // Check collisions
    if (
      head.x < 0 || head.x >= GRID_SIZE ||
      head.y < 0 || head.y >= GRID_SIZE ||
      snake.some(seg => seg.x === head.x && seg.y === head.y)
    ) {
      setIsGameOver(true);
      if (score > highScore) setHighScore(score);
      return;
    }

    const newSnake = [head, ...snake];

    // Check food consumption
    if (head.x === food.x && head.y === food.y) {
      const newScore = score + 10;
      setScore(newScore);
      onScoreUpdate(newScore);
      generateFood(newSnake);
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  }, [snake, food, isStarted, isGameOver, score, highScore, generateFood, onScoreUpdate]);

  const gameLoop = useCallback((timestamp: number) => {
    const speed = Math.max(MIN_SPEED, INITIAL_SPEED - (score / 10) * SPEED_INCREMENT);
    if (timestamp - lastUpdateRef.current > speed) {
      update();
      lastUpdateRef.current = timestamp;
    }
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [update, score]);

  useEffect(() => {
    gameLoopRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [gameLoop]);

  // Draw logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear board
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(canvas.width, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#06b6d2' : '#0891b2';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#06b6d2';
      ctx.fillRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      );
      ctx.shadowBlur = 0;
    });

    // Draw food
    ctx.fillStyle = '#d946ef';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#d946ef';
    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2 - 4,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;
  }, [snake, food]);

  return (
    <div className="relative flex flex-col items-center">
      <div className="flex justify-between w-full mb-4 px-2">
        <div className="flex items-center gap-2">
           <Trophy className="text-cyan-400" size={20} />
           <span className="font-mono text-cyan-400 text-lg font-bold neon-text-cyan">{score}</span>
        </div>
        <div className="flex items-center gap-2">
           <span className="font-mono text-white/50 text-xs uppercase">High Score:</span>
           <span className="font-mono text-white text-lg font-bold">{highScore}</span>
        </div>
      </div>

      <div className="relative p-1 rounded-xl glass-panel neon-border-cyan overflow-hidden bg-black">
        <canvas
          ref={canvasRef}
          width={GRID_SIZE * CELL_SIZE}
          height={GRID_SIZE * CELL_SIZE}
          className="rounded-lg shadow-[0_0_50px_rgba(6,182,212,0.1)]"
        />

        <AnimatePresence>
          {!isStarted && !isGameOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center"
            >
              <Gamepad2 size={64} className="text-cyan-400 mb-6 animate-pulse" />
              <h2 
                className="text-5xl font-digital font-black mb-2 tracking-tighter neon-text-cyan uppercase text-glitch"
                data-text="NEON SLITHER"
              >
                NEON SLITHER
              </h2>
              <p className="text-white/60 font-mono text-xs mb-8 uppercase tracking-widest">Use Arrows or WASD to navigate</p>
              <button
                onClick={startGame}
                className="px-8 py-3 bg-cyan-500 text-black font-bold rounded-full hover:bg-cyan-400 transition-all scale-100 hover:scale-110 neon-border-cyan shadow-[0_0_20px_rgba(6,182,212,0.4)]"
              >
                INSERT COIN
              </button>
            </motion.div>
          )}

          {isGameOver && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center"
            >
              <h2 
                className="text-6xl font-digital font-black text-fuchsia-500 mb-2 tracking-tighter neon-text-magenta uppercase text-glitch"
                data-text="SYSTEM FAILURE"
              >
                SYSTEM FAILURE
              </h2>
              <div className="mb-8">
                <p className="text-white/40 font-mono text-xs uppercase mb-1">Final Score</p>
                <p className="text-5xl font-mono font-bold text-white tracking-widest">{score}</p>
              </div>
              <button
                onClick={resetGame}
                className="flex items-center gap-2 px-8 py-3 bg-white/10 text-white font-bold rounded-full hover:bg-white/20 transition-all border border-white/20"
              >
                <RefreshCcw size={20} />
                PLAY AGAIN
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2 opacity-30 sm:opacity-100">
         <div />
         <button onClick={() => nextDirectionRef.current = 'UP'} className="w-12 h-12 flex items-center justify-center glass-panel rounded-lg hover:bg-white/10 active:scale-95 transition-all text-white/50">W</button>
         <div />
         <button onClick={() => nextDirectionRef.current = 'LEFT'} className="w-12 h-12 flex items-center justify-center glass-panel rounded-lg hover:bg-white/10 active:scale-95 transition-all text-white/50">A</button>
         <button onClick={() => nextDirectionRef.current = 'DOWN'} className="w-12 h-12 flex items-center justify-center glass-panel rounded-lg hover:bg-white/10 active:scale-95 transition-all text-white/50">S</button>
         <button onClick={() => nextDirectionRef.current = 'RIGHT'} className="w-12 h-12 flex items-center justify-center glass-panel rounded-lg hover:bg-white/10 active:scale-95 transition-all text-white/50">D</button>
      </div>
    </div>
  );
}
