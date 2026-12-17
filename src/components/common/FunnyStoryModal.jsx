import React, { useState } from 'react';
import { Volume2, Sparkles, FoxIcon } from './Icons';
import { speechService } from '../../services/speechService';
import { audioEffects } from '../../services/audioEffects';

export const FunnyStoryModal = ({ isOpen, onClose, story }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  if (!isOpen || !story) return null;

  const handlePlay = async () => {
    audioEffects.playPop();
    setIsPlaying(true);
    try {
      await speechService.speakPolish(story.text, story.audio);
    } finally {
      setIsPlaying(false);
    }
  };

  const handleStop = () => {
    speechService.stop();
    setIsPlaying(false);
  };

  const handleClose = () => {
    speechService.stop();
    setIsPlaying(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-lg bg-cream-50 rounded-3xl border-4 border-amber-300 shadow-wood p-5 sm:p-7 relative my-auto flex flex-col items-center text-center">
        
        {/* Nagłówek */}
        <div className="flex items-center justify-between w-full border-b-2 border-amber-200 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl sm:text-3xl">📖</span>
            <div className="text-left">
              <span className="text-[10px] font-black uppercase tracking-wider text-orange-800">
                Nagroda z Koła Fortuny
              </span>
              <h3 className="text-lg sm:text-xl font-black text-amber-950 font-story">
                Śmieszna Opowiastka Liska!
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-stone-200 hover:bg-stone-300 text-stone-700 flex items-center justify-center font-bold text-sm cursor-pointer shadow-sm"
          >
            ✕
          </button>
        </div>

        {/* Emotka lub miniaturka */}
        <div className="w-20 h-20 rounded-3xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-4xl shadow-inner my-2 animate-bounce">
          {story.emoji || '🦊'}
        </div>

        {/* Tytuł opowiastki */}
        <h4 className="text-xl sm:text-2xl font-black text-amber-950 font-story my-2">
          {story.title}
        </h4>

        {/* Treść opowiastki */}
        <div className="w-full p-4 sm:p-5 rounded-2xl bg-amber-50/90 border-2 border-amber-200 text-stone-800 text-sm sm:text-base leading-relaxed font-story font-medium my-3 shadow-inner text-left">
          <p>{story.text}</p>
        </div>

        {/* Odtwarzacz audio */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3 mt-2">
          {isPlaying ? (
            <button
              type="button"
              onClick={handleStop}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-black text-sm font-story shadow-wood flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <span>⏹️ Zatrzymaj lektora</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePlay}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-fox-600 hover:from-orange-600 hover:to-fox-700 text-white font-black text-sm sm:text-base font-story shadow-wood flex items-center justify-center gap-2 border border-amber-300 cursor-pointer transition-all hover:scale-105 active:scale-95"
            >
              <Volume2 className="w-5 h-5" />
              <span>Posłuchaj lektorki 🎧</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-white text-stone-700 hover:bg-amber-100 font-bold text-sm font-story border-2 border-stone-300 shadow-sm cursor-pointer"
          >
            Wróć do nagród 🌿
          </button>
        </div>

      </div>
    </div>
  );
};
