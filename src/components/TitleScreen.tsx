import { motion } from 'framer-motion';
import { Award, CheckCircle2, Lock, Play, RotateCcw, Skull } from 'lucide-react';
import { ARMOR_VISUALS, ASSETS, STAGES } from '../data/gameData';
import type { StageId } from '../types/game';
import { LivingBackground } from './LivingBackground';

interface TitleScreenProps {
  hasProgress: boolean;
  completedStages: StageId[];
  completedQuestions: Record<StageId, string[]>;
  bossUnlocked: boolean;
  bossDefeated: boolean;
  onStartStory: () => void;
  onOpenHub: () => void;
  onSelectStage: (stageId: StageId) => void;
  onEnterBoss: () => void;
  onViewCertificate: () => void;
  onReset: () => void;
}

export function TitleScreen({
  hasProgress,
  completedStages,
  completedQuestions,
  bossUnlocked,
  bossDefeated,
  onStartStory,
  onOpenHub,
  onSelectStage,
  onEnterBoss,
  onViewCertificate,
  onReset
}: TitleScreenProps) {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#050914] pt-18 pb-6"
    >
      {/* Full-bleed Living Background */}
      <LivingBackground
        src={ASSETS.backgrounds.title}
        alt="พื้นหลังโลกไซเบอร์"
        tone={bossUnlocked ? 'gold' : 'cyan'}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-1 flex-col items-center justify-center px-4 py-4 sm:px-8">
        {/* Hero Character Composition + Title */}
        <div className="grid w-full grid-cols-1 items-center gap-6 md:grid-cols-[1fr_1.45fr_1fr]">
          {/* Boy Character */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="hidden justify-center md:flex"
          >
            <img
              src={bossUnlocked ? ARMOR_VISUALS.gold.boyCheer : ARMOR_VISUALS.starter.boyIdle}
              alt="ตัวละครนักสู้ชาย"
              className="animate-float-slow h-72 w-auto object-contain drop-shadow-[0_18px_32px_rgba(2,6,23,0.95)] lg:h-88"
            />
          </motion.div>

          {/* Center Title Lockup */}
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex items-center justify-center gap-4 md:hidden">
              <img
                src={ARMOR_VISUALS.starter.boyIdle}
                alt="ตัวละครนักสู้ชาย"
                className="h-36 w-auto object-contain drop-shadow-[0_10px_18px_rgba(2,6,23,0.9)]"
              />
              <img
                src={ARMOR_VISUALS.starter.girlIdle}
                alt="ตัวละครนักสู้หญิง"
                className="h-36 w-auto object-contain drop-shadow-[0_10px_18px_rgba(2,6,23,0.9)]"
              />
            </div>

            <h1 className="text-balance text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_6px_22px_rgba(2,6,23,0.95)] sm:text-5xl lg:text-6xl">
              รู้ทัน ป้องกันได้
              <span className="mt-1.5 block text-cyan-300">Cyber Vaccine</span>
            </h1>

            <p className="mt-3 rounded-full border border-cyan-300/40 bg-[#061326]/90 px-5 py-1.5 text-base font-bold text-amber-300 sm:text-lg">
              กับบททดสอบทั้ง 4 • สะสมไอเทมปลดล็อกด่านบอส
            </p>

            <p className="mt-4 max-w-[48ch] text-sm leading-relaxed text-slate-200 sm:text-base">
              ตอบคำถามจำลองกลโกงไซเบอร์เพื่อรับไอเทมดรอปครบทั้ง 4 หมวด หลอมรวมศาสตราวัคซีน 4 ชิ้น
              ปลดล็อกด่านบอสจอมบงการ และรับเกียรติบัตร
            </p>

            {/* Primary Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onStartStory}
                className="console-btn inline-flex items-center gap-2 rounded-xl px-8 py-4 text-base font-extrabold text-white transition-all sm:text-lg cursor-pointer"
              >
                <Play className="h-5 w-5 fill-current" />
                {hasProgress ? 'เริ่มเนื้อเรื่องตั้งแต่ต้น' : 'เริ่มต้นการผจญภัย'}
              </button>

              {hasProgress && (
                <button
                  type="button"
                  onClick={onOpenHub}
                  className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/50 bg-[#07152b]/90 px-5 py-4 text-sm font-bold text-cyan-100 transition-colors hover:border-cyan-300 hover:bg-[#0c203d] cursor-pointer"
                >
                  แผนที่ด่าน & คลังไอเทม
                </button>
              )}

              {bossUnlocked && (
                <button
                  type="button"
                  onClick={onEnterBoss}
                  className="boss-btn inline-flex items-center gap-2 rounded-xl px-6 py-4 text-sm font-extrabold text-white transition-all sm:text-base cursor-pointer"
                >
                  <Skull className="h-5 w-5" />
                  {bossDefeated ? 'สู้บอสอีกครั้ง' : 'เข้าสู่ด่านบอส!'}
                </button>
              )}

              {bossDefeated && (
                <button
                  type="button"
                  onClick={onViewCertificate}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-400/70 bg-amber-500/20 px-5 py-4 text-sm font-bold text-amber-200 transition-colors hover:bg-amber-500/30 cursor-pointer"
                >
                  <Award className="h-4 w-4" />
                  รับเกียรติบัตร
                </button>
              )}
            </div>
          </div>

          {/* Girl Character */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="hidden justify-center md:flex"
          >
            <img
              src={bossUnlocked ? ARMOR_VISUALS.gold.girlCheer : ARMOR_VISUALS.starter.girlIdle}
              alt="ตัวละครนักสู้หญิง"
              className="animate-float-slow-delay h-72 w-auto object-contain drop-shadow-[0_18px_32px_rgba(2,6,23,0.95)] lg:h-88"
            />
          </motion.div>
        </div>

        {/* Bottom 4 Stage Cards + Boss Gate Preview */}
        <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STAGES.map((stage) => {
            const isDone = completedStages.includes(stage.id);
            const dropCount = completedQuestions[stage.id]?.length ?? 0;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onSelectStage(stage.id)}
                className="group relative overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#071326]/90 text-left transition-all hover:-translate-y-1 hover:border-cyan-300 cursor-pointer"
              >
                <div className="relative h-24 w-full overflow-hidden">
                  <img
                    src={stage.background}
                    alt={stage.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071326] via-[#071326]/35 to-transparent" />
                  <span className="absolute top-2 left-2 rounded-md border border-cyan-300/40 bg-[#050c1a]/85 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-200">
                    ด่าน {stage.order}
                  </span>
                  <img
                    src={stage.masterRelic.image}
                    alt={stage.masterRelic.name}
                    className={`absolute right-2 bottom-1.5 h-10 w-10 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)] transition-all ${
                      isDone ? 'opacity-100 scale-105' : 'opacity-60 grayscale'
                    }`}
                  />
                  {isDone && (
                    <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                      <CheckCircle2 className="h-3 w-3" />
                      ครบแล้ว
                    </span>
                  )}
                </div>
                <div className="px-3 py-2.5">
                  <h2 className="line-clamp-1 text-xs font-bold text-white group-hover:text-cyan-200 sm:text-sm">
                    {stage.title}
                  </h2>
                  <p className="mt-0.5 font-mono text-[11px] text-amber-300/90">
                    ดรอปไอเทม {dropCount}/{stage.questions.length}
                  </p>
                </div>
              </button>
            );
          })}

          {/* 5th Card: Final Boss Gate */}
          <button
            type="button"
            disabled={!bossUnlocked}
            onClick={onEnterBoss}
            className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-3.5 text-left transition-all ${
              bossUnlocked
                ? 'border-amber-400/80 bg-gradient-to-br from-amber-950/85 via-[#1c0c14]/90 to-[#090d1a]/95 hover:-translate-y-1 cursor-pointer'
                : 'border-slate-700/80 bg-[#070d1c]/90 opacity-85 cursor-not-allowed'
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                  bossUnlocked
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                FINAL BOSS
              </span>
              {bossUnlocked ? (
                <Skull className="h-5 w-5 text-amber-300" />
              ) : (
                <Lock className="h-4 w-4 text-slate-400" />
              )}
            </div>
            <div className="mt-2">
              <h2 className="text-sm font-extrabold text-white">จอมบงการไซเบอร์</h2>
              <p className="mt-1 text-[11px] leading-snug text-slate-300">
                {bossUnlocked
                  ? 'ปลดล็อกแล้ว! กดเพื่อท้าประลองบอส'
                  : `สะสมตราครบ 4 ด่านเพื่อปลดล็อก (${completedStages.length}/4)`}
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Institutional Credit Footer */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 pt-2 text-xs text-slate-300/80 sm:px-8">
        <p>
          โครงการ PIM MOOC • งานวินัยนักศึกษาและชุมชนสัมพันธ์ สำนักกิจการนักศึกษา สถาบันการจัดการปัญญาภิวัฒน์
        </p>
        {hasProgress && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/80 bg-[#050c1a]/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-rose-400/60 hover:text-rose-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            ล้างความคืบหน้าเริ่มใหม่
          </button>
        )}
      </div>
    </motion.section>
  );
}
