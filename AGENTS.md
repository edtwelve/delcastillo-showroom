# AGENTS.md — Del Castillo Store (`delcastillo-showroom`)

Guía técnica y reglas obligatorias para cualquier agente o desarrollador que trabaje en este repositorio público del showroom de **Del Castillo Store** (`delcastillostore.com`).

## 1. Stack técnico

- **Build & Dev:** Vite + React 19 + TypeScript estricto (`tsc -b && vite build`)
- **Estilos:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Dependencias de runtime permitidas:** únicamente `@supabase/supabase-js`, `react-router-dom` y `lucide-react` (además de `react` / `react-dom`).
- **Hosting SPA:** `public/_redirects` incluye `/* /index.html 200` para soporte de rutas del cliente.

## 2. Reglas críticas de base de datos y seguridad

1. **NO modificar la base de datos desde este repositorio:** prohibido crear, alterar o ejecutar migraciones, tablas, RPCs o políticas RLS en Supabase. La base de datos de producción ya está configurada externamente.
2. **Prohibición de consultar tablas internas con `anon`:** el frontend tiene estrictamente prohibido hacer `.from(...)` contra tablas internas (`products`, `variants`, `variant_costs`, `web_orders`, `inventory_movements` o cualquier otra tabla privada).
3. **Única llamada a Supabase en esta fase:** `supabase.rpc('get_public_showroom')`.
4. **Cero llaves privadas en el repositorio:** nunca exponer `service_role`, secretos de Wompi ni credenciales privadas en el frontend ni en el historial git. `.env.local` debe permanecer siempre en `.gitignore`.
5. **Privacidad de inventario:** en la UI no se deben exponer conteos numéricos exactos de bodega (`available_qty` solo se usa internamente para topar la bolsa y habilitar compra; al usuario solo se le muestra `"Disponible"` o `"Última unidad disponible"` cuando `is_last_unit === true`).

## 3. Contrato del RPC `public.get_public_showroom()`

Cada fila retornada por `supabase.rpc('get_public_showroom')` debe ajustarse al tipo `PublicShowroomRow` en `src/types/showroom.ts`:

| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `product_id` | `string` | UUID del producto |
| `handle` | `string` | Slug único para `/producto/:handle` |
| `title` | `string` | Nombre comercial del producto |
| `vendor` | `string` | Marca / fabricante |
| `product_type` | `string \| null` | Categoría o tipo de producto |
| `variant_id` | `string` | UUID de la variante |
| `option1_name` | `string \| null` | Nombre de opción 1 (ej. Talla) |
| `option1_value` | `string \| null` | Valor de opción 1 (ej. `42`, `L`) |
| `option2_name` | `string \| null` | Nombre de opción 2 (ej. Color) |
| `option2_value` | `string \| null` | Valor de opción 2 |
| `price_cop` | `number` | Precio en pesos colombianos (COP) |
| `image_url` | `string \| null` | URL pública de imagen o `null` |
| `available_qty` | `number` | Stock disponible (uso interno para tope de carrito) |
| `is_last_unit` | `boolean` | Indica si queda la última unidad de esa variante |

Las filas se agrupan en el cliente mediante `groupShowroomRows()` en `src/types/showroom.ts`.

## 4. Regla de `VITE_PAYMENT_MODE` (Patrón Adapter)

El módulo `src/services/checkoutAdapter.ts` lee `import.meta.env.VITE_PAYMENT_MODE` con fallback seguro a `'catalog_only'`. Solo acepta tres valores:

- **`catalog_only`** *(producción temporal)*: deshabilita la creación de checkout (`isCheckoutEnabled = false`). Los usuarios pueden explorar el catálogo, compartir URLs filtradas y armar su bolsa estimada, pero ven un aviso elegante de que los pagos en línea (PSE, Nequi y tarjetas) estarán disponibles próximamente. No redirige a WhatsApp.
- **`mock`** *(solo desarrollo local)*: muestra la franja superior ámbar `"MODO PRUEBAS (MOCK) — No procesa pagos reales"`, habilita `/checkout`, genera referencias `MOCK-XXXX` en `sessionStorage` sin escribir en Supabase y redirige a `/pago-simulado?ref=...` para probar aprobación/rechazo hasta `/resultado`.
- **`wompi`** *(Bloque 3)*: deja estructurada la invocación `fetch` hacia la futura Edge Function `supabase/functions/create-web-checkout`. Antes del Bloque 3 lanza un error controlado si se intenta iniciar pago.

## 5. Diseño responsive mobile-first e identidad visual

- **Mobile-first real:** todo layout debe verse y operar sin desbordamientos horizontales en móvil (`360px`), tablet (`768px`) y escritorio (`1280px–1440px`).
- **Estética editorial streetwear limpia:** fondo claro (`#FAFAFA` / `#FFFFFF`), tipografía carbón (`#0B0B0D`), acento carmesí (`#DC2626`) para CTAs y estados activos, bordes sutiles (`#E4E4E7`) y alto contraste.
- **Imágenes resilientes:** las tarjetas y vistas de detalle usan proporción `aspect-[4/5]` con fallback minimalista del monograma `DC` cuando `image_url` es `null` o falla la carga.
- **Datos legales centralizados:** los textos legales de `/terminos`, `/cambios-y-devoluciones` y `/privacidad` consumen `STORE_CONFIG` desde `src/config/store.ts` para facilitar la actualización de placeholders `[COMPLETAR_*]`.
