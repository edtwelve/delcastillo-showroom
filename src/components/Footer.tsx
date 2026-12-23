import { Link } from 'react-router-dom';
import { STORE_CONFIG } from '../config/store';
import { BrandMark } from './BrandMark';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-zinc-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandMark size="sm" />
              <div>
                <p className="text-sm font-extrabold tracking-tight text-[#0B0B0D]">
                  {STORE_CONFIG.name}
                </p>
                <p className="text-xs text-zinc-500">{STORE_CONFIG.city}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-zinc-500">
              Showroom digital con inventario sincronizado en tiempo real. Envíos
              al cobro a todo Colombia y opción de recogida sin costo en Cali.
            </p>
          </div>

          <div className="flex flex-col gap-3 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
            <Link
              to="/terminos"
              className="font-medium text-zinc-600 transition-colors hover:text-[#DC2626]"
            >
              Términos y Condiciones
            </Link>
            <Link
              to="/cambios-y-devoluciones"
              className="font-medium text-zinc-600 transition-colors hover:text-[#DC2626]"
            >
              Cambios y Devoluciones
            </Link>
            <Link
              to="/privacidad"
              className="font-medium text-zinc-600 transition-colors hover:text-[#DC2626]"
            >
              Política de Privacidad
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-zinc-100 pt-6 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {STORE_CONFIG.name} ({STORE_CONFIG.domain}). Todos los
            derechos reservados.
          </p>
          <p>Precios expresados en pesos colombianos (COP).</p>
        </div>
      </div>
    </footer>
  );
}
