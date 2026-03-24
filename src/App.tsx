import React, { useState, useEffect, useRef, useCallback } from 'react';

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const GRID_SIZE = 20;
const CELL_SIZE = 20; // pixels
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];
const INITIAL_DIRECTION: Direction = 'RIGHT';
const GAME_SPEED = 70;

const TRACKS = [
  {
    id: 1,
    title: 'SYS.AUDIO.01',
    artist: 'UNKNOWN_ENTITY',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 2,
    title: 'CORRUPTED_SECTOR',
    artist: 'NULL_PTR',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    id: 3,
    title: 'MEMORY_LEAK',
    artist: '0xDEADBEEF',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
];

export default function App() {
  // Game State
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 15, y: 10 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isGameRunning, setIsGameRunning] = useState(false);
  
  const directionRef = useRef<Direction>(INITIAL_DIRECTION);
  const lastMoveDirectionRef = useRef<Direction>(INITIAL_DIRECTION);

  // Music State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef<HTMLAudioElement>(null);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some((segment) => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    setFood(newFood);
  }, []);

  const moveSnake = useCallback(() => {
    if (gameOver || !isGameRunning) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      const currentDir = directionRef.current;
      lastMoveDirectionRef.current = currentDir;

      switch (currentDir) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Check collision with walls
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        setIsGameRunning(false);
        return prevSnake;
      }

      // Check collision with self
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        setIsGameRunning(false);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => {
          const newScore = s + 10;
          if (newScore > highScore) setHighScore(newScore);
          return newScore;
        });
        generateFood(newSnake);
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [food, gameOver, isGameRunning, generateFood, highScore]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && gameOver) {
        resetGame();
        return;
      }

      if (e.key === ' ' && !gameOver) {
        setIsGameRunning((prev) => !prev);
        return;
      }

      const lastMoveDir = lastMoveDirectionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (lastMoveDir !== 'DOWN') directionRef.current = 'UP';
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (lastMoveDir !== 'UP') directionRef.current = 'DOWN';
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (lastMoveDir !== 'RIGHT') directionRef.current = 'LEFT';
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (lastMoveDir !== 'LEFT') directionRef.current = 'RIGHT';
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    directionRef.current = INITIAL_DIRECTION;
    lastMoveDirectionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setIsGameRunning(true);
    generateFood(INITIAL_SNAKE);
  };

  // Music Player Effects
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTrackEnd = () => {
    nextTrack();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 crt-flicker text-2xl">
      {/* Header */}
      <div className="mb-8 text-center flex flex-col items-center">
        <h1 
          className="text-6xl font-bold text-[#00ffff] mb-4 glitch" 
          data-text="SYS.SNAKE_PROTOCOL"
        >
          SYS.SNAKE_PROTOCOL
        </h1>
        <div className="flex justify-center gap-12 text-[#ff00ff] bg-black border-2 border-[#00ffff] p-2 shadow-[4px_4px_0px_#ff00ff]">
          <p>CYCLES: {score.toString().padStart(4, '0')}</p>
          <p>MAX_CYCLES: {highScore.toString().padStart(4, '0')}</p>
        </div>
      </div>

      {/* Game Board */}
      <div 
        className="relative bg-black border-4 border-[#00ffff] screen-tear"
        style={{
          width: `${GRID_SIZE * CELL_SIZE}px`,
          height: `${GRID_SIZE * CELL_SIZE}px`,
          boxShadow: '8px 8px 0px #ff00ff'
        }}
      >
        {/* Grid Lines */}
        <div 
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(#00ffff 1px, transparent 1px), linear-gradient(90deg, #00ffff 1px, transparent 1px)`,
            backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`
          }}
        />

        {/* Food */}
        <div 
          className="absolute bg-[#ff00ff] animate-pulse"
          style={{
            width: `${CELL_SIZE}px`, 
            height: `${CELL_SIZE}px`,
            left: `${food.x * CELL_SIZE}px`, 
            top: `${food.y * CELL_SIZE}px`,
            boxShadow: '0 0 15px #ff00ff'
          }}
        />

        {/* Snake */}
        {snake.map((segment, i) => {
          const isHead = i === 0;
          return (
            <div 
              key={i}
              className={`absolute ${isHead ? 'bg-[#00ffff] z-10' : 'bg-[#00ffff]/70'}`}
              style={{
                width: `${CELL_SIZE}px`, 
                height: `${CELL_SIZE}px`,
                left: `${segment.x * CELL_SIZE}px`, 
                top: `${segment.y * CELL_SIZE}px`,
                border: '1px solid #050505',
                boxShadow: isHead ? '0 0 10px #00ffff' : 'none'
              }}
            />
          );
        })}
        
        {/* Overlays */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 border-4 border-[#ff00ff]">
            <h2 className="text-4xl text-[#ff00ff] mb-4 glitch" data-text="FATAL_EXCEPTION">FATAL_EXCEPTION</h2>
            <p className="text-[#00ffff] mb-8">ERR: SNAKE_COLLISION</p>
            <button 
              onClick={resetGame}
              className="px-6 py-2 bg-black border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-colors uppercase"
            >
              [ EXECUTE REBOOT ]
            </button>
          </div>
        )}
        
        {!isGameRunning && !gameOver && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20">
            <button 
              onClick={() => setIsGameRunning(true)}
              className="px-6 py-2 bg-black border-2 border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black transition-colors uppercase mb-8"
            >
              [ BOOT SEQUENCE ]
            </button>
            <div className="text-center text-[#00ffff] space-y-4 text-xl">
              <p>INPUT: [W,A,S,D] | [ARROWS]</p>
              <p>INTERRUPT: [SPACE]</p>
            </div>
          </div>
        )}
      </div>

      {/* Music Player */}
      <div className="mt-12 w-full max-w-md bg-black border-2 border-[#ff00ff] p-4 relative screen-tear" style={{boxShadow: '-8px 8px 0px #00ffff'}}>
        <div className="text-[#00ffff] text-xl mb-4 glitch" data-text="AUDIO_SUBSYSTEM">AUDIO_SUBSYSTEM</div>
        
        <div className="flex justify-between items-end border-b-2 border-[#00ffff] pb-2 mb-4">
          <div className="text-[#ff00ff] truncate max-w-[250px]">
            &gt; {TRACKS[currentTrackIndex].title}
            <br/>
            <span className="text-sm text-[#00ffff]">BY: {TRACKS[currentTrackIndex].artist}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[#00ffff] text-sm">VOL:</span>
            <input 
              type="range" 
              min="0" max="1" step="0.01" 
              value={volume} 
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-20 h-2 bg-black border border-[#ff00ff] appearance-none cursor-pointer accent-[#00ffff]"
            />
          </div>
        </div>
        
        <div className="flex justify-between items-center text-[#00ffff] text-3xl px-4">
          <button 
            onClick={prevTrack} 
            className="hover:text-black hover:bg-[#00ffff] px-2 transition-colors"
          >
            [&lt;&lt;]
          </button>
          
          <button 
            onClick={togglePlay} 
            className="hover:text-black hover:bg-[#ff00ff] text-[#ff00ff] px-4 transition-colors"
          >
            {isPlaying ? '[ || ]' : '[ > ]'}
          </button>
          
          <button 
            onClick={nextTrack} 
            className="hover:text-black hover:bg-[#00ffff] px-2 transition-colors"
          >
            [&gt;&gt;]
          </button>
        </div>
        
        <audio 
          ref={audioRef}
          src={TRACKS[currentTrackIndex].url}
          onEnded={handleTrackEnd}
        />
      </div>
    </div>
  );
}
