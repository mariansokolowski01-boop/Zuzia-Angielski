import React, { useState } from 'react';
import { Step1StoryLearn } from './Step1StoryLearn';
import { Step2MemoryGame } from './Step2MemoryGame';
import { Step3Quiz } from './Step3Quiz';
import { Step4WheelAndReward } from './Step4WheelAndReward';
import { Step5StoryChapter } from './Step5StoryChapter';
import { speechService } from '../../services/speechService';

export const StageModal = ({
  stage,
  autoPlayStoryIntro = false,
  isNextStageWaitingTomorrow = false,
  onMarkStageIntroSeen,
  onClose,
  onFinishStage,
  onAwardSticker,
  onOpenBook,
  onOpenAlbum
}) => {
  // 'step1' (Opowieść i słówka) -> 'step2' (Magiczne Pary) -> 'step3' (Sprawdzian) -> 'step4' (Koło Fortuny) -> 'step5' (Rozdział bajki)
  const [currentStep, setCurrentStep] = useState('step1');
  const [lastScore, setLastScore] = useState(0);
  const [lastStars, setLastStars] = useState(0);

  const handleCompleteStep1 = () => {
    speechService.stop();
    setCurrentStep('step2');
  };

  const handleCompleteStep2 = () => {
    speechService.stop();
    setCurrentStep('step3');
  };

  const handleCompleteStep3 = (score, stars) => {
    speechService.stop();
    setLastScore(score);
    setLastStars(stars);
    onFinishStage(stage.id, score, stars);
    setCurrentStep('step4');
  };

  const handleCompleteStep4 = () => {
    speechService.stop();
    setCurrentStep('step5');
  };

  const handleSafeClose = () => {
    speechService.stop();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 bg-stone-900/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
      <div className="relative w-full max-w-4xl my-auto py-3">
        
        {/* Górny pasek postępu 5 kroków etapu */}
        <div className="max-w-3xl mx-auto mb-3 bg-cream-50/95 rounded-2xl p-1.5 sm:p-2 border-2 border-amber-300 shadow-sm flex items-center justify-around gap-1 flex-wrap text-[11px] sm:text-xs font-black font-story">
          <div className={`px-2.5 py-1 rounded-xl transition-all ${
            currentStep === 'step1' ? 'bg-orange-500 text-white shadow-sm scale-105' : 'text-stone-500'
          }`}>
            <span>1. Opowieść</span>
          </div>

          <span className="text-amber-400">➜</span>

          <div className={`px-2.5 py-1 rounded-xl transition-all ${
            currentStep === 'step2' ? 'bg-orange-500 text-white shadow-sm scale-105' : 'text-stone-500'
          }`}>
            <span>2. Magiczne Pary</span>
          </div>

          <span className="text-amber-400">➜</span>

          <div className={`px-2.5 py-1 rounded-xl transition-all ${
            currentStep === 'step3' ? 'bg-orange-500 text-white shadow-sm scale-105' : 'text-stone-500'
          }`}>
            <span>3. Sprawdzian</span>
          </div>

          <span className="text-amber-400">➜</span>

          <div className={`px-2.5 py-1 rounded-xl transition-all ${
            currentStep === 'step4' ? 'bg-amber-500 text-white shadow-sm scale-105' : 'text-stone-500'
          }`}>
            <span>4. Koło Fortuny 🎡</span>
          </div>

          <span className="text-amber-400">➜</span>

          <div className={`px-2.5 py-1 rounded-xl transition-all ${
            currentStep === 'step5' ? 'bg-emerald-600 text-white shadow-sm scale-105' : 'text-stone-500'
          }`}>
            <span>5. Bajka 📖</span>
          </div>
        </div>

        {/* Dynamiczny krok */}
        {currentStep === 'step1' && (
          <Step1StoryLearn
            stage={stage}
            autoPlayStory={autoPlayStoryIntro}
            onMarkStorySeen={onMarkStageIntroSeen}
            onCompleteStep1={handleCompleteStep1}
            onBackToMap={handleSafeClose}
          />
        )}

        {currentStep === 'step2' && (
          <Step2MemoryGame
            stage={stage}
            onCompleteStep2={handleCompleteStep2}
            onBackToStep1={() => setCurrentStep('step1')}
          />
        )}

        {currentStep === 'step3' && (
          <Step3Quiz
            stage={stage}
            onCompleteStep3={handleCompleteStep3}
            onBackToStep2={() => setCurrentStep('step2')}
          />
        )}

        {currentStep === 'step4' && (
          <Step4WheelAndReward
            score={lastScore}
            stars={lastStars}
            onAwardSticker={onAwardSticker}
            onCompleteStep4={handleCompleteStep4}
          />
        )}

        {currentStep === 'step5' && (
          <Step5StoryChapter
            stage={stage}
            isNextStageWaitingTomorrow={isNextStageWaitingTomorrow}
            onBackToStep4={() => setCurrentStep('step4')}
            onGoToMap={handleSafeClose}
            onOpenBook={() => {
              speechService.stop();
              onClose();
              onOpenBook();
            }}
            onOpenAlbum={() => {
              speechService.stop();
              onClose();
              onOpenAlbum();
            }}
          />
        )}

      </div>
    </div>
  );
};
