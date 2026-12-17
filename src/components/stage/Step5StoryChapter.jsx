import React, { useState, useEffect } from 'react';
import { AudioButton } from '../common/AudioButton';
import { BookOpen, ArrowLeft, Volume2, Sparkles } from '../common/Icons';
import { audioEffects } from '../../services/audioEffects';
import { speechService } from '../../services/speechService';

export const Step5StoryChapter = ({
  stage,
  isNextStageWaitingTomorrow = false,
  onBackToStep4,
  onGoToMap,
  onOpenBook,
  onOpenAlbum
}) => {
  const chapter = stage.storyChapter;
  const [isReadingChapter, setIsReadingChapter] = useState(false);

  useEffect(() => {
    return () => {
      speechService.stop();
    };
  }, [stage.id]);

  const handleToggleReadChapter = async () => {
    audioEffects.playPop();
    if (isReadingChapter) {
      speechService.stop();
      setIsReadingChapter(false);
      return;
    }

    setIsReadingChapter(true);
    try {
      await speechService.speakMixedStory(chapter.textParts);
    } finally {
      setIsReadingChapter(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center">
      {/* Pasek nawigacji kroku 5 */}
      <div className="flex items-center justify-between w-full mb-3 px-1">
        <button
          type="button"
          onClick={() => {
            speechService.stop();
            audioEffects.playPop();
            onBackToStep4();
          }}
          className="text-xs font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-xl border border-amber-300 flex items-center gap-1 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Wróć do Koła Fortuny</span>
        </button>

        <span className="text-xs font-black text-emerald-950 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
          Krok 5: Zakończenie etapu 📖
        </span>
      </div>

      {/* Główna karta rozdziału bajki */}
      <div className="w-full bg-cream-50 rounded-3xl border-4 border-amber-300 shadow-wood p-5 sm:p-7 relative overflow-hidden mb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 border-b-2 border-amber-200 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-orange-600 shrink-0" />
            <div>
              <span className="inline-block text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-black border border-emerald-300 mb-1">
                Nowa strona bajki odblokowana! ✨
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-amber-950 font-story">
                {chapter.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleReadChapter}
            className={`inline-flex items-center justify-center font-bold font-story rounded-2xl px-4 py-2.5 text-xs sm:text-sm gap-2 transition-all cursor-pointer shrink-0 border ${
              isReadingChapter
                ? 'bg-red-100 hover:bg-red-200 text-red-900 border-red-300'
                : 'bg-gradient-to-b from-orange-400 to-fox-600 text-white shadow-wood hover:from-orange-500 hover:to-fox-700 border-amber-300'
            }`}
          >
            <Volume2 className={`w-4 h-4 ${isReadingChapter ? 'animate-bounce' : ''}`} />
            <span>{isReadingChapter ? '⏹️ Zatrzymaj czytanie' : 'Posłuchaj całego rozdziału 🎧'}</span>
          </button>
        </div>

        {/* Ilustracja rozdziału */}
        <div className="rounded-2xl overflow-hidden border-2 border-amber-200 mb-4 h-52 sm:h-72 shadow-sm bg-amber-100">
          <img
            src={chapter.illustration}
            alt={chapter.title}
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* Treść bajki z angielskimi słówkami zamiast polskich */}
        <div className="p-4 sm:p-6 rounded-2xl bg-amber-50/90 border-2 border-amber-200 text-stone-800 text-base sm:text-lg leading-relaxed font-story space-y-3">
          <p>
            {chapter.textParts.map((part, index) => {
              if (part.type === 'text') {
                return <span key={index}>{part.content}</span>;
              }

              if (part.type === 'word') {
                return (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 mx-1 px-2.5 py-0.5 rounded-xl bg-orange-100 border border-orange-300 text-orange-950 font-extrabold hover:bg-orange-200 transition-all cursor-pointer group shadow-sm align-middle select-none"
                    onClick={() => {
                      audioEffects.playPop();
                      speechService.speakEnglish(part.english, part.audioFile);
                    }}
                  >
                    <span>{part.english}</span>
                    <AudioButton
                      text={part.english}
                      audioUrl={part.audioFile}
                      lang="en"
                      size="sm"
                      variant="subtle"
                      className="p-0 text-orange-700 group-hover:text-orange-900"
                    />
                  </span>
                );
              }

              return null;
            })}
          </p>
        </div>

        <p className="text-xs text-amber-800/80 text-center mt-3 font-medium">
          💡 Przeczytaj bajkę z angielskimi słówkami i klikaj w pomarańczowe kafelki, żeby usłyszeć wymowę!
        </p>
      </div>

      {/* Informacja o dziennym limicie jednego etapu */}
      {isNextStageWaitingTomorrow && stage.id < 7 && (
        <div className="w-full bg-gradient-to-r from-indigo-50 via-amber-50 to-orange-50 rounded-2xl border-2 border-amber-300 p-4 mb-5 flex items-center gap-3 shadow-sm">
          <span className="text-3xl shrink-0">🌙</span>
          <div className="text-left">
            <h4 className="text-sm sm:text-base font-black text-amber-950 font-story">
              Dzisiejsza przygoda z Liskiem zakończona!
            </h4>
            <p className="text-xs sm:text-sm text-stone-700 font-medium">
              Poznajemy <strong>jeden nowy etap dziennie</strong>, żeby wszystkie angielskie słówka dobrze zostały w głowie. <strong>Etap {stage.id + 1}</strong> odblokuje się automatycznie jutro! ☀️
            </p>
          </div>
        </div>
      )}

      {/* Dolne przyciski nawigacji */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
        <button
          type="button"
          onClick={() => {
            speechService.stop();
            audioEffects.playPop();
            onOpenAlbum();
          }}
          className="w-full sm:w-auto px-5 py-3.5 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-amber-950 font-black text-xs sm:text-sm font-story rounded-2xl border-2 border-amber-300 shadow-wood flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Album Naklejek 🎨</span>
        </button>

        <button
          type="button"
          onClick={() => {
            speechService.stop();
            audioEffects.playPop();
            onOpenBook();
          }}
          className="w-full sm:w-auto px-5 py-3.5 bg-white hover:bg-amber-100 text-amber-950 font-black text-xs sm:text-sm font-story rounded-2xl border-2 border-amber-300 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <BookOpen className="w-4 h-4 text-orange-600" />
          <span>Cała Książeczka 📖</span>
        </button>

        <button
          type="button"
          onClick={() => {
            speechService.stop();
            audioEffects.playStar();
            onGoToMap();
          }}
          className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-emerald-600 to-forest-700 hover:from-emerald-700 hover:to-forest-800 text-white font-black text-sm sm:text-base font-story rounded-2xl shadow-leaf flex items-center justify-center gap-2 border-2 border-emerald-300 cursor-pointer hover:scale-102 active:scale-95 transition-all"
        >
          <Sparkles className="w-4 h-4 text-yellow-200" />
          <span>{stage.id < 7 ? 'Zakończ etap i wróć na Szlak 🌲 ➜' : 'Zakończ przygodę! 🏆'}</span>
        </button>
      </div>
    </div>
  );
};
