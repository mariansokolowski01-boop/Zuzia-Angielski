import React, { useState, useRef } from 'react';
import { audioEffects } from '../../services/audioEffects';
import { Sparkles, RotateCcw } from './Icons';

const PALETTE = [
  { name: 'Rudy Lisek', hex: '#F97316' },
  { name: 'Ciepły Żółty', hex: '#FBBF24' },
  { name: 'Leśna Zieleń', hex: '#22C55E' },
  { name: 'Jasna Mięta', hex: '#6EE7B7' },
  { name: 'Błękitne Niebo', hex: '#38BDF8' },
  { name: 'Jagodowy Róż', hex: '#EC4899' },
  { name: 'Fioletowy Kwiatek', hex: '#A855F7' },
  { name: 'Kora Drzewa', hex: '#92400E' },
  { name: 'Czysty Biały', hex: '#FFFFFF' }
];

export const ColoringModal = ({ isOpen, onClose, title = "Magiczna Kolorowanka Zuzi" }) => {
  const [selectedColor, setSelectedColor] = useState(PALETTE[0].hex);
  const [fillColors, setFillColors] = useState({});
  const svgRef = useRef(null);

  if (!isOpen) return null;

  const handleFill = (partId) => {
    audioEffects.playPop();
    setFillColors(prev => ({
      ...prev,
      [partId]: selectedColor
    }));
  };

  const handleReset = () => {
    audioEffects.playPop();
    setFillColors({});
  };

  const getColor = (partId, defaultColor = '#FFFFFF') => {
    return fillColors[partId] || defaultColor;
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-4xl bg-cream-50 rounded-3xl border-4 border-amber-300 shadow-wood p-5 sm:p-7 relative my-auto flex flex-col items-center">
        
        {/* Nagłówek */}
        <div className="flex items-center justify-between w-full border-b-2 border-amber-200 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl sm:text-3xl">🎨</span>
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-amber-950 font-story">
                {title}
              </h3>
              <p className="text-xs text-stone-600 font-medium">
                Dotknij wybranego koloru z palety, a potem kliknij w część obrazka!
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

        {/* Paleta kolorów - powiększone, wygodne przyciski */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4 flex-wrap bg-white/80 p-3 rounded-2xl border border-amber-200 shadow-inner">
          {PALETTE.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                audioEffects.playPop();
                setSelectedColor(c.hex);
              }}
              title={c.name}
              style={{ backgroundColor: c.hex }}
              className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full border-3 shadow-md transition-all cursor-pointer ${
                selectedColor === c.hex
                  ? 'scale-120 border-stone-900 ring-4 ring-amber-300'
                  : 'border-stone-300 hover:scale-105'
              }`}
            />
          ))}
        </div>

        {/* Duża plansza kolorowanki (przeskalowana do znacznie większego rozmiaru) */}
        <div className="w-full max-w-2xl bg-white rounded-3xl border-4 border-amber-300 shadow-md p-4 sm:p-6 flex items-center justify-center min-h-[380px] sm:min-h-[460px]">
          <svg
            ref={svgRef}
            viewBox="0 0 300 300"
            className="w-full h-auto max-h-[450px] select-none"
          >
            {/* Tło niebo/ziemia */}
            <rect
              x="10" y="10" width="280" height="280" rx="20"
              fill={getColor('bg', '#F8FAFC')}
              stroke="#D1D5DB" strokeWidth="2"
              onClick={() => handleFill('bg')}
              className="cursor-pointer hover:opacity-90"
            />
            {/* Wzgórze trawy */}
            <path
              d="M 10 240 Q 150 200 290 240 L 290 290 L 10 290 Z"
              fill={getColor('grass', '#DCFCE7')}
              stroke="#15803D" strokeWidth="3"
              onClick={() => handleFill('grass')}
              className="cursor-pointer hover:opacity-90"
            />
            {/* Słoneczko */}
            <circle
              cx="55" cy="55" r="25"
              fill={getColor('sun', '#FEF08A')}
              stroke="#CA8A04" strokeWidth="3"
              onClick={() => handleFill('sun')}
              className="cursor-pointer hover:opacity-90"
            />
            {/* Promyki słońca */}
            <line x1="55" y1="20" x2="55" y2="10" stroke="#CA8A04" strokeWidth="3" strokeLinecap="round" />
            <line x1="55" y1="90" x2="55" y2="100" stroke="#CA8A04" strokeWidth="3" strokeLinecap="round" />
            <line x1="20" y1="55" x2="10" y2="55" stroke="#CA8A04" strokeWidth="3" strokeLinecap="round" />
            <line x1="90" y1="55" x2="100" y2="55" stroke="#CA8A04" strokeWidth="3" strokeLinecap="round" />

            {/* Ogon liska */}
            <path
              d="M 180 220 Q 250 220 260 170 Q 260 130 220 160 Q 200 180 180 200 Z"
              fill={getColor('tail', '#FFFFFF')}
              stroke="#1F2937" strokeWidth="3"
              onClick={() => handleFill('tail')}
              className="cursor-pointer hover:opacity-90"
            />
            {/* Czubek ogona */}
            <path
              d="M 235 145 Q 260 130 260 170 Q 240 160 235 145 Z"
              fill={getColor('tail_tip', '#FFFFFF')}
              stroke="#1F2937" strokeWidth="2.5"
              onClick={() => handleFill('tail_tip')}
              className="cursor-pointer hover:opacity-90"
            />

            {/* Ciało liska */}
            <ellipse
              cx="150" cy="210" rx="40" ry="45"
              fill={getColor('body', '#FFFFFF')}
              stroke="#1F2937" strokeWidth="3.5"
              onClick={() => handleFill('body')}
              className="cursor-pointer hover:opacity-90"
            />
            {/* Brzuszek */}
            <ellipse
              cx="150" cy="220" rx="22" ry="25"
              fill={getColor('belly', '#FFFFFF')}
              stroke="#1F2937" strokeWidth="2"
              onClick={() => handleFill('belly')}
              className="cursor-pointer hover:opacity-90"
            />

            {/* Głowa liska */}
            <polygon
              points="110,130 190,130 150,185"
              fill={getColor('head', '#FFFFFF')}
              stroke="#1F2937" strokeWidth="3.5"
              strokeLinejoin="round"
              onClick={() => handleFill('head')}
              className="cursor-pointer hover:opacity-90"
            />

            {/* Lewe ucho */}
            <polygon
              points="115,130 100,75 140,115"
              fill={getColor('ear_l', '#FFFFFF')}
              stroke="#1F2937" strokeWidth="3"
              strokeLinejoin="round"
              onClick={() => handleFill('ear_l')}
              className="cursor-pointer hover:opacity-90"
            />
            {/* Środek lewego ucha */}
            <polygon
              points="115,120 108,88 130,110"
              fill={getColor('ear_in_l', '#FFFFFF')}
              stroke="#1F2937" strokeWidth="1.5"
              onClick={() => handleFill('ear_in_l')}
              className="cursor-pointer hover:opacity-90"
            />

            {/* Prawe ucho */}
            <polygon
              points="185,130 200,75 160,115"
              fill={getColor('ear_r', '#FFFFFF')}
              stroke="#1F2937" strokeWidth="3"
              strokeLinejoin="round"
              onClick={() => handleFill('ear_r')}
              className="cursor-pointer hover:opacity-90"
            />
            {/* Środek prawego ucha */}
            <polygon
              points="185,120 192,88 170,110"
              fill={getColor('ear_in_r', '#FFFFFF')}
              stroke="#1F2937" strokeWidth="1.5"
              onClick={() => handleFill('ear_in_r')}
              className="cursor-pointer hover:opacity-90"
            />

            {/* Zielony szalik Liska */}
            <path
              d="M 125 170 Q 150 185 175 170 Q 185 185 170 195 Q 150 195 130 195 Q 115 185 125 170 Z"
              fill={getColor('scarf', '#FFFFFF')}
              stroke="#1F2937" strokeWidth="3"
              onClick={() => handleFill('scarf')}
              className="cursor-pointer hover:opacity-90"
            />
            {/* Frędzel szalika */}
            <path
              d="M 160 192 L 175 235 L 155 235 Z"
              fill={getColor('scarf_tail', '#FFFFFF')}
              stroke="#1F2937" strokeWidth="2.5"
              onClick={() => handleFill('scarf_tail')}
              className="cursor-pointer hover:opacity-90"
            />

            {/* Oczka Liska */}
            <circle cx="135" cy="145" r="4.5" fill="#1F2937" />
            <circle cx="133" cy="143" r="1.5" fill="#FFFFFF" />
            <circle cx="165" cy="145" r="4.5" fill="#1F2937" />
            <circle cx="163" cy="143" r="1.5" fill="#FFFFFF" />

            {/* Nosek */}
            <ellipse cx="150" cy="180" rx="5" ry="3.5" fill="#1F2937" />

            {/* Kwiatek obok liska */}
            <circle cx="75" cy="245" r="6" fill={getColor('flower_mid', '#FEF08A')} stroke="#1F2937" strokeWidth="1.5" onClick={() => handleFill('flower_mid')} className="cursor-pointer" />
            <circle cx="75" cy="235" r="5" fill={getColor('flower_p1', '#F472B6')} stroke="#1F2937" strokeWidth="1.5" onClick={() => handleFill('flower_p1')} className="cursor-pointer" />
            <circle cx="85" cy="245" r="5" fill={getColor('flower_p2', '#F472B6')} stroke="#1F2937" strokeWidth="1.5" onClick={() => handleFill('flower_p2')} className="cursor-pointer" />
            <circle cx="75" cy="255" r="5" fill={getColor('flower_p3', '#F472B6')} stroke="#1F2937" strokeWidth="1.5" onClick={() => handleFill('flower_p3')} className="cursor-pointer" />
            <circle cx="65" cy="245" r="5" fill={getColor('flower_p4', '#F472B6')} stroke="#1F2937" strokeWidth="1.5" onClick={() => handleFill('flower_p4')} className="cursor-pointer" />
          </svg>
        </div>

        {/* Przyciski pod kolorowanką */}
        <div className="flex items-center justify-between gap-3 w-full mt-4">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs sm:text-sm font-story border border-stone-300 flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Wyczyść kolory</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEffects.playVictory();
              alert("Brawo Zuziu! Twój rysunek liska jest przepiękny! 🦊🎨");
              onClose();
            }}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-forest-600 hover:from-emerald-600 hover:to-forest-700 text-white font-black text-xs sm:text-sm font-story border-2 border-emerald-400 shadow-leaf flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-yellow-200" />
            <span>Zapisz w pamięci i wróć! ✨</span>
          </button>
        </div>

      </div>
    </div>
  );
};
