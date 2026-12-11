import React from 'react';
import { useTranslation } from 'react-i18next';
import type { BookingStatus } from '@/types';
import { STATUS_COLORS, cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: BookingStatus;
  pulse?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, pulse = false, className }) => {
  const { t } = useTranslation();
  const colors = STATUS_COLORS[status] || STATUS_COLORS.CONFIRMED;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase',
        colors.badge,
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span
            className={cn(
              'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
              colors.dot
            )}
          />
        )}
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', colors.dot)} />
      </span>
      {t(`statuses.${status}.label`)}
    </span>
  );
};
