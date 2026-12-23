import { motion } from 'framer-motion';
import { Award, CheckCircle2, Lock, Package, Play, RotateCcw, Skull } from 'lucide-react';
import { ARMOR_VISUALS, ASSETS, STAGES } from '../data/gameData';
import type { StageId } from '../types/game';
import { LivingBackground } from './LivingBackground';

interface StageHubProps {
  completedQuestions: Record<StageId, string[]>;
  completedStages: StageId[];
  bossUnlocked: boolean;
  bossDefeated: boolean;
  hasProgress: boolean;
  onSelectStage: (stageId: StageId) => void;
  onEnterBoss: () => void;
  onViewCertificate: () => void;
  onReset: () => void;
}

export function StageHub({
  completedQuestions,
  completedStages,
  bossUnlocked,
  bossDefeated,
  hasProgress,
  onSelectStage,
  onEnterBoss,
  onViewCertificate,
  onReset
}: StageHubProps) {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="relative min-h-screen w-full overflow-hidden bg-[#050914] pt-22 pb-12"
    >
      <div className="fixed inset-0 pointer-events-none">
        <LivingBackground
          src={ASSETS.backgrounds.title}
          tone={bossUnlocked ? 'gold' : 'cyan'}
          imageOpacityClass="opacity-30"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1320px] space-y-6 px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              แผนที่ 4 ด่าน & คลังไอเทมวัคซีนไซเบอร์
            </h1>
            <p className="mt-1.5 max-w-[65ch] text-sm text-slate-300">
              เก็บไอเทมดรอปหมวดละ 4 ชิ้นเพื่อหลอมรวมศาสตราวัคซีนให้ครบทั้ง 4 ชิ้น และปลดล็อกด่านบอสสุดท้าย
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {bossDefeated && (
              <button
                type="button"
                onClick={onViewCertificate}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/70 bg-amber-500/20 px-4 py-2.5 text-sm font-bold text-amber-200 transition-colors hover:bg-amber-500/30 cursor-pointer"
              >
                <Award className="h-4 w-4" />
                ดาวน์โหลดเกียรติบัตร
              </button>
            )}
            {hasProgress && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/85 px-3.5 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-400/60 hover:text-rose-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                เริ่มใหม่
              </button>
            )}
          </div>
        </div>

        {/* Final Boss Gate Banner */}
        <div
          className={`relative overflow-hidden rounded-3xl border p-5 sm:p-6 ${
            bossUnlocked
              ? 'border-amber-400/75 bg-gradient-to-r from-[#24110b]/95 via-[#170c1e]/95 to-[#0b1328]/95 shadow-[0_0_40px_rgba(251,191,36,0.2)]'
              : 'border-slate-700/80 bg-[#081020]/90'
          }`}
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                {bossUnlocked ? <Skull className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                <span>
                  {bossDefeated
                    ? 'พิชิตบอสสำเร็จแล้ว!'
                    : bossUnlocked
                      ? 'ปลดล็อกด่านบอสแล้ว!'
                      : `ด่านบอสถูกล็อก — สะสมศาสตราอีก ${4 - completedStages.length} ชิ้น`}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-white sm:text-2xl">
                ด่านบอสสุดท้าย: จอมบงการแก๊งคอลเซ็นเตอร์ (CYBER SCAM OVERLORD)
              </h2>
              <p className="max-w-[58ch] text-sm text-slate-300">
                นำศาสตราวัคซีนไซเบอร์ทั้ง 4 ชิ้นที่หลอมรวมจากแต่ละหมวด เข้าโค่นจอมบงการเพื่อรับเกียรติบัตร
              </p>
            </div>

            {/* 4 Master Relic Slots + Boss CTA */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                {STAGES.map((s) => {
                  const unlocked = completedStages.includes(s.id);
                  return (
                    <div
                      key={s.id}
                      title={s.masterRelic.name}
                      className={`flex h-14 w-14 flex-col items-center justify-center rounded-xl border transition-all ${
                        unlocked
                          ? 'border-amber-300/80 bg-amber-400/15 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                          : 'border-slate-700 bg-slate-900/90 opacity-45 grayscale'
                      }`}
                    >
                      <img
                        src={s.masterRelic.image}
                        alt={s.masterRelic.name}
                        className="h-10 w-10 object-contain"
                      />
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!bossUnlocked}
                onClick={onEnterBoss}
                className={`inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold transition-all ${
                  bossUnlocked
                    ? 'boss-btn text-white cursor-pointer'
                    : 'border border-slate-700 bg-slate-900 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Skull className="h-4 w-4" />
                {bossDefeated ? 'ท้าสู้บอสอีกครั้ง' : 'เข้าสู่ด่านบอส'}
              </button>
            </div>
          </div>
        </div>

        {/* 4 Stage Cards with Item Drop Inventory */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {STAGES.map((stage) => {
            const collectedIds = completedQuestions[stage.id] ?? [];
            const isDone = completedStages.includes(stage.id);
            const armor = ARMOR_VISUALS[stage.armorTier];

            return (
              <div
                key={stage.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-cyan-400/30 bg-[#071124]/95 transition-colors hover:border-cyan-300/75"
              >
                <div className="relative h-40 w-full overflow-hidden">
                  <img
                    src={stage.background}
                    alt={stage.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071124] via-[#071124]/45 to-transparent" />

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="rounded-lg border border-cyan-300/40 bg-[#050c1a]/85 px-2.5 py-1 font-mono text-xs font-bold text-cyan-200">
                      ด่านที่ {stage.order}
                    </span>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-1 text-xs font-bold text-slate-950">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        ปลดล็อกตราแล้ว
                      </span>
                    )}
                  </div>

                  {/* Master Relic preview on right */}
                  <div className="pointer-events-none absolute right-3 bottom-2 flex items-end gap-2">
                    <img
                      src={armor.boyIdle}
                      alt=""
                      aria-hidden="true"
                      className="h-24 w-auto object-contain drop-shadow-[0_8px_14px_rgba(2,6,23,0.9)]"
                    />
                    <img
                      src={armor.girlIdle}
                      alt=""
                      aria-hidden="true"
                      className="h-24 w-auto object-contain drop-shadow-[0_8px_14px_rgba(2,6,23,0.9)]"
                    />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg font-bold text-white">{stage.title}</h2>
                      <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-200">
                        <img
                          src={stage.masterRelic.image}
                          alt={stage.masterRelic.name}
                          className={`h-5 w-5 object-contain ${isDone ? '' : 'grayscale opacity-60'}`}
                        />
                        <span>{stage.masterRelic.name}</span>
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {stage.summary}
                    </p>
                  </div>

                  {/* 4 Dropped Items Grid */}
                  <div className="mt-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300">
                        <Package className="h-3.5 w-3.5 text-amber-300" />
                        ไอเทมดรอปประจำหมวด
                      </span>
                      <span className="font-mono font-bold text-cyan-300">
                        {collectedIds.length}/{stage.questions.length} ชิ้น
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {stage.questions.map((q) => {
                        const owned = collectedIds.includes(q.id);
                        return (
                          <div
                            key={q.id}
                            title={q.dropItem.name}
                            className={`flex flex-col items-center rounded-xl border p-2 text-center transition-all ${
                              owned
                                ? 'border-amber-300/60 bg-amber-400/12'
                                : 'border-slate-800 bg-slate-900/75 opacity-55'
                            }`}
                          >
                            <img
                              src={q.dropItem.image}
                              alt={q.dropItem.name}
                              className={`h-9 w-9 object-contain ${owned ? '' : 'grayscale'}`}
                            />
                            <span className="mt-1 line-clamp-1 text-[10px] font-medium text-slate-200">
                              {q.dropItem.name}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectStage(stage.id)}
                      className="console-btn mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition-all cursor-pointer"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      {isDone
                        ? 'เล่นทบทวนด่านนี้'
                        : collectedIds.length > 0
                          ? 'เก็บไอเทมต่อให้ครบ'
                          : stage.ctaLabel}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
