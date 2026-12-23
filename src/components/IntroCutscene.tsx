import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, FastForward } from 'lucide-react';
import { ARMOR_VISUALS, ASSETS, INTRO_DIALOGUES } from '../data/gameData';
import { LivingBackground } from './LivingBackground';

interface IntroCutsceneProps {
  onComplete: () => void;
}

export function IntroCutscene({ onComplete }: IntroCutsceneProps) {
  const [lineIndex, setLineIndex] = useState(0);
  const current = INTRO_DIALOGUES[lineIndex];
  const isLast = lineIndex === INTRO_DIALOGUES.length - 1;

  const handleNext = () => {
    if (isLast) onComplete();
    else setLineIndex((prev) => prev + 1);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#050914] pt-20 pb-8"
    >
      <LivingBackground
        src={ASSETS.backgrounds.title}
        alt="ประตูสู่ด่านทดสอบโลกไซเบอร์"
        tone="cyan"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-between px-4 sm:px-8">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 rounded-full border border-cyan-400/35 bg-[#050d1c]/85 px-4 py-1.5 text-xs font-semibold text-cyan-200">
            <span>บทนำ</span>
            <span className="text-slate-500">•</span>
            <span className="font-mono">
              {lineIndex + 1} / {INTRO_DIALOGUES.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/80 bg-[#050d1c]/85 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white cursor-pointer"
          >
            <FastForward className="h-3.5 w-3.5" />
            ข้ามบทสนทนา
          </button>
        </div>

        {/* Characters Stage */}
        <div className="my-6 flex items-end justify-center gap-8 sm:gap-20">
          <motion.img
            animate={{
              scale: current.speaker === 'boy' ? 1.07 : 0.92,
              opacity: current.speaker === 'boy' ? 1 : 0.5
            }}
            transition={{ duration: 0.3 }}
            src={ARMOR_VISUALS.starter.boyIdle}
            alt="นักสู้ชาย"
            className="h-52 w-auto object-contain drop-shadow-[0_18px_28px_rgba(2,6,23,0.95)] sm:h-80"
          />
          <motion.img
            animate={{
              scale: current.speaker === 'girl' ? 1.07 : 0.92,
              opacity: current.speaker === 'girl' ? 1 : 0.5
            }}
            transition={{ duration: 0.3 }}
            src={ARMOR_VISUALS.starter.girlIdle}
            alt="นักสู้หญิง"
            className="h-52 w-auto object-contain drop-shadow-[0_18px_28px_rgba(2,6,23,0.95)] sm:h-80"
          />
        </div>

        {/* Dialogue Box */}
        <div className="mx-auto w-full max-w-[860px]">
          <div className="relative flex min-h-[176px] flex-col justify-center px-8 py-7 sm:min-h-[200px] sm:px-14 sm:py-8">
            <img
              src={ASSETS.frames.question}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
            />
            <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div className="space-y-2">
                <span
                  className={`inline-block rounded-md px-3 py-0.5 text-xs font-bold ${
                    current.speaker === 'girl'
                      ? 'border border-fuchsia-400/45 bg-fuchsia-500/25 text-fuchsia-200'
                      : 'border border-cyan-400/45 bg-cyan-500/25 text-cyan-200'
                  }`}
                >
                  {current.speakerName}
                </span>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={lineIndex}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="text-lg font-semibold leading-relaxed text-white sm:text-2xl"
                  >
                    “{current.text}”
                  </motion.p>
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="console-btn inline-flex shrink-0 items-center justify-center gap-2 self-end rounded-xl px-6 py-3.5 text-sm font-extrabold text-white transition-all sm:self-center sm:text-base cursor-pointer"
              >
                {isLast ? 'เข้าสู่ด่านที่ 1' : 'ถัดไป'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
