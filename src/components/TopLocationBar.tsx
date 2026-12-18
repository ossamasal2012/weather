import { LocateFixed, Search } from 'lucide-react';
import { STRINGS } from '../config/strings';

export function SearchIconButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={STRINGS.cd_search}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.13] text-white backdrop-blur-md transition-colors duration-150 hover:bg-white/[0.24] active:bg-white/[0.30]"
    >
      <Search className="h-[20px] w-[20px]" strokeWidth={2} />
    </button>
  );
}

export function MyLocationIconButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={STRINGS.cd_my_location}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.13] text-white backdrop-blur-md transition-colors duration-150 hover:bg-white/[0.24] active:bg-white/[0.30]"
    >
      <LocateFixed className="h-[20px] w-[20px]" strokeWidth={2} />
    </button>
  );
}
