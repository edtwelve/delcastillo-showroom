import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Link2,
  Lock,
  MapPin,
  RefreshCw,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { ProductImageFallback } from '../components/BrandMark';
import { STORE_CONFIG } from '../config/store';
import { useCart } from '../context/CartContext';
import { useShowroom } from '../context/ShowroomContext';
import { formatCOP } from '../lib/format';
import { checkoutAdapter } from '../services/checkoutAdapter';

export function ProductPage() {
  const { handle } = useParams<{ handle: string }>();
  const { isLoading, error, refresh, getProductByHandle } = useShowroom();
  const { addItem, openCart, getVariantQty } = useCart();

  const product = handle ? getProductByHandle(decodeURIComponent(handle)) : undefined;

  const availableVariants = useMemo(
    () => product?.variants.filter((v) => v.available_qty > 0) ?? [],
    [product]
  );

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [imgError, setImgError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Initialize default size & color when product loads
  useEffect(() => {
    if (!product || availableVariants.length === 0) {
      setSelectedSize('');
      setSelectedColor('');
      return;
    }

    const firstSize = product.availableSizes[0] ?? '';
    setSelectedSize((prev) =>
      prev && product.availableSizes.includes(prev) ? prev : firstSize
    );
  }, [product, availableVariants.length]);

  const variantsForSize = useMemo(() => {
    if (!product) return [];
    if (!selectedSize) return availableVariants;
    return availableVariants.filter(
      (v) => (v.option1_value ?? '') === selectedSize
    );
  }, [product, availableVariants, selectedSize]);

  const colorsForSize = useMemo(() => {
    const set = new Set<string>();
    for (const v of variantsForSize) {
      if (v.option2_value) {
        set.add(v.option2_value);
      }
    }
    return Array.from(set);
  }, [variantsForSize]);

  useEffect(() => {
    if (colorsForSize.length === 0) {
      setSelectedColor('');
      return;
    }
    setSelectedColor((prev) =>
      prev && colorsForSize.includes(prev) ? prev : (colorsForSize[0] ?? '')
    );
  }, [colorsForSize]);

  const selectedVariant = useMemo(() => {
    if (variantsForSize.length === 0) return availableVariants[0];
    if (selectedColor) {
      const exact = variantsForSize.find(
        (v) => v.option2_value === selectedColor
      );
      if (exact) return exact;
    }
    return variantsForSize[0];
  }, [variantsForSize, availableVariants, selectedColor]);

  const displayImageUrl =
    selectedVariant?.image_url ?? product?.primaryImageUrl ?? null;

  useEffect(() => {
    setImgError(false);
  }, [displayImageUrl]);

  const handleCopyProductLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = window.location.href;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 h-4 w-36 animate-pulse rounded bg-zinc-200" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-zinc-200/80 lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-24 animate-pulse rounded bg-zinc-200" />
            <div className="h-8 w-3/4 animate-pulse rounded bg-zinc-200" />
            <div className="h-7 w-36 animate-pulse rounded bg-zinc-200" />
            <div className="h-24 w-full animate-pulse rounded-xl bg-zinc-100" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-red-200 bg-white p-8">
          <AlertCircle className="mx-auto h-8 w-8 text-[#DC2626]" />
          <h1 className="mt-4 text-lg font-extrabold text-[#0B0B0D]">
            Error al consultar el producto
          </h1>
          <p className="mt-2 text-sm text-zinc-600">{error}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0B0B0D] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#DC2626]"
            >
              <RefreshCw className="h-4 w-4" />
              Reintentar
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              Volver al catálogo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8">
          <h1 className="text-xl font-extrabold text-[#0B0B0D]">
            Producto no disponible
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Esta referencia puede haberse agotado o ya no está publicada en el
            showroom.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B0B0D] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#DC2626]"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const option1Label =
    selectedVariant?.option1_name ||
    product.variants[0]?.option1_name ||
    'Talla';
  const option2Label =
    selectedVariant?.option2_name ||
    variantsForSize[0]?.option2_name ||
    'Color';

  const qtyInCart = selectedVariant ? getVariantQty(selectedVariant.variant_id) : 0;
  const isOutOfStock = !selectedVariant || selectedVariant.available_qty <= 0;
  const maxReached =
    isOutOfStock || qtyInCart >= selectedVariant.available_qty;

  const handleAddToCart = () => {
    if (!selectedVariant || maxReached) return;
    const result = addItem(product, selectedVariant, 1);
    if (result.added) {
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1600);
      openCart();
    }
  };

  const isCatalogOnly = checkoutAdapter.paymentMode === 'catalog_only';

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 transition-colors hover:text-[#0B0B0D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>

        <button
          type="button"
          onClick={() => void handleCopyProductLink()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-[#0B0B0D]"
        >
          {copiedLink ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-700">Enlace copiado</span>
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5 text-zinc-500" />
              <span>Copiar enlace del producto</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Image Column */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-[#F4F4F5]">
            {displayImageUrl && !imgError ? (
              <img
                src={displayImageUrl}
                alt={product.title}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <ProductImageFallback vendor={product.vendor} />
            )}

            {selectedVariant?.is_last_unit && (
              <span className="absolute left-4 top-4 inline-flex items-center rounded-full bg-[#0B0B0D]/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                <span className="mr-1.5 h-2 w-2 rounded-full bg-[#DC2626]" />
                Última unidad
              </span>
            )}
          </div>
        </div>

        {/* Details Column */}
        <div className="lg:col-span-6 lg:pl-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-400">
                {product.vendor}
              </span>
              {product.product_type && (
                <>
                  <span className="text-zinc-300">•</span>
                  <span className="text-xs font-medium text-zinc-500">
                    {product.product_type}
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0B0B0D] sm:text-3xl">
              {product.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="text-2xl font-extrabold tracking-tight tabular-nums text-[#0B0B0D] sm:text-3xl">
                {formatCOP(selectedVariant?.price_cop ?? product.minPriceCop)}
              </p>

              {selectedVariant && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    selectedVariant.is_last_unit
                      ? 'bg-red-50 text-[#DC2626] ring-1 ring-red-200'
                      : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      selectedVariant.is_last_unit
                        ? 'bg-[#DC2626]'
                        : 'bg-emerald-500'
                    }`}
                  />
                  {selectedVariant.is_last_unit
                    ? 'Última unidad disponible'
                    : 'Disponible'}
                </span>
              )}
            </div>

            {/* Option 1: Size selector */}
            {product.availableSizes.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    {option1Label}
                  </span>
                  {selectedSize && (
                    <span className="text-xs font-bold text-[#0B0B0D]">
                      Seleccionada: {selectedSize}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.availableSizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-12 cursor-pointer rounded-xl px-3.5 py-2.5 text-sm font-bold transition-all ${
                          isSelected
                            ? 'bg-[#DC2626] text-white shadow-xs ring-2 ring-[#DC2626]/20'
                            : 'border border-zinc-200 bg-[#FAFAFA] text-[#0B0B0D] hover:border-[#0B0B0D] hover:bg-white'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Option 2: Color selector (only when more than 1 color exists for selected size) */}
            {colorsForSize.length > 1 && (
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    {option2Label}
                  </span>
                  {selectedColor && (
                    <span className="text-xs font-bold text-[#0B0B0D]">
                      {selectedColor}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2">
                  {colorsForSize.map((color) => {
                    const isSelected = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`cursor-pointer rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                          isSelected
                            ? 'bg-[#0B0B0D] text-white'
                            : 'border border-zinc-200 bg-[#FAFAFA] text-[#0B0B0D] hover:border-[#0B0B0D] hover:bg-white'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Single color caption if present */}
            {colorsForSize.length === 1 && colorsForSize[0] && (
              <div className="mt-5 text-xs text-zinc-500">
                <span className="font-semibold uppercase tracking-wider">
                  {option2Label}:
                </span>{' '}
                <span className="font-semibold text-[#0B0B0D]">
                  {colorsForSize[0]}
                </span>
              </div>
            )}

            {/* Add to bag CTA */}
            <div className="mt-7 space-y-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={maxReached}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#DC2626] px-5 py-3.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Agregado a la bolsa</span>
                  </>
                ) : isOutOfStock ? (
                  <span>Agotado</span>
                ) : maxReached ? (
                  <span>Máximo disponible en tu bolsa</span>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    <span>Agregar a la bolsa</span>
                  </>
                )}
              </button>

              {qtyInCart > 0 && (
                <p className="text-center text-xs font-medium text-zinc-500">
                  Ya tienes{' '}
                  <span className="font-bold text-[#0B0B0D]">{qtyInCart}</span>{' '}
                  {qtyInCart === 1 ? 'unidad' : 'unidades'} de esta variante en
                  tu bolsa.
                </p>
              )}
            </div>

            {/* Catalog-only transparent note */}
            {isCatalogOnly && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-[#FAFAFA] p-3.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                <p className="text-xs leading-relaxed text-zinc-600">
                  <strong className="font-bold text-[#0B0B0D]">
                    Checkout en línea próximamente:
                  </strong>{' '}
                  puedes armar tu bolsa para estimar el total ahora mismo. Muy
                  pronto habilitaremos pagos en línea con PSE, Nequi y tarjetas.
                </p>
              </div>
            )}

            {/* Shipping info */}
            <div className="mt-6 space-y-3 border-t border-zinc-100 pt-5 text-xs text-zinc-600">
              <div className="flex items-start gap-2.5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                <p>
                  <strong className="font-semibold text-[#0B0B0D]">
                    Envío al cobro a toda Colombia:
                  </strong>{' '}
                  {STORE_CONFIG.shipping.estimatedCodNote}
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                <p>
                  <strong className="font-semibold text-[#0B0B0D]">
                    Recogida en Cali ($ 0):
                  </strong>{' '}
                  {STORE_CONFIG.shipping.pickupNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
