import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { STAGES } from './data/gameData';
import type { PersistedProgress, ScreenId, StageId } from './types/game';
import { formatThaiDate, generateCertificateId } from './utils/certificate';
import { sfx, type BgmMood } from './utils/sound';
import { TopBar } from './components/TopBar';
import { TitleScreen } from './components/TitleScreen';
import { IntroCutscene } from './components/IntroCutscene';
import { StageHub } from './components/StageHub';
import { StageIntroScreen } from './components/StageIntroScreen';
import { QuizScreen } from './components/QuizScreen';
import { StageCompleteScreen } from './components/StageCompleteScreen';
import { BossBattle } from './components/BossBattle';
import { VictoryScreen } from './components/VictoryScreen';

const STORAGE_KEY = 'cyber_vaccine_storyboard_v2';

function createDefaultProgress(): PersistedProgress {
  return {
    completedQuestions: {
      'stage-1': [],
      'stage-2': [],
      'stage-3': [],
      'stage-4': []
    },
    completedStages: [],
    bossDefeated: false,
    recipientName: '',
    certId: generateCertificateId(),
    completedDate: null,
    stats: {
      totalAttempts: 0,
      correctAnswers: 0
    }
  };
}

function loadProgress(): PersistedProgress {
  const base = createDefaultProgress();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<PersistedProgress>;
    return {
      ...base,
      ...saved,
      completedQuestions: {
        ...base.completedQuestions,
        ...(saved.completedQuestions ?? {})
      },
      completedStages: Array.isArray(saved.completedStages) ? saved.completedStages : [],
      bossDefeated: Boolean(saved.bossDefeated),
      stats: { ...base.stats, ...(saved.stats ?? {}) }
    };
  } catch {
    return base;
  }
}

export function App() {
  const [progress, setProgress] = useState<PersistedProgress>(loadProgress);
  const [screen, setScreen] = useState<ScreenId>('title');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);

  const [activeStageId, setActiveStageId] = useState<StageId>('stage-1');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [answerStatus, setAnswerStatus] = useState<'correct' | 'wrong' | null>(null);
  const [isWarping, setIsWarping] = useState(false);
  const [warpTone, setWarpTone] = useState<'cyan' | 'gold' | 'crimson'>('cyan');
  const warpMidTimer = useRef<number | null>(null);
  const warpEndTimer = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  }, [progress]);

  const totalDroppedItems = Object.values(progress.completedQuestions).reduce(
    (sum, arr) => sum + arr.length,
    0
  );
  const maxItems = STAGES.reduce((sum, s) => sum + s.questions.length, 0);

  const hasProgress =
    progress.completedStages.length > 0 || totalDroppedItems > 0 || progress.bossDefeated;

  const bossUnlocked = STAGES.every((s) => progress.completedStages.includes(s.id));

  const accuracy =
    progress.stats.totalAttempts === 0
      ? 100
      : Math.min(100, Math.round((progress.stats.correctAnswers / progress.stats.totalAttempts) * 100));

  const goTo = (next: ScreenId) => {
    if (warpMidTimer.current) window.clearTimeout(warpMidTimer.current);
    if (warpEndTimer.current) window.clearTimeout(warpEndTimer.current);

    const nextTone: 'cyan' | 'gold' | 'crimson' =
      next === 'boss'
        ? 'crimson'
        : next === 'victory' || next === 'stage-complete'
          ? 'gold'
          : 'cyan';

    setWarpTone(nextTone);
    setIsWarping(true);
    sfx.warp();

    warpMidTimer.current = window.setTimeout(() => {
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }, 340);

    warpEndTimer.current = window.setTimeout(() => {
      setIsWarping(false);
    }, 700);
  };

  useEffect(() => {
    return () => {
      if (warpMidTimer.current) window.clearTimeout(warpMidTimer.current);
      if (warpEndTimer.current) window.clearTimeout(warpEndTimer.current);
    };
  }, []);

  // Unlock Web Audio BGM automatically on first user gesture
  useEffect(() => {
    const unlock = () => sfx.unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Switch BGM mood seamlessly based on current screen
  useEffect(() => {
    const mood: BgmMood =
      screen === 'boss'
        ? 'boss'
        : screen === 'quiz'
          ? 'quiz'
          : screen === 'stage-complete' || screen === 'victory'
            ? 'victory'
            : 'hero';
    sfx.setBgmMood(mood);
  }, [screen]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    sfx.enabled = next;
    setSoundEnabled(next);
    if (next) sfx.correct();
  };

  const handleToggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    sfx.setMusicEnabled(next);
  };

  const handleReset = () => {
    if (hasProgress && !window.confirm('ต้องการเริ่มเกมใหม่และล้างความคืบหน้าทั้งหมดใช่หรือไม่?')) {
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    setProgress(createDefaultProgress());
    setActiveStageId('stage-1');
    setQuestionIndex(0);
    setSelectedChoice(null);
    setAnswerStatus(null);
    goTo('title');
  };

  const openStageIntro = (stageId: StageId) => {
    setActiveStageId(stageId);
    setSelectedChoice(null);
    setAnswerStatus(null);
    goTo('stage-intro');
  };

  const startActiveStageQuiz = () => {
    const stage = STAGES.find((s) => s.id === activeStageId) ?? STAGES[0];
    const doneIds = progress.completedQuestions[stage.id] ?? [];
    const firstMissing = stage.questions.findIndex((q) => !doneIds.includes(q.id));
    setQuestionIndex(firstMissing === -1 ? 0 : firstMissing);
    setSelectedChoice(null);
    setAnswerStatus(null);
    goTo('quiz');
  };

  const handleSelectChoice = (choiceIdx: number) => {
    if (answerStatus !== null) return;
    const stage = STAGES.find((s) => s.id === activeStageId);
    if (!stage) return;
    const question = stage.questions[questionIndex];

    setSelectedChoice(choiceIdx);
    const isCorrect = choiceIdx === question.answerIndex;

    if (isCorrect) {
      setAnswerStatus('correct');
      sfx.itemDrop();
      setProgress((prev) => {
        const existing = prev.completedQuestions[stage.id] ?? [];
        const updated = existing.includes(question.id) ? existing : [...existing, question.id];
        return {
          ...prev,
          completedQuestions: { ...prev.completedQuestions, [stage.id]: updated },
          stats: {
            totalAttempts: prev.stats.totalAttempts + 1,
            correctAnswers: prev.stats.correctAnswers + 1
          }
        };
      });
    } else {
      setAnswerStatus('wrong');
      sfx.wrong();
      setProgress((prev) => ({
        ...prev,
        stats: {
          ...prev.stats,
          totalAttempts: prev.stats.totalAttempts + 1
        }
      }));
    }
  };

  const handleNextQuestion = () => {
    const stage = STAGES.find((s) => s.id === activeStageId);
    if (!stage) return;

    if (questionIndex < stage.questions.length - 1) {
      setQuestionIndex((i) => i + 1);
      setSelectedChoice(null);
      setAnswerStatus(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setProgress((prev) => ({
      ...prev,
      completedStages: prev.completedStages.includes(stage.id)
        ? prev.completedStages
        : [...prev.completedStages, stage.id]
    }));

    setSelectedChoice(null);
    setAnswerStatus(null);
    goTo('stage-complete');
  };

  const handleRecordBossAttempt = (isCorrect: boolean) => {
    setProgress((prev) => ({
      ...prev,
      stats: {
        totalAttempts: prev.stats.totalAttempts + 1,
        correctAnswers: prev.stats.correctAnswers + (isCorrect ? 1 : 0)
      }
    }));
  };

  const handleBossDefeated = () => {
    setProgress((prev) => ({
      ...prev,
      bossDefeated: true,
      completedDate: prev.completedDate ?? formatThaiDate(new Date())
    }));
    goTo('victory');
  };

  const activeStage = STAGES.find((s) => s.id === activeStageId) ?? STAGES[0];
  const nextStage = STAGES.find((s) => s.order === activeStage.order + 1);

  return (
    <div className="relative min-h-screen w-full bg-[#050914]">
      <TopBar
        screen={screen}
        completedStages={progress.completedStages}
        totalDroppedItems={totalDroppedItems}
        maxItems={maxItems}
        bossUnlocked={bossUnlocked}
        bossDefeated={progress.bossDefeated}
        soundEnabled={soundEnabled}
        musicEnabled={musicEnabled}
        onGoHome={() => goTo('title')}
        onOpenHub={() => goTo('hub')}
        onEnterBoss={() => goTo('boss')}
        onToggleSound={handleToggleSound}
        onToggleMusic={handleToggleMusic}
      />

      <main className="relative z-10 w-full">
        <AnimatePresence mode="wait">
          {screen === 'title' && (
            <TitleScreen
              key="title"
              hasProgress={hasProgress}
              completedStages={progress.completedStages}
              completedQuestions={progress.completedQuestions}
              bossUnlocked={bossUnlocked}
              bossDefeated={progress.bossDefeated}
              onStartStory={() => goTo('intro')}
              onOpenHub={() => goTo('hub')}
              onSelectStage={openStageIntro}
              onEnterBoss={() => goTo('boss')}
              onViewCertificate={() => goTo('victory')}
              onReset={handleReset}
            />
          )}

          {screen === 'intro' && (
            <IntroCutscene
              key="intro"
              onComplete={() => openStageIntro('stage-1')}
            />
          )}

          {screen === 'hub' && (
            <StageHub
              key="hub"
              completedQuestions={progress.completedQuestions}
              completedStages={progress.completedStages}
              bossUnlocked={bossUnlocked}
              bossDefeated={progress.bossDefeated}
              hasProgress={hasProgress}
              onSelectStage={openStageIntro}
              onEnterBoss={() => goTo('boss')}
              onViewCertificate={() => goTo('victory')}
              onReset={handleReset}
            />
          )}

          {screen === 'stage-intro' && (
            <StageIntroScreen
              key={`stage-intro-${activeStage.id}`}
              stage={activeStage}
              collectedQuestionIds={progress.completedQuestions[activeStage.id] ?? []}
              onStartQuiz={startActiveStageQuiz}
              onBackHub={() => goTo('hub')}
            />
          )}

          {screen === 'quiz' && (
            <QuizScreen
              key={`quiz-${activeStage.id}`}
              stage={activeStage}
              questionIndex={questionIndex}
              collectedQuestionIds={progress.completedQuestions[activeStage.id] ?? []}
              selectedChoice={selectedChoice}
              answerStatus={answerStatus}
              onBackHub={() => goTo('hub')}
              onSelectChoice={handleSelectChoice}
              onRetry={() => {
                setSelectedChoice(null);
                setAnswerStatus(null);
              }}
              onNext={handleNextQuestion}
            />
          )}

          {screen === 'stage-complete' && (
            <StageCompleteScreen
              key={`complete-${activeStage.id}`}
              stage={activeStage}
              nextStage={nextStage}
              completedStageCount={progress.completedStages.length}
              bossUnlocked={bossUnlocked}
              onContinueNext={() => {
                if (nextStage) openStageIntro(nextStage.id);
                else goTo('hub');
              }}
              onEnterBoss={() => goTo('boss')}
              onBackHub={() => goTo('hub')}
            />
          )}

          {screen === 'boss' && (
            <BossBattle
              key="boss"
              onBackHub={() => goTo('hub')}
              onRecordAttempt={handleRecordBossAttempt}
              onBossDefeated={handleBossDefeated}
            />
          )}

          {screen === 'victory' && (
            <VictoryScreen
              key="victory"
              recipientName={progress.recipientName}
              dateText={progress.completedDate ?? formatThaiDate(new Date())}
              certId={progress.certId}
              accuracy={accuracy}
              onChangeName={(name) => setProgress((prev) => ({ ...prev, recipientName: name }))}
              onBackHub={() => goTo('hub')}
              onResetGame={handleReset}
            />
          )}
        </AnimatePresence>
      </main>
      {/* Cinematic Blackout Warp Scene Transition */}
      <AnimatePresence>
        {isWarping && (
          <motion.div
            key="blackout-warp"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center bg-black"
          >
            <motion.div
              initial={{ scaleX: 0.08, opacity: 0 }}
              animate={{ scaleX: 1, opacity: [0, 0.95, 0] }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className={`h-[3px] w-full ${
                warpTone === 'crimson'
                  ? 'bg-gradient-to-r from-transparent via-rose-400 to-transparent shadow-[0_0_24px_rgba(251,113,133,0.95)]'
                  : warpTone === 'gold'
                    ? 'bg-gradient-to-r from-transparent via-amber-300 to-transparent shadow-[0_0_24px_rgba(251,191,36,0.95)]'
                    : 'bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_24px_rgba(56,189,248,0.95)]'
              }`}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
