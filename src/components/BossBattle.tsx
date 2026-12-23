import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Heart, RotateCcw, ShieldAlert, Skull, Zap } from 'lucide-react';
import { ARMOR_VISUALS, ASSETS, BOSS_DATA } from '../data/gameData';
import { sfx } from '../utils/sound';
import { LivingBackground } from './LivingBackground';

interface BossBattleProps {
  onBackHub: () => void;
  onRecordAttempt: (isCorrect: boolean) => void;
  onBossDefeated: () => void;
}

const CHOICE_LABELS = ['A', 'B', 'C', 'D'] as const;

export function BossBattle({
  onBackHub,
  onRecordAttempt,
  onBossDefeated
}: BossBattleProps) {
  const [waveIndex, setWaveIndex] = useState(0);
  const [bossHp, setBossHp] = useState(BOSS_DATA.maxHp);
  const [playerShield, setPlayerShield] = useState(BOSS_DATA.playerMaxShield);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [answerStatus, setAnswerStatus] = useState<'correct' | 'wrong' | null>(null);
  const [floatingDamage, setFloatingDamage] = useState<string | null>(null);

  const wave = BOSS_DATA.waves[waveIndex];
  const isPlayerDefeated = playerShield <= 0;
  const isBossDown = bossHp <= 0;
  const hpPercent = Math.max(0, Math.round((bossHp / BOSS_DATA.maxHp) * 100));

  const handleSelect = (idx: number) => {
    if (answerStatus !== null || isPlayerDefeated) return;
    setSelectedChoice(idx);
    const isCorrect = idx === wave.answerIndex;
    onRecordAttempt(isCorrect);

    if (isCorrect) {
      setAnswerStatus('correct');
      sfx.bossHit();
      setBossHp((hp) => Math.max(0, hp - BOSS_DATA.damagePerHit));
      setFloatingDamage(`-${BOSS_DATA.damagePerHit} HP`);
      confetti({
        particleCount: 55,
        spread: 80,
        origin: { y: 0.45 },
        colors: ['#FBBF24', '#38BDF8', '#34D399', '#FFFFFF']
      });
    } else {
      setAnswerStatus('wrong');
      sfx.bossDamage();
      setPlayerShield((s) => Math.max(0, s - 1));
      setFloatingDamage('-1 SHIELD');
    }
  };

  useEffect(() => {
    if (!floatingDamage) return;
    const t = window.setTimeout(() => setFloatingDamage(null), 1100);
    return () => window.clearTimeout(t);
  }, [floatingDamage]);

  const handleNext = () => {
    if (isBossDown || waveIndex === BOSS_DATA.waves.length - 1) {
      onBossDefeated();
      return;
    }
    setWaveIndex((w) => w + 1);
    setSelectedChoice(null);
    setAnswerStatus(null);
  };

  const handleRetryWave = () => {
    if (isPlayerDefeated) {
      setWaveIndex(0);
      setBossHp(BOSS_DATA.maxHp);
      setPlayerShield(BOSS_DATA.playerMaxShield);
    }
    setSelectedChoice(null);
    setAnswerStatus(null);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className={`relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0a0410] pt-18 pb-6 ${
        answerStatus === 'wrong' ? 'animate-screen-shake' : ''
      }`}
    >
      {/* Full-bleed Living Boss Arena Background */}
      <LivingBackground
        src={ASSETS.backgrounds.stage4}
        alt="สนามประลองบอสไซเบอร์"
        tone={answerStatus === 'correct' ? 'gold' : 'crimson'}
        imageOpacityClass="opacity-75"
        overlayClassName={
          answerStatus === 'correct'
            ? 'bg-emerald-950/70'
            : answerStatus === 'wrong'
              ? 'bg-rose-950/82'
              : 'bg-gradient-to-b from-[#1a0516]/82 via-[#0b0718]/75 to-[#050814]/90'
        }
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-between px-4 sm:px-8">
        {/* Top Boss HUD Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHub}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/80 bg-[#080d1c]/90 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-amber-400/60 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            ถอยกลับแผนที่
          </button>

          {/* Boss HP Gauge */}
          <div className="flex-1 max-w-[540px] rounded-2xl border border-rose-500/45 bg-[#120614]/90 px-4 py-2.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-rose-300">
                <Skull className="h-4 w-4" />
                {BOSS_DATA.thaiName}
              </span>
              <span className="font-mono text-amber-300">
                HP {bossHp} / {BOSS_DATA.maxHp}
              </span>
            </div>
            <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-slate-900">
              <motion.div
                animate={{ width: `${hpPercent}%` }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-amber-400"
              />
            </div>
          </div>

          {/* Player Shield Hearts */}
          <div className="flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-[#080d1c]/90 px-3.5 py-2">
            <span className="mr-1 text-xs font-semibold text-slate-300">เกราะ:</span>
            {Array.from({ length: BOSS_DATA.playerMaxShield }).map((_, i) => (
              <Heart
                key={i}
                className={`h-4 w-4 transition-all ${
                  i < playerShield
                    ? 'fill-cyan-400 text-cyan-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]'
                    : 'text-slate-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Boss Wave Prompt Frame */}
        <div className="mx-auto mt-3 w-full max-w-[900px]">
          <div className="mb-2 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full border border-rose-400/45 bg-rose-500/20 px-3 py-0.5 font-mono text-xs font-bold text-rose-200">
              {wave.phaseLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/50 bg-amber-400/15 px-3 py-0.5 text-xs font-bold text-amber-200">
              <Zap className="h-3.5 w-3.5" />
              ศาสตราพร้อมใช้งาน: {wave.relicName}
            </span>
          </div>

          <div className="relative flex min-h-[144px] items-center justify-center px-8 py-7 text-center sm:min-h-[170px] sm:px-16 sm:py-8">
            <img
              src={ASSETS.frames.question}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
            />
            <p className="relative z-10 text-balance text-base font-bold leading-relaxed text-white drop-shadow-[0_2px_6px_rgba(2,6,23,0.9)] sm:text-xl">
              {wave.prompt}
            </p>
          </div>
        </div>

        {/* Center Arena: Gold Armor Heroes + Active Relic Weapon + Floating Damage VFX */}
        <div className="relative my-2 flex items-end justify-center gap-6 sm:gap-14">
          <motion.img
            animate={{
              y: answerStatus === 'correct' ? -12 : 0,
              x: answerStatus === 'wrong' ? [-8, 8, -4, 4, 0] : 0
            }}
            src={answerStatus === 'wrong' ? ARMOR_VISUALS.gold.boyFall : ARMOR_VISUALS.gold.boyCheer}
            alt="นักสู้ชายเกราะสีทอง"
            className="animate-float-slow h-36 w-auto object-contain drop-shadow-[0_18px_28px_rgba(2,6,23,0.95)] sm:h-46"
          />

          {/* Active Relic Weapon Orb */}
          <div className="relative mb-6 flex flex-col items-center">
            <span className="animate-pulse-aura absolute -inset-4 rounded-full bg-amber-400/30 blur-2xl" />
            <motion.img
              key={wave.id}
              initial={{ scale: 0.7, rotate: -10 }}
              animate={{
                scale: answerStatus === 'correct' ? 1.25 : 1,
                rotate: answerStatus === 'correct' ? 10 : 0
              }}
              transition={{ type: 'spring', stiffness: 220, damping: 14 }}
              src={wave.relicImage}
              alt={wave.relicName}
              className="relative h-24 w-24 object-contain drop-shadow-[0_10px_22px_rgba(251,191,36,0.65)] sm:h-28 sm:w-28"
            />
            <span className="relative mt-1 rounded-full border border-amber-300/50 bg-[#090d1e]/90 px-3 py-0.5 text-[11px] font-bold text-amber-200">
              {wave.attackName}
            </span>

            <AnimatePresence>
              {floatingDamage && (
                <motion.span
                  initial={{ opacity: 0, y: 8, scale: 0.8 }}
                  animate={{ opacity: 1, y: -42, scale: 1.15 }}
                  exit={{ opacity: 0, y: -68 }}
                  className={`pointer-events-none absolute -top-6 font-mono text-2xl font-extrabold drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] ${
                    floatingDamage.includes('HP') ? 'text-amber-300' : 'text-rose-400'
                  }`}
                >
                  {floatingDamage}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <motion.img
            animate={{
              y: answerStatus === 'correct' ? -12 : 0,
              x: answerStatus === 'wrong' ? [8, -8, 4, -4, 0] : 0
            }}
            src={answerStatus === 'wrong' ? ARMOR_VISUALS.gold.girlFall : ARMOR_VISUALS.gold.girlCheer}
            alt="นักสู้หญิงเกราะสีทอง"
            className="animate-float-slow-delay h-36 w-auto object-contain drop-shadow-[0_18px_28px_rgba(2,6,23,0.95)] sm:h-46"
          />
        </div>

        {/* 4 Choices (A, B, C, D) */}
        <div className="mx-auto grid w-full max-w-[1060px] grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-3">
          {wave.choices.map((choiceText, idx) => {
            const isSelected = selectedChoice === idx;
            let frameSrc: string = ASSETS.frames.answer;
            if (isSelected && answerStatus === 'correct') frameSrc = ASSETS.frames.answerCorrect;
            else if (isSelected && answerStatus === 'wrong') frameSrc = ASSETS.frames.answerWrong;

            return (
              <button
                key={idx}
                type="button"
                disabled={answerStatus !== null}
                onClick={() => handleSelect(idx)}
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
                          : 'border border-amber-400/55 bg-amber-500/20 text-amber-200 group-hover:bg-amber-400 group-hover:text-slate-950'
                    }`}
                  >
                    {CHOICE_LABELS[idx]}
                  </span>
                  <span className="text-sm font-semibold leading-snug text-white sm:text-base">
                    {choiceText}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Boss Result POP-UP */}
      <AnimatePresence>
        {answerStatus !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712]/80 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative flex w-full max-w-[760px] flex-col items-center justify-center px-16 py-16 text-center sm:min-h-[360px] sm:px-28 sm:py-18"
            >
              <img
                src={
                  answerStatus === 'correct'
                    ? ASSETS.frames.popupCorrect
                    : ASSETS.frames.popupWrong
                }
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
              />

              <div className="relative z-10 flex max-w-[420px] flex-col items-center space-y-3">
                {answerStatus === 'correct' ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/50 bg-amber-400/20 px-3 py-0.5 text-xs font-bold text-amber-200">
                      <Zap className="h-3.5 w-3.5" />
                      {wave.attackName} (-100 HP)
                    </span>
                    <h2 className="text-balance text-lg font-extrabold text-white sm:text-xl">
                      {wave.correctPopup}
                    </h2>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="mt-2 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-7 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition-transform hover:scale-[1.03] hover:bg-amber-300 sm:text-base cursor-pointer"
                    >
                      {isBossDown || waveIndex === BOSS_DATA.waves.length - 1
                        ? 'ปิดฉากบอส! รับเกียรติบัตร'
                        : 'ลุยระลอกถัดไป'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/45 bg-rose-500/25 px-3 py-0.5 text-xs font-bold text-rose-100">
                      <ShieldAlert className="h-4 w-4" />
                      {isPlayerDefeated ? 'เกราะป้องกันหมดแล้ว!' : 'โดนบอสโจมตี! (-1 เกราะ)'}
                    </span>
                    <h2 className="text-balance text-base font-bold leading-relaxed text-white sm:text-lg">
                      {wave.wrongPopup}
                    </h2>
                    <button
                      type="button"
                      onClick={handleRetryWave}
                      className="mt-2 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-7 py-3 text-sm font-extrabold text-white shadow-lg transition-transform hover:scale-[1.03] hover:bg-rose-400 sm:text-base cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      {isPlayerDefeated ? 'เริ่มสู้บอสใหม่อีกครั้ง' : 'ตั้งสติแล้วโต้กลับใหม่'}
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
