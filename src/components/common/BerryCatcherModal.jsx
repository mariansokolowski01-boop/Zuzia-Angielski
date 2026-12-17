import React, { useState, useEffect, useRef } from 'react';
import { audioEffects } from '../../services/audioEffects';
import { Sparkles, Trophy, RotateCcw } from './Icons';

const ITEMS_POOL = [
  { emoji: '🍓', points: 1, name: 'Jagódka' },
  { emoji: '🍎', points: 1, name: 'Jabłuszko' },
  { emoji: '⭐', points: 2, name: 'Złota Gwiazdka' },
  { emoji: '🫐', points: 1, name: 'Borówka' },
  { emoji: '🍄', points: 1, name: 'Grzybek' }
];

export const BerryCatcherModal = ({ isOpen, onClose }) => {
  const [basketX, setBasketX] = useState(50); // w procentach 0..100
  const [score, setScore] = useState(0);
  const [fallingItems, setFallingItems] = useState([]);
  const [isWon, setIsWon] = useState(false);
  const gameAreaRef = useRef(null);

  // Reset gry po otwarciu
  useEffect(() => {
    if (isOpen) {
      setScore(0);
      setIsWon(false);
      setBasketX(50);
      setFallingItems([]);
    }
  }, [isOpen]);

  // Pętla gry: opadanie elementów
  useEffect(() => {
    if (!isOpen || isWon) return;

    // Generowanie nowego przedmiotu co 1.1s
    const spawnInterval = setInterval(() => {
      setFallingItems(prev => {
        if (prev.length >= 4) return prev;
        const randomItem = ITEMS_POOL[Math.floor(Math.random() * ITEMS_POOL.length)];
        const newItem = {
          id: Math.random(),
          x: Math.floor(Math.random() * 80) + 10, // 10% .. 90%
          y: 0,
          ...randomItem
        };
        return [...prev, newItem];
      });
    }, 1100);

    // Krok animacji opadania
    const fallInterval = setInterval(() => {
      setFallingItems(prev => {
        const next = [];
        for (const item of prev) {
          const nextY = item.y + 4.5; // prędkość opadania

          // Sprawdzenie kolizji z koszykiem (koszyk jest na dole y ~ 85..95%)
          if (nextY >= 82 && nextY <= 95 && Math.abs(item.x - basketX) < 18) {
            // Złapane!
            audioEffects.playPop();
            setScore(s => {
              const newScore = s + item.points;
              if (newScore >= 8 && !isWon) {
                setIsWon(true);
                audioEffects.playVictory();
                try {
                  if (typeof window !== 'undefined' && window.confetti) {
                    window.confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
                  }
                } catch (e) {}
              }
              return newScore;
            });
            continue; // przedmiot znika (złapany)
          }

          if (nextY < 100) {
            next.push({ ...item, y: nextY });
          }
        }
        return next;
      });
    }, 60);

    return () => {
      clearInterval(spawnInterval);
      clearInterval(fallInterval);
    };
  }, [isOpen, isWon, basketX]);

  if (!isOpen) return null;

  const moveLeft = () => setBasketX(x => Math.max(12, x - 18));
  const moveRight = () => setBasketX(x => Math.min(88, x + 18));

  const handleAreaClick = (e) => {
    if (!gameAreaRef.current) return;
    const rect = gameAreaRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentX = (clickX / rect.width) * 100;
    setBasketX(Math.max(12, Math.min(88, percentX)));
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-lg bg-cream-50 rounded-3xl border-4 border-amber-300 shadow-wood p-5 sm:p-7 relative my-auto flex flex-col items-center">
        
        {/* Nagłówek mini-gry */}
        <div className="flex items-center justify-between w-full border-b-2 border-amber-200 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl sm:text-3xl">🧺</span>
            <div>
              <h3 className="text-lg sm:text-xl font-black text-amber-950 font-story">
                Łapacz Leśnych Skarbów Liska!
              </h3>
              <p className="text-xs text-stone-600 font-medium">
                Złap 8 skarbów do koszyczka, by wygrać!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-stone-200 hover:bg-stone-300 text-stone-700 flex items-center justify-center font-bold text-sm cursor-pointer shadow-sm"
          >
            ✕
          </button>
        </div>

        {/* Pasek punktów */}
        <div className="flex items-center justify-between w-full px-3 py-2 bg-amber-100/80 rounded-2xl border border-amber-300 mb-3 font-story">
          <span className="text-xs sm:text-sm font-bold text-amber-900">
            Zebrane skarby:
          </span>
          <span className="text-base sm:text-lg font-black text-orange-900 flex items-center gap-1">
            <span>🧺</span>
            <span>{score} / 8</span>
          </span>
        </div>

        {/* Plansza gry */}
        <div
          ref={gameAreaRef}
          onClick={handleAreaClick}
          className="relative w-full h-72 sm:h-80 rounded-2xl border-3 border-amber-300 overflow-hidden shadow-inner bg-gradient-to-b from-sky-100 via-amber-50 to-emerald-100 cursor-crosshair select-none"
        >
          {/* Chmurki i drzewa w tle */}
          <div className="absolute top-4 left-6 text-2xl opacity-60 pointer-events-none">☁️</div>
          <div className="absolute top-8 right-8 text-2xl opacity-60 pointer-events-none">☁️</div>
          <div className="absolute bottom-1 left-2 text-3xl opacity-50 pointer-events-none">🌲</div>
          <div className="absolute bottom-1 right-2 text-3xl opacity-50 pointer-events-none">🌳</div>

          {/* Spadające przedmioty */}
          {fallingItems.map((item) => (
            <div
              key={item.id}
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                transform: 'translate(-50%, -50%)'
              }}
              className="absolute text-3xl sm:text-4xl transition-all duration-75 pointer-events-none filter drop-shadow"
            >
              {item.emoji}
            </div>
          ))}

          {/* Koszyczek z Liskiem sterowany przez gracza */}
          <div
            style={{
              left: `${basketX}%`,
              bottom: '12px',
              transform: 'translateX(-50%)'
            }}
            className="absolute flex flex-col items-center pointer-events-none transition-all duration-100"
          >
            <span className="text-3xl animate-bounce">🦊</span>
            <div className="px-4 py-1 rounded-2xl bg-amber-700 text-white font-black text-xs border-2 border-amber-900 shadow-md">
              🧺 Koszyk
            </div>
          </div>

          {/* Ekran wygranej nałożony na planszę */}
          {isWon && (
            <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center z-20 animate-fade-in">
              <span className="text-5xl mb-2 animate-bounce">🏆</span>
              <h4 className="text-2xl font-black text-yellow-300 font-story drop-shadow">
                Wspaniale Zuziu!
              </h4>
              <p className="text-xs sm:text-sm text-white font-bold my-1">
                Zebrałaś wszystkie leśne smakołyki do koszyka!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-fox-600 text-white font-black text-sm font-story border-2 border-white shadow-wood cursor-pointer hover:scale-105 active:scale-95 transition-all"
              >
                Odbierz nagrodę! ✨
              </button>
            </div>
          )}
        </div>

        {/* Przyciski sterowania dla dzieci */}
        <div className="flex items-center justify-between w-full gap-3 mt-3">
          <button
            type="button"
            onClick={moveLeft}
            className="flex-1 py-3 bg-amber-200 hover:bg-amber-300 active:scale-95 text-amber-950 font-black text-base rounded-2xl border-2 border-amber-400 shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <span>⬅️</span>
            <span>W lewo</span>
          </button>

          <button
            type="button"
            onClick={moveRight}
            className="flex-1 py-3 bg-amber-200 hover:bg-amber-300 active:scale-95 text-amber-950 font-black text-base rounded-2xl border-2 border-amber-400 shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <span>W prawo</span>
            <span>➡️</span>
          </button>
        </div>

      </div>
    </div>
  );
};
