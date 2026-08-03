import { type ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-100 text-surface-400 dark:bg-surface-800 dark:text-surface-500">
        {icon}
      </div>
      <div>
        <h3 className="text-base font-semibold text-surface-900 dark:text-surface-100">{title}</h3>
        <p className="mt-1 text-sm text-surface-500 dark:text-surface-400 max-w-sm">{description}</p>
      </div>
      {action}
    </div>
  );
}
