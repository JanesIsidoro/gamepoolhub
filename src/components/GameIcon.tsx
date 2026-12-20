import React from 'react';
import {
  Shield,
  Cherry,
  Flame,
  Bird,
  Compass,
  Wrench,
  Code2,
  Gamepad2,
  Sparkles,
  Zap,
  Layers,
  HelpCircle,
  Car,
  Globe,
  Timer,
  Crosshair,
  Target,
  LucideIcon
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Shield,
  Cherry,
  Flame,
  Bird,
  Compass,
  Wrench,
  Code2,
  Gamepad2,
  Sparkles,
  Zap,
  Layers,
  HelpCircle,
  Car,
  Globe,
  Timer,
  Crosshair,
  Target,
};

interface GameIconProps {
  name: string;
  className?: string;
}

export const GameIcon: React.FC<GameIconProps> = ({ name, className = 'w-6 h-6' }) => {
  const IconComponent = ICON_MAP[name] || Gamepad2;
  return <IconComponent className={className} />;
};
