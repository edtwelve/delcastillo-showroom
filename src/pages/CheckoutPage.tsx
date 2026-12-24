import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useCart } from '../context/CartContext';
import { formatCOP } from '../lib/format';
import {
  checkoutAdapter,
  getClientFingerprint,
  type CheckoutRequest,
  type DeliveryMethod,
} from '../services/checkoutAdapter';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotalCop } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerDocType, setCustomerDocType] = useState('');
  const [customerDocNumber, setCustomerDocNumber] = useState('');

  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>('envio_al_cobro');
  const [shippingDepartment, setShippingDepartment] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingNotes, setShippingNotes] = useState('');

  const [acceptedPolicies, setAcceptedPolicies] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (checkoutAdapter.paymentMode === 'catalog_only') {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-white/10 dark:bg-[#14141A]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-[#DC2626] dark:bg-[#1A1A22]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
            Checkout en línea próximamente
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-[#A1A1AA]">
            Muy pronto podrás completar tus compras directamente en{' '}
            <strong className="text-[#0B0B0D] dark:text-[#F4F4F5]">
              {STORE_CONFIG.domain}
            </strong>{' '}
            con PSE, Nequi y tarjetas. Mientras tanto, puedes explorar el stock
            en vivo en el showroom.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B0B0D] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#DC2626] dark:bg-[#DC2626] dark:hover:bg-[#EF4444]"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-white/10 dark:bg-[#14141A]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-[#1C1C24] dark:text-[#8E8E9A]">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
            Tu bolsa está vacía
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-[#A1A1AA]">
            Agrega al menos una prenda del catálogo antes de continuar al
            checkout.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B91C1C] dark:hover:bg-[#EF4444]"
          >
            Ir al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const name = customerName.trim();
    const email = customerEmail.trim();
    const phone = customerPhone.trim();

    if (!name || !email || !phone) {
      setFormError(
        'Por favor completa tu nombre completo, correo electrónico y celular.'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Por favor ingresa un correo electrónico válido.');
      return;
    }

    if (deliveryMethod === 'envio_al_cobro') {
      if (
        !shippingDepartment.trim() ||
        !shippingCity.trim() ||
        !shippingAddress.trim()
      ) {
        setFormError(
          'Para envío al cobro debes completar Departamento, Ciudad/Municipio y Dirección.'
        );
        return;
      }
    }

    if (!acceptedPolicies) {
      setFormError(
        'Debes aceptar los Términos y Condiciones y la Política de Privacidad para continuar.'
      );
      return;
    }

    const request: CheckoutRequest = {
      customer_name: name,
      customer_email: email,
      customer_phone: phone,
      customer_doc_type: customerDocType.trim() || null,
      customer_doc_number: customerDocNumber.trim() || null,
      delivery_method: deliveryMethod,
      shipping_department:
        deliveryMethod === 'envio_al_cobro' ? shippingDepartment.trim() : null,
      shipping_city:
        deliveryMethod === 'envio_al_cobro' ? shippingCity.trim() : null,
      shipping_address:
        deliveryMethod === 'envio_al_cobro' ? shippingAddress.trim() : null,
      shipping_notes:
        deliveryMethod === 'envio_al_cobro'
          ? shippingNotes.trim() || null
          : null,
      client_fingerprint: getClientFingerprint(),
      items: items.map((item) => ({
        variant_id: item.variant_id,
        qty: item.qty,
      })),
    };

    const summary = {
      items: items.map((item) => ({
        variant_id: item.variant_id,
        title: item.title,
        vendor: item.vendor,
        option1_value: item.option1_value,
        option2_value: item.option2_value,
        price_cop: item.price_cop,
        qty: item.qty,
      })),
      subtotalCop,
    };

    setIsSubmitting(true);
    try {
      const result = await checkoutAdapter.initiateCheckout(request, summary);
      if (result.redirectUrl.startsWith('http')) {
        window.location.assign(result.redirectUrl);
      } else {
        navigate(result.redirectUrl);
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'No fue posible iniciar el proceso de pago.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 transition-colors hover:text-[#0B0B0D] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
        >
          <ArrowLeft className="h-4 w-4" />
          Seguir viendo el catálogo
        </Link>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0B0B0D] dark:text-[#F4F4F5] sm:text-3xl">
          Finalizar pedido
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-[#A1A1AA]">
          Completa tus datos y elige cómo recibir tus prendas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Form Column */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-6 lg:col-span-7"
          noValidate
        >
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626] dark:text-red-400" />
              <span>{formError}</span>
            </div>
          )}

          {/* Buyer Data */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-[#14141A] sm:p-6">
            <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
              1. Datos del comprador
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-[#A1A1AA]">
              Usaremos estos datos para confirmar tu pedido y generar la guía si
              aplica.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="customer_name"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-[#A1A1AA]"
                >
                  Nombre completo *
                </label>
                <input
                  id="customer_name"
                  type="text"
                  required
                  autoComplete="name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej. Laura Gómez Restrepo"
                  className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-[#FAFAFA] px-3.5 text-sm text-[#0B0B0D] placeholder:text-zinc-400 focus:border-[#0B0B0D] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#F4F4F5] dark:placeholder:text-[#8E8E9A] dark:focus:border-white/30 dark:focus:bg-[#1A1A22]"
                />
              </div>

              <div>
                <label
                  htmlFor="customer_email"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-[#A1A1AA]"
                >
                  Correo electrónico *
                </label>
                <input
                  id="customer_email"
                  type="email"
                  required
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-[#FAFAFA] px-3.5 text-sm text-[#0B0B0D] placeholder:text-zinc-400 focus:border-[#0B0B0D] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#F4F4F5] dark:placeholder:text-[#8E8E9A] dark:focus:border-white/30 dark:focus:bg-[#1A1A22]"
                />
              </div>

              <div>
                <label
                  htmlFor="customer_phone"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-[#A1A1AA]"
                >
                  Celular *
                </label>
                <input
                  id="customer_phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="300 000 0000"
                  className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-[#FAFAFA] px-3.5 text-sm text-[#0B0B0D] placeholder:text-zinc-400 focus:border-[#0B0B0D] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#F4F4F5] dark:placeholder:text-[#8E8E9A] dark:focus:border-white/30 dark:focus:bg-[#1A1A22]"
                />
              </div>

              <div>
                <label
                  htmlFor="customer_doc_type"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-[#A1A1AA]"
                >
                  Tipo de documento{' '}
                  <span className="font-normal normal-case text-zinc-400 dark:text-[#8E8E9A]">
                    (opcional)
                  </span>
                </label>
                <select
                  id="customer_doc_type"
                  value={customerDocType}
                  onChange={(e) => setCustomerDocType(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-[#FAFAFA] px-3.5 text-sm text-[#0B0B0D] focus:border-[#0B0B0D] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#F4F4F5] dark:focus:border-white/30 dark:focus:bg-[#1A1A22]"
                >
                  <option
                    value=""
                    className="bg-white text-[#0B0B0D] dark:bg-[#1A1A22] dark:text-[#F4F4F5]"
                  >
                    Seleccionar...
                  </option>
                  {STORE_CONFIG.documentTypes.map((docType) => (
                    <option
                      key={docType}
                      value={docType}
                      className="bg-white text-[#0B0B0D] dark:bg-[#1A1A22] dark:text-[#F4F4F5]"
                    >
                      {docType}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="customer_doc_number"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-[#A1A1AA]"
                >
                  Número de documento{' '}
                  <span className="font-normal normal-case text-zinc-400 dark:text-[#8E8E9A]">
                    (opcional)
                  </span>
                </label>
                <input
                  id="customer_doc_number"
                  type="text"
                  value={customerDocNumber}
                  onChange={(e) => setCustomerDocNumber(e.target.value)}
                  placeholder="Útil para guía de transportadora"
                  className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-[#FAFAFA] px-3.5 text-sm text-[#0B0B0D] placeholder:text-zinc-400 focus:border-[#0B0B0D] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#F4F4F5] dark:placeholder:text-[#8E8E9A] dark:focus:border-white/30 dark:focus:bg-[#1A1A22]"
                />
              </div>
            </div>
          </section>

          {/* Delivery Method */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-[#14141A] sm:p-6">
            <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
              2. Método de entrega
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDeliveryMethod('envio_al_cobro')}
                className={`flex cursor-pointer flex-col items-start rounded-xl border p-4 text-left transition-all ${
                  deliveryMethod === 'envio_al_cobro'
                    ? 'border-[#DC2626] bg-red-50/40 ring-1 ring-[#DC2626] dark:bg-red-500/10'
                    : 'border-zinc-200 bg-[#FAFAFA] hover:border-zinc-300 dark:border-white/10 dark:bg-[#1A1A22] dark:hover:border-white/20'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <Truck
                    className={`h-5 w-5 ${
                      deliveryMethod === 'envio_al_cobro'
                        ? 'text-[#DC2626]'
                        : 'text-zinc-500 dark:text-[#A1A1AA]'
                    }`}
                  />
                  <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-bold uppercase text-white dark:bg-white/10 dark:text-[#F4F4F5]">
                    Al cobro
                  </span>
                </div>
                <span className="mt-3 text-sm font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
                  Envío al cobro (todo el país)
                </span>
                <span className="mt-1 text-xs text-zinc-500 dark:text-[#A1A1AA]">
                  Pagas el flete a la transportadora al recibir.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod('recoger_en_tienda')}
                className={`flex cursor-pointer flex-col items-start rounded-xl border p-4 text-left transition-all ${
                  deliveryMethod === 'recoger_en_tienda'
                    ? 'border-[#DC2626] bg-red-50/40 ring-1 ring-[#DC2626] dark:bg-red-500/10'
                    : 'border-zinc-200 bg-[#FAFAFA] hover:border-zinc-300 dark:border-white/10 dark:bg-[#1A1A22] dark:hover:border-white/20'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <MapPin
                    className={`h-5 w-5 ${
                      deliveryMethod === 'recoger_en_tienda'
                        ? 'text-[#DC2626]'
                        : 'text-zinc-500 dark:text-[#A1A1AA]'
                    }`}
                  />
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400">
                    $ 0 envío
                  </span>
                </div>
                <span className="mt-3 text-sm font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
                  Recoger en tienda (Cali)
                </span>
                <span className="mt-1 text-xs text-zinc-500 dark:text-[#A1A1AA]">
                  Coordinamos entrega tras confirmar tu pago.
                </span>
              </button>
            </div>

            {deliveryMethod === 'envio_al_cobro' ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-zinc-200 bg-[#FAFAFA] p-3.5 text-xs leading-relaxed text-zinc-600 dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#A1A1AA]">
                  <strong className="font-bold text-[#0B0B0D] dark:text-[#F4F4F5]">
                    Flete contraentrega:
                  </strong>{' '}
                  {STORE_CONFIG.shipping.estimatedCodNote}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="shipping_department"
                      className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-[#A1A1AA]"
                    >
                      Departamento *
                    </label>
                    <select
                      id="shipping_department"
                      required
                      value={shippingDepartment}
                      onChange={(e) => setShippingDepartment(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-[#FAFAFA] px-3.5 text-sm text-[#0B0B0D] focus:border-[#0B0B0D] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#F4F4F5] dark:focus:border-white/30 dark:focus:bg-[#1A1A22]"
                    >
                      <option
                        value=""
                        className="bg-white text-[#0B0B0D] dark:bg-[#1A1A22] dark:text-[#F4F4F5]"
                      >
                        Selecciona un departamento
                      </option>
                      {STORE_CONFIG.colombiaDepartments.map((dept) => (
                        <option
                          key={dept}
                          value={dept}
                          className="bg-white text-[#0B0B0D] dark:bg-[#1A1A22] dark:text-[#F4F4F5]"
                        >
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="shipping_city"
                      className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-[#A1A1AA]"
                    >
                      Ciudad / Municipio *
                    </label>
                    <input
                      id="shipping_city"
                      type="text"
                      required
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                      placeholder="Ej. Medellín, Bogotá, Cali..."
                      className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-[#FAFAFA] px-3.5 text-sm text-[#0B0B0D] placeholder:text-zinc-400 focus:border-[#0B0B0D] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#F4F4F5] dark:placeholder:text-[#8E8E9A] dark:focus:border-white/30 dark:focus:bg-[#1A1A22]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="shipping_address"
                      className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-[#A1A1AA]"
                    >
                      Dirección completa *
                    </label>
                    <input
                      id="shipping_address"
                      type="text"
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Calle / Carrera, número, barrio, apto o casa"
                      className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-[#FAFAFA] px-3.5 text-sm text-[#0B0B0D] placeholder:text-zinc-400 focus:border-[#0B0B0D] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#F4F4F5] dark:placeholder:text-[#8E8E9A] dark:focus:border-white/30 dark:focus:bg-[#1A1A22]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="shipping_notes"
                      className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-[#A1A1AA]"
                    >
                      Notas de entrega{' '}
                      <span className="font-normal normal-case text-zinc-400 dark:text-[#8E8E9A]">
                        (opcional)
                      </span>
                    </label>
                    <textarea
                      id="shipping_notes"
                      rows={2}
                      value={shippingNotes}
                      onChange={(e) => setShippingNotes(e.target.value)}
                      placeholder="Indicaciones para la transportadora, portería o horario preferido"
                      className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-zinc-400 focus:border-[#0B0B0D] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#F4F4F5] dark:placeholder:text-[#8E8E9A] dark:focus:border-white/30 dark:focus:bg-[#1A1A22]"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <p className="font-bold">Recogida en tienda — Cali ($ 0)</p>
                <p className="mt-1">{STORE_CONFIG.shipping.pickupNote}</p>
                <p className="mt-1.5 text-emerald-800 dark:text-emerald-300">
                  Punto de referencia: {STORE_CONFIG.legal.pickupAddress}
                </p>
              </div>
            )}
          </section>

          {/* Legal Consent & Submit */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-[#14141A] sm:p-6">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={acceptedPolicies}
                onChange={(e) => setAcceptedPolicies(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#DC2626]"
              />
              <span className="text-xs leading-relaxed text-zinc-600 dark:text-[#A1A1AA]">
                He leído y acepto los{' '}
                <Link
                  to="/terminos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#0B0B0D] underline underline-offset-2 hover:text-[#DC2626] dark:text-[#F4F4F5] dark:hover:text-[#EF4444]"
                >
                  Términos y Condiciones
                </Link>{' '}
                y la{' '}
                <Link
                  to="/privacidad"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#0B0B0D] underline underline-offset-2 hover:text-[#DC2626] dark:text-[#F4F4F5] dark:hover:text-[#EF4444]"
                >
                  Política de Privacidad
                </Link>{' '}
                de {STORE_CONFIG.name}. *
              </span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-5 py-3.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-[#EF4444]"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>
                {isSubmitting
                  ? 'Preparando pago...'
                  : `Continuar al pago (${formatCOP(subtotalCop)})`}
              </span>
            </button>
          </section>
        </form>

        {/* Order Summary Column */}
        <aside className="lg:sticky lg:top-24 lg:col-span-5">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-[#14141A] sm:p-6">
            <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
              Resumen de tu bolsa
            </h2>

            <ul className="mt-4 divide-y divide-zinc-100 dark:divide-white/10">
              {items.map((item) => {
                const variantMeta = [item.option1_value, item.option2_value]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <li
                    key={item.variant_id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-400 dark:text-[#8E8E9A]">
                        {item.vendor}
                      </p>
                      <p className="truncate text-sm font-bold text-[#0B0B0D] dark:text-[#F4F4F5]">
                        {item.title}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
                        {variantMeta ? `${variantMeta} · ` : ''}Cant. {item.qty}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold tabular-nums text-[#0B0B0D] dark:text-[#F4F4F5]">
                      {formatCOP(item.price_cop * item.qty)}
                    </p>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-sm dark:border-white/10">
              <div className="flex items-center justify-between text-zinc-600 dark:text-[#A1A1AA]">
                <span>Subtotal prendas</span>
                <span className="font-semibold tabular-nums text-[#0B0B0D] dark:text-[#F4F4F5]">
                  {formatCOP(subtotalCop)}
                </span>
              </div>
              <div className="flex items-center justify-between text-zinc-600 dark:text-[#A1A1AA]">
                <span>Envío</span>
                <span className="font-semibold text-[#0B0B0D] dark:text-[#F4F4F5]">
                  {deliveryMethod === 'recoger_en_tienda'
                    ? '$ 0 (Recogida en Cali)'
                    : 'Al cobro al recibir'}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-zinc-100 pt-3 dark:border-white/10">
                <span className="font-bold text-[#0B0B0D] dark:text-[#F4F4F5]">
                  Total a pagar hoy
                </span>
                <span className="text-xl font-extrabold tabular-nums text-[#0B0B0D] dark:text-[#F4F4F5]">
                  {formatCOP(subtotalCop)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
