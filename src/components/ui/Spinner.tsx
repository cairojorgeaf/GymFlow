import { type ReactNode } from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Spinner({ size = 'md', className = '' }: SpinnerProps) {
  const sizeClass = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';
  return (
    <div className={`${sizeClass} animate-spin rounded-full border-2 border-surface-200 border-t-brand-500 dark:border-surface-700 dark:border-t-brand-400 ${className}`} />
  );
}

export function FullPageSpinner({ label }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-50 dark:bg-surface-950">
      <Spinner size="lg" />
      {label && <p className="text-sm text-surface-500 dark:text-surface-400">{label}</p>}
    </div>
  );
}

export function CardSpinner() {
  return (
    <div className="flex h-full min-h-[200px] items-center justify-center">
      <Spinner />
    </div>
  );
}

export function InlineLoader({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-sm text-surface-500 dark:text-surface-400">
      <Spinner size="sm" />
      {children}
    </div>
  );
}
