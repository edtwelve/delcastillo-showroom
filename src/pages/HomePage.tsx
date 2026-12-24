import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, MapPin, PackageOpen, RefreshCw, Truck } from 'lucide-react';
import { FilterBar } from '../components/FilterBar';
import { ProductCard } from '../components/ProductCard';
import { useShowroom } from '../context/ShowroomContext';
import { compareSizes } from '../types/showroom';

function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-[#14141A]"
        >
          <div className="aspect-square w-full animate-pulse bg-zinc-200/70 dark:bg-[#1C1C24]" />
          <div className="space-y-2.5 p-4">
            <div className="h-3 w-16 animate-pulse rounded bg-zinc-200 dark:bg-[#1C1C24]" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-zinc-200 dark:bg-[#1C1C24]" />
            <div className="h-5 w-28 animate-pulse rounded bg-zinc-200 dark:bg-[#1C1C24]" />
            <div className="flex gap-1.5 pt-2">
              <div className="h-6 w-9 animate-pulse rounded bg-zinc-100 dark:bg-[#1C1C24]" />
              <div className="h-6 w-9 animate-pulse rounded bg-zinc-100 dark:bg-[#1C1C24]" />
              <div className="h-6 w-9 animate-pulse rounded bg-zinc-100 dark:bg-[#1C1C24]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomePage() {
  const { products, isLoading, error, refresh } = useShowroom();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') ?? '';
  const selectedBrand = searchParams.get('marca') ?? '';
  const selectedSize = searchParams.get('talla') ?? '';

  const updateParam = (key: 'q' | 'marca' | 'talla', value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value.trim()) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const brands = useMemo(() => {
    const set = new Set<string>();
    for (const product of products) {
      if (product.vendor.trim()) {
        set.add(product.vendor.trim());
      }
    }
    return Array.from(set).sort((a, b) =>
      a.localeCompare(b, 'es-CO', { sensitivity: 'base' })
    );
  }, [products]);

  const sizes = useMemo(() => {
    const set = new Set<string>();
    for (const product of products) {
      for (const size of product.availableSizes) {
        set.add(size);
      }
    }
    return Array.from(set).sort(compareSizes);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return products.filter((product) => {
      if (
        selectedBrand &&
        product.vendor.toLowerCase() !== selectedBrand.toLowerCase()
      ) {
        return false;
      }

      if (selectedSize && !product.availableSizes.includes(selectedSize)) {
        return false;
      }

      if (normalizedQuery) {
        const haystack = [
          product.title,
          product.vendor,
          product.product_type ?? '',
          ...product.availableSizes,
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    });
  }, [products, query, selectedBrand, selectedSize]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Compact editorial hero */}
      <section className="mb-6 flex flex-col gap-4 border-b border-zinc-200/80 pb-6 dark:border-white/10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-700 dark:border-white/10 dark:bg-[#14141A] dark:text-[#F4F4F5]">
            <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
            <span>Stock actualizado en vivo</span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0B0B0D] dark:text-[#F4F4F5] sm:text-4xl">
            Showroom Del Castillo Store
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-[#A1A1AA] sm:text-base">
            Filtra por tu talla o marca y comparte el enlace al instante.
            Disponibilidad sincronizada en tiempo real.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold text-zinc-700 dark:text-[#F4F4F5] md:justify-end">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-[#14141A]">
            <Truck className="h-3.5 w-3.5 text-[#DC2626]" />
            Envíos al cobro a toda Colombia
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-[#14141A]">
            <MapPin className="h-3.5 w-3.5 text-[#DC2626]" />
            Recogida gratis en Cali
          </span>
        </div>
      </section>

      {/* Filter bar */}
      <div className="mb-6">
        <FilterBar
          query={query}
          selectedBrand={selectedBrand}
          selectedSize={selectedSize}
          brands={brands}
          sizes={sizes}
          totalResults={filteredProducts.length}
          onQueryChange={(val) => updateParam('q', val)}
          onBrandChange={(val) => updateParam('marca', val)}
          onSizeChange={(val) => updateParam('talla', val)}
          onResetFilters={resetFilters}
        />
      </div>

      {/* Content states */}
      {isLoading ? (
        <CatalogSkeleton />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-white px-6 py-14 text-center dark:border-red-500/30 dark:bg-[#14141A]">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#DC2626] dark:bg-red-500/15 dark:text-red-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
            No pudimos cargar el catálogo en vivo
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-zinc-600 dark:text-[#A1A1AA]">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0B0B0D] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#DC2626] dark:bg-[#DC2626] dark:hover:bg-[#EF4444]"
          >
            <RefreshCw className="h-4 w-4" />
            Reintentar
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white px-6 py-16 text-center dark:border-white/10 dark:bg-[#14141A]">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-[#1C1C24] dark:text-[#A1A1AA]">
            <PackageOpen className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
            Aún no hay productos publicados en el showroom
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-zinc-500 dark:text-[#A1A1AA]">
            Vuelve pronto o actualiza para ver las nuevas referencias
            disponibles.
          </p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B0B0D] transition-colors hover:bg-zinc-50 dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#F4F4F5] dark:hover:bg-[#23232E]"
          >
            <RefreshCw className="h-4 w-4" />
            Actualizar catálogo
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white px-6 py-16 text-center dark:border-white/10 dark:bg-[#14141A]">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-[#1C1C24] dark:text-[#A1A1AA]">
            <PackageOpen className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
            Sin coincidencias para tus filtros
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-zinc-500 dark:text-[#A1A1AA]">
            Prueba quitando la talla o buscando con otro término para ver todo
            el inventario disponible.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 cursor-pointer rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B91C1C] dark:hover:bg-[#EF4444]"
          >
            Ver todo el catálogo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.product_id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
