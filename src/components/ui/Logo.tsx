import { Dumbbell } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export default function Logo({ size = 'md', showText = true }: LogoProps) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="flex items-center gap-2.5">
      <div className={`${iconSize} flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/30`}>
        <Dumbbell className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
      </div>
      {showText && (
        <span className={`${textSize} font-display font-extrabold tracking-tight text-surface-900 dark:text-white`}>
          Gym<span className="text-brand-500">Flow</span>
        </span>
      )}
    </div>
  );
}
