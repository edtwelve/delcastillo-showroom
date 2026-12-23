import { useState } from 'react';
import { Check, Link2, Search, SlidersHorizontal, X } from 'lucide-react';

interface FilterBarProps {
  query: string;
  selectedBrand: string;
  selectedSize: string;
  brands: string[];
  sizes: string[];
  totalResults: number;
  onQueryChange: (value: string) => void;
  onBrandChange: (value: string) => void;
  onSizeChange: (value: string) => void;
  onResetFilters: () => void;
}

export function FilterBar({
  query,
  selectedBrand,
  selectedSize,
  brands,
  sizes,
  totalResults,
  onQueryChange,
  onBrandChange,
  onSizeChange,
  onResetFilters,
}: FilterBarProps) {
  const [copied, setCopied] = useState(false);

  const hasActiveFilters = Boolean(query.trim() || selectedBrand || selectedSize);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for non-secure contexts
      const input = document.createElement('input');
      input.value = window.location.href;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      aria-label="Filtros de catálogo"
      className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Buscar referencia, marca o estilo..."
            aria-label="Buscar productos"
            className="h-11 w-full rounded-xl border border-zinc-200 bg-[#FAFAFA] pl-10 pr-9 text-sm text-[#0B0B0D] placeholder:text-zinc-400 transition-colors focus:border-[#0B0B0D] focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Brand dropdown + Copy link */}
        <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
          <div className="relative min-w-0 flex-1 sm:w-48 sm:flex-none">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <select
              value={selectedBrand}
              onChange={(e) => onBrandChange(e.target.value)}
              aria-label="Filtrar por marca"
              className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-zinc-200 bg-[#FAFAFA] pl-9 pr-8 text-sm font-medium text-[#0B0B0D] transition-colors focus:border-[#0B0B0D] focus:bg-white focus:outline-none"
            >
              <option value="">Todas las marcas</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400">
              ▾
            </span>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-[#0B0B0D]"
            title="Copiar enlace con los filtros actuales"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Enlace copiado</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5 text-zinc-500" />
                <span>Copiar enlace</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Horizontal size pills + result summary */}
      <div className="mt-4 flex flex-col gap-2.5 border-t border-zinc-100 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        {sizes.length > 0 ? (
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Tallas
            </span>
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
              <button
                type="button"
                onClick={() => onSizeChange('')}
                className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  selectedSize === ''
                    ? 'bg-[#0B0B0D] text-white'
                    : 'border border-zinc-200 bg-[#FAFAFA] text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100'
                }`}
              >
                Todas
              </button>
              {sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => onSizeChange(isSelected ? '' : size)}
                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'bg-[#DC2626] text-white shadow-xs'
                        : 'border border-zinc-200 bg-white text-zinc-700 hover:border-[#0B0B0D] hover:text-[#0B0B0D]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div />
        )}

        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
          <span className="text-xs font-medium text-zinc-500 tabular-nums">
            {totalResults}{' '}
            {totalResults === 1 ? 'referencia' : 'referencias'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="cursor-pointer text-xs font-semibold text-[#DC2626] underline-offset-4 hover:underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
