interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-8 w-8 text-xs rounded-lg',
  md: 'h-10 w-10 text-sm rounded-xl',
  lg: 'h-16 w-16 text-2xl rounded-2xl',
} as const;

export function BrandMark({ size = 'md', className = '' }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 select-none items-center justify-center bg-[#121216] font-extrabold tracking-tight ring-1 ring-white/10 ${SIZE_CLASSES[size]} ${className}`}
      style={{ fontFamily: 'var(--font-display)' }}
    >
      <span className="text-white">D</span>
      <span className="text-[#DC2626]">C</span>
    </span>
  );
}

interface ProductImageFallbackProps {
  vendor?: string;
  compact?: boolean;
}

export function ProductImageFallback({
  vendor,
  compact = false,
}: ProductImageFallbackProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F4F4F5] via-[#FAFAFA] to-[#ECECEF] p-4 text-center">
      <BrandMark size={compact ? 'sm' : 'lg'} className="shadow-sm" />
      {!compact && (
        <span className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
          {vendor || 'Del Castillo'}
        </span>
      )}
    </div>
  );
}
