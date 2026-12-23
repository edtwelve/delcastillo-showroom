import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCOP } from '../lib/format';
import type { ShowroomProduct } from '../types/showroom';
import { ProductImageFallback } from './BrandMark';

interface ProductCardProps {
  product: ShowroomProduct;
}

const MAX_VISIBLE_SIZES = 6;

export function ProductCard({ product }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);

  const hasImage = Boolean(product.primaryImageUrl) && !imgError;
  const hasPriceRange = product.minPriceCop !== product.maxPriceCop;
  const visibleSizes = product.availableSizes.slice(0, MAX_VISIBLE_SIZES);
  const remainingSizesCount = Math.max(
    0,
    product.availableSizes.length - MAX_VISIBLE_SIZES
  );

  return (
    <Link
      to={`/producto/${encodeURIComponent(product.handle)}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F4F4F5]">
        {hasImage ? (
          <img
            src={product.primaryImageUrl ?? undefined}
            alt={product.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <ProductImageFallback vendor={product.vendor} />
        )}

        {product.hasLastUnit && (
          <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-[#0B0B0D]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
            Última unidad
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">
          {product.vendor}
        </p>

        <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-[#0B0B0D] transition-colors group-hover:text-[#DC2626]">
          {product.title}
        </h3>

        <p className="mt-2 text-base font-extrabold tracking-tight text-[#0B0B0D] tabular-nums">
          {hasPriceRange ? `Desde ${formatCOP(product.minPriceCop)}` : formatCOP(product.minPriceCop)}
        </p>

        {visibleSizes.length > 0 && (
          <div className="mt-auto flex flex-wrap items-center gap-1 pt-3">
            {visibleSizes.map((size) => (
              <span
                key={size}
                className="rounded-md border border-zinc-200 bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-semibold text-zinc-700"
              >
                {size}
              </span>
            ))}
            {remainingSizesCount > 0 && (
              <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11px] font-semibold text-zinc-500">
                +{remainingSizesCount}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
