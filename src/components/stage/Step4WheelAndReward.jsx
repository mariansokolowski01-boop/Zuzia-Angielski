import React, { useState, useEffect } from 'react';
import { StarRating } from '../common/StarRating';
import { Sparkles, Trophy, ArrowRight } from '../common/Icons';
import { STICKERS_DATA } from '../../data/stagesData';
import { audioEffects } from '../../services/audioEffects';
import { ColoringModal } from '../common/ColoringModal';
import { FunnyStoryModal } from '../common/FunnyStoryModal';
import { BerryCatcherModal } from '../common/BerryCatcherModal';

// 8 bogatych, różnorodnych nagród na Kole Fortuny
export const WHEEL_PRIZES = [
  {
    id: 'prize_sticker_1',
    type: 'sticker',
    title: 'Złota Naklejka!',
    sub: 'Lisek w czapeczce do Albumu',
    icon: '🦊',
    color: '#F97316',
    sticker: STICKERS_DATA[0]
  },
  {
    id: 'prize_coloring',
    type: 'coloring',
    title: 'Magiczna Kolorowanka!',
    sub: 'Własne studio malowania Liska',
    icon: '🎨',
    color: '#10B981'
  },
  {
    id: 'prize_story_1',
    type: 'story',
    title: 'Śmieszna Opowiastka!',
    sub: 'Lisek uczy Misia skakać na skakance 🐻',
    icon: '📖',
    color: '#3B82F6',
    story: {
      title: 'Jak Lisek uczył Misia skakać na skakance! 🐻🦊',
      emoji: '🐻',
      audio: '/audio/story_skakanka.mp3',
      text: 'Pewnego popołudnia Lisek znalazł na łące długą, żółtą skakankę. Postanowił nauczyć skakać wielkiego, puszystego Misia! Miś wziął głęboki oddech, podskoczył z całej siły, a wtedy... cała polana zatrzęsła się jak galaretka! Z drzew posypały się dojrzałe żołędzie prosto na nos Liska. Lisek zaczął się tak głośno śmiać, że Miś z wrażenia usiadł na miękkim mchu i obaj pękali ze śmiechu aż do wieczora!'
    }
  },
  {
    id: 'prize_minigame_1',
    type: 'minigame',
    title: 'Łapacz Skarbów!',
    sub: 'Mini-gra zręcznościowa z koszykiem',
    icon: '🧺',
    color: '#EC4899'
  },
  {
    id: 'prize_sticker_2',
    type: 'sticker',
    title: 'Piaskowy Lisek!',
    sub: 'Rzadka naklejka z plaży',
    icon: '⭐',
    color: '#F59E0B',
    sticker: STICKERS_DATA[1]
  },
  {
    id: 'prize_coloring_2',
    type: 'coloring',
    title: 'Leśna Kolorowanka!',
    sub: 'Magiczne pędzelki Zuzi',
    icon: '🖌️',
    color: '#8B5CF6'
  },
  {
    id: 'prize_story_2',
    type: 'story',
    title: 'Leśny Żarcik!',
    sub: 'Piknik z latającymi naleśnikami 🥞',
    icon: '🥞',
    color: '#14B8A6',
    story: {
      title: 'Piknik z latającymi naleśnikami! 🥞🦊',
      emoji: '🥞',
      audio: '/audio/story_nalesnik.mp3',
      text: 'Zuzia i Lisek postanowili usmażyć na leśnej polanie pyszne, słodkie naleśniki z jagodami. Lisek chciał zaimponować Zuzi i podrzucił naleśnik wysoko w powietrze na patelni. Nagle... mocny podmuch wiatru porwał naleśnik wprost w koronę drzewa! Wtedy z gałęzi wyjrzała mała wiewiórka, założyła naleśnik na głowę jak ciepły beret i pisnęła: Dziękuję za nową czapkę! Lisek i Zuzia tak się zaśmiali, że ze śmiechu turlali się po trawie!'
    }
  },
  {
    id: 'prize_sticker_3',
    type: 'sticker',
    title: 'Przyjacielska Foka!',
    sub: 'Złota naklejka morska',
    icon: '🦭',
    color: '#EF4444',
    sticker: STICKERS_DATA[3] || STICKERS_DATA[0]
  }
];

export const Step4WheelAndReward = ({
  score,
  stars,
  onAwardSticker,
  onCompleteStep4
}) => {

  // Koło Fortuny stan
  const [hasSpun, setHasSpun] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotationDegrees, setRotationDegrees] = useState(0);
  const [wonPrize, setWonPrize] = useState(null);

  // Modale nagród
  const [showColoring, setShowColoring] = useState(false);
  const [showStory, setShowStory] = useState(false);
  const [showMiniGame, setShowMiniGame] = useState(false);

  useEffect(() => {
    // Odpal radosne konfetti po wejściu do nagrody
    try {
      if (typeof window !== 'undefined' && window.confetti) {
        window.confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 }
        });
      }
    } catch (e) {}
  }, []);

  const handleSpinWheel = () => {
    if (isSpinning) return;

    audioEffects.playPop();
    setIsSpinning(true);

    // Losujemy segment nagrody (od 0 do 7)
    const winningIndex = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const chosenPrize = WHEEL_PRIZES[winningIndex];

    // Dokładne obliczenie kąta zatrzymania w SAMYM ŚRODKU wylosowanego pola
    // Każdy segment ma 45 stopni. Środek segmentu winningIndex to: winningIndex * 45 + 22.5 stopnia.
    // Wskaźnik znajduje się na samej górze koła (godzina 12, kąt 0).
    const segmentAngle = 360 / WHEEL_PRIZES.length; // 45 stopni
    const centerOfSegment = winningIndex * segmentAngle + (segmentAngle / 2);
    const targetAngle = (360 - (centerOfSegment % 360)) % 360;

    // Aby kolejne kręcenia ("dla zabawy") nie kumulowały ułamkowego kąta i zawsze celowały w środek:
    const currentFullSpins = Math.floor(rotationDegrees / 360);
    const targetRotation = (currentFullSpins + 5) * 360 + targetAngle;

    setRotationDegrees(targetRotation);

    // Dźwięk cykania koła
    const tickInterval = setInterval(() => {
      audioEffects.playPop();
    }, 120);

    setTimeout(() => {
      clearInterval(tickInterval);
      setIsSpinning(false);
      setHasSpun(true);
      setWonPrize(chosenPrize);
      audioEffects.playVictory();

      // Jeśli wygrano naklejkę, dodajemy do albumu
      if (chosenPrize.type === 'sticker' && chosenPrize.sticker) {
        onAwardSticker?.(chosenPrize.sticker.id);
      }

      // Konfetti po zatrzymaniu koła
      try {
        if (typeof window !== 'undefined' && window.confetti) {
          window.confetti({ particleCount: 90, spread: 80, origin: { y: 0.5 } });
        }
      } catch (e) {}
    }, 3800);
  };

  // SVG helper: generowanie wycinka koła o kącie 45 stopni
  const renderWheelSvg = () => {
    const size = 280;
    const center = size / 2;
    const radius = 135;
    const count = WHEEL_PRIZES.length;
    const sliceAngle = 360 / count;

    return (
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full select-none">
        <circle cx={center} cy={center} r={radius + 4} fill="#FDE68A" stroke="#F59E0B" strokeWidth="4" />
        
        {WHEEL_PRIZES.map((prize, idx) => {
          const startAngle = idx * sliceAngle;
          const endAngle = (idx + 1) * sliceAngle;
          const midAngle = startAngle + sliceAngle / 2;

          // Współrzędne wycinka koła
          const radStart = ((startAngle - 90) * Math.PI) / 180;
          const radEnd = ((endAngle - 90) * Math.PI) / 180;
          const radMid = ((midAngle - 90) * Math.PI) / 180;

          const x1 = center + radius * Math.cos(radStart);
          const y1 = center + radius * Math.sin(radStart);
          const x2 = center + radius * Math.cos(radEnd);
          const y2 = center + radius * Math.sin(radEnd);

          // Pozycja ikony i tekstu w wycinku
          const iconR = radius * 0.65;
          const ix = center + iconR * Math.cos(radMid);
          const iy = center + iconR * Math.sin(radMid);

          const pathData = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`;

          return (
            <g key={prize.id}>
              {/* Kolorowy wycinek */}
              <path
                d={pathData}
                fill={prize.color}
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              {/* Ikona nagrody */}
              <text
                x={ix}
                y={iy}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="22"
                transform={`rotate(${midAngle}, ${ix}, ${iy})`}
              >
                {prize.icon}
              </text>
            </g>
          );
        })}

        {/* Złoty środek koła */}
        <circle cx={center} cy={center} r="32" fill="#FAF5FF" stroke="#F59E0B" strokeWidth="5" />
        <text
          x={center}
          y={center + 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="24"
        >
          🦊
        </text>
      </svg>
    );
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center">
      
      {/* Nagłówek etapu ukończonego */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-200 to-yellow-200 border border-amber-300 text-amber-950 font-black text-xs sm:text-sm shadow-sm mb-2">
          <Trophy className="w-4 h-4 text-amber-600" />
          <span>Wspaniale, Zuziu! Zaliczyłaś etap!</span>
          <Sparkles className="w-4 h-4 text-amber-600" />
        </div>

        <h2 className="text-3xl sm:text-4xl font-black text-amber-950 font-story">
          Zdobyłaś złote gwiazdki!
        </h2>

        <div className="flex justify-center my-3">
          <StarRating stars={stars} size="xl" animate={true} />
        </div>

        <p className="text-xs sm:text-sm text-stone-600 font-medium">
          Wynik sprawdzianu: <strong>{score} / 5</strong> poprawnych odpowiedzi
        </p>
      </div>

      {/* SEKCJA 1: KOŁO FORTUNY (ZAKRĘĆ PO NAGRODY) */}
      <div className="w-full bg-cream-50 rounded-3xl border-4 border-amber-300 shadow-wood p-5 sm:p-7 flex flex-col items-center text-center mb-6 relative overflow-hidden">
        
        <div className="mb-2">
          <span className="text-xs font-bold text-orange-700 uppercase tracking-wide">
            Magiczna Loteria Liska
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-amber-950 font-story">
            Leśne Koło Fortuny 🎡
          </h3>
          <p className="text-xs sm:text-sm text-stone-600 font-medium max-w-md mx-auto">
            Zakręć kolorowym kołem, by wylosować niespodziankę: kolorowankę, śmieszną opowiastkę, mini-grę lub naklejkę!
          </p>
        </div>

        {/* Wizualizacja Koła Fortuny */}
        <div className="relative my-4 flex items-center justify-center">
          {/* Strzałka wskaźnika u góry koła (godzina 12, wskazuje w dół) */}
          <div className="absolute -top-3 z-30 flex flex-col items-center">
            <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[26px] border-t-amber-600 drop-shadow-lg" />
          </div>

          {/* Obracająca się tarcza koła */}
          <div
            style={{
              transform: `rotate(${rotationDegrees}deg)`,
              transition: isSpinning ? 'transform 3.8s cubic-bezier(0.12, 0.95, 0.15, 1)' : 'none'
            }}
            className="w-64 h-64 sm:w-72 sm:h-72 rounded-full border-4 border-amber-400 shadow-wood relative overflow-hidden flex items-center justify-center bg-white"
          >
            {renderWheelSvg()}
          </div>
        </div>

        {/* Przycisk zakręcenia kołem */}
        {!hasSpun ? (
          <button
            type="button"
            onClick={handleSpinWheel}
            disabled={isSpinning}
            className={`px-8 py-3.5 rounded-2xl font-black text-base sm:text-lg font-story text-white transition-all shadow-wood flex items-center gap-2 border-2 border-amber-300 cursor-pointer ${
              isSpinning
                ? 'bg-amber-400 opacity-70 cursor-not-allowed'
                : 'bg-gradient-to-r from-orange-500 to-fox-600 hover:from-orange-600 hover:to-fox-700 hover:scale-105 active:scale-95 animate-pulse'
            }`}
          >
            <Sparkles className="w-5 h-5 text-yellow-200" />
            <span>{isSpinning ? "Koło się kręci..." : "ZAKRĘĆ KOŁEM! 🎡"}</span>
          </button>
        ) : wonPrize ? (
          /* Odsłonięta wylosowana nagroda */
          <div className="w-full max-w-md bg-gradient-to-b from-amber-100 to-orange-50 rounded-2xl border-3 border-amber-400 p-4 sm:p-5 mt-2 flex flex-col items-center shadow-md animate-fade-in">
            <span className="text-xs font-black text-orange-800 uppercase tracking-wider mb-1">
              🎉 Hurra Zuziu! Twoja nagroda:
            </span>

            <div className="text-4xl my-1">{wonPrize.icon}</div>
            
            <h4 className="text-xl sm:text-2xl font-black text-amber-950 font-story">
              {wonPrize.title}
            </h4>
            <p className="text-xs sm:text-sm text-stone-700 font-medium mt-0.5 mb-3">
              {wonPrize.sub}
            </p>

            {/* Dedykowany przycisk zależny od typu nagrody */}
            {wonPrize.type === 'coloring' && (
              <button
                type="button"
                onClick={() => setShowColoring(true)}
                className="px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm font-story shadow-leaf flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95 transition-all"
              >
                <span>🎨 Otwórz Kolorowankę Zuzi!</span>
              </button>
            )}

            {wonPrize.type === 'story' && (
              <button
                type="button"
                onClick={() => setShowStory(true)}
                className="px-6 py-2.5 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white font-black text-sm font-story shadow-wood flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95 transition-all"
              >
                <span>📖 Posłuchaj Śmiesznej Opowiastki!</span>
              </button>
            )}

            {wonPrize.type === 'minigame' && (
              <button
                type="button"
                onClick={() => setShowMiniGame(true)}
                className="px-6 py-2.5 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-black text-sm font-story shadow-wood flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95 transition-all"
              >
                <span>🧺 Zagraj w Łapacza Skarbów!</span>
              </button>
            )}

            {wonPrize.type === 'sticker' && (
              <div className="flex flex-col items-center">
                {wonPrize.sticker && (
                  <div className="w-40 h-28 rounded-xl overflow-hidden border-2 border-white shadow-md my-1.5">
                    <img
                      src={wonPrize.sticker.image}
                      alt={wonPrize.sticker.title}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                )}
                <span className="text-[11px] font-bold text-emerald-800 bg-white px-3 py-1 rounded-full border border-emerald-300 shadow-sm mt-1">
                  ✓ Dodano do Twojego Albumu Naklejek!
                </span>
              </div>
            )}

            {/* Opcja zakręcenia jeszcze raz */}
            <button
              type="button"
              onClick={handleSpinWheel}
              disabled={isSpinning}
              className="mt-3 text-xs text-orange-700 hover:text-orange-900 font-bold underline cursor-pointer"
            >
              🎡 Zakręć jeszcze raz dla zabawy!
            </button>
          </div>
        ) : null}

      </div>

      {/* Przejście do kroku 5: Zakończenie etapu z rozdziałem bajki */}
      <div className="w-full flex flex-col items-center gap-2.5">
        {hasSpun ? (
          <button
            type="button"
            onClick={() => {
              audioEffects.playStar();
              onCompleteStep4();
            }}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-emerald-600 to-forest-700 hover:from-emerald-700 hover:to-forest-800 text-white font-black text-base sm:text-lg font-story rounded-2xl shadow-leaf flex items-center justify-center gap-2 border-2 border-emerald-300 cursor-pointer hover:scale-105 active:scale-95 transition-all"
          >
            <span>Zakończenie etapu: Przeczytaj Rozdział Bajki 📖</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <>
            <p className="text-xs sm:text-sm text-amber-950 font-bold text-center bg-amber-100/90 px-4 py-2 rounded-xl border border-amber-300">
              🎡 Najpierw zakręć Kołem Fortuny po nagrodę, a potem przeczytaj zakończenie etapu!
            </p>
            <button
              type="button"
              onClick={() => {
                audioEffects.playPop();
                onCompleteStep4();
              }}
              className="text-xs text-stone-500 hover:text-amber-900 font-bold underline cursor-pointer"
            >
              Przejdź od razu do rozdziału bajki →
            </button>
          </>
        )}
      </div>

      {/* Modale wygranych atrakcji */}
      <ColoringModal
        isOpen={showColoring}
        onClose={() => setShowColoring(false)}
        title="Magiczna Kolorowanka Liska Zuzi"
      />

      <FunnyStoryModal
        isOpen={showStory}
        onClose={() => setShowStory(false)}
        story={wonPrize?.story}
      />

      <BerryCatcherModal
        isOpen={showMiniGame}
        onClose={() => setShowMiniGame(false)}
      />

    </div>
  );
};
