import React, { useState, useEffect } from 'react';
import { ForestBackground } from './components/layout/ForestBackground';
import { Header } from './components/layout/Header';
import { WelcomeScreen } from './components/views/WelcomeScreen';
import { AdventureMap } from './components/views/AdventureMap';
import { StoryBookView } from './components/views/StoryBookView';
import { StickerAlbumView } from './components/views/StickerAlbumView';
import { StageModal } from './components/stage/StageModal';
import { MorningReviewModal } from './components/views/MorningReviewModal';
import { ParentCornerModal } from './components/views/ParentCornerModal';

import { storageService, getTodayDateString } from './services/storageService';
import { speechService } from './services/speechService';
import { audioEffects } from './services/audioEffects';
import { STAGES_DATA } from './data/stagesData';

export function App() {
  const [gameState, setGameState] = useState(() => storageService.load());
  const [activeTab, setActiveTab] = useState('map'); // 'map', 'book', 'album'
  const [showWelcome, setShowWelcome] = useState(() => !storageService.load().hasSeenWelcome);
  const [isFirstLaunch, setIsFirstLaunch] = useState(() => !storageService.load().hasSeenWelcome);
  const [selectedStage, setSelectedStage] = useState(null);
  const [reviewStage, setReviewStage] = useState(null);
  const [showParentCorner, setShowParentCorner] = useState(false);
  const [isMuted, setIsMuted] = useState(!storageService.load().soundEnabled);

  // Odśwież odblokowane etapy po zmianie dnia (np. po północy lub powrocie do karty)
  useEffect(() => {
    const syncUnlocks = () => {
      setGameState(prev => {
        const computed = storageService.computeUnlockedStages(prev);
        const same =
          computed.length === (prev.unlockedStages || []).length &&
          computed.every((id, idx) => id === prev.unlockedStages[idx]);
        return same ? prev : { ...prev, unlockedStages: computed };
      });
    };

    const interval = setInterval(syncUnlocks, 60000);
    window.addEventListener('focus', syncUnlocks);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', syncUnlocks);
    };
  }, []);

  // Zapisz stan do localStorage
  useEffect(() => {
    storageService.save(gameState);
  }, [gameState]);

  const effectiveUnlockedStages = storageService.computeUnlockedStages(gameState);

  // Licznik gwiazdek i naklejek
  const totalStars = Object.values(gameState.stageStars || {}).reduce((acc, curr) => acc + (curr || 0), 0);
  const maxPossibleStars = STAGES_DATA.length * 3;
  const stickersCount = (gameState.stickers || []).length;

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    speechService.setMuted(nextMuted);
    audioEffects.enabled = !nextMuted;
    setGameState(prev => ({ ...prev, soundEnabled: !nextMuted }));
  };

  // Ukończenie etapu: zapisanie daty ukończenia (Spaced Repetition + limit 1 etapu dziennie) i odblokowanie strony bajki
  const handleFinishStage = (stageId, score, earnedStars) => {
    const today = getTodayDateString();

    setGameState(prev => {
      const nextBookPages = [...(prev.unlockedBookPages || [])];
      if (!nextBookPages.includes(stageId)) {
        nextBookPages.push(stageId);
      }

      const prevStars = prev.stageStars?.[stageId] || 0;
      const bestStars = Math.max(prevStars, earnedStars);

      const nextCompletedAt = {
        ...prev.stageCompletedAt,
        [stageId]: prev.stageCompletedAt?.[stageId] || today
      };

      const nextState = {
        ...prev,
        unlockedBookPages: nextBookPages,
        stageStars: {
          ...prev.stageStars,
          [stageId]: bestStars
        },
        stageCompletedAt: nextCompletedAt
      };

      return {
        ...nextState,
        unlockedStages: storageService.computeUnlockedStages(nextState, today)
      };
    });
  };

  // Oznaczenie, że historia wprowadzająca danego etapu została już odtworzona
  const handleMarkStageIntroSeen = (stageId) => {
    setGameState(prev => {
      const current = prev.seenStageIntros || [];
      if (current.includes(stageId)) return prev;
      return {
        ...prev,
        seenStageIntros: [...current, stageId]
      };
    });
  };

  // Zapisanie naklejki wylosowanej w Kole Fortuny
  const handleAwardSticker = (stickerId) => {
    setGameState(prev => {
      const current = prev.stickers || [];
      if (!current.includes(stickerId)) {
        return {
          ...prev,
          stickers: [...current, stickerId]
        };
      }
      return prev;
    });
  };

  // Ukończenie porannej rozgrzewki
  const handleCompleteMorningReview = (stageId) => {
    const today = getTodayDateString();
    setGameState(prev => ({
      ...prev,
      morningReviewsCompleted: {
        ...prev.morningReviewsCompleted,
        [stageId]: today
      }
    }));
    setReviewStage(null);
  };

  // Symulacja kolejnego dnia dla testów
  const handleSimulateNextDay = () => {
    const nextState = storageService.simulateNextDay(gameState);
    setGameState(nextState);
  };

  const handleStartAdventure = () => {
    setShowWelcome(false);
    setIsFirstLaunch(false);
    setGameState(prev => ({ ...prev, hasSeenWelcome: true }));
    setActiveTab('map');
  };

  const handleOpenIntro = () => {
    setIsFirstLaunch(false);
    setShowWelcome(true);
  };

  const handleResetProgress = () => {
    const fresh = storageService.resetProgress();
    setGameState(fresh);
    setSelectedStage(null);
    setReviewStage(null);
    setActiveTab('map');
    setShowWelcome(true);
    setIsFirstLaunch(true);
  };

  return (
    <ForestBackground>
      {/* Pasek nawigacyjny */}
      <Header
        userName={gameState.userName}
        totalStars={totalStars}
        maxStars={maxPossibleStars}
        stickersCount={stickersCount}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setShowWelcome(false);
          setActiveTab(tab);
        }}
        onOpenParentCorner={() => setShowParentCorner(true)}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      {/* Ekran główny */}
      <main className="flex-1 flex flex-col justify-start">
        {showWelcome ? (
          <WelcomeScreen
            onStartAdventure={handleStartAdventure}
            autoPlay={isFirstLaunch}
            isReplay={!isFirstLaunch}
          />
        ) : activeTab === 'book' ? (
          <StoryBookView
            unlockedBookPages={gameState.unlockedBookPages || []}
            onGoToMap={() => setActiveTab('map')}
          />
        ) : activeTab === 'album' ? (
          <StickerAlbumView
            unlockedStickers={gameState.stickers || []}
            onGoToMap={() => setActiveTab('map')}
          />
        ) : (
          <AdventureMap
            unlockedStages={effectiveUnlockedStages}
            stageStars={gameState.stageStars || {}}
            onSelectStage={(stage) => setSelectedStage(stage)}
            onStartMorningReview={(stage) => setReviewStage(stage)}
            isReviewDueForStage={(stageId) => storageService.isMorningReviewDue(stageId, gameState)}
            isNextStageWaitingForTomorrow={(stageId) => storageService.isNextStageWaitingForTomorrow(stageId, gameState)}
            onOpenIntro={handleOpenIntro}
          />
        )}
      </main>

      {/* Modal 5 kroków etapu */}
      {selectedStage && (
        <StageModal
          stage={selectedStage}
          autoPlayStoryIntro={!(gameState.seenStageIntros || []).includes(selectedStage.id)}
          isNextStageWaitingTomorrow={storageService.isNextStageWaitingForTomorrow(selectedStage.id + 1, gameState)}
          onMarkStageIntroSeen={handleMarkStageIntroSeen}
          onClose={() => setSelectedStage(null)}
          onFinishStage={handleFinishStage}
          onAwardSticker={handleAwardSticker}
          onOpenBook={() => {
            setSelectedStage(null);
            setActiveTab('book');
          }}
          onOpenAlbum={() => {
            setSelectedStage(null);
            setActiveTab('album');
          }}
        />
      )}

      {/* Modal porannej rozgrzewki (Spaced Repetition) */}
      {reviewStage && (
        <MorningReviewModal
          stage={reviewStage}
          onClose={() => setReviewStage(null)}
          onCompleteReview={handleCompleteMorningReview}
        />
      )}

      {/* Modal Kącika Rodzica */}
      <ParentCornerModal
        isOpen={showParentCorner}
        onClose={() => setShowParentCorner(false)}
        userName={gameState.userName}
        unlockedStages={effectiveUnlockedStages}
        stageStars={gameState.stageStars || {}}
        unlockedBookPages={gameState.unlockedBookPages || []}
        stickersCount={stickersCount}
        onResetProgress={handleResetProgress}
        onReplayIntro={handleOpenIntro}
        onSimulateNextDay={handleSimulateNextDay}
      />
    </ForestBackground>
  );
}

export default App;
