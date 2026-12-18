import { useState, useRef, useCallback, useEffect } from 'react';
import { audioEffects } from '../services/audioEffects';
import { speechService } from '../services/speechService';
import { getRandomPraise } from '../data/praisesData';

/**
 * Porównuje wymowę dziecka ze słówkiem docelowym z tolerancją na drobne różnice.
 */
export const checkPronunciationMatch = (spoken, target) => {
  if (!spoken || !target) return false;
  const cleanSpoken = spoken.toLowerCase().trim().replace(/[^a-z]/g, '');
  const cleanTarget = target.toLowerCase().trim().replace(/[^a-z]/g, '');

  if (!cleanSpoken || !cleanTarget) return false;
  if (cleanSpoken === cleanTarget) return true;
  if (cleanSpoken.includes(cleanTarget) || cleanTarget.includes(cleanSpoken)) return true;

  let matches = 0;
  const minLen = Math.min(cleanSpoken.length, cleanTarget.length);
  const maxLen = Math.max(cleanSpoken.length, cleanTarget.length);
  if (Math.abs(cleanSpoken.length - cleanTarget.length) > 2) return false;

  for (let i = 0; i < minLen; i++) {
    if (cleanSpoken[i] === cleanTarget[i]) matches++;
  }
  return matches / maxLen >= 0.6;
};

const mapRecognitionError = (errorCode) => {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return {
        type: 'error',
        reason: 'permission',
        message:
          'Brak dostępu do mikrofonu! Kliknij ikonę kłódki lub mikrofonu obok adresu strony i wybierz „Zezwalaj” (sprawdź też ustawienia prywatności mikrofonu w urządzeniu).'
      };
    case 'audio-capture':
      return {
        type: 'error',
        reason: 'no-mic',
        message:
          'Nie wykryto działającego mikrofonu. Upewnij się, że mikrofon jest podłączony i włączony.'
      };
    case 'network':
      return {
        type: 'error',
        reason: 'network',
        message:
          'Przeglądarka nie może połączyć się z usługą rozpoznawania mowy (np. Brave i Opera często ją blokują). Najlepiej działa Google Chrome, Edge lub Safari.'
      };
    case 'no-speech':
      return { type: 'retry', recognizedText: '' };
    default:
      return {
        type: 'error',
        reason: errorCode || 'unknown',
        message:
          'Mikrofon przerwał działanie. Spróbuj kliknąć jeszcze raz lub otwórz grę w Google Chrome / Edge.'
      };
  }
};

/**
 * Stabilny hook obsługujący Web Speech Recognition bez wyścigów onend i z czytelną diagnostyką błędów.
 */
export const useSpeechMic = ({ onSuccess } = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [speechFeedback, setSpeechFeedback] = useState(null);
  const [recognizedText, setRecognizedText] = useState('');
  const [countdown, setCountdown] = useState(5);

  const recognitionRef = useRef(null);
  const sessionIdRef = useRef(0);
  const timerRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  const clearTimers = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  };

  const detachAndAbortCurrent = () => {
    const prev = recognitionRef.current;
    recognitionRef.current = null;
    if (prev) {
      prev.onstart = null;
      prev.onresult = null;
      prev.onerror = null;
      prev.onend = null;
      try {
        prev.abort();
      } catch (e) {
        try {
          prev.stop();
        } catch (e2) {}
      }
    }
  };

  const stopListening = useCallback(() => {
    sessionIdRef.current += 1;
    clearTimers();
    detachAndAbortCurrent();
    setIsListening(false);
  }, []);

  const clearFeedback = useCallback(() => {
    setSpeechFeedback(null);
    setRecognizedText('');
  }, []);

  const startListening = useCallback((targetWordEnglish) => {
    sessionIdRef.current += 1;
    const mySessionId = sessionIdRef.current;

    clearTimers();
    detachAndAbortCurrent();
    setSpeechFeedback(null);
    setRecognizedText('');
    setCountdown(5);

    if (typeof window === 'undefined') return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setIsListening(false);
      setSpeechFeedback({
        type: 'error',
        reason: 'unsupported',
        message:
          'Ta przeglądarka nie obsługuje mikrofonu do rozpoznawania mowy (np. Firefox). Otwórz grę w Google Chrome lub Microsoft Edge – albo powtarzaj głośno bez mikrofonu!'
      });
      return;
    }

    // Zatrzymaj ewentualnie grające audio przed otwarciem mikrofonu
    speechService.stop();

    let startedAt = 0;
    let hasResult = false;
    let hasError = false;

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        if (sessionIdRef.current !== mySessionId) return;
        startedAt = Date.now();
        setIsListening(true);

        let timeLeft = 5;
        countdownIntervalRef.current = setInterval(() => {
          if (sessionIdRef.current !== mySessionId) return;
          timeLeft -= 1;
          setCountdown(Math.max(timeLeft, 0));
          if (timeLeft <= 0) {
            clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
          }
        }, 1000);

        timerRef.current = setTimeout(() => {
          if (sessionIdRef.current !== mySessionId) return;
          clearTimers();
          try {
            recognition.stop();
          } catch (e) {
            setIsListening(false);
          }
        }, 5500);
      };

      recognition.onresult = (event) => {
        if (sessionIdRef.current !== mySessionId) return;
        hasResult = true;
        clearTimers();
        sessionIdRef.current += 1;
        detachAndAbortCurrent();
        setIsListening(false);

        const resultList = event.results?.[0];
        const alternatives = [];
        if (resultList) {
          for (let i = 0; i < resultList.length; i++) {
            if (resultList[i]?.transcript) {
              alternatives.push(resultList[i].transcript);
            }
          }
        }

        const primaryTranscript = alternatives[0] || '';
        const matchedTranscript = alternatives.find((alt) =>
          checkPronunciationMatch(alt, targetWordEnglish)
        );

        setRecognizedText(matchedTranscript || primaryTranscript);

        if (matchedTranscript) {
          const praise = getRandomPraise();
          setSpeechFeedback({
            type: 'success',
            text: praise.text,
            recognizedText: matchedTranscript
          });
          audioEffects.playCorrect();
          speechService.speakPolish(praise.text, praise.audio);
          onSuccessRef.current?.(praise);
        } else {
          setSpeechFeedback({
            type: 'retry',
            recognizedText: primaryTranscript
          });
          audioEffects.playGentleOops();
        }
      };

      recognition.onerror = (event) => {
        if (sessionIdRef.current !== mySessionId) return;
        hasError = true;
        clearTimers();
        sessionIdRef.current += 1;
        detachAndAbortCurrent();
        setIsListening(false);

        if (event?.error === 'aborted') {
          setSpeechFeedback({ type: 'retry', recognizedText: '' });
          return;
        }
        setSpeechFeedback(mapRecognitionError(event?.error));
      };

      recognition.onend = () => {
        if (sessionIdRef.current !== mySessionId) return;
        clearTimers();
        recognitionRef.current = null;
        setIsListening(false);

        if (!hasResult && !hasError) {
          const elapsed = startedAt ? Date.now() - startedAt : 0;
          if (elapsed < 600) {
            setSpeechFeedback({
              type: 'error',
              reason: 'closed-fast',
              message:
                'Mikrofon wyłączył się od razu po starcie. Sprawdź zgodę na mikrofon (kłódka przy adresie strony) i upewnij się, że używasz Chrome, Edge lub Safari (przeglądarki Brave/Opera i tryb prywatny często blokują mikrofon).'
            });
          } else {
            setSpeechFeedback({ type: 'retry', recognizedText: '' });
          }
        }
      };

      recognition.start();
    } catch (e) {
      if (sessionIdRef.current !== mySessionId) return;
      clearTimers();
      recognitionRef.current = null;
      setIsListening(false);
      setSpeechFeedback({
        type: 'error',
        reason: 'exception',
        message:
          'Nie udało się uruchomić mikrofonu w tej przeglądarce. Sprawdź uprawnienia mikrofonu lub otwórz grę w Google Chrome / Edge.'
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
      clearTimers();
      detachAndAbortCurrent();
    };
  }, []);

  return {
    isListening,
    countdown,
    speechFeedback,
    recognizedText,
    startListening,
    stopListening,
    clearFeedback
  };
};
