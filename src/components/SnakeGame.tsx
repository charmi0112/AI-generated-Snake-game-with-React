import React, { useEffect, useRef, useState } from 'react';

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [uiScore, setUiScore] = useState(0);
  const [uiPeak, setUiPeak] = useState(0);
  const [uiDead, setUiDead] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();
    let moveAccumulator = 0;

    let snake = [{x: 10, y: 10}];
    let dir = {x: 0, y: -1};
    let nextDir = {x: 0, y: -1};
    let food = {x: 5, y: 5};
    let particles: any[] = [];
    let shake = 0;
    let isDead = false;
    let score = 0;

    const spawnFood = () => {
      while (true) {
        const newFood = {
          x: Math.floor(Math.random() * 20),
          y: Math.floor(Math.random() * 20)
        };
        if (!snake.some(s => s.x === newFood.x && s.y === newFood.y)) {
          food = newFood;
          break;
        }
      }
    };

    const createParticles = (x: number, y: number, color: string, count: number = 15) => {
      for(let i=0; i<count; i++) {
        particles.push({
          x: x * 20 + 10,
          y: y * 20 + 10,
          vx: (Math.random() - 0.5) * 15,
          vy: (Math.random() - 0.5) * 15,
          life: 1,
          color
        });
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "w"].includes(e.key)) { e.preventDefault(); if (dir.y === 0) nextDir = {x: 0, y: -1}; }
      if (["ArrowDown", "s"].includes(e.key)) { e.preventDefault(); if (dir.y === 0) nextDir = {x: 0, y: 1}; }
      if (["ArrowLeft", "a"].includes(e.key)) { e.preventDefault(); if (dir.x === 0) nextDir = {x: -1, y: 0}; }
      if (["ArrowRight", "d"].includes(e.key)) { e.preventDefault(); if (dir.x === 0) nextDir = {x: 1, y: 0}; }
      
      if (e.key === ' ' && isDead) {
        e.preventDefault();
        snake = [{x: 10, y: 10}];
        dir = {x: 0, y: -1};
        nextDir = {x: 0, y: -1};
        isDead = false;
        score = 0;
        shake = 0;
        particles = [];
        spawnFood();
        setUiScore(0);
        setUiDead(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    const loop = (time: number) => {
      animationFrameId = requestAnimationFrame(loop);
      const dt = time - lastTime;
      lastTime = time;

      if (!isDead) {
        moveAccumulator += dt;
        if (moveAccumulator > 80) { // Speed
          moveAccumulator = 0;
          dir = nextDir;
          const head = snake[0];
          const newHead = { x: head.x + dir.x, y: head.y + dir.y };

          if (newHead.x < 0 || newHead.x >= 20 || newHead.y < 0 || newHead.y >= 20 ||
              snake.some(s => s.x === newHead.x && s.y === newHead.y)) {
            isDead = true;
            shake = 30;
            createParticles(head.x, head.y, '#00ffff', 40);
            setUiDead(true);
          } else {
            snake.unshift(newHead);
            if (newHead.x === food.x && newHead.y === food.y) {
              score += 16;
              setUiScore(score);
              setUiPeak(p => Math.max(p, score));
              shake = 8;
              createParticles(food.x, food.y, '#ff00ff');
              spawnFood();
            } else {
              snake.pop();
            }
          }
        }
      }

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.03;
      });
      particles = particles.filter(p => p.life > 0);

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 400, 400);

      ctx.save();
      if (shake > 0) {
        const dx = (Math.random() - 0.5) * shake;
        const dy = (Math.random() - 0.5) * shake;
        ctx.translate(dx, dy);
        shake *= 0.85;
        if (shake < 0.5) shake = 0;
      }

      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.1;
      for(let i=0; i<=400; i+=20) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 400); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(400, i); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#ff00ff';
      ctx.shadowColor = '#ff00ff';
      ctx.shadowBlur = 15;
      ctx.fillRect(food.x * 20 + 2, food.y * 20 + 2, 16, 16);

      snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? '#ffffff' : '#00ffff';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = i === 0 ? 20 : 10;
        ctx.fillRect(s.x * 20 + 1, s.y * 20 + 1, 18, 18);
      });

      particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.shadowBlur = 10;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      });
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      ctx.restore();

      if (Math.random() < 0.08) {
        ctx.fillStyle = Math.random() < 0.5 ? '#00ffff' : '#ff00ff';
        ctx.globalAlpha = 0.3;
        ctx.fillRect(Math.random() * 400, Math.random() * 400, Math.random() * 200, Math.random() * 10);
        ctx.globalAlpha = 1;
      }
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="flex flex-col items-center w-full max-w-[400px]">
      <div className="flex justify-between w-full mb-2 text-2xl md:text-3xl">
        <div className="flex flex-col">
          <span className="text-[#ff00ff]">MEM_ALLOC</span>
          <span className="text-[#00ffff]">{uiScore.toString().padStart(4, '0')}</span>
        </div>
        <div className="flex flex-col text-right">
          <span className="text-[#ff00ff]">PEAK_MEM</span>
          <span className="text-[#00ffff]">{uiPeak.toString().padStart(4, '0')}</span>
        </div>
      </div>

      <div className="relative w-full aspect-square border-4 border-[#ff00ff] bg-black shadow-[0_0_20px_#ff00ff]">
        <canvas 
          ref={canvasRef} 
          width={400} 
          height={400} 
          className="w-full h-full block"
          style={{ imageRendering: 'pixelated' }}
        />
        {uiDead && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10 border-4 border-[#00ffff] m-4">
            <h2 className="text-2xl md:text-3xl font-display text-[#ff00ff] glitch-text text-center mb-4" data-text="FATAL_ERR">
              FATAL_ERR
            </h2>
            <p className="text-[#00ffff] text-xl md:text-2xl mb-8 animate-pulse">ENTITY_TERMINATED</p>
            <p className="text-[#ff00ff] text-lg md:text-xl">[SPACE] TO REBOOT</p>
          </div>
        )}
      </div>
      <div className="mt-4 text-[#00ffff] text-xl text-center w-full border-t-2 border-[#00ffff] pt-2 border-dashed">
        INPUT: [W,A,S,D] OR [ARROWS]
      </div>
    </div>
  );
}
