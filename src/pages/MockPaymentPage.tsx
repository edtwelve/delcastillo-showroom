import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { formatCOP } from '../lib/format';
import {
  checkoutAdapter,
  getMockOrder,
  updateMockOrderStatus,
} from '../services/checkoutAdapter';

export function MockPaymentPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  if (checkoutAdapter.paymentMode !== 'mock') {
    return <Navigate to="/" replace />;
  }

  const ref = searchParams.get('ref')?.trim() ?? '';
  const order = ref ? getMockOrder(ref) : null;

  if (!ref || !order) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center dark:border-amber-500/30 dark:bg-[#14141A]">
          <AlertTriangle className="mx-auto h-8 w-8 text-amber-600 dark:text-amber-400" />
          <h1 className="mt-4 text-lg font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
            Sesión de pago simulado no encontrada
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-[#A1A1AA]">
            No encontramos la referencia solicitada en esta sesión del
            navegador. Vuelve al checkout para iniciar una nueva simulación.
          </p>
          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="mt-6 cursor-pointer rounded-xl bg-[#0B0B0D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#DC2626] dark:bg-[#DC2626] dark:hover:bg-[#EF4444]"
          >
            Volver al checkout
          </button>
        </div>
      </div>
    );
  }

  const handleSimulate = (status: 'APPROVED' | 'DECLINED') => {
    updateMockOrderStatus(order.reference, status);
    navigate(`/resultado?ref=${encodeURIComponent(order.reference)}`);
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <div className="overflow-hidden rounded-2xl border border-amber-300/80 bg-white shadow-sm dark:border-amber-500/30 dark:bg-[#14141A]">
        <div className="border-b border-amber-200 bg-amber-50 px-6 py-4 dark:border-amber-500/20 dark:bg-amber-950/60">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 text-amber-700 dark:text-amber-400" />
            <span>Simulador local de pasarela (MOCK)</span>
          </div>
          <h1 className="mt-1.5 text-xl font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
            Prueba de resultado de pago
          </h1>
          <p className="mt-1 text-xs text-amber-900/80 dark:text-amber-200/80">
            Ningún cobro real es procesado ni se escribe información en
            Supabase.
          </p>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-[#FAFAFA] p-4 dark:border-white/10 dark:bg-[#1A1A22] sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-[#8E8E9A]">
                Referencia
              </p>
              <p className="mt-0.5 font-mono text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
                {order.reference}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-[#8E8E9A]">
                Total a simular
              </p>
              <p className="mt-0.5 text-xl font-extrabold tabular-nums text-[#0B0B0D] dark:text-[#F4F4F5]">
                {formatCOP(order.summary.subtotalCop)}
              </p>
            </div>
          </div>

          <div className="space-y-1.5 text-sm text-zinc-600 dark:text-[#A1A1AA]">
            <p>
              <strong className="font-semibold text-[#0B0B0D] dark:text-[#F4F4F5]">
                Cliente:
              </strong>{' '}
              {order.request.customer_name} ({order.request.customer_email})
            </p>
            <p>
              <strong className="font-semibold text-[#0B0B0D] dark:text-[#F4F4F5]">
                Entrega:
              </strong>{' '}
              {order.request.delivery_method === 'recoger_en_tienda'
                ? 'Recoger en tienda (Cali)'
                : `Envío al cobro — ${order.request.shipping_city}, ${order.request.shipping_department}`}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleSimulate('APPROVED')}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-emerald-700 dark:hover:bg-emerald-500"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Simular pago APROBADO</span>
            </button>

            <button
              type="button"
              onClick={() => handleSimulate('DECLINED')}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#B91C1C] dark:hover:bg-[#EF4444]"
            >
              <XCircle className="h-4 w-4" />
              <span>Simular pago RECHAZADO</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
