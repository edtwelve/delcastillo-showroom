export type PaymentMode = 'catalog_only' | 'mock' | 'wompi';

export type DeliveryMethod = 'envio_al_cobro' | 'recoger_en_tienda';

export interface CheckoutItemInput {
  variant_id: string;
  qty: number;
}

export interface CheckoutRequest {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_doc_type: string | null;
  customer_doc_number: string | null;
  delivery_method: DeliveryMethod;
  shipping_department: string | null;
  shipping_city: string | null;
  shipping_address: string | null;
  shipping_notes: string | null;
  client_fingerprint: string;
  items: CheckoutItemInput[];
}

export interface CheckoutSummaryItem {
  variant_id: string;
  title: string;
  vendor: string;
  option1_value: string | null;
  option2_value: string | null;
  price_cop: number;
  qty: number;
}

export interface CheckoutSummarySnapshot {
  items: CheckoutSummaryItem[];
  subtotalCop: number;
}

export type MockOrderStatus = 'PENDING' | 'APPROVED' | 'DECLINED';

export interface MockOrderRecord {
  reference: string;
  status: MockOrderStatus;
  createdAt: string;
  request: CheckoutRequest;
  summary: CheckoutSummarySnapshot;
}

export interface CheckoutInitResult {
  mode: PaymentMode;
  reference: string;
  redirectUrl: string;
}

const MOCK_COUNTER_KEY = 'dc_showroom_mock_counter';
const MOCK_ORDER_PREFIX = 'dc_showroom_mock_order:';
const FINGERPRINT_KEY = 'dc_showroom_client_fingerprint';

function parsePaymentMode(raw: string | undefined): PaymentMode {
  const normalized = raw?.trim().toLowerCase();
  if (normalized === 'mock' || normalized === 'wompi' || normalized === 'catalog_only') {
    return normalized;
  }
  return 'catalog_only';
}

export const PAYMENT_MODE: PaymentMode = parsePaymentMode(
  import.meta.env.VITE_PAYMENT_MODE
);

export function getClientFingerprint(): string {
  try {
    const existing = window.sessionStorage.getItem(FINGERPRINT_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `fp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(FINGERPRINT_KEY, generated);
    return generated;
  } catch {
    return `fp-${Date.now()}`;
  }
}

function nextMockReference(): string {
  try {
    const raw = window.sessionStorage.getItem(MOCK_COUNTER_KEY);
    const next = (Number.parseInt(raw ?? '0', 10) || 0) + 1;
    window.sessionStorage.setItem(MOCK_COUNTER_KEY, String(next));
    return `MOCK-${String(next).padStart(4, '0')}`;
  } catch {
    return 'MOCK-0001';
  }
}

export function getMockOrder(reference: string): MockOrderRecord | null {
  try {
    const raw = window.sessionStorage.getItem(`${MOCK_ORDER_PREFIX}${reference}`);
    if (!raw) return null;
    return JSON.parse(raw) as MockOrderRecord;
  } catch {
    return null;
  }
}

export function updateMockOrderStatus(
  reference: string,
  status: MockOrderStatus
): MockOrderRecord | null {
  const current = getMockOrder(reference);
  if (!current) return null;
  const updated: MockOrderRecord = {
    ...current,
    status,
  };
  try {
    window.sessionStorage.setItem(
      `${MOCK_ORDER_PREFIX}${reference}`,
      JSON.stringify(updated)
    );
  } catch {
    // Ignore storage quota errors in mock sandbox
  }
  return updated;
}

export interface CheckoutAdapter {
  readonly paymentMode: PaymentMode;
  readonly isCheckoutEnabled: boolean;
  initiateCheckout: (
    request: CheckoutRequest,
    summary: CheckoutSummarySnapshot
  ) => Promise<CheckoutInitResult>;
}

async function initiateCatalogOnly(): Promise<CheckoutInitResult> {
  throw new Error(
    'El checkout en línea está deshabilitado temporalmente (modo catalog_only). Próximamente habilitaremos PSE, Nequi y tarjetas.'
  );
}

async function initiateMockCheckout(
  request: CheckoutRequest,
  summary: CheckoutSummarySnapshot
): Promise<CheckoutInitResult> {
  if (request.items.length === 0) {
    throw new Error('Tu bolsa está vacía.');
  }

  const reference = nextMockReference();
  const record: MockOrderRecord = {
    reference,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
    request,
    summary,
  };

  try {
    window.sessionStorage.setItem(
      `${MOCK_ORDER_PREFIX}${reference}`,
      JSON.stringify(record)
    );
  } catch {
    throw new Error('No fue posible guardar el resumen temporal en sessionStorage.');
  }

  return {
    mode: 'mock',
    reference,
    redirectUrl: `/pago-simulado?ref=${encodeURIComponent(reference)}`,
  };
}

async function initiateWompiCheckout(
  request: CheckoutRequest
): Promise<CheckoutInitResult> {
  /*
   * BLOQUE 3 — Integración Wompi mediante Edge Function `create-web-checkout`:
   *
   * const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
   * const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
   * const response = await fetch(`${supabaseUrl}/functions/v1/create-web-checkout`, {
   *   method: 'POST',
   *   headers: {
   *     'Content-Type': 'application/json',
   *     apikey: supabaseAnonKey ?? '',
   *     Authorization: `Bearer ${supabaseAnonKey ?? ''}`,
   *   },
   *   body: JSON.stringify(request),
   * });
   *
   * if (!response.ok) {
   *   const errBody = await response.json().catch(() => ({}));
   *   throw new Error(errBody.error || 'No se pudo iniciar el checkout con Wompi.');
   * }
   *
   * const payload = (await response.json()) as {
   *   reference: string;
   *   checkout_url: string;
   * };
   * return {
   *   mode: 'wompi',
   *   reference: payload.reference,
   *   redirectUrl: payload.checkout_url,
   * };
   */
  void request;
  throw new Error(
    'La pasarela Wompi (Edge Function create-web-checkout) se habilitará en el Bloque 3. Usa VITE_PAYMENT_MODE=mock en desarrollo o catalog_only en producción temporal.'
  );
}

export const checkoutAdapter: CheckoutAdapter = {
  paymentMode: PAYMENT_MODE,
  isCheckoutEnabled: PAYMENT_MODE !== 'catalog_only',
  initiateCheckout: async (request, summary) => {
    switch (PAYMENT_MODE) {
      case 'catalog_only':
        return initiateCatalogOnly();
      case 'mock':
        return initiateMockCheckout(request, summary);
      case 'wompi':
        return initiateWompiCheckout(request);
    }
  },
};
