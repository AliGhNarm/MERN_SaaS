import React from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  strong?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  hover = false,
  strong = false,
  padding = 'md',
  ...props
}) => {
  const padClass =
    padding === 'none'
      ? ''
      : padding === 'sm'
        ? 'p-4'
        : padding === 'lg'
          ? 'p-7 sm:p-8'
          : 'p-5 sm:p-6';

  return (
    <div
      className={cn(
        'rounded-2xl',
        strong ? 'glass-strong' : 'glass-panel',
        hover && 'glass-panel-hover',
        padClass,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
