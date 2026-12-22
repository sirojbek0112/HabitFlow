import {
  Crown,
  Flame,
  Heart,
  Leaf,
  Lock,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import type { AchievementDef } from '../types/habit';

export function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 420 205"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full max-w-[390px] select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="hfHeroGlow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#C4B5FD" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hfPedestal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#A5B4FC" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="hfTargetRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
        <linearGradient id="hfGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="48%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="hfGoldLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="hfCalHead" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id="hfLeaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
        <filter id="hfSoftShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#1E1B4B" floodOpacity="0.28" />
        </filter>
      </defs>

      {/* Ambient halo */}
      <ellipse cx="220" cy="122" rx="185" ry="76" fill="url(#hfHeroGlow)" />

      {/* Decorative background leaves */}
      <path d="M52 178 C38 148, 36 122, 56 104 C62 128, 66 154, 52 178 Z" fill="url(#hfLeaf)" opacity="0.65" />
      <path d="M62 178 C54 152, 66 130, 82 122 C79 144, 72 162, 62 178 Z" fill="#C4B5FD" opacity="0.55" />
      <path d="M366 176 C378 148, 384 126, 368 106 C358 130, 355 152, 366 176 Z" fill="url(#hfLeaf)" opacity="0.62" />
      <path d="M352 176 C362 156, 356 134, 342 124 C341 146, 345 162, 352 176 Z" fill="#A5B4FC" opacity="0.52" />

      {/* Sparkles */}
      <path d="M168 38 L171 45 L178 48 L171 51 L168 58 L165 51 L158 48 L165 45 Z" fill="#FFFFFF" opacity="0.88" />
      <path d="M292 26 L294 31 L299 33 L294 35 L292 40 L290 35 L285 33 L290 31 Z" fill="#FEF08A" opacity="0.92" />
      <circle cx="384" cy="68" r="3" fill="#FFFFFF" opacity="0.7" />
      <circle cx="145" cy="24" r="2.5" fill="#DDD6FE" opacity="0.8" />
      <circle cx="348" cy="36" r="2" fill="#FFFFFF" opacity="0.65" />

      {/* Pedestals */}
      <ellipse cx="102" cy="176" rx="64" ry="16" fill="url(#hfPedestal)" opacity="0.88" />
      <ellipse cx="218" cy="184" rx="88" ry="20" fill="url(#hfPedestal)" opacity="0.96" />
      <ellipse cx="326" cy="176" rx="58" ry="15" fill="url(#hfPedestal)" opacity="0.9" />

      {/* Target board (left) */}
      <g filter="url(#hfSoftShadow)">
        <ellipse cx="96" cy="116" rx="52" ry="56" fill="#312E81" transform="rotate(-10 96 116)" />
        <ellipse cx="102" cy="114" rx="48" ry="52" fill="#EEF2FF" transform="rotate(-10 102 114)" />
        <ellipse cx="102" cy="114" rx="37" ry="40" fill="url(#hfTargetRing)" transform="rotate(-10 102 114)" />
        <ellipse cx="102" cy="114" rx="25" ry="27" fill="#FFFFFF" transform="rotate(-10 102 114)" />
        <ellipse cx="102" cy="114" rx="14" ry="15" fill="#6366F1" transform="rotate(-10 102 114)" />
        <ellipse cx="102" cy="114" rx="6" ry="7" fill="#FDE047" transform="rotate(-10 102 114)" />
        {/* Dart arrow */}
        <line x1="103" y1="114" x2="148" y2="62" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
        <line x1="103" y1="114" x2="147" y2="61" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
        <polygon points="145,56 164,46 155,66" fill="#FACC15" />
        <polygon points="143,66 156,74 166,57" fill="#FB923C" />
      </g>

      {/* Tilted Calendar (center) */}
      <g filter="url(#hfSoftShadow)" transform="rotate(-8 216 118)">
        <rect x="164" y="64" width="106" height="106" rx="16" fill="#FFFFFF" />
        <path d="M164 80 C164 71.2 171.2 64 180 64 H254 C262.8 64 270 71.2 270 80 V91 H164 V80 Z" fill="url(#hfCalHead)" />
        {/* Rings */}
        <rect x="180" y="53" width="9" height="20" rx="4.5" fill="#E0E7FF" />
        <rect x="200" y="53" width="9" height="20" rx="4.5" fill="#E0E7FF" />
        <rect x="220" y="53" width="9" height="20" rx="4.5" fill="#E0E7FF" />
        <rect x="240" y="53" width="9" height="20" rx="4.5" fill="#E0E7FF" />
        {/* Grid tiles */}
        <g>
          {/* Row 1 */}
          <rect x="176" y="102" width="18" height="18" rx="5" fill="#EC4899" />
          <path d="M180 111 L183.5 114.5 L190 107.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="199" y="102" width="18" height="18" rx="5" fill="#E0E7FF" />
          <rect x="222" y="102" width="18" height="18" rx="5" fill="#E0E7FF" />
          <rect x="245" y="102" width="18" height="18" rx="5" fill="#E0E7FF" />
          {/* Row 2 */}
          <rect x="176" y="124" width="18" height="18" rx="5" fill="#E0E7FF" />
          <rect x="199" y="124" width="18" height="18" rx="5" fill="#E0E7FF" />
          <rect x="222" y="124" width="18" height="18" rx="5" fill="#E0E7FF" />
          <rect x="245" y="124" width="18" height="18" rx="5" fill="#E0E7FF" />
          {/* Row 3 */}
          <rect x="176" y="146" width="18" height="18" rx="5" fill="#E0E7FF" />
          <rect x="199" y="146" width="18" height="18" rx="5" fill="#22C55E" />
          <path d="M203 155 L206.5 158.5 L213 151.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="222" y="146" width="18" height="18" rx="5" fill="#E0E7FF" />
          <rect x="245" y="146" width="18" height="18" rx="5" fill="#E0E7FF" />
        </g>
      </g>

      {/* Golden Trophy (right) */}
      <g filter="url(#hfSoftShadow)">
        {/* Handles */}
        <path
          d="M294 68 C275 68, 274 99, 298 103"
          stroke="url(#hfGold)"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M356 68 C375 68, 376 99, 352 103"
          stroke="url(#hfGold)"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        {/* Cup body */}
        <path
          d="M290 54 H360 V86 C360 112 344 128 325 128 C306 128 290 112 290 86 V54 Z"
          fill="url(#hfGold)"
        />
        {/* Rim highlight */}
        <rect x="286" y="48" width="78" height="11" rx="5.5" fill="url(#hfGoldLight)" />
        {/* Cup shine */}
        <path
          d="M302 64 V86 C302 99 308 110 315 116"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Star emblem */}
        <path
          d="M325 71 L329.2 80.5 L339.5 81.6 L331.8 88.6 L333.9 98.7 L325 93.4 L316.1 98.7 L318.2 88.6 L310.5 81.6 L320.8 80.5 Z"
          fill="#FEF9C3"
        />
        {/* Stem */}
        <rect x="317" y="124" width="16" height="22" rx="4" fill="url(#hfGold)" />
        {/* Base */}
        <rect x="303" y="143" width="44" height="11" rx="5" fill="#EA580C" />
        <rect x="295" y="152" width="60" height="14" rx="6" fill="url(#hfGold)" />
        <rect x="299" y="154" width="52" height="4" rx="2" fill="#FEF08A" opacity="0.65" />
      </g>
    </svg>
  );
}

export function MountainIllustration() {
  return (
    <svg
      viewBox="0 0 180 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hfMtnA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A5B4FC" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
        <linearGradient id="hfMtnB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
        <linearGradient id="hfFlag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#DB2777" />
        </linearGradient>
      </defs>
      {/* Stars */}
      <circle cx="48" cy="24" r="2" fill="#FFFFFF" opacity="0.7" />
      <circle cx="152" cy="30" r="2.5" fill="#FEF08A" opacity="0.8" />
      <circle cx="80" cy="40" r="1.5" fill="#E0E7FF" opacity="0.75" />
      {/* Back peak */}
      <polygon points="10,150 66,68 124,150" fill="url(#hfMtnB)" opacity="0.72" />
      {/* Main peak */}
      <polygon points="48,150 112,38 176,150" fill="url(#hfMtnA)" />
      {/* Shadow face */}
      <polygon points="112,38 176,150 118,150" fill="#312E81" opacity="0.38" />
      {/* Snow cap */}
      <polygon points="112,38 92,72 104,67 112,76 122,68 131,72" fill="#EEF2FF" opacity="0.92" />
      {/* Flag pole */}
      <line x1="112" y1="38" x2="112" y2="12" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
      {/* Flag */}
      <path d="M113 13 C124 11, 129 19, 141 16 L138 28 C126 30, 121 23, 113 26 Z" fill="url(#hfFlag)" />
    </svg>
  );
}

export function MiniSparkline({
  color = 'emerald',
}: {
  color?: 'emerald' | 'violet' | 'blue';
}) {
  const stroke =
    color === 'violet' ? '#6D4CFF' : color === 'blue' ? '#3B82F6' : '#10B981';
  const fillId = `hfSpark-${color}`;
  return (
    <svg viewBox="0 0 96 34" className="w-20 h-8 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.32" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M2 28 C14 26, 20 14, 34 19 C48 24, 54 6, 70 11 C80 14, 86 6, 94 4 L94 34 L2 34 Z"
        fill={`url(#${fillId})`}
      />
      <path
        d="M2 28 C14 26, 20 14, 34 19 C48 24, 54 6, 70 11 C80 14, 86 6, 94 4"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function AchievementMedal({
  style,
  unlocked,
  size = 'md',
}: {
  style: AchievementDef['badgeStyle'];
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const outer =
    size === 'sm' ? 'w-12 h-12' : size === 'lg' ? 'w-16 h-16' : 'w-14 h-14';
  const inner =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const glyph = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  if (!unlocked) {
    return (
      <div
        className={`${outer} rounded-full bg-slate-100 dark:bg-slate-800/80 ring-4 ring-slate-200/70 dark:ring-slate-700/50 flex items-center justify-center shrink-0 transition-transform duration-200`}
      >
        <div
          className={`${inner} rounded-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400`}
        >
          <Lock className={glyph} />
        </div>
      </div>
    );
  }

  const map: Record<
    AchievementDef['badgeStyle'],
    { ring: string; grad: string; icon: React.ReactNode }
  > = {
    'gold-crown': {
      ring: 'ring-amber-200/90 dark:ring-amber-500/25 bg-amber-50 dark:bg-amber-950/40',
      grad: 'from-yellow-300 via-amber-400 to-orange-500',
      icon: <Crown className={`${glyph} text-white drop-shadow-sm`} />,
    },
    'violet-star': {
      ring: 'ring-violet-200/90 dark:ring-violet-500/25 bg-violet-50 dark:bg-violet-950/40',
      grad: 'from-violet-400 via-purple-500 to-indigo-600',
      icon: <Star className={`${glyph} text-white fill-white/90 drop-shadow-sm`} />,
    },
    'blue-flame': {
      ring: 'ring-sky-200/90 dark:ring-sky-500/25 bg-sky-50 dark:bg-sky-950/40',
      grad: 'from-sky-400 via-blue-500 to-indigo-600',
      icon: <Flame className={`${glyph} text-white fill-white/80 drop-shadow-sm`} />,
    },
    'silver-lock': {
      ring: 'ring-fuchsia-200/90 dark:ring-fuchsia-500/25 bg-fuchsia-50 dark:bg-fuchsia-950/40',
      grad: 'from-fuchsia-400 via-purple-500 to-violet-600',
      icon: <Crown className={`${glyph} text-white drop-shadow-sm`} />,
    },
    'emerald-leaf': {
      ring: 'ring-emerald-200/90 dark:ring-emerald-500/25 bg-emerald-50 dark:bg-emerald-950/40',
      grad: 'from-emerald-400 via-emerald-500 to-teal-600',
      icon: <Leaf className={`${glyph} text-white drop-shadow-sm`} />,
    },
    'amber-bolt': {
      ring: 'ring-amber-200/90 dark:ring-amber-500/25 bg-amber-50 dark:bg-amber-950/40',
      grad: 'from-amber-400 via-orange-400 to-orange-500',
      icon: <Zap className={`${glyph} text-white fill-white/80 drop-shadow-sm`} />,
    },
    'indigo-trophy': {
      ring: 'ring-indigo-200/90 dark:ring-indigo-500/25 bg-indigo-50 dark:bg-indigo-950/40',
      grad: 'from-indigo-400 via-indigo-500 to-violet-600',
      icon: <Trophy className={`${glyph} text-white drop-shadow-sm`} />,
    },
    'rose-heart': {
      ring: 'ring-rose-200/90 dark:ring-rose-500/25 bg-rose-50 dark:bg-rose-950/40',
      grad: 'from-pink-400 via-rose-500 to-red-500',
      icon: <Heart className={`${glyph} text-white fill-white/80 drop-shadow-sm`} />,
    },
    'teal-spark': {
      ring: 'ring-teal-200/90 dark:ring-teal-500/25 bg-teal-50 dark:bg-teal-950/40',
      grad: 'from-cyan-400 via-teal-500 to-emerald-600',
      icon: <Sparkles className={`${glyph} text-white drop-shadow-sm`} />,
    },
  };

  const cfg = map[style];
  return (
    <div
      className={`${outer} rounded-full ring-4 ${cfg.ring} flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-105`}
    >
      <div
        className={`${inner} rounded-full bg-gradient-to-br ${cfg.grad} flex items-center justify-center shadow-md`}
      >
        {cfg.icon}
      </div>
    </div>
  );
}
