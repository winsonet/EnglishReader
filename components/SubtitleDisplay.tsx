import React, { useEffect, useRef } from 'react';
import { SubtitleItem } from '../types';

interface SubtitleDisplayProps {
  subtitles: SubtitleItem[];
  currentTime: number;
  onWordClick: (word: string, context: string) => void;
}

const SubtitleDisplay: React.FC<SubtitleDisplayProps> = ({ subtitles, currentTime, onWordClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLDivElement>(null);

  // Find active subtitle index
  const activeIndex = subtitles.findIndex(
    (sub) => currentTime >= sub.startTime && currentTime <= sub.endTime
  );

  // Auto-scroll to active subtitle
  useEffect(() => {
    if (activeRef.current && containerRef.current) {
      activeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeIndex]);

  const handleWordClick = (e: React.MouseEvent<HTMLSpanElement>, text: string) => {
    e.stopPropagation();
    // Basic cleanup of the clicked word (remove trailing punctuation for the API lookup)
    const rawWord = e.currentTarget.innerText;
    const cleanWord = rawWord.replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, "");
    if (cleanWord.trim().length > 0) {
      onWordClick(cleanWord, text);
    }
  };

  if (subtitles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4 p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center border border-slate-800">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="max-w-xs">No subtitles loaded. Upload an .srt file to start reading along.</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className="h-full overflow-y-auto no-scrollbar px-4 py-32 space-y-6"
    >
      {subtitles.map((sub, index) => {
        const isActive = index === activeIndex;
        
        // Split text into words but preserve spaces/punctuation for display
        // This regex splits by spaces but keeps the delimiters
        const words = sub.text.split(' '); 

        return (
          <div
            key={sub.id}
            ref={isActive ? activeRef : null}
            className={`transition-all duration-500 ease-in-out rounded-xl p-6 text-center max-w-3xl mx-auto
              ${isActive 
                ? 'bg-slate-800/80 shadow-lg scale-105 border border-primary/30' 
                : 'text-slate-500 hover:text-slate-400 opacity-60 hover:opacity-80'
              }`}
          >
            <p className={`text-xl md:text-2xl leading-relaxed ${isActive ? 'text-slate-100 font-medium' : ''}`}>
              {words.map((word, wIndex) => (
                <span key={wIndex}>
                  <span
                    onClick={(e) => handleWordClick(e, sub.text)}
                    className={`cursor-pointer hover:bg-primary/20 hover:text-primary rounded px-0.5 transition-colors duration-200
                      ${isActive ? 'active:scale-95 inline-block' : ''}`}
                  >
                    {word}
                  </span>
                  {/* Add space after word */}
                  {' '}
                </span>
              ))}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default SubtitleDisplay;