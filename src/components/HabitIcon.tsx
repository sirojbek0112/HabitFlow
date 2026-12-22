import {
  Apple,
  BookOpen,
  Brain,
  Code2,
  Coffee,
  Droplets,
  Dumbbell,
  Footprints,
  Heart,
  Moon,
  Music,
  Sun,
  Target,
  Wallet,
} from 'lucide-react';
import { HABIT_COLORS } from '../data/seed';
import type { HabitColor, HabitIconId } from '../types/habit';

export function renderHabitGlyph(icon: HabitIconId, className = 'w-5 h-5') {
  switch (icon) {
    case 'droplets':
      return <Droplets className={className} />;
    case 'dumbbell':
      return <Dumbbell className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'brain':
      return <Brain className={className} />;
    case 'apple':
      return <Apple className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'footprints':
      return <Footprints className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'wallet':
      return <Wallet className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'target':
    default:
      return <Target className={className} />;
  }
}

interface HabitIconBadgeProps {
  icon: HabitIconId;
  color: HabitColor;
  size?: 'sm' | 'md' | 'lg';
}

export function HabitIconBadge({ icon, color, size = 'md' }: HabitIconBadgeProps) {
  const palette = HABIT_COLORS[color] ?? HABIT_COLORS.violet;
  const dims =
    size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl'
        : 'w-10 h-10 rounded-xl';
  const glyphSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <div
      className={`${dims} ${palette.softBg} ${palette.darkSoftBg} ${palette.text} ${palette.darkText} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}
    >
      {renderHabitGlyph(icon, glyphSize)}
    </div>
  );
}
