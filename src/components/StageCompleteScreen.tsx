import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { ArrowRight, Map, Skull, Sparkles } from 'lucide-react';
import { ARMOR_VISUALS, ASSETS } from '../data/gameData';
import type { StageData } from '../types/game';
import { sfx } from '../utils/sound';
import { LivingBackground } from './LivingBackground';

interface StageCompleteScreenProps {
  stage: StageData;
  nextStage?: StageData;
  completedStageCount: number;
  bossUnlocked: boolean;
  onContinueNext: () => void;
  onEnterBoss: () => void;
  onBackHub: () => void;
}

export function StageCompleteScreen({
  stage,
  nextStage,
  completedStageCount,
  bossUnlocked,
  onContinueNext,
  onEnterBoss,
  onBackHub
}: StageCompleteScreenProps) {
  const unlockedTier = stage.unlocksArmor ?? stage.armorTier;
  const rewardArmor = ARMOR_VISUALS[unlockedTier];

  useEffect(() => {
    sfx.forge();
    confetti({
      particleCount: 85,
      spread: 85,
      origin: { y: 0.55 },
      colors: ['#38BDF8', '#34D399', '#FBBF24', '#FFFFFF']
    });
  }, [stage.id]);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#050914] pt-20 pb-8"
    >
      <LivingBackground
        src={ASSETS.backgrounds.missionComplete}
        alt="Mission Complete"
        tone="gold"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-between px-4 text-center sm:px-8">
        {/* Mission Complete Banner */}
        <div className="relative flex min-h-[130px] w-full max-w-[620px] flex-col items-center justify-center px-8 py-6">
          <img
            src={ASSETS.frames.question}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
          />
          <div className="relative z-10">
            <h1 className="text-3xl font-extrabold tracking-tight text-cyan-200 drop-shadow-[0_3px_12px_rgba(2,6,23,0.95)] sm:text-4xl">
              Mission Complete
            </h1>
            <p className="mt-1 text-sm font-semibold text-white sm:text-base">
              ผ่านด่านที่ {stage.order}: {stage.title} • รวบรวมไอเทมครบ 4/4!
            </p>
          </div>
        </div>

        {/* Center Relic Forged + Cheering Heroes */}
        <div className="my-4 flex flex-wrap items-center justify-center gap-6 sm:gap-12">
          <motion.img
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            src={rewardArmor.boyCheer}
            alt="นักสู้ชายฉลองชัยชนะ"
            className="animate-float-slow h-44 w-auto object-contain drop-shadow-[0_16px_26px_rgba(2,6,23,0.95)] sm:h-60"
          />

          {/* Forged Master Relic Pedestal */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 16 }}
            className="flex flex-col items-center rounded-3xl border border-amber-300/60 bg-[#061124]/92 px-7 py-5 shadow-[0_0_40px_rgba(251,191,36,0.28)]"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-0.5 text-xs font-bold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              หลอมรวมศาสตราปลดล็อกบอส ({completedStageCount}/4)
            </span>
            <div className="relative my-3 flex h-24 w-24 items-center justify-center">
              <span className="animate-pulse-aura absolute inset-0 rounded-full bg-amber-400/35 blur-xl" />
              <img
                src={stage.masterRelic.image}
                alt={stage.masterRelic.name}
                className="relative h-22 w-22 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)]"
              />
            </div>
            <h2 className="text-lg font-extrabold text-white">{stage.masterRelic.name}</h2>
            <p className="font-mono text-xs text-cyan-300">{stage.masterRelic.enName}</p>
          </motion.div>

          <motion.img
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            src={rewardArmor.girlCheer}
            alt="นักสู้หญิงฉลองชัยชนะ"
            className="animate-float-slow-delay h-44 w-auto object-contain drop-shadow-[0_16px_26px_rgba(2,6,23,0.95)] sm:h-60"
          />
        </div>

        {/* 4 Collected Drops from this stage */}
        <div className="w-full max-w-[700px] rounded-2xl border border-cyan-400/35 bg-[#061022]/90 px-5 py-3.5">
          <p className="text-xs font-bold text-cyan-200">
            ไอเทมที่ดรอปจากด่านนี้ (4/4 ชิ้น) — อัปเกรดเป็น {rewardArmor.name}
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {stage.questions.map((q) => (
              <div
                key={q.id}
                className="flex flex-col items-center rounded-xl border border-slate-700/75 bg-slate-900/85 p-2"
              >
                <img
                  src={q.dropItem.image}
                  alt={q.dropItem.name}
                  className="h-11 w-11 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)]"
                />
                <span className="mt-1 text-[11px] font-medium text-slate-200">
                  {q.dropItem.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Next Action */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {bossUnlocked ? (
            <button
              type="button"
              onClick={onEnterBoss}
              className="boss-btn inline-flex items-center gap-2 rounded-xl px-8 py-4 text-base font-extrabold text-white transition-all cursor-pointer"
            >
              <Skull className="h-5 w-5" />
              ปลดล็อกครบ 4 ตราแล้ว! เข้าสู่ด่านบอสสุดท้าย
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onContinueNext}
              className="console-btn inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-extrabold text-white transition-all sm:text-base cursor-pointer"
            >
              {nextStage ? `ลุยด่านที่ ${nextStage.order}: ${nextStage.shortTitle}` : 'ไปแผนที่ 4 ด่าน'}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onBackHub}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-600/80 bg-[#050d1c]/85 px-5 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white cursor-pointer"
          >
            <Map className="h-4 w-4" />
            แผนที่ & คลังไอเทม
          </button>
        </div>
      </div>
    </motion.section>
  );
}
