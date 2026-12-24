import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useCart, type CartItem } from '../context/CartContext';
import { formatCOP } from '../lib/format';
import { checkoutAdapter } from '../services/checkoutAdapter';
import { ProductImageFallback } from './BrandMark';

function CartItemRow({
  item,
  onUpdateQty,
  onRemove,
}: {
  item: CartItem;
  onUpdateQty: (variantId: string, qty: number) => void;
  onRemove: (variantId: string) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const atMax = item.qty >= item.available_qty;
  const variantLabel = [item.option1_value, item.option2_value]
    .filter(Boolean)
    .join(' · ');

  return (
    <li className="flex gap-3.5 py-4 first:pt-0">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-white/10 dark:bg-[#1C1C24]">
        {item.image_url && !imgError ? (
          <img
            src={item.image_url}
            alt={item.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <ProductImageFallback compact />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-400 dark:text-[#8E8E9A]">
                {item.vendor}
              </p>
              <h3 className="truncate text-sm font-bold text-[#0B0B0D] dark:text-[#F4F4F5]">
                {item.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onRemove(item.variant_id)}
              aria-label={`Quitar ${item.title} de la bolsa`}
              className="shrink-0 cursor-pointer rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-[#DC2626] dark:text-[#8E8E9A] dark:hover:bg-white/10 dark:hover:text-[#EF4444]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          {variantLabel && (
            <p className="mt-0.5 text-xs font-medium text-zinc-500 dark:text-[#A1A1AA]">
              {variantLabel}
            </p>
          )}
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-[#FAFAFA] p-0.5 dark:border-white/10 dark:bg-[#1A1A22]">
            <button
              type="button"
              onClick={() => onUpdateQty(item.variant_id, item.qty - 1)}
              aria-label="Disminuir cantidad"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-white hover:text-[#0B0B0D] dark:text-[#A1A1AA] dark:hover:bg-[#14141A] dark:hover:text-[#F4F4F5]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-7 text-center text-xs font-bold tabular-nums text-[#0B0B0D] dark:text-[#F4F4F5]">
              {item.qty}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQty(item.variant_id, item.qty + 1)}
              disabled={atMax}
              aria-label="Aumentar cantidad"
              title={atMax ? 'Máximo disponible alcanzado' : 'Aumentar cantidad'}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-white hover:text-[#0B0B0D] disabled:cursor-not-allowed disabled:opacity-40 dark:text-[#A1A1AA] dark:hover:bg-[#14141A] dark:hover:text-[#F4F4F5]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="text-sm font-extrabold tabular-nums text-[#0B0B0D] dark:text-[#F4F4F5]">
            {formatCOP(item.price_cop * item.qty)}
          </p>
        </div>

        {atMax && (
          <p className="mt-1 text-[11px] font-medium text-amber-700 dark:text-amber-400">
            Máximo disponible en bolsa
          </p>
        )}
      </div>
    </li>
  );
}

export function CartDrawer() {
  const navigate = useNavigate();
  const {
    items,
    totalItems,
    subtotalCop,
    isOpen,
    closeCart,
    updateQty,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const isCatalogOnly = checkoutAdapter.paymentMode === 'catalog_only';

  const handleGoToCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Bolsa de compras"
    >
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className="fixed inset-0 bg-[#0B0B0D]/50 backdrop-blur-[2px] transition-opacity dark:bg-black/70"
      />

      {/* Drawer panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:border-l dark:border-white/10 dark:bg-[#14141A]">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#0B0B0D] dark:text-[#F4F4F5]" />
            <h2 className="text-base font-extrabold tracking-tight text-[#0B0B0D] dark:text-[#F4F4F5]">
              Tu bolsa
            </h2>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-bold tabular-nums text-zinc-600 dark:bg-[#1A1A22] dark:text-[#A1A1AA]">
              {totalItems}
            </span>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar bolsa"
            className="cursor-pointer rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-[#0B0B0D] dark:text-[#A1A1AA] dark:hover:bg-white/10 dark:hover:text-[#F4F4F5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-[#1C1C24] dark:text-[#8E8E9A]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-bold text-[#0B0B0D] dark:text-[#F4F4F5]">
                Tu bolsa está vacía
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-[#A1A1AA]">
                Explora el catálogo en vivo y agrega las tallas disponibles que
                te interesen para calcular tu pedido.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-5 cursor-pointer rounded-xl bg-[#0B0B0D] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#DC2626] dark:bg-[#DC2626] dark:hover:bg-[#EF4444]"
              >
                Explorar catálogo
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-white/10">
              {items.map((item) => (
                <CartItemRow
                  key={item.variant_id}
                  item={item}
                  onUpdateQty={updateQty}
                  onRemove={removeItem}
                />
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="space-y-4 border-t border-zinc-200 bg-[#FAFAFA] px-5 py-4 dark:border-white/10 dark:bg-[#0B0B0F]/60">
            <div className="flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-white p-3 dark:border-white/10 dark:bg-[#14141A]">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-[#A1A1AA]">
                {STORE_CONFIG.shipping.cartSummaryNote}
              </p>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-zinc-600 dark:text-[#A1A1AA]">
                Subtotal prendas
              </span>
              <span className="text-xl font-extrabold tracking-tight tabular-nums text-[#0B0B0D] dark:text-[#F4F4F5]">
                {formatCOP(subtotalCop)}
              </span>
            </div>

            {isCatalogOnly ? (
              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-zinc-900 px-3.5 py-3 text-white dark:border-white/10 dark:bg-[#1A1A22]">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                  <div>
                    <p className="text-xs font-bold text-white dark:text-[#F4F4F5]">
                      Pagos en línea próximamente con PSE, Nequi y tarjetas
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-300 dark:text-[#A1A1AA]">
                      Mientras habilitamos el checkout web, puedes armar tu
                      bolsa y revisar disponibilidad actualizada en vivo.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled
                  className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-zinc-200 px-4 py-3 text-sm font-bold text-zinc-500 dark:bg-[#1C1C24] dark:text-[#8E8E9A]"
                >
                  <span>Checkout en línea próximamente</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGoToCheckout}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 py-3.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#B91C1C] dark:hover:bg-[#EF4444]"
              >
                <span>Ir al checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
