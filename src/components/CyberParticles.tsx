interface CyberParticlesProps {
  tone?: 'cyan' | 'emerald' | 'crimson' | 'gold';
}

const PARTICLES = [
  { left: '5%', top: '82%', size: 5, delay: '0s', duration: '5.2s' },
  { left: '12%', top: '68%', size: 4, delay: '1.1s', duration: '4.6s' },
  { left: '19%', top: '88%', size: 6, delay: '0.5s', duration: '6.0s' },
  { left: '28%', top: '74%', size: 3, delay: '2.0s', duration: '4.9s' },
  { left: '37%', top: '85%', size: 5, delay: '0.8s', duration: '5.5s' },
  { left: '46%', top: '72%', size: 4, delay: '1.7s', duration: '4.4s' },
  { left: '54%', top: '89%', size: 6, delay: '0.3s', duration: '5.8s' },
  { left: '63%', top: '70%', size: 4, delay: '2.4s', duration: '4.7s' },
  { left: '72%', top: '84%', size: 5, delay: '1.3s', duration: '5.4s' },
  { left: '81%', top: '66%', size: 3, delay: '0.9s', duration: '4.8s' },
  { left: '88%', top: '80%', size: 6, delay: '1.9s', duration: '5.6s' },
  { left: '94%', top: '74%', size: 4, delay: '0.4s', duration: '4.5s' }
];

const STREAKS = [
  { left: '11%', height: 64, delay: '0.2s', duration: '5.8s' },
  { left: '29%', height: 84, delay: '1.8s', duration: '6.4s' },
  { left: '52%', height: 56, delay: '0.9s', duration: '5.1s' },
  { left: '74%', height: 78, delay: '2.5s', duration: '6.1s' },
  { left: '89%', height: 60, delay: '1.2s', duration: '5.4s' }
];

const COLOR_MAP = {
  cyan: {
    dot: 'bg-cyan-300 shadow-[0_0_12px_rgba(56,189,248,0.95)]',
    streak: 'from-transparent via-cyan-300/60 to-transparent'
  },
  emerald: {
    dot: 'bg-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.95)]',
    streak: 'from-transparent via-emerald-300/65 to-transparent'
  },
  crimson: {
    dot: 'bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.95)]',
    streak: 'from-transparent via-rose-400/65 to-transparent'
  },
  gold: {
    dot: 'bg-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.95)]',
    streak: 'from-transparent via-amber-300/70 to-transparent'
  }
};

export function CyberParticles({ tone = 'cyan' }: CyberParticlesProps) {
  const palette = COLOR_MAP[tone];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="cyber-scanlines absolute inset-0 opacity-55" />

      {/* Rising Cyber Data Streaks */}
      {STREAKS.map((s, idx) => (
        <span
          key={`streak-${idx}`}
          className={`animate-streak-rise absolute bottom-0 w-[2px] rounded-full bg-gradient-to-b ${palette.streak}`}
          style={{
            left: s.left,
            height: s.height,
            animationDelay: s.delay,
            animationDuration: s.duration
          }}
        />
      ))}

      {/* Floating Energy Orbs */}
      {PARTICLES.map((p, idx) => (
        <span
          key={`dot-${idx}`}
          className={`animate-drift-up absolute rounded-full ${palette.dot}`}
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animationDelay: p.delay,
            animationDuration: p.duration
          }}
        />
      ))}
    </div>
  );
}
