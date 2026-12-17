/**
 * Serwis zapisu stanu gry w localStorage
 * Obsługuje: postępy, gwiazdki, odblokowane strony, naklejki z Koła Fortuny
 * oraz system powtórek następnego dnia (Spaced Repetition).
 */

const STORAGE_KEY = 'lisek_angielski_zuzia_v2';

const TOTAL_STAGES = 7;

const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getTodayDateString = () => formatLocalDate(new Date());

const getYesterdayDateString = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatLocalDate(d);
};

const DEFAULT_STATE = {
  userName: "Zuzia",
  unlockedStages: [1],              // Etap 1 odblokowany na starcie
  stageStars: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 },
  stageCompletedAt: {},             // np. { 1: "2026-11-12" }
  morningReviewsCompleted: {},     // np. { 1: "2026-11-13" }
  unlockedBookPages: [],            // Strony bajki
  seenStageIntros: [],              // Etapy, w których autoodtworzono już historię wstępną
  stickers: ["sticker_scarf"],      // Początkowa naklejka w albumie Zuzi
  hasSeenWelcome: false,
  soundEnabled: true,
  speechRate: 0.9,
  simulatedDayOffset: 0
};

class StorageService {
  computeUnlockedStages(state, today = getTodayDateString()) {
    const unlocked = new Set([1]);
    const existingUnlocked = Array.isArray(state.unlockedStages) ? state.unlockedStages : [1];

    for (let stageId = 2; stageId <= TOTAL_STAGES; stageId++) {
      const prevId = stageId - 1;
      const alreadyPlayed = (state.stageStars?.[stageId] || 0) > 0 || Boolean(state.stageCompletedAt?.[stageId]);
      const prevCompletedDate = state.stageCompletedAt?.[prevId];
      const prevHasStars = (state.stageStars?.[prevId] || 0) > 0;

      if (alreadyPlayed) {
        unlocked.add(stageId);
      } else if (prevCompletedDate && prevCompletedDate < today) {
        // Nowy etap odblokowuje się dopiero następnego dnia po ukończeniu poprzedniego!
        unlocked.add(stageId);
      } else if (!prevCompletedDate && prevHasStars && existingUnlocked.includes(stageId)) {
        unlocked.add(stageId);
      }
    }

    return Array.from(unlocked).sort((a, b) => a - b);
  }

  isNextStageWaitingForTomorrow(stageId, state, today = getTodayDateString()) {
    if (stageId <= 1 || stageId > TOTAL_STAGES) return false;
    const effectiveUnlocked = this.computeUnlockedStages(state, today);
    if (effectiveUnlocked.includes(stageId)) return false;
    const prevCompletedDate = state.stageCompletedAt?.[stageId - 1];
    return Boolean(prevCompletedDate && prevCompletedDate >= today);
  }

  load() {
    if (typeof window === 'undefined') return DEFAULT_STATE;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;
      const parsed = JSON.parse(raw);
      const merged = {
        ...DEFAULT_STATE,
        ...parsed,
        stageStars: { ...DEFAULT_STATE.stageStars, ...(parsed.stageStars || {}) },
        stageCompletedAt: { ...(parsed.stageCompletedAt || {}) },
        morningReviewsCompleted: { ...(parsed.morningReviewsCompleted || {}) },
        seenStageIntros: Array.isArray(parsed.seenStageIntros) ? parsed.seenStageIntros : [],
        stickers: Array.isArray(parsed.stickers) ? parsed.stickers : ["sticker_scarf"]
      };
      merged.unlockedStages = this.computeUnlockedStages(merged);
      return merged;
    } catch (e) {
      console.warn("Błąd odczytu localStorage:", e);
      return DEFAULT_STATE;
    }
  }

  save(state) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Błąd zapisu localStorage:", e);
    }
  }

  // Sprawdza czy dla danego etapu przyszedł czas na poranną rozgrzewkę
  isMorningReviewDue(stageId, state) {
    const completedDate = state.stageCompletedAt?.[stageId];
    if (!completedDate) return false;

    const today = getTodayDateString();
    const reviewDate = state.morningReviewsCompleted?.[stageId];

    // Ukończony wcześniej niż dzisiaj i jeszcze nie powtórzony dzisiaj
    return completedDate < today && reviewDate !== today;
  }

  // Symulacja kolejnego dnia dla testów rodzica
  simulateNextDay(currentState) {
    const yesterday = getYesterdayDateString();
    const updatedCompletedAt = { ...(currentState.stageCompletedAt || {}) };

    // Ustaw wszystkie ukończone etapy jako ukończone wczoraj
    for (let stageId = 1; stageId <= TOTAL_STAGES; stageId++) {
      if ((currentState.stageStars?.[stageId] || 0) > 0 || Boolean(currentState.stageCompletedAt?.[stageId])) {
        updatedCompletedAt[stageId] = yesterday;
      }
    }

    const draftState = {
      ...currentState,
      stageCompletedAt: updatedCompletedAt,
      morningReviewsCompleted: {}, // reset powtórek na nowy dzień
      simulatedDayOffset: (currentState.simulatedDayOffset || 0) + 1
    };

    const nextState = {
      ...draftState,
      unlockedStages: this.computeUnlockedStages(draftState)
    };

    this.save(nextState);
    return nextState;
  }

  resetProgress() {
    const fresh = {
      ...DEFAULT_STATE,
      hasSeenWelcome: true
    };
    this.save(fresh);
    return fresh;
  }

  resetAll() {
    this.save(DEFAULT_STATE);
    return DEFAULT_STATE;
  }
}

export const storageService = new StorageService();
export { getTodayDateString };
