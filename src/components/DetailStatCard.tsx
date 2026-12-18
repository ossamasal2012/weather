import type { ReactNode } from 'react';
import { GlassCard } from './GlassCard';

interface DetailStatCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  secondaryLine?: string;
}

export function DetailStatCard({ icon, label, value, secondaryLine }: DetailStatCardProps) {
  return (
    <GlassCard className="h-full">
      <div className="flex items-center gap-1.5 text-white/55">
        <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center" aria-hidden="true">
          {icon}
        </span>
        <span className="truncate text-[12px] font-medium leading-[16px]">{label}</span>
      </div>
      <p className="mt-2 text-[22px] font-semibold leading-[29px] text-white tabular-nums">{value}</p>
      {secondaryLine && (
        <p className="mt-0.5 text-[12px] leading-[18px] text-white/78 tabular-nums">
          {secondaryLine}
        </p>
      )}
    </GlassCard>
  );
}
