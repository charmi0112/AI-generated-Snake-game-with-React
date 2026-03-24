import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  { id: 1, title: "DATA_STREAM_01", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "CORRUPT_SECTOR", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "VOID_ECHO", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
];

export default function MusicPlayer() {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrack]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const nextTrack = () => {
    setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };
  
  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
      setDuration(audioRef.current.duration);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 border-4 border-[#00ffff] bg-black p-4 z-50 shadow-[8px_8px_0px_#ff00ff]">
      <audio
        ref={audioRef}
        src={TRACKS[currentTrack].url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={nextTrack}
      />

      <div className="text-[#ff00ff] text-xl mb-2 border-b-2 border-[#ff00ff] pb-1 flex justify-between">
        <span>[AUDIO_SUBSYSTEM]</span>
        <span className={isPlaying ? "animate-pulse" : ""}>{isPlaying ? "ACTIVE" : "IDLE"}</span>
      </div>

      <div className="flex flex-col gap-4 mt-4">
        <div className="flex justify-between items-end">
          <div className="flex flex-col">
            <span className="text-[#00ffff] text-lg">TARGET_FILE:</span>
            <span className="text-2xl md:text-3xl text-[#ff00ff] glitch-text" data-text={TRACKS[currentTrack].title}>
              {TRACKS[currentTrack].title}
            </span>
          </div>
          <div className="text-[#00ffff] text-xl md:text-2xl">
            [{formatTime(progress)}/{formatTime(duration)}]
          </div>
        </div>

        <div className="w-full h-4 border-2 border-[#00ffff] p-0.5 relative">
          <div 
            className="h-full bg-[#ff00ff]"
            style={{ width: `${duration ? (progress / duration) * 100 : 0}%` }}
          />
        </div>

        <div className="flex justify-between gap-2 text-xl md:text-2xl">
          <button 
            onClick={prevTrack} 
            className="flex-1 border-2 border-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-colors py-1 cursor-pointer"
          >
            &lt;&lt; PRV
          </button>
          <button 
            onClick={togglePlay} 
            className="flex-1 border-2 border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black transition-colors py-1 cursor-pointer"
          >
            {isPlaying ? "HALT" : "EXEC"}
          </button>
          <button 
            onClick={nextTrack} 
            className="flex-1 border-2 border-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-colors py-1 cursor-pointer"
          >
            NXT &gt;&gt;
          </button>
        </div>
      </div>
    </div>
  );
}
