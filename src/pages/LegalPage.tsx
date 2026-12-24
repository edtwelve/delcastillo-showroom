import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';

export type LegalDocType = 'terminos' | 'cambios' | 'privacidad';

interface LegalPageProps {
  doc: LegalDocType;
}

export function LegalPage({ doc }: LegalPageProps) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 transition-colors hover:text-[#0B0B0D] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </Link>

      {/* Sub-navigation across legal pages */}
      <nav
        aria-label="Documentos legales"
        className="mt-5 flex flex-wrap gap-2 border-b border-zinc-200 pb-4 dark:border-white/10"
      >
        <NavLink
          to="/terminos"
          className={({ isActive }) =>
            `rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              isActive
                ? 'bg-[#0B0B0D] text-white dark:bg-[#DC2626] dark:text-white'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-[#0B0B0D] dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#A1A1AA] dark:hover:border-white/20 dark:hover:text-[#F4F4F5]'
            }`
          }
        >
          Términos y Condiciones
        </NavLink>
        <NavLink
          to="/cambios-y-devoluciones"
          className={({ isActive }) =>
            `rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              isActive
                ? 'bg-[#0B0B0D] text-white dark:bg-[#DC2626] dark:text-white'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-[#0B0B0D] dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#A1A1AA] dark:hover:border-white/20 dark:hover:text-[#F4F4F5]'
            }`
          }
        >
          Cambios y Devoluciones
        </NavLink>
        <NavLink
          to="/privacidad"
          className={({ isActive }) =>
            `rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              isActive
                ? 'bg-[#0B0B0D] text-white dark:bg-[#DC2626] dark:text-white'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-[#0B0B0D] dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#A1A1AA] dark:hover:border-white/20 dark:hover:text-[#F4F4F5]'
            }`
          }
        >
          Política de Privacidad
        </NavLink>
      </nav>

      <article className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-[#14141A] sm:p-8">
        {doc === 'terminos' && <TerminosContent />}
        {doc === 'cambios' && <CambiosContent />}
        {doc === 'privacidad' && <PrivacidadContent />}

        <div className="mt-8 space-y-1 rounded-xl border border-zinc-200 bg-[#FAFAFA] p-4 text-xs text-zinc-600 dark:border-white/10 dark:bg-[#1A1A22] dark:text-[#A1A1AA] [&_strong]:text-[#0B0B0D] dark:[&_strong]:text-[#F4F4F5]">
          <p className="font-bold text-[#0B0B0D] dark:text-[#F4F4F5]">
            Datos de identificación y contacto del comercio
          </p>
          <p>
            <strong>Comercio:</strong> {STORE_CONFIG.name} ({STORE_CONFIG.domain}
            )
          </p>
          <p>
            <strong>Titular / Razón Social:</strong>{' '}
            {STORE_CONFIG.legal.holderName}
          </p>
          <p>
            <strong>Ciudad:</strong> {STORE_CONFIG.city}
          </p>
          <p>
            <strong>Dirección de recogida:</strong>{' '}
            {STORE_CONFIG.legal.pickupAddress}
          </p>
          <p>
            <strong>Correo de atención:</strong> {STORE_CONFIG.legal.email}
          </p>
          <p>
            <strong>Teléfono / WhatsApp:</strong> {STORE_CONFIG.legal.phone}
          </p>
        </div>
      </article>
    </div>
  );
}

function TerminosContent() {
  return (
    <div className="space-y-5 text-sm leading-relaxed text-zinc-700 dark:text-[#A1A1AA] [&_h2]:text-[#0B0B0D] dark:[&_h2]:text-[#F4F4F5] [&_strong]:text-[#0B0B0D] dark:[&_strong]:text-[#F4F4F5]">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#DC2626] dark:text-[#EF4444]">
          Marco legal — Colombia
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0B0B0D] dark:text-[#F4F4F5] sm:text-3xl">
          Términos y Condiciones de Uso y Compra
        </h1>
      </header>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          1. Identificación del comercio y alcance
        </h2>
        <p>
          El presente documento regula el acceso, navegación y compra de
          productos a través del sitio web <strong>{STORE_CONFIG.domain}</strong>
          , operado por <strong>{STORE_CONFIG.legal.holderName}</strong> bajo el
          nombre comercial <strong>{STORE_CONFIG.name}</strong>, con domicilio
          en {STORE_CONFIG.city}. Estas condiciones se rigen por las leyes de la
          República de Colombia, en especial la Ley 1480 de 2011 (Estatuto del
          Consumidor) y la Ley 527 de 1999 sobre comercio electrónico.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          2. Precios, disponibilidad e inventario en vivo
        </h2>
        <p>
          Todos los precios publicados en el showroom están expresados en pesos
          colombianos (COP). El catálogo consulta la disponibilidad de inventario
          en tiempo real; sin embargo, una prenda solo se considera reservada una
          vez el pago sea efectivamente aprobado y confirmado. En caso de
          agotamiento simultáneo, el cliente podrá elegir cambio de referencia o
          reembolso íntegro.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          3. Modalidades de entrega y envío al cobro
        </h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Envío al cobro (todo Colombia):</strong> el comprador paga el
            valor de las prendas en línea y cancela el valor del flete
            directamente a la transportadora al momento de recibir su paquete.
          </li>
          <li>
            <strong>Recogida en tienda (Cali):</strong> sin costo de envío ($ 0).
            Una vez confirmado el pago, se coordinará la entrega en{' '}
            {STORE_CONFIG.legal.pickupAddress}.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          4. Medios de pago y seguridad
        </h2>
        <p>
          Los pagos en línea (PSE, Nequi y tarjetas débito/crédito) se procesarán
          a través de pasarela certificada. {STORE_CONFIG.name} no almacena
          números de tarjetas ni claves bancarias en sus servidores.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          5. Atención al cliente y PQR
        </h2>
        <p>
          Cualquier petición, queja o reclamo podrá radicarse escribiendo a{' '}
          <strong>{STORE_CONFIG.legal.email}</strong> o comunicándose al{' '}
          <strong>{STORE_CONFIG.legal.phone}</strong>.
        </p>
      </section>
    </div>
  );
}

function CambiosContent() {
  return (
    <div className="space-y-5 text-sm leading-relaxed text-zinc-700 dark:text-[#A1A1AA] [&_h2]:text-[#0B0B0D] dark:[&_h2]:text-[#F4F4F5] [&_strong]:text-[#0B0B0D] dark:[&_strong]:text-[#F4F4F5]">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#DC2626] dark:text-[#EF4444]">
          Estatuto del Consumidor — Ley 1480 de 2011
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0B0B0D] dark:text-[#F4F4F5] sm:text-3xl">
          Política de Cambios, Garantías y Derecho de Retracto
        </h1>
      </header>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          1. Derecho de retracto (Art. 47, Ley 1480 de 2011)
        </h2>
        <p>
          En las compras realizadas por medios no presenciales, el consumidor
          cuenta con un término máximo de <strong>cinco (5) días hábiles</strong>{' '}
          contados a partir de la entrega del producto para ejercer el derecho de
          retracto. El producto deberá devolverse por los mismos medios y en las
          mismas condiciones en que fue recibido (sin uso, con etiquetas y
          empaque original). Los costos de transporte y demás que conlleve la
          devolución serán cubiertos por el consumidor, y la devolución del
          dinero se realizará dentro de los términos legales vigentes.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          2. Cambios de talla o referencia
        </h2>
        <p>
          Si necesitas cambiar de talla o referencia, podrás solicitarlo dentro
          de los primeros <strong>5 días hábiles</strong> posteriores a la
          recepción, sujeto a disponibilidad en inventario en vivo. La prenda o
          calzado debe permanecer sin señales de uso, sin lavado y con sus
          etiquetas intactas. Los fletes de retorno y reenvío por cambio de talla
          son asumidos por el comprador, salvo error de despacho imputable a{' '}
          {STORE_CONFIG.name}.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          3. Garantía legal por calidad o idoneidad
        </h2>
        <p>
          Todos nuestros productos cuentan con garantía legal frente a defectos
          de fabricación, costuras o materiales conforme al Estatuto del
          Consumidor en Colombia. La garantía no cubre desgaste normal por uso,
          lavado inadecuado o manipulación por terceros. Si aplica garantía,{' '}
          {STORE_CONFIG.name} gestionará la reparación, reposición o devolución
          del dinero según corresponda.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          4. ¿Cómo radicar una solicitud?
        </h2>
        <p>
          Envía tu número de referencia de pedido, nombre completo y evidencia
          fotográfica (si es garantía) al correo{' '}
          <strong>{STORE_CONFIG.legal.email}</strong> o al teléfono{' '}
          <strong>{STORE_CONFIG.legal.phone}</strong>.
        </p>
      </section>
    </div>
  );
}

function PrivacidadContent() {
  return (
    <div className="space-y-5 text-sm leading-relaxed text-zinc-700 dark:text-[#A1A1AA] [&_h2]:text-[#0B0B0D] dark:[&_h2]:text-[#F4F4F5] [&_strong]:text-[#0B0B0D] dark:[&_strong]:text-[#F4F4F5]">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#DC2626] dark:text-[#EF4444]">
          Protección de datos — Ley 1581 de 2012
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0B0B0D] dark:text-[#F4F4F5] sm:text-3xl">
          Política de Privacidad y Tratamiento de Datos Personales
        </h1>
      </header>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          1. Responsable del tratamiento
        </h2>
        <p>
          En cumplimiento de la <strong>Ley Estatutaria 1581 de 2012</strong> y
          el Decreto 1377 de 2013 de la República de Colombia,{' '}
          <strong>{STORE_CONFIG.legal.holderName}</strong> ({STORE_CONFIG.name},{' '}
          {STORE_CONFIG.city}) actúa como Responsable del Tratamiento de los
          datos personales recolectados a través de {STORE_CONFIG.domain}.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          2. Datos recolectados y finalidades
        </h2>
        <p>
          Al realizar un pedido recolectamos nombre completo, correo electrónico,
          número celular, documento de identidad (opcional) y dirección de envío.
          Estos datos se utilizan exclusivamente para:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Procesar, validar y despachar tus pedidos o coordinar recogida.</li>
          <li>
            Compartir la información estrictamente necesaria con transportadoras
            y pasarelas de pago certificadas para completar la entrega y el
            cobro.
          </li>
          <li>
            Atender garantías, cambios, peticiones, quejas o reclamos y cumplir
            obligaciones legales y tributarias en Colombia.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          3. Derechos de los titulares
        </h2>
        <p>
          Como titular de tus datos personales tienes derecho a{' '}
          <strong>conocer, actualizar, rectificar y solicitar la supresión</strong>{' '}
          de tu información, así como a revocar la autorización otorgada, siempre
          que no exista un deber legal o contractual que imponga permanecer en la
          base de datos.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-[#0B0B0D] dark:text-[#F4F4F5]">
          4. Canales para ejercer tus derechos
        </h2>
        <p>
          Para consultas o reclamos relacionados con Habeas Data escribe a{' '}
          <strong>{STORE_CONFIG.legal.email}</strong> o comunícate al{' '}
          <strong>{STORE_CONFIG.legal.phone}</strong> indicando tu nombre
          completo y solicitud.
        </p>
      </section>
    </div>
  );
}
