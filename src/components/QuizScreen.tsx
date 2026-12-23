import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, ShieldAlert, Sparkles } from 'lucide-react';
import { ARMOR_VISUALS, ASSETS } from '../data/gameData';
import type { StageData } from '../types/game';
import { LivingBackground } from './LivingBackground';

interface QuizScreenProps {
  stage: StageData;
  questionIndex: number;
  collectedQuestionIds: string[];
  selectedChoice: number | null;
  answerStatus: 'correct' | 'wrong' | null;
  onBackHub: () => void;
  onSelectChoice: (choiceIndex: number) => void;
  onRetry: () => void;
  onNext: () => void;
}

const CHOICE_LABELS = ['A', 'B', 'C', 'D'] as const;

export function QuizScreen({
  stage,
  questionIndex,
  collectedQuestionIds,
  selectedChoice,
  answerStatus,
  onBackHub,
  onSelectChoice,
  onRetry,
  onNext
}: QuizScreenProps) {
  const question = stage.questions[questionIndex];
  const armor = ARMOR_VISUALS[stage.armorTier];
  const isLastQuestion = questionIndex === stage.questions.length - 1;

  // Confetti spark burst on correct answer + item drop
  useEffect(() => {
    if (answerStatus === 'correct') {
      confetti({
        particleCount: 42,
        spread: 68,
        origin: { y: 0.52 },
        colors: ['#34D399', '#38BDF8', '#FBBF24', '#FFFFFF']
      });
    }
  }, [answerStatus, question.id]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (answerStatus === null) {
        if (key === 'a' || key === '1') onSelectChoice(0);
        if (key === 'b' || key === '2') onSelectChoice(1);
        if (key === 'c' || key === '3') onSelectChoice(2);
        if (key === 'd' || key === '4') onSelectChoice(3);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (answerStatus === 'correct') onNext();
        else onRetry();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answerStatus, onNext, onRetry, onSelectChoice]);

  const boySprite =
    answerStatus === 'correct'
      ? armor.boyCheer
      : answerStatus === 'wrong'
        ? armor.boyFall
        : armor.boyIdle;

  const girlSprite =
    answerStatus === 'correct'
      ? armor.girlCheer
      : answerStatus === 'wrong'
        ? armor.girlFall
        : armor.girlIdle;

  return (
    <motion.section
      key={`${stage.id}-${question.id}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className={`relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#050914] pt-18 pb-6 ${
        answerStatus === 'wrong' ? 'animate-screen-shake' : ''
      }`}
    >
      {/* Full-bleed Living Stage Background with Dynamic Storyboard Tint */}
      <LivingBackground
        src={stage.background}
        alt={stage.title}
        tone={answerStatus === 'correct' ? 'emerald' : answerStatus === 'wrong' ? 'crimson' : 'cyan'}
        imageOpacityClass="opacity-95"
        overlayClassName={
          answerStatus === 'correct'
            ? 'bg-emerald-950/72'
            : answerStatus === 'wrong'
              ? 'bg-rose-950/78'
              : 'bg-[#050a16]/62'
        }
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-between px-4 sm:px-8">
        {/* Top Stage HUD + Live 4-Item Drop Tray */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackHub}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/80 bg-[#050d1c]/85 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              แผนที่
            </button>
            <span className="rounded-lg border border-cyan-400/35 bg-[#050d1c]/85 px-3 py-1.5 text-xs font-bold text-cyan-200 sm:text-sm">
              ด่าน {stage.order}: {stage.title}
            </span>
          </div>

          {/* 4-Slot Live Item Drop Tray */}
          <div className="flex items-center gap-2 rounded-2xl border border-cyan-400/30 bg-[#050d1c]/88 px-3 py-1.5">
            <span className="font-mono text-xs font-bold text-slate-300">
              ข้อ {questionIndex + 1}/{stage.questions.length}
            </span>
            <div className="flex items-center gap-1.5">
              {stage.questions.map((q, idx) => {
                const isDropped = collectedQuestionIds.includes(q.id);
                const isCurrent = idx === questionIndex;
                return (
                  <div
                    key={q.id}
                    title={q.dropItem.name}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-all ${
                      isDropped
                        ? 'border-amber-300/80 bg-amber-400/20 shadow-[0_0_12px_rgba(251,191,36,0.4)]'
                        : isCurrent
                          ? 'border-cyan-400 bg-cyan-500/20'
                          : 'border-slate-700 bg-slate-900/80 opacity-45'
                    }`}
                  >
                    <img
                      src={q.dropItem.image}
                      alt={q.dropItem.name}
                      className={`h-6 w-6 object-contain ${isDropped ? '' : 'grayscale opacity-70'}`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Question HUD Frame */}
        <div className="mx-auto mt-3 w-full max-w-[880px]">
          <div className="relative flex min-h-[144px] items-center justify-center px-8 py-7 text-center sm:min-h-[174px] sm:px-16 sm:py-8">
            <img
              src={ASSETS.frames.question}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
            />
            <p className="relative z-10 text-balance text-base font-bold leading-relaxed text-white drop-shadow-[0_2px_6px_rgba(2,6,23,0.9)] sm:text-xl lg:text-2xl">
              {question.prompt}
            </p>
          </div>
        </div>

        {/* Center Heroes Stage */}
        <div className="my-2 flex items-end justify-center gap-8 sm:gap-20">
          <motion.img
            key={`boy-${answerStatus ?? 'idle'}`}
            initial={{ opacity: 0.75, y: answerStatus === 'correct' ? 12 : 0 }}
            animate={{
              opacity: 1,
              y: answerStatus === 'correct' ? -10 : 0,
              x: answerStatus === 'wrong' ? [-8, 8, -5, 5, 0] : 0
            }}
            transition={{ duration: 0.35 }}
            src={boySprite}
            alt="นักสู้ชาย"
            className={`w-auto object-contain drop-shadow-[0_18px_28px_rgba(2,6,23,0.95)] ${
              answerStatus === 'wrong' ? 'h-28 sm:h-36' : 'h-36 sm:h-48 lg:h-52'
            }`}
          />
          <motion.img
            key={`girl-${answerStatus ?? 'idle'}`}
            initial={{ opacity: 0.75, y: answerStatus === 'correct' ? 12 : 0 }}
            animate={{
              opacity: 1,
              y: answerStatus === 'correct' ? -10 : 0,
              x: answerStatus === 'wrong' ? [8, -8, 5, -5, 0] : 0
            }}
            transition={{ duration: 0.35 }}
            src={girlSprite}
            alt="นักสู้หญิง"
            className={`w-auto object-contain drop-shadow-[0_18px_28px_rgba(2,6,23,0.95)] ${
              answerStatus === 'wrong' ? 'h-28 sm:h-36' : 'h-36 sm:h-48 lg:h-52'
            }`}
          />
        </div>

        {/* 4 Answer Choices (A, B, C, D) */}
        <div className="mx-auto grid w-full max-w-[1060px] grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-3">
          {question.choices.map((choiceText, idx) => {
            const isSelected = selectedChoice === idx;
            let frameSrc: string = ASSETS.frames.answer;
            if (isSelected && answerStatus === 'correct') {
              frameSrc = ASSETS.frames.answerCorrect;
            } else if (isSelected && answerStatus === 'wrong') {
              frameSrc = ASSETS.frames.answerWrong;
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answerStatus !== null}
                onClick={() => onSelectChoice(idx)}
                className={`group relative flex min-h-[82px] w-full items-center px-5 py-4 text-left transition-transform sm:min-h-[92px] sm:px-7 ${
                  answerStatus === null
                    ? 'hover:-translate-y-0.5 hover:brightness-110 cursor-pointer'
                    : 'cursor-default'
                }`}
              >
                <img
                  src={frameSrc}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
                />
                <div className="relative z-10 flex items-center gap-4">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-base font-extrabold ${
                      isSelected && answerStatus === 'correct'
                        ? 'bg-emerald-400 text-slate-950'
                        : isSelected && answerStatus === 'wrong'
                          ? 'bg-rose-500 text-white'
                          : 'border border-cyan-400/50 bg-cyan-500/20 text-cyan-200 group-hover:bg-cyan-400 group-hover:text-slate-950'
                    }`}
                  >
                    {CHOICE_LABELS[idx]}
                  </span>
                  <span className="text-sm font-semibold leading-snug text-white drop-shadow-[0_1px_4px_rgba(2,6,23,0.9)] sm:text-base">
                    {choiceText}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Storyboard POP-UP Overlay with Item Drop VFX */}
      <AnimatePresence>
        {answerStatus !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712]/78 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex w-full max-w-[760px] flex-col items-center justify-center px-16 py-16 text-center sm:min-h-[380px] sm:px-28 sm:py-18"
            >
              <img
                src={
                  answerStatus === 'correct'
                    ? ASSETS.frames.popupCorrect
                    : ASSETS.frames.popupWrong
                }
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none drop-shadow-[0_24px_48px_rgba(0,0,0,0.9)]"
              />

              <div className="relative z-10 flex max-w-[420px] flex-col items-center space-y-2.5 sm:space-y-3">
                {answerStatus === 'correct' ? (
                  <>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/45 bg-emerald-400/20 px-3 py-0.5 text-xs font-bold text-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      ตอบถูกต้อง
                    </div>

                    {/* Item Drop Reward Burst */}
                    <motion.div
                      initial={{ scale: 0.4, rotate: -14, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.08 }}
                      className="flex items-center gap-3 rounded-2xl border border-amber-300/60 bg-[#051a14]/90 px-4 py-2 shadow-[0_0_24px_rgba(251,191,36,0.28)]"
                    >
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                        <span className="animate-pulse-aura absolute inset-0 rounded-full bg-amber-400/35 blur-md" />
                        <img
                          src={question.dropItem.image}
                          alt={question.dropItem.name}
                          className="relative h-11 w-11 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]"
                        />
                      </div>
                      <div className="text-left">
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-amber-300">
                          <Sparkles className="h-3 w-3" />
                          ITEM DROP +1
                        </span>
                        <p className="text-sm font-extrabold text-white">{question.dropItem.name}</p>
                      </div>
                    </motion.div>

                    <h2 className="text-balance text-lg font-extrabold text-white drop-shadow-[0_2px_8px_rgba(2,6,23,0.9)] sm:text-xl">
                      {question.correctPopup}
                    </h2>
                    <p className="text-xs leading-relaxed text-emerald-100/95 sm:text-sm">
                      {question.vaccineTip}
                    </p>
                    <button
                      type="button"
                      onClick={onNext}
                      className="mt-1 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-7 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg transition-transform hover:scale-[1.03] hover:bg-emerald-300 sm:text-base cursor-pointer"
                    >
                      {isLastQuestion ? 'หลอมรวมตราประจำด่าน!' : 'ไปยังข้อถัดไป'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="inline-flex items-center gap-2 rounded-full border border-rose-300/45 bg-rose-500/25 px-3.5 py-1 text-xs font-bold text-rose-100">
                      <ShieldAlert className="h-4 w-4" />
                      ระวังภัยไซเบอร์!
                    </div>
                    <h2 className="text-balance text-base font-bold leading-relaxed text-white drop-shadow-[0_2px_8px_rgba(2,6,23,0.9)] sm:text-xl">
                      {question.wrongPopup}
                    </h2>
                    <button
                      type="button"
                      onClick={onRetry}
                      className="mt-2 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-7 py-3 text-sm font-extrabold text-white shadow-lg transition-transform hover:scale-[1.03] hover:bg-rose-400 sm:text-base cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      ย้อนกลับไปเลือกคำตอบใหม่
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
