import { useEffect, useState } from 'react';
import { CyberParticles } from './CyberParticles';

interface LivingBackgroundProps {
  src: string;
  alt?: string;
  tone?: 'cyan' | 'emerald' | 'crimson' | 'gold';
  overlayClassName?: string;
  imageOpacityClass?: string;
}

const ORB_COLORS = {
  cyan: ['bg-cyan-500/20', 'bg-blue-500/20'],
  emerald: ['bg-emerald-500/25', 'bg-cyan-400/20'],
  crimson: ['bg-rose-600/28', 'bg-amber-500/18'],
  gold: ['bg-amber-400/24', 'bg-cyan-400/18']
};

const BEAM_COLORS = {
  cyan: 'from-transparent via-cyan-300/20 to-transparent',
  emerald: 'from-transparent via-emerald-300/25 to-transparent',
  crimson: 'from-transparent via-rose-400/22 to-transparent',
  gold: 'from-transparent via-amber-300/25 to-transparent'
};

export function LivingBackground({
  src,
  alt = '',
  tone = 'cyan',
  overlayClassName = 'cyber-vignette',
  imageOpacityClass = 'opacity-85'
}: LivingBackgroundProps) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mediaQuery?.matches) return;

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -18;
      const ny = (e.clientY / window.innerHeight - 0.5) * -12;
      setParallax({ x: nx, y: ny });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  const [orbA, orbB] = ORB_COLORS[tone];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Parallax Wrapper + Slow Breathing Ken Burns Motion */}
      <div
        className="absolute -inset-6 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`
        }}
      >
        <img
          src={src}
          alt={alt}
          className={`animate-bg-breathe h-full w-full object-cover object-center ${imageOpacityClass}`}
        />
      </div>

      {/* Drifting Atmospheric Glow Orbs */}
      <div
        className={`animate-orb-drift absolute -top-24 left-[12%] h-80 w-80 rounded-full blur-3xl ${orbA}`}
      />
      <div
        className={`animate-orb-drift absolute -right-16 bottom-[10%] h-96 w-96 rounded-full blur-3xl ${orbB}`}
        style={{ animationDelay: '3.2s' }}
      />

      {/* Sweeping Cyber Light Beam */}
      <div
        className={`animate-beam-sweep absolute -top-1/4 h-[150%] w-44 bg-gradient-to-r blur-2xl ${BEAM_COLORS[tone]}`}
      />

      {/* Tint / Vignette Overlay */}
      <div className={`absolute inset-0 transition-colors duration-300 ${overlayClassName}`} />

      {/* Multi-depth Particles & Data Streaks */}
      <CyberParticles tone={tone} />
    </div>
  );
}
