import { useEffect, useState } from 'react';
import {
  Map,
  Maximize2,
  Minimize2,
  Music,
  Package,
  ShieldCheck,
  Skull,
  Volume2,
  VolumeX
} from 'lucide-react';
import { STAGES } from '../data/gameData';
import type { ScreenId, StageId } from '../types/game';

interface TopBarProps {
  screen: ScreenId;
  completedStages: StageId[];
  totalDroppedItems: number;
  maxItems: number;
  bossUnlocked: boolean;
  bossDefeated: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onGoHome: () => void;
  onOpenHub: () => void;
  onEnterBoss: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export function TopBar({
  screen,
  completedStages,
  totalDroppedItems,
  maxItems,
  bossUnlocked,
  bossDefeated,
  soundEnabled,
  musicEnabled,
  onGoHome,
  onOpenHub,
  onEnterBoss,
  onToggleSound,
  onToggleMusic
}: TopBarProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <header className="no-print fixed top-0 inset-x-0 z-40 border-b border-cyan-400/20 bg-[#040915]/80 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 rounded-lg text-left transition-opacity hover:opacity-90 cursor-pointer"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-400/45 bg-cyan-500/15 text-cyan-300">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-extrabold tracking-tight text-white sm:text-base">
              Cyber Vaccine
            </span>
            <span className="hidden text-[11px] text-cyan-200/80 md:block">
              รู้ทัน ป้องกันได้ กับ วัคซีนไซเบอร์
            </span>
          </span>
        </button>

        {/* Center Relic & Item Drop HUD */}
        <div className="hidden items-center gap-3 lg:flex">
          <div className="flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-[#071226]/90 px-3 py-1 text-xs font-semibold text-slate-200">
            <Package className="h-3.5 w-3.5 text-amber-300" />
            <span className="text-slate-400">ไอเทมดรอป</span>
            <span className="font-mono font-bold text-amber-300">
              {totalDroppedItems}/{maxItems}
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-[#071226]/90 px-2.5 py-1">
            {STAGES.map((s) => {
              const unlocked = completedStages.includes(s.id);
              return (
                <div
                  key={s.id}
                  title={`${s.masterRelic.name} (${unlocked ? 'ปลดล็อกแล้ว' : 'ยังไม่ปลดล็อก'})`}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border transition-all ${
                    unlocked
                      ? 'border-amber-300/80 bg-amber-400/20 shadow-[0_0_10px_rgba(251,191,36,0.45)]'
                      : 'border-slate-700 bg-slate-900/80 opacity-40 grayscale'
                  }`}
                >
                  <img
                    src={s.masterRelic.image}
                    alt={s.masterRelic.name}
                    className="h-5 w-5 object-contain"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {bossUnlocked && screen !== 'boss' && (
            <button
              type="button"
              onClick={onEnterBoss}
              className="boss-btn inline-flex items-center gap-1.5 rounded-lg border border-amber-300/80 px-2.5 py-1.5 text-xs font-bold text-white transition-all sm:px-3 cursor-pointer"
            >
              <Skull className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{bossDefeated ? 'ท้าด่านบอสอีกครั้ง' : 'เข้าสู่ด่านบอส!'}</span>
              <span className="sm:hidden">บอส</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHub}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 sm:text-sm cursor-pointer ${
              screen === 'hub'
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-700/80 bg-slate-900/85 text-slate-200 hover:border-cyan-400/60 hover:text-white'
            }`}
          >
            <Map className="h-4 w-4" />
            <span className="hidden sm:inline">แผนที่ & คลังไอเทม</span>
            <span className="sm:hidden">แผนที่</span>
          </button>

          {/* Background Music Toggle */}
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? 'ปิดเพลงประกอบ' : 'เปิดเพลงประกอบ'}
            title={musicEnabled ? 'ปิดเพลงประกอบ (BGM)' : 'เปิดเพลงประกอบ (BGM)'}
            className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors sm:h-9 sm:px-2.5 cursor-pointer ${
              musicEnabled
                ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                : 'border-slate-700/80 bg-slate-900/85 text-slate-400 hover:text-white'
            }`}
          >
            <Music className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{musicEnabled ? 'BGM' : 'ปิดเพลง'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'ออกจากโหมดเต็มจอ' : 'ขยายเต็มจอ'}
            title={isFullscreen ? 'ออกจากโหมดเต็มจอ' : 'ขยายเต็มจอ'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/85 text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white sm:h-9 sm:w-9 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4 text-cyan-300" /> : <Maximize2 className="h-4 w-4 text-cyan-300" />}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
            title={soundEnabled ? 'ปิดเสียงเอฟเฟกต์ (SFX)' : 'เปิดเสียงเอฟเฟกต์ (SFX)'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/85 text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white sm:h-9 sm:w-9 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-cyan-300" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
          </button>
        </div>
      </div>
    </header>
  );
}
