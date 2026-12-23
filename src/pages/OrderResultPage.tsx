import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCOP } from '../lib/format';
import { getMockOrder } from '../services/checkoutAdapter';

type DisplayStatus = 'APPROVED' | 'DECLINED' | 'PENDING';

function resolveDisplayStatus(
  mockStatus: string | undefined,
  queryStatus: string | null
): DisplayStatus {
  const candidate = (mockStatus ?? queryStatus ?? '').toUpperCase();
  if (candidate === 'APPROVED' || candidate === 'APROBADO') return 'APPROVED';
  if (
    candidate === 'DECLINED' ||
    candidate === 'REJECTED' ||
    candidate === 'RECHAZADO' ||
    candidate === 'VOIDED' ||
    candidate === 'ERROR'
  ) {
    return 'DECLINED';
  }
  return 'PENDING';
}

export function OrderResultPage() {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const clearedRefKey = useRef<string | null>(null);

  const ref = searchParams.get('ref')?.trim() ?? '';
  const queryStatus = searchParams.get('status');
  const mockOrder = ref ? getMockOrder(ref) : null;

  const status = resolveDisplayStatus(mockOrder?.status, queryStatus);

  // Clear the shopping bag ONLY when payment status is APPROVED
  useEffect(() => {
    if (status === 'APPROVED') {
      const key = ref || 'approved';
      if (clearedRefKey.current !== key) {
        clearedRefKey.current = key;
        clearCart();
      }
    }
  }, [status, ref, clearCart]);

  const statusMeta = {
    APPROVED: {
      title: 'Pago aprobado',
      subtitle:
        'Tu pedido fue confirmado correctamente. Gracias por comprar en Del Castillo Store.',
      badge: 'Aprobado',
      badgeClass: 'bg-emerald-100 text-emerald-800',
      iconWrapClass: 'bg-emerald-50 text-emerald-600',
      Icon: CheckCircle2,
    },
    DECLINED: {
      title: 'Pago rechazado',
      subtitle:
        'No se completó el cobro. Tus prendas siguen guardadas en la bolsa por si deseas intentar de nuevo.',
      badge: 'Rechazado',
      badgeClass: 'bg-red-100 text-red-800',
      iconWrapClass: 'bg-red-50 text-[#DC2626]',
      Icon: XCircle,
    },
    PENDING: {
      title: 'Pago pendiente',
      subtitle:
        'Estamos esperando la confirmación final de la transacción. Conserva tu referencia para seguimiento.',
      badge: 'Pendiente',
      badgeClass: 'bg-amber-100 text-amber-900',
      iconWrapClass: 'bg-amber-50 text-amber-600',
      Icon: Clock,
    },
  }[status];

  const StatusIcon = statusMeta.Icon;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl ${statusMeta.iconWrapClass}`}
          >
            <StatusIcon className="h-7 w-7" />
          </div>

          <span
            className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${statusMeta.badgeClass}`}
          >
            {statusMeta.badge}
          </span>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0B0B0D]">
            {statusMeta.title}
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600">
            {statusMeta.subtitle}
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-zinc-200 bg-[#FAFAFA] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Referencia del pedido
            </span>
            <span className="font-mono text-sm font-extrabold text-[#0B0B0D]">
              {ref || 'Sin referencia'}
            </span>
          </div>

          {mockOrder && (
            <>
              <div className="mt-3 border-t border-zinc-200 pt-3 text-xs text-zinc-600 space-y-1">
                <p>
                  <strong className="text-[#0B0B0D]">Comprador:</strong>{' '}
                  {mockOrder.request.customer_name} (
                  {mockOrder.request.customer_email})
                </p>
                <p>
                  <strong className="text-[#0B0B0D]">Entrega:</strong>{' '}
                  {mockOrder.request.delivery_method === 'recoger_en_tienda'
                    ? 'Recoger en tienda (Cali — $ 0 envío)'
                    : `Envío al cobro — ${mockOrder.request.shipping_address}, ${mockOrder.request.shipping_city}, ${mockOrder.request.shipping_department}`}
                </p>
              </div>

              <ul className="mt-3 divide-y divide-zinc-200/80 border-t border-zinc-200 pt-3">
                {mockOrder.summary.items.map((item) => {
                  const meta = [item.option1_value, item.option2_value]
                    .filter(Boolean)
                    .join(' · ');
                  return (
                    <li
                      key={item.variant_id}
                      className="flex items-center justify-between gap-2 py-2 text-xs"
                    >
                      <span className="text-zinc-700">
                        <strong className="text-[#0B0B0D]">{item.title}</strong>
                        {meta ? ` (${meta})` : ''} × {item.qty}
                      </span>
                      <span className="font-bold tabular-nums text-[#0B0B0D]">
                        {formatCOP(item.price_cop * item.qty)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-3 flex items-center justify-between border-t border-zinc-200 pt-3">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Total prendas
                </span>
                <span className="text-lg font-extrabold tabular-nums text-[#0B0B0D]">
                  {formatCOP(mockOrder.summary.subtotalCop)}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {status === 'DECLINED' && (
            <Link
              to="/checkout"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-bold text-[#0B0B0D] transition-colors hover:bg-zinc-50"
            >
              <RotateCcw className="h-4 w-4" />
              Intentar de nuevo
            </Link>
          )}
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-[#0B0B0D] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#DC2626]"
          >
            Volver al catálogo
          </Link>
        </div>
      </div>
    </div>
  );
}
