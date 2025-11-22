import React from 'react';
import { DictionaryData } from '../types';

interface DictionaryModalProps {
  data: DictionaryData | null;
  isLoading: boolean;
  onClose: () => void;
}

const DictionaryModal: React.FC<DictionaryModalProps> = ({ data, isLoading, onClose }) => {
  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 shadow-2xl flex flex-col items-center gap-4 max-w-sm w-full">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-300 font-medium">Consulting AI Dictionary...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div 
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden relative transform transition-all scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-800/50 p-6 border-b border-slate-800 flex justify-between items-start">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight capitalize">{data.word}</h2>
            <div className="flex items-center gap-3 mt-2">
              <span className="px-2 py-0.5 rounded bg-primary/20 text-primary text-xs font-semibold uppercase tracking-wider">
                {data.partOfSpeech}
              </span>
              {data.phonetic && <span className="text-slate-400 font-mono text-sm">/{data.phonetic}/</span>}
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 rounded-full p-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Definition</h3>
            <p className="text-slate-200 text-lg leading-relaxed">{data.definition}</p>
          </div>

          {data.exampleSentence && (
            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-800">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Example</h3>
              <p className="text-slate-300 italic leading-relaxed">"{data.exampleSentence}"</p>
            </div>
          )}
        </div>

        {/* Footer action */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <button 
            onClick={onClose} 
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default DictionaryModal;