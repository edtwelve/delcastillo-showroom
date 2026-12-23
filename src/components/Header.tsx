import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AlertTriangle, ShoppingBag } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useCart } from '../context/CartContext';
import { checkoutAdapter } from '../services/checkoutAdapter';
import { BrandMark } from './BrandMark';

export function Header() {
  const { totalItems, openCart } = useCart();
  const [logoError, setLogoError] = useState(false);

  const logoUrl = import.meta.env.VITE_STORE_LOGO_URL?.trim();
  const showCustomLogo = Boolean(logoUrl) && !logoError;

  return (
    <header className="sticky top-0 z-40 w-full">
      {checkoutAdapter.paymentMode === 'mock' && (
        <div className="border-b border-amber-300/80 bg-amber-100 px-4 py-2 text-amber-950">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center text-xs font-semibold tracking-wide sm:text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
            <span>MODO PRUEBAS (MOCK) — No procesa pagos reales</span>
          </div>
        </div>
      )}

      <div className="border-b border-zinc-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="group flex min-w-0 items-center gap-3 focus:outline-none"
          >
            {showCustomLogo ? (
              <img
                src={logoUrl}
                alt={STORE_CONFIG.name}
                onError={() => setLogoError(true)}
                className="h-9 w-9 shrink-0 rounded-lg object-contain ring-1 ring-zinc-200"
              />
            ) : (
              <BrandMark size="sm" className="transition-transform group-hover:scale-105" />
            )}

            <div className="min-w-0">
              <span className="block truncate text-base font-extrabold tracking-tight text-[#0B0B0D] sm:text-lg">
                {STORE_CONFIG.name}
              </span>
              <span className="hidden text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500 sm:block">
                Showroom · Cali, CO
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-5" aria-label="Principal">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-[#DC2626]'
                    : 'text-zinc-700 hover:bg-zinc-100 hover:text-[#0B0B0D]'
                }`
              }
            >
              Catálogo
            </NavLink>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Abrir bolsa (${totalItems} artículos)`}
              className="relative inline-flex cursor-pointer items-center gap-2 rounded-full border border-zinc-200 bg-[#0B0B0D] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#DC2626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Bolsa</span>
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-white/15 px-1.5 py-0.5 text-xs font-bold tabular-nums text-white">
                {totalItems}
              </span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
