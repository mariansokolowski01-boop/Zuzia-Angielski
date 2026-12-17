import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Check, ArrowRight, Sparkles, FoxIcon, ArrowLeft } from '../common/Icons';
import { AudioButton } from '../common/AudioButton';
import { audioEffects } from '../../services/audioEffects';
import { speechService } from '../../services/speechService';
import { getRandomPraise, getRandomQuizListeningPraise } from '../../data/praisesData';

// Funkcja dopasowująca wymowę dziecka z tolerancją
export const checkPronunciationMatch = (spoken, target) => {
  if (!spoken || !target) return false;
  const cleanSpoken = spoken.toLowerCase().trim().replace(/[^a-z]/g, '');
  const cleanTarget = target.toLowerCase().trim().replace(/[^a-z]/g, '');

  if (cleanSpoken === cleanTarget) return true;
  if (cleanSpoken.includes(cleanTarget) || cleanTarget.includes(cleanSpoken)) return true;

  let matches = 0;
  const minLen = Math.min(cleanSpoken.length, cleanTarget.length);
  const maxLen = Math.max(cleanSpoken.length, cleanTarget.length);
  if (Math.abs(cleanSpoken.length - cleanTarget.length) > 2) return false;

  for (let i = 0; i < minLen; i++) {
    if (cleanSpoken[i] === cleanTarget[i]) matches++;
  }
  return (matches / maxLen) >= 0.6;
};

export const Step3Quiz = ({ stage, onCompleteStep3, onBackToStep2 }) => {
  const words = stage.words;

  // Tryb sprawdzianu: domyślnie 'speaking' (odpytywanie bez obrazków) | opcjonalnie 'listening' (wybór ze słuchu)
  const [quizMode, setQuizMode] = useState('speaking');

  // Stan pytań
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const targetWord = words[currentQIndex];

  // Stan trybu słuchowego (listening)
  const [selectedWordId, setSelectedWordId] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [listeningScore, setListeningScore] = useState(0);
  const [options, setOptions] = useState([]);
  const [listeningPraiseText, setListeningPraiseText] = useState('');

  // Stan trybu mówionego (speaking / odpytywanie)
  const [speakingScore, setSpeakingScore] = useState(0);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [speechFeedback, setSpeechFeedback] = useState(null); // 'success' | 'retry' | null
  const [recognizedText, setRecognizedText] = useState('');
  const [countdown, setCountdown] = useState(5);
  const [speakingPraiseText, setSpeakingPraiseText] = useState('');

  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  // Zmiana trybu
  const switchMode = (newMode) => {
    stopMic();
    speechService.stop();
    setQuizMode(newMode);
    setCurrentQIndex(0);
    setIsAnswered(false);
    setSelectedWordId(null);
    setSpeechFeedback(null);
    setRecognizedText('');
  };

  // --- LOGIKA MIKROFONU ---
  const stopMic = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setIsListeningMic(false);
  };

  const startMic = () => {
    stopMic();
    setSpeechFeedback(null);
    setRecognizedText('');
    setCountdown(5);

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechFeedback('unsupported');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setIsListeningMic(true);
        audioEffects.playPop();

        let timeLeft = 5;
        countdownIntervalRef.current = setInterval(() => {
          timeLeft -= 1;
          setCountdown(timeLeft);
          if (timeLeft <= 0) {
            clearInterval(countdownIntervalRef.current);
          }
        }, 1000);

        timerRef.current = setTimeout(() => {
          stopMic();
        }, 5000);
      };

      recognition.onresult = (event) => {
        stopMic();
        const transcript = event.results[0][0].transcript;
        setRecognizedText(transcript);

        const isMatch = checkPronunciationMatch(transcript, targetWord.english);

        if (isMatch) {
          const praise = getRandomPraise();
          setSpeakingPraiseText(praise.text);
          setSpeechFeedback('success');
          audioEffects.playCorrect();
          setSpeakingScore(prev => prev + 1);
          speechService.speakPolish(praise.text, praise.audio);
        } else {
          setSpeechFeedback('retry');
          audioEffects.playGentleOops();
        }
      };

      recognition.onerror = () => {
        stopMic();
        setSpeechFeedback('retry');
      };

      recognition.onend = () => {
        setIsListeningMic(false);
      };

      recognition.start();
    } catch (e) {
      setIsListeningMic(false);
      setSpeechFeedback('retry');
    }
  };

  // --- EFEKT PRZY ZMIANIE PYTANIA ---
  useEffect(() => {
    if (!targetWord) return;

    stopMic();
    setIsAnswered(false);
    setSelectedWordId(null);
    setSpeechFeedback(null);
    setRecognizedText('');

    if (quizMode === 'listening') {
      // 1. Tryb słuchowy: przygotuj 4 kafelki i odtwórz angielskie słówko
      const otherWords = words.filter(w => w.id !== targetWord.id);
      const shuffledOthers = [...otherWords].sort(() => 0.5 - Math.random()).slice(0, 3);
      const roundOptions = [targetWord, ...shuffledOthers].sort(() => 0.5 - Math.random());
      setOptions(roundOptions);

      const timer = setTimeout(() => {
        speechService.speakEnglish(targetWord.english, targetWord.audioFile);
      }, 350);
      return () => clearTimeout(timer);

    } else if (quizMode === 'speaking') {
      // 2. Tryb odpytywania (mówiony): lektor pyta po polsku "Zuziu, powiedz po angielsku: [słowo]"
      const questionAudio = `/audio/questions/q_${targetWord.id}.mp3`;
      const questionText = `Zuziu, jak powiesz po angielsku: ${targetWord.polish}?`;

      const timer = setTimeout(async () => {
        await speechService.speakPolish(questionText, questionAudio);
        // Automatycznie włącz mikrofon po zadaniu pytania przez lektora
        setTimeout(() => {
          startMic();
        }, 200);
      }, 350);

      return () => {
        clearTimeout(timer);
        stopMic();
        speechService.stop();
      };
    }
  }, [currentQIndex, quizMode]);

  // Wybór kafelka w trybie słuchowym
  const handleSelectOption = (option) => {
    if (isAnswered) return;

    setSelectedWordId(option.id);
    setIsAnswered(true);

    const isCorrect = option.id === targetWord.id;

    if (isCorrect) {
      audioEffects.playCorrect();
      setListeningScore(prev => prev + 1);
      // Dedykowana pochwała słuchowa (nie mówi o wymowie!)
      const praise = getRandomQuizListeningPraise();
      setListeningPraiseText(praise.text);
      speechService.speakPolish(praise.text, praise.audio);
    } else {
      audioEffects.playGentleOops();
    }
  };

  // Przejście do następnego pytania lub zakończenie
  const handleNextQuestion = () => {
    audioEffects.playPop();

    if (currentQIndex < words.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
    } else {
      // Zakończenie sprawdzianu: wylicz gwiazdki
      const effectiveScore = quizMode === 'speaking' ? speakingScore : listeningScore;
      let stars = 1;
      if (effectiveScore >= 4) stars = 3;
      else if (effectiveScore >= 3) stars = 2;
      else stars = 1;

      audioEffects.playVictory();
      onCompleteStep3(effectiveScore, stars);
    }
  };

  const currentScore = quizMode === 'speaking' ? speakingScore : listeningScore;

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center">
      
      {/* Pasek nawigacyjny i wybór trybu sprawdzianu */}
      <div className="flex items-center justify-between w-full mb-3 px-1">
        <button
          type="button"
          onClick={() => {
            stopMic();
            speechService.stop();
            onBackToStep2();
          }}
          className="text-xs font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-xl border border-amber-300 transition-all flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Wróć do par</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-amber-950 bg-amber-100 px-3 py-1 rounded-full border border-amber-300">
            Pytanie {currentQIndex + 1} z {words.length}
          </span>
          <span className="text-xs font-black text-emerald-900 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-300">
            Punkty: {currentScore}
          </span>
        </div>
      </div>

      {/* Przełącznik trybów sprawdzianu: 👂 Ze słuchu vs 🎤 Odpytywanie bez obrazków */}
      <div className="w-full flex items-center justify-center gap-2 mb-4 bg-amber-100/70 p-1.5 rounded-2xl border border-amber-300">
        <button
          type="button"
          onClick={() => switchMode('listening')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-black font-story transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            quizMode === 'listening'
              ? 'bg-orange-500 text-white shadow-wood border border-orange-400 scale-[1.02]'
              : 'text-stone-700 hover:bg-white/60'
          }`}
        >
          <span>👂 1. Sprawdzian słuchowy</span>
        </button>

        <button
          type="button"
          onClick={() => switchMode('speaking')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-black font-story transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            quizMode === 'speaking'
              ? 'bg-emerald-600 text-white shadow-leaf border border-emerald-400 scale-[1.02]'
              : 'text-stone-700 hover:bg-white/60'
          }`}
        >
          <span>🎤 2. Odpytywanie (mówienie)</span>
        </button>
      </div>

      {/* GŁÓWNA KARTA SPRAWDZIANU */}
      <div className="w-full bg-cream-50 rounded-3xl border-4 border-amber-300 shadow-wood p-5 sm:p-7 flex flex-col items-center text-center">
        
        {/* ======================================================== */}
        {/* TRYB 1: SPRAWDZIAN SŁUCHOWY (Wskaż obrazek ze słuchu)    */}
        {/* ======================================================== */}
        {quizMode === 'listening' && (
          <>
            <p className="text-sm sm:text-base font-black text-emerald-950 mb-2 font-story flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Posłuchaj lektora i wskaż prawidłowy obrazek:
            </p>

            {/* Przycisk odsłuchu */}
            <div className="my-2">
              <AudioButton
                text={targetWord?.english}
                audioUrl={targetWord?.audioFile}
                lang="en"
                size="xl"
                variant="orange"
                label="Posłuchaj jeszcze raz 🔊"
                className="text-base sm:text-lg px-6 py-3.5 shadow-wood hover:scale-105"
              />
            </div>

            {/* Siatka 4 opcji kafelkowych */}
            <div className="grid grid-cols-2 gap-3 w-full mt-4">
              {options.map((option) => {
                const isSelected = selectedWordId === option.id;
                const isTarget = option.id === targetWord.id;

                let cardStyle = "bg-white border-2 border-stone-200 hover:border-amber-400 hover:bg-amber-50/70 shadow-sm";
                if (isAnswered) {
                  if (isTarget) {
                    cardStyle = "bg-emerald-100 border-4 border-emerald-500 shadow-leaf text-emerald-950 font-extrabold scale-102";
                  } else if (isSelected && !isTarget) {
                    cardStyle = "bg-red-50 border-4 border-red-300 opacity-60";
                  } else {
                    cardStyle = "bg-stone-50 border-stone-200 opacity-40";
                  }
                }

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelectOption(option)}
                    disabled={isAnswered}
                    className={`p-3 sm:p-4 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all duration-200 cursor-pointer active:scale-95 ${cardStyle}`}
                  >
                    {/* Miniaturka obrazka (wycentrowana) lub emoji */}
                    {option.imageFile ? (
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-amber-300 shadow-inner bg-amber-50/50 flex items-center justify-center p-1">
                        <img
                          src={option.imageFile}
                          alt={option.polish}
                          className="max-w-full max-h-full object-contain object-center"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            if (e.currentTarget.parentElement) {
                              e.currentTarget.parentElement.innerHTML = `<span class="text-3xl">${option.emoji || '🌿'}</span>`;
                            }
                          }}
                        />
                      </div>
                    ) : (
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl sm:text-4xl shadow-inner">
                        {option.emoji}
                      </div>
                    )}

                    <div className="text-center">
                      <span className="block text-sm sm:text-base font-black font-story text-amber-950">
                        {option.polish}
                      </span>
                      {isAnswered && isTarget && (
                        <span className="block text-xs font-mono font-bold text-emerald-700">
                          {option.english} ✓
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Odpowiedź i pochwała za słuchanie */}
            {isAnswered && (
              <div className="mt-5 w-full">
                <div className={`p-3 rounded-2xl mb-3 font-story font-bold text-xs sm:text-sm flex items-center justify-center gap-2 ${
                  selectedWordId === targetWord.id
                    ? 'bg-emerald-100 text-emerald-900 border-2 border-emerald-400 animate-bounce'
                    : 'bg-orange-100 text-orange-950 border border-orange-300'
                }`}>
                  {selectedWordId === targetWord.id ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>{listeningPraiseText || "Brawo Zuziu! Prawidłowa odpowiedź! 🎯"}</span>
                    </>
                  ) : (
                    <>
                      <FoxIcon className="w-4 h-4 text-orange-600" />
                      <span>Dobre próby! Prawidłowa odpowiedź to: <strong>{targetWord.polish}</strong> ({targetWord.english})</span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-forest-700 hover:from-emerald-700 hover:to-forest-800 text-white font-black text-sm sm:text-base font-story rounded-2xl shadow-wood hover:scale-102 active:scale-95 transition-all flex items-center justify-center gap-2 border-2 border-emerald-300 cursor-pointer"
                >
                  <span>{currentQIndex === words.length - 1 ? "Zakończ sprawdzian! 🏆" : "Następne pytanie →"}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}

        {/* ======================================================== */}
        {/* TRYB 2: ODPYTYWANIE MÓWIONE (BEZ OBRAZKÓW! MÓWIMY GŁOSEM) */}
        {/* ======================================================== */}
        {quizMode === 'speaking' && (
          <div className="w-full flex flex-col items-center">
            
            <div className="mb-2">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wide">
                Magiczny Egzamin Ustny
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-amber-950 font-story">
                Powiedz po angielsku! 🎤
              </h3>
              <p className="text-xs text-stone-600 font-medium max-w-sm mx-auto mt-0.5">
                Bez podpowiedzi obrazkowych! Posłuchaj pytania lektora i powiedz słówko do mikrofonu:
              </p>
            </div>

            {/* DUŻA KARTA SŁOWA PO POLSKU (BEZ ŻADNYCH OBRAZKÓW!) */}
            <div className="w-full max-w-sm my-4 p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-amber-100 to-orange-50 border-4 border-amber-300 shadow-md flex flex-col items-center">
              <span className="text-xs font-black uppercase tracking-wider text-orange-800 mb-1">
                Jak to powiesz po angielsku?
              </span>
              
              {/* Duże polskie słowo */}
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-amber-950 font-story tracking-wide my-2">
                „{targetWord.polish}”
              </h2>

              <p className="text-xs text-stone-600 italic font-medium">
                Wskazówka: {targetWord.hint}
              </p>

              {/* Przycisk ponownego odsłuchania pytania lektora */}
              <button
                type="button"
                onClick={() => {
                  stopMic();
                  speechService.speakPolish(
                    `Zuziu, jak powiesz po angielsku: ${targetWord.polish}?`,
                    `/audio/questions/q_${targetWord.id}.mp3`
                  ).then(() => {
                    setTimeout(() => startMic(), 200);
                  });
                }}
                className="mt-3 text-xs font-bold text-orange-800 hover:text-orange-950 underline flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-orange-600" />
                <span>Powtórz pytanie lektora 🎧</span>
              </button>
            </div>

            {/* MIKROFON DO ODPYTYWANIA */}
            <div className="w-full max-w-sm mb-3">
              {isListeningMic ? (
                <button
                  type="button"
                  onClick={stopMic}
                  className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 text-white font-black text-base font-story shadow-leaf ring-4 ring-emerald-300 animate-pulse flex items-center justify-center gap-2 border-2 border-emerald-300 cursor-pointer"
                >
                  <span className="text-xl animate-bounce">🎙️</span>
                  <span>Słucham Cię Zuziu... ({countdown}s)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startMic}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-red-500 to-fox-600 hover:from-red-600 hover:to-fox-700 text-white font-black text-base font-story shadow-wood flex items-center justify-center gap-2 border-2 border-red-300 active:scale-95 transition-all cursor-pointer animate-pulse"
                >
                  <span className="text-xl">🎤</span>
                  <span>{speechFeedback ? "Naciśnij, by powtórzyć odpowiedź" : "Włącz mikrofon i odpowiedz"}</span>
                </button>
              )}
            </div>

            {/* WYNIK ODPOWIEDZI USTNEJ */}
            {speechFeedback === 'success' && (
              <div className="w-full max-w-sm py-3 px-4 rounded-2xl bg-emerald-100 text-emerald-950 font-black text-sm sm:text-base border-2 border-emerald-400 flex items-center justify-center gap-2 animate-bounce mb-3">
                <Check className="w-5 h-5 text-emerald-600" />
                <span>{speakingPraiseText || "Brawo Zuziu! Wspaniała wymowa! 🌟"}</span>
              </div>
            )}

            {speechFeedback === 'retry' && (
              <div className="w-full max-w-sm py-3 px-4 rounded-2xl bg-amber-100 text-amber-950 font-bold text-xs sm:text-sm border-2 border-amber-300 flex flex-col items-center gap-1 mb-3">
                <div className="flex items-center gap-1.5">
                  <FoxIcon className="w-4 h-4 text-orange-600" />
                  <span>Spróbuj jeszcze raz! 🦊</span>
                </div>
                <span>Po angielsku to: <strong className="text-orange-950 text-sm font-black">{targetWord.english}</strong></span>
                {recognizedText && <span className="font-mono text-[11px] text-stone-600">Usłyszano: "{recognizedText}"</span>}
              </div>
            )}

            {/* PRZYCISK DALEJ W TRYBIE MÓWIONYM */}
            <div className="w-full max-w-sm mt-1">
              <button
                type="button"
                onClick={handleNextQuestion}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-forest-700 hover:from-emerald-700 hover:to-forest-800 text-white font-black text-sm sm:text-base font-story rounded-2xl shadow-wood hover:scale-102 active:scale-95 transition-all flex items-center justify-center gap-2 border-2 border-emerald-300 cursor-pointer"
              >
                <span>{currentQIndex === words.length - 1 ? "Zakończ odpytywanie! 🏆" : "Następne pytanie →"}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
