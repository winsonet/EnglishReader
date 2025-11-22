import React from 'react';

interface PlayerControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  hasAudio: boolean;
}

const formatTime = (time: number) => {
  if (isNaN(time)) return "00:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

const PlayerControls: React.FC<PlayerControlsProps> = ({
  isPlaying,
  currentTime,
  duration,
  onPlayPause,
  onSeek,
  hasAudio
}) => {
  return (
    <div className="w-full bg-slate-900/90 backdrop-blur-md border-t border-slate-800 pb-6 pt-4 px-4 md:px-8 fixed bottom-0 left-0 z-40 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.3)]">
      <div className="max-w-4xl mx-auto flex flex-col gap-2">
        {/* Progress Bar */}
        <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
          <span className="w-10 text-right">{formatTime(currentTime)}</span>
          <div className="relative flex-1 h-6 flex items-center group">
             <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              disabled={!hasAudio}
              onChange={(e) => onSeek(parseFloat(e.target.value))}
              className="absolute w-full h-1.5 bg-slate-700 rounded-full appearance-none cursor-pointer focus:outline-none
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary 
                [&::-webkit-slider-thumb]:transition-all group-hover:[&::-webkit-slider-thumb]:scale-125"
            />
            <div 
              className="absolute h-1.5 bg-primary rounded-l-full pointer-events-none"
              style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
            ></div>
          </div>
          <span className="w-10">{formatTime(duration)}</span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6">
           <button 
            className="text-slate-400 hover:text-white transition-colors disabled:opacity-30"
            onClick={() => onSeek(Math.max(0, currentTime - 5))}
            disabled={!hasAudio}
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><text x="12" y="17" textAnchor="middle" fontSize="8" fill="currentColor">5s</text></svg>
           </button>

          <button
            onClick={onPlayPause}
            disabled={!hasAudio}
            className="w-14 h-14 flex items-center justify-center bg-primary hover:bg-indigo-500 text-white rounded-full shadow-lg shadow-indigo-500/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPlaying ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M5 3l14 9-14 9V3z" /></svg>
            )}
          </button>

          <button 
            className="text-slate-400 hover:text-white transition-colors disabled:opacity-30"
            onClick={() => onSeek(Math.min(duration, currentTime + 5))}
            disabled={!hasAudio}
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><text x="12" y="17" textAnchor="middle" fontSize="8" fill="currentColor">5s</text></svg>
           </button>
        </div>
      </div>
    </div>
  );
};

export default PlayerControls;