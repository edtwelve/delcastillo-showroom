# Del Castillo Store — Showroom (`delcastillo-showroom`)

Showroom web público de **Del Castillo Store** (`delcastillostore.com`), conectado al inventario en vivo en Supabase mediante el RPC público `get_public_showroom()`.

## Stack

- **Vite + React + TypeScript estricto + Tailwind CSS v4**
- **Supabase JS** (`@supabase/supabase-js`) — únicamente `supabase.rpc('get_public_showroom')`
- **React Router** (`react-router-dom`)
- **Lucide Icons** (`lucide-react`)

## Configuración local

1. Copia `.env.example` a `.env.local` y completa tus variables públicas:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-publica
VITE_STORE_LOGO_URL=
VITE_PAYMENT_MODE=catalog_only
```

2. Instala dependencias y ejecuta en desarrollo:

```bash
npm install
npm run dev
```

3. Compila para producción:

```bash
npm run build
```

## Modos de pago (`VITE_PAYMENT_MODE`)

- `catalog_only` *(por defecto)*: catálogo en vivo y bolsa estimada; el checkout en línea permanece bloqueado hasta habilitar la pasarela.
- `mock` *(solo desarrollo local)*: muestra franja superior de pruebas y habilita el flujo completo `/checkout` → `/pago-simulado` → `/resultado` en `sessionStorage` sin escribir en Supabase.
- `wompi` *(Bloque 3)*: reservado para la futura Edge Function `create-web-checkout`.

Consulta [AGENTS.md](./AGENTS.md) para las reglas de arquitectura, seguridad y contrato de datos.
