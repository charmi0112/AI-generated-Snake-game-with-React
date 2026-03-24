import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 font-sans relative">
      <div className="scanlines"></div>
      <div className="crt-flicker"></div>

      <header className="mb-6 text-center z-10 w-full max-w-2xl border-b-4 border-[#ff00ff] pb-4">
        <h1 
          className="text-2xl md:text-4xl font-display text-[#00ffff] glitch-text tracking-tighter"
          data-text="SERPENT_PROTOCOL"
        >
          SERPENT_PROTOCOL
        </h1>
        <div className="mt-4 flex justify-between text-[#ff00ff] text-xl md:text-2xl">
          <span>SYS.INIT // V.9.0.1</span>
          <span className="animate-pulse">STATUS: ACTIVE</span>
        </div>
      </header>

      <main className="z-10 w-full flex justify-center pb-32">
        <SnakeGame />
      </main>

      <MusicPlayer />
    </div>
  );
}
