import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Award, Download, Map, Printer, RotateCcw } from 'lucide-react';
import { ARMOR_VISUALS, ASSETS } from '../data/gameData';
import { downloadCertificatePng, drawCertificateToCanvas } from '../utils/certificate';
import { sfx } from '../utils/sound';
import { LivingBackground } from './LivingBackground';

interface VictoryScreenProps {
  recipientName: string;
  dateText: string;
  certId: string;
  accuracy: number;
  onChangeName: (name: string) => void;
  onBackHub: () => void;
  onResetGame: () => void;
}

export function VictoryScreen({
  recipientName,
  dateText,
  certId,
  accuracy,
  onChangeName,
  onBackHub,
  onResetGame
}: VictoryScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    sfx.victory();
    const fire = (originX: number) =>
      confetti({
        particleCount: 65,
        angle: originX < 0.5 ? 60 : 120,
        spread: 70,
        origin: { x: originX, y: 0.6 },
        colors: ['#38BDF8', '#FBBF24', '#34D399', '#FFFFFF']
      });
    fire(0.16);
    fire(0.84);
    const t = window.setTimeout(() => {
      confetti({
        particleCount: 95,
        spread: 100,
        origin: { y: 0.48 },
        colors: ['#38BDF8', '#FBBF24', '#34D399']
      });
    }, 360);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const draw = () => {
      if (!canvasRef.current) return;
      drawCertificateToCanvas(canvasRef.current, {
        recipientName,
        dateText,
        certId,
        accuracy
      });
    };
    draw();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(draw).catch(() => {});
    }
  }, [recipientName, dateText, certId, accuracy]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    downloadCertificatePng(canvasRef.current, recipientName);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="relative min-h-screen w-full overflow-hidden bg-[#050914] pt-20 pb-12"
    >
      <div className="no-print fixed inset-0 pointer-events-none">
        <LivingBackground
          src={ASSETS.backgrounds.missionComplete}
          alt="Mission Complete"
          tone="gold"
          imageOpacityClass="opacity-55"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1080px] space-y-6 px-4 sm:px-8">
        {/* Scene 42 & 43 Hero Celebration */}
        <div className="no-print flex flex-col items-center text-center">
          <div className="flex items-end justify-center gap-6 sm:gap-14">
            <img
              src={ARMOR_VISUALS.gold.boyCheer}
              alt="นักสู้ชายในชุดเกราะสีทอง"
              className="animate-float-slow h-40 w-auto object-contain drop-shadow-[0_16px_26px_rgba(2,6,23,0.95)] sm:h-52"
            />
            <img
              src={ARMOR_VISUALS.gold.girlCheer}
              alt="นักสู้หญิงในชุดเกราะสีทอง"
              className="animate-float-slow-delay h-40 w-auto object-contain drop-shadow-[0_16px_26px_rgba(2,6,23,0.95)] sm:h-52"
            />
          </div>

          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-amber-300 drop-shadow-[0_4px_16px_rgba(2,6,23,0.95)] sm:text-5xl">
            Mission Complete
          </h1>
          <p className="mt-2 max-w-[58ch] text-sm font-medium leading-relaxed text-white sm:text-base">
            ยินดีด้วย! คุณผ่านบททดสอบ รู้ทัน ป้องกันได้ Cyber Vaccine ครบทั้ง 4 ด่าน และพิชิตด่านบอสเรียบร้อยแล้ว
          </p>

          {/* Name Input Form */}
          <div className="mt-5 w-full max-w-[580px] rounded-2xl border border-cyan-400/45 bg-[#061124]/92 p-4 sm:p-5">
            <label
              htmlFor="recipient-name"
              className="mb-2 flex items-center justify-center gap-2 text-sm font-bold text-cyan-200"
            >
              <Award className="h-4 w-4 text-amber-300" />
              กรอก ชื่อ-สกุล เพื่อดาวน์โหลดเกียรติบัตร
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="recipient-name"
                type="text"
                value={recipientName}
                onChange={(e) => onChangeName(e.target.value)}
                placeholder="พิมพ์ชื่อ-นามสกุลของคุณที่นี่..."
                maxLength={60}
                className="flex-1 rounded-xl border border-cyan-400/40 bg-[#040a17] px-4 py-3 text-sm font-medium text-white placeholder:text-slate-400 focus:border-cyan-300"
              />
              <button
                type="button"
                onClick={handleDownload}
                className="console-btn inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold text-white transition-all cursor-pointer"
              >
                <Download className="h-4 w-4" />
                ดาวน์โหลด PNG
              </button>
            </div>
          </div>
        </div>

        {/* Certificate Canvas */}
        <div className="print-only-cert overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#071022]/95 p-3 shadow-2xl sm:p-5">
          <canvas
            ref={canvasRef}
            className="h-auto w-full rounded-xl border border-slate-800 bg-[#071022]"
          />
        </div>

        {/* Bottom Controls */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600/80 bg-[#071124]/90 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              พิมพ์เกียรติบัตร
            </button>
            <button
              type="button"
              onClick={onBackHub}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600/80 bg-[#071124]/90 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white cursor-pointer"
            >
              <Map className="h-4 w-4" />
              กลับแผนที่ & คลังไอเทม
            </button>
          </div>

          <button
            type="button"
            onClick={onResetGame}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600/80 bg-[#071124]/90 px-4 py-2.5 text-sm font-semibold text-slate-300 transition-colors hover:border-rose-400/60 hover:text-rose-200 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            เล่นใหม่อีกครั้ง
          </button>
        </div>
      </div>
    </motion.section>
  );
}
