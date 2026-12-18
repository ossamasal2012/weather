import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  strong?: boolean;
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

export function GlassCard({
  children,
  strong = false,
  className = '',
  onClick,
  ariaLabel,
}: GlassCardProps) {
  const surfaceClass = strong
    ? 'bg-white/[0.20] border-white/[0.34]'
    : 'bg-white/[0.13] border-white/[0.20]';

  const baseClass = `w-full rounded-[28px] border p-4 backdrop-blur-md ${surfaceClass} ${className}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className={`${baseClass} text-start transition-colors duration-150 hover:bg-white/[0.20] active:bg-white/[0.24]`}
      >
        {children}
      </button>
    );
  }

  return <div className={baseClass}>{children}</div>;
}
