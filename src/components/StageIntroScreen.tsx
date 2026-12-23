import { motion } from 'framer-motion';
import { ArrowLeft, Package, Play, Shield } from 'lucide-react';
import { ARMOR_VISUALS, ASSETS } from '../data/gameData';
import type { StageData } from '../types/game';
import { LivingBackground } from './LivingBackground';

interface StageIntroScreenProps {
  stage: StageData;
  collectedQuestionIds: string[];
  onStartQuiz: () => void;
  onBackHub: () => void;
}

export function StageIntroScreen({
  stage,
  collectedQuestionIds,
  onStartQuiz,
  onBackHub
}: StageIntroScreenProps) {
  const armor = ARMOR_VISUALS[stage.armorTier];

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
        tone={stage.armorTier === 'gold' ? 'gold' : 'cyan'}
        imageOpacityClass="opacity-80"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-between px-4 sm:px-8">
        {/* Top Row */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHub}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/80 bg-[#050d1c]/85 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            แผนที่ด่าน
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-[#050d1c]/85 px-4 py-1.5 text-xs font-semibold text-cyan-200">
            <Shield className="h-3.5 w-3.5" style={{ color: armor.accent }} />
            <span>{armor.name}</span>
          </div>
        </div>

        {/* Center Stage Banner Frame */}
        <div className="mx-auto my-3 w-full max-w-[720px]">
          <div className="relative flex min-h-[156px] flex-col items-center justify-center px-8 py-7 text-center sm:min-h-[186px] sm:px-14">
            <img
              src={ASSETS.frames.question}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
            />
            <div className="relative z-10 space-y-2">
              <span className="inline-block rounded-md border border-cyan-400/40 bg-cyan-500/15 px-3 py-0.5 font-mono text-xs font-bold text-cyan-200">
                บททดสอบที่ {stage.order} / 4
              </span>
              <h1 className="text-balance text-2xl font-extrabold text-amber-300 drop-shadow-[0_2px_10px_rgba(2,6,23,0.9)] sm:text-4xl">
                {stage.title}
              </h1>
              <p className="mx-auto max-w-[48ch] text-xs text-slate-200 sm:text-sm">
                {stage.summary}
              </p>
            </div>
          </div>
        </div>

        {/* Characters + Drop Loot Preview + Start CTA */}
        <div className="flex flex-col items-center">
          <div className="flex items-end justify-center gap-8 sm:gap-16">
            <motion.img
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              src={armor.boyIdle}
              alt="นักสู้ชาย"
              className="animate-float-slow h-44 w-auto object-contain drop-shadow-[0_16px_26px_rgba(2,6,23,0.95)] sm:h-60"
            />
            <motion.img
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              src={armor.girlIdle}
              alt="นักสู้หญิง"
              className="animate-float-slow-delay h-44 w-auto object-contain drop-shadow-[0_16px_26px_rgba(2,6,23,0.95)] sm:h-60"
            />
          </div>

          {/* Stage Droppable Items Preview */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-cyan-400/30 bg-[#061124]/90 px-4 py-3">
            <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Package className="h-3.5 w-3.5" />
              ไอเทมดรอปด่านนี้:
            </span>
            {stage.questions.map((q) => {
              const collected = collectedQuestionIds.includes(q.id);
              return (
                <div
                  key={q.id}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                    collected
                      ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                      : 'border-slate-700/80 bg-slate-900/80 text-slate-300'
                  }`}
                >
                  <img
                    src={q.dropItem.image}
                    alt={q.dropItem.name}
                    className={`h-5 w-5 object-contain ${collected ? '' : 'opacity-65 grayscale'}`}
                  />
                  <span>{q.dropItem.name}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={onStartQuiz}
              className="console-btn inline-flex items-center gap-2.5 rounded-2xl px-10 py-4 text-base font-extrabold text-white transition-all sm:text-lg cursor-pointer"
            >
              <Play className="h-5 w-5 fill-current" />
              {stage.ctaLabel}
            </button>
            <p className="text-xs text-slate-300/85">
              เก็บไอเทมดรอปครบ 4 ชิ้น เพื่อหลอมรวม <strong className="text-amber-300">{stage.masterRelic.name}</strong>
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
