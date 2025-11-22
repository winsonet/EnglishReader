import React, { useState, useRef, useEffect } from 'react';
import { SubtitleItem, UploadType, DictionaryData } from './types';
import { parseSRT } from './services/srtParser';
import { lookupWord } from './services/geminiService';
import SubtitleDisplay from './components/SubtitleDisplay';
import PlayerControls from './components/PlayerControls';
import DictionaryModal from './components/DictionaryModal';

const App: React.FC = () => {
  // Media State
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [subtitles, setSubtitles] = useState<SubtitleItem[]>([]);
  
  // Playback State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Dictionary State
  const [dictionaryData, setDictionaryData] = useState<DictionaryData | null>(null);
  const [isDictLoading, setIsDictLoading] = useState(false);
  
  // UI State
  const fileInputAudioRef = useRef<HTMLInputElement>(null);
  const fileInputSrtRef = useRef<HTMLInputElement>(null);

  // -- Handlers --

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: UploadType) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === UploadType.AUDIO) {
      const url = URL.createObjectURL(file);
      setAudioSrc(url);
      setIsPlaying(false);
    } else if (type === UploadType.SUBTITLE) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          const parsed = parseSRT(text);
          setSubtitles(parsed);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleWordClick = async (word: string, context: string) => {
    // Pause while looking up
    if (isPlaying && audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
    }

    setIsDictLoading(true);
    setDictionaryData(null); // Reset previous data
    
    try {
      const data = await lookupWord(word, context);
      setDictionaryData(data);
    } catch (err) {
      console.error(err);
      alert("Failed to get definition. Please check your API key or internet connection.");
    } finally {
      setIsDictLoading(false);
    }
  };

  const closeDictionary = () => {
    setDictionaryData(null);
    setIsDictLoading(false); // Ensure loading state is cleared
  };

  // Sync play state if audio ends
  useEffect(() => {
    const audio = audioRef.current;
    const handleEnded = () => setIsPlaying(false);
    audio?.addEventListener('ended', handleEnded);
    return () => audio?.removeEventListener('ended', handleEnded);
  }, [audioSrc]);

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 overflow-hidden">
      
      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={audioSrc || undefined}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
      />

      {/* Header / Toolbar */}
      <header className="flex-none bg-slate-900/80 backdrop-blur-md border-b border-slate-800 p-4 z-30">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-indigo-400 rounded-lg flex items-center justify-center shadow-lg shadow-primary/30">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 6V2H8"/><path d="m8 18-4 4H2"/><path d="M7 19h10a3 3 0 0 0 3-3V5a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3Z"/></svg>
                </div>
                <h1 className="text-xl font-bold tracking-tight text-white">LingoSync</h1>
            </div>

            <div className="flex gap-3">
                <input 
                    type="file" 
                    accept="audio/*" 
                    className="hidden" 
                    ref={fileInputAudioRef} 
                    onChange={(e) => handleFileUpload(e, UploadType.AUDIO)} 
                />
                <button 
                    onClick={() => fileInputAudioRef.current?.click()}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border
                        ${audioSrc 
                            ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/20' 
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white hover:border-slate-600'}`}
                >
                    {audioSrc ? 'Audio Loaded' : 'Load MP3'}
                </button>

                <input 
                    type="file" 
                    accept=".srt" 
                    className="hidden" 
                    ref={fileInputSrtRef} 
                    onChange={(e) => handleFileUpload(e, UploadType.SUBTITLE)} 
                />
                <button 
                    onClick={() => fileInputSrtRef.current?.click()}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border
                        ${subtitles.length > 0
                            ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/20' 
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white hover:border-slate-600'}`}
                >
                    {subtitles.length > 0 ? `${subtitles.length} Lines Loaded` : 'Load SRT'}
                </button>
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden">
        {/* Background gradient effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-64 bg-primary/10 blur-[100px] rounded-full pointer-events-none opacity-50"></div>
        
        <SubtitleDisplay 
            subtitles={subtitles}
            currentTime={currentTime}
            onWordClick={handleWordClick}
        />
      </main>

      {/* Footer Player Controls */}
      <PlayerControls 
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        onPlayPause={handlePlayPause}
        onSeek={handleSeek}
        hasAudio={!!audioSrc}
      />

      {/* Dictionary Modal */}
      {(isDictLoading || dictionaryData) && (
        <DictionaryModal 
            isLoading={isDictLoading}
            data={dictionaryData}
            onClose={closeDictionary}
        />
      )}

    </div>
  );
};

export default App;