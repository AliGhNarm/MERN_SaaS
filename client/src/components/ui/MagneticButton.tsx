import React, { useRef } from 'react';
import gsap from 'gsap';
import { cn } from '@/lib/utils';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'gold' | 'glass' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  strength?: number;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className,
  variant = 'gold',
  size = 'md',
  strength = 0.28,
  disabled,
  onMouseMove,
  onMouseLeave,
  ...props
}) => {
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      gsap.to(btnRef.current, {
        x: relX * strength,
        y: relY * strength,
        duration: 0.35,
        ease: 'power3.out',
      });
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (btnRef.current) {
      gsap.to(btnRef.current, {
        x: 0,
        y: 0,
        duration: 0.65,
        ease: 'elastic.out(1, 0.45)',
      });
    }
    onMouseLeave?.(e);
  };

  const variantClass = {
    gold: 'bg-gold-gradient text-obsidian font-semibold shadow-gold hover:brightness-110 active:scale-[0.98]',
    glass: 'glass-panel glass-panel-hover text-ink font-medium',
    outline:
      'border border-champagne-400/50 text-champagne-600 dark:text-champagne-300 hover:bg-champagne-400/10 font-medium',
    ghost: 'text-ink-muted hover:text-ink hover:bg-white/5 font-medium',
  }[variant];

  const sizeClass = {
    sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-7 py-3.5 text-sm sm:text-base rounded-2xl gap-2.5',
  }[size];

  return (
    <button
      ref={btnRef}
      disabled={disabled}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'relative inline-flex items-center justify-center transition-colors duration-200 select-none disabled:opacity-50 disabled:cursor-not-allowed',
        variantClass,
        sizeClass,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};
