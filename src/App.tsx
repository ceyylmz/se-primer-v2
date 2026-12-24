import React, { useState, useEffect } from 'react';
import { UserLevel, UserRole, UserGoal, DecisionOption } from './types';
import { DECISIONS, riskyOption } from './data/simulationData';
import { OnboardingScreen } from './components/OnboardingScreen';
import { DecisionScene } from './components/DecisionScene';
import { ResultsScreen } from './components/ResultsScreen';
import { ReviewModal } from './components/ReviewModal';

export default function App() {
  const [screen, setScreen] = useState<'onboarding' | 'decision' | 'results'>('onboarding');

  // Personalization settings
  const [level, setLevel] = useState<UserLevel | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [goal, setGoal] = useState<UserGoal | null>(null);

  // Decision progress
  const [currentDecisionIndex, setCurrentDecisionIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, DecisionOption>>({});
  const [currentChoice, setCurrentChoice] = useState<DecisionOption | null>(null);

  // Timer for experienced mode
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [isReviewOpen, setIsReviewOpen] = useState<boolean>(false);

  // Start simulation handler
  const handleStartSimulation = () => {
    if (!level || !role || !goal) return;
    setScreen('decision');
    setCurrentDecisionIndex(0);
    setAnswers({});
    setCurrentChoice(null);
    setTimeLeft(60);
  };

  // 60-second timer logic for Experienced mode
  useEffect(() => {
    if (screen !== 'decision' || level !== 'experienced') return;

    if (timeLeft <= 0) {
      // Timeout reached: fill remaining decisions with risky choices and go to results
      setAnswers((prev) => {
        const updated = { ...prev };
        for (const d of DECISIONS) {
          if (!updated[d.id]) updated[d.id] = riskyOption(d);
        }
        return updated;
      });
      setScreen('results');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [screen, level, timeLeft]);

  // Choice selected handler
  const handleSelectChoice = (choice: DecisionOption) => {
    const decisionNumber = currentDecisionIndex + 1;
    setCurrentChoice(choice);
    setAnswers((prev) => ({
      ...prev,
      [decisionNumber]: choice,
    }));
  };

  // Next decision handler
  const handleNextDecision = () => {
    if (currentDecisionIndex < 2) {
      setCurrentDecisionIndex((prev) => prev + 1);
      setCurrentChoice(null);
    } else {
      setScreen('results');
    }
  };

  // Restart entire simulation
  const handleRestart = () => {
    setScreen('onboarding');
    setLevel(null);
    setRole(null);
    setGoal(null);
    setCurrentDecisionIndex(0);
    setAnswers({});
    setCurrentChoice(null);
    setTimeLeft(60);
    setIsReviewOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#071A2E] text-[#FFF7E8] flex justify-center items-center sm:py-6 selection:bg-[#F59E42]/30 selection:text-[#FFF7E8]">
      {/* Mobile-first 360 x 800 viewport container */}
      <div className="w-full max-w-[390px] min-h-screen sm:min-h-[800px] sm:max-h-[844px] bg-[#071A2E] sm:border sm:border-[#284967] sm:rounded-[32px] sm:shadow-2xl overflow-y-auto flex flex-col relative">
        {screen === 'onboarding' && (
          <OnboardingScreen
            level={level}
            setLevel={setLevel}
            role={role}
            setRole={setRole}
            goal={goal}
            setGoal={setGoal}
            onStart={handleStartSimulation}
          />
        )}

        {screen === 'decision' && level && role && goal && (
          <DecisionScene
            key={currentDecisionIndex}
            decision={DECISIONS[currentDecisionIndex]}
            currentIndex={currentDecisionIndex}
            level={level}
            role={role}
            goal={goal}
            timeLeft={timeLeft}
            selectedChoice={currentChoice}
            onSelectChoice={handleSelectChoice}
            onNext={handleNextDecision}
          />
        )}

        {screen === 'results' && level && role && goal && (
          <ResultsScreen
            answers={answers}
            level={level}
            role={role}
            goal={goal}
            onRestart={handleRestart}
            onReviewDecisions={() => setIsReviewOpen(true)}
          />
        )}

        {/* Technical Decision Review Modal */}
        {role && level && (
          <ReviewModal
            isOpen={isReviewOpen}
            onClose={() => setIsReviewOpen(false)}
            answers={answers}
            role={role}
            level={level}
          />
        )}
      </div>
    </div>
  );
}
