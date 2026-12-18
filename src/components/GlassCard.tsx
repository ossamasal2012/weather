import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  noPadding?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
  as?: 'div' | 'section';
}

export function GlassCard({
  children,
  className = '',
  strong = false,
  noPadding = false,
  onClick,
  ariaLabel,
  as = 'div',
}: GlassCardProps) {
  const surface = strong ? 'glass-panel-strong' : 'glass-panel';
  const padding = noPadding ? '' : 'p-5 sm:p-6';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className={`${surface} glass-panel-interactive block w-full text-start ${padding} ${className}`}
      >
        {children}
      </button>
    );
  }

  const Tag = as;
  return (
    <Tag aria-label={ariaLabel} className={`${surface} w-full ${padding} ${className}`}>
      {children}
    </Tag>
  );
}
