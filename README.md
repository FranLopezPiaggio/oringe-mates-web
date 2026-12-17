# Origen Mates — E-Commerce + Backoffice

Tienda online y backoffice para Origen Mates (Next.js 15/16 App Router, TypeScript, Tailwind CSS v4, Zustand, Drizzle ORM + Supabase Postgres).

El checkout es asíncrono híbrido: el cliente arma el carrito, completa sus datos en `/checkout`, la orden se registra en estado `PENDING_CONFIRMATION` con reserva optimista de stock y se abre WhatsApp con el mensaje formateado para confirmar stock, envío y cobro manual.

## Requisitos

- Node.js 20+
- Un proyecto de Supabase (Postgres + Auth)
- Cuenta de Cloudinary (opcional, para subir imágenes de productos desde el backoffice)

## Puesta en marcha

```bash
npm install
cp .env.example .env
# Completá las variables en .env
npm run db:migrate
npm run db:seed
npm run dev
```

### Variables de entorno

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `DATABASE_URL` | Sí | Connection string Postgres de Supabase (pooler/session). |
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | URL del proyecto Supabase (Auth). |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Sí | Publishable key (`sb_publishable_...`, reemplaza a la anon key legacy; también se acepta `NEXT_PUBLIC_SUPABASE_ANON_KEY` como fallback). |
| `SUPABASE_SECRET_KEY` | Sí (admin) | Secret key (`sb_secret_...`, reemplaza a `service_role`; fallback `SUPABASE_SERVICE_ROLE_KEY`). Solo server-side: proxy, auth admin y script `db:make-admin`. |
| `NEXT_PUBLIC_WHATSAPP_PHONE` | Sí | Número de la tienda solo dígitos, con país (ej: `5493765402968`). |
| `NEXT_PUBLIC_SITE_URL` | Opcional (producción) | URL pública del sitio para `metadataBase`, Open Graph, canonical y links de compartir (default `http://localhost:3000`). |
| `CLOUDINARY_CLOUD_NAME` | Opcional | Subida firmada de imágenes desde admin. |
| `CLOUDINARY_API_KEY` | Opcional | ídem. |
| `CLOUDINARY_API_SECRET` | Opcional | ídem. |
| `LOW_STOCK_THRESHOLD` | Opcional | Umbral de alerta de stock bajo (default `3`). |
| `CRON_SECRET` | Producción | Secreto que valida el header `Authorization: Bearer` del cron de expiración de reservas. |

## Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (Turbopack). |
| `npm run build` / `npm start` | Build y ejecución de producción. |
| `npm run lint` | ESLint. |
| `npm test` | Vitest (unitarios). |
| `npm run db:generate` | Genera migraciones SQL desde `src/db/schema`. |
| `npm run db:migrate` | Aplica migraciones a `DATABASE_URL`. |
| `npm run db:seed` | Carga categorías, productos e inventario inicial. |
| `npm run db:make-admin -- <email> <password>` | Crea (o reutiliza) un usuario de Supabase Auth y lo marca `admin` en `profiles`. |
| `npm run db:expire-reservations` | Ejecuta manualmente la cancelación de pedidos pendientes con reserva vencida (misma lógica que el cron). |

## Acceso al backoffice

1. Corré `npm run db:make-admin -- admin@tudominio.com "contraseña-segura"`.
2. Ingresá en `/login` con esas credenciales.
3. El proxy (`src/proxy.ts`, antes middleware) valida sesión + `profiles.role === 'admin'` para todo `/admin/*`; sin sesión redirige a `/login` y con sesión sin rol admin redirige a `/`.

## Rutas principales

### Storefront
- `/` — Home editorial (productos y categorías desde la DB).
- `/catalogo` — Catálogo con búsqueda (`?q=`), filtro por categoría (`?cat=`), precio y orden.
- `/producto/[slug]` — Detalle de producto con selección de cantidad.
- `/checkout` — Formulario de contacto/entrega/pago y resumen; crea la orden y redirige a WhatsApp.
- `/checkout/success?order=...` — Confirmación con número de pedido y link de respaldo a WhatsApp.
- `/blog`, `/blog/[slug]` — Contenido editorial (4 temáticas: historia, curar, elegir y cuidados). Incluye Open Graph dinámico, canonical, compartir por WhatsApp y copiar enlace. Slugs anteriores (`como-curar-tu-mate-nuevo`, `como-elegir-la-yerba-ideal`) redirigen al canónico.
- `/nosotros` — Historia y filosofía de la marca (destino del CTA “Conocé nuestra historia”).
- `/envios-y-entregas`, `/faq`, `/terminos`, `/privacidad`, `/cambios-y-devoluciones` — Páginas informativas y legales enlazadas desde el footer.

### Backoffice (`/admin`)
- `/admin` — KPIs: facturación (solo `CONFIRMED`/`SHIPPED`), ticket promedio, últimos 30 días, pendientes de cobro/envío, top 10 productos y alertas de stock.
- `/admin/pedidos` — Listado con filtro por estado.
- `/admin/pedidos/[id]` — Detalle y transición de estados:
  - `PENDING_CONFIRMATION → CONFIRMED`: descuenta stock físico y reservado (empieza a sumar a KPIs). Si el pedido está en revisión y no hay stock físico suficiente, la confirmación falla con aviso.
  - `PENDING_CONFIRMATION → CANCELLED`: libera reserva.
  - `CONFIRMED → SHIPPED`: despachado (sin cambio de stock).
  - `CONFIRMED → CANCELLED`: repone stock físico.
- `/admin/productos`, `/admin/productos/nuevo`, `/admin/productos/[id]` — CRUD de productos, precios, stock, SKU, categoría, flags y subida de imagen firmada a Cloudinary.
- `/admin/categorias` — CRUD de categorías.
- `/admin/configuracion` — Configuración operativa; el umbral crítico de stock bajo se guarda en `app_settings` y alimenta las alertas del Dashboard (fallback a `LOW_STOCK_THRESHOLD`).

## Cron de reservas vencidas

`GET`/`POST /api/cron/expire-reservations` recorre pedidos `PENDING_CONFIRMATION` con `reservation_expires_at <= now()`, los pasa a `CANCELLED` y libera `inventory.reserved_stock` en una transacción con bloqueo de fila.

- Requiere el header `Authorization: Bearer <CRON_SECRET>`; responde `503` si la variable no está configurada.
- `vercel.json` agenda el cron cada hora (`0 * * * *`); en Vercel, definí `CRON_SECRET` en las variables de entorno del proyecto para que el header se envíe automáticamente.
- En otros entornos podés llamar al endpoint desde tu scheduler o correr `npm run db:expire-reservations`.

## Seguridad

- **RLS:** la migración `0002_hardening_rls` habilita Row Level Security en todas las tablas de aplicación y, en entornos Supabase, revoca privilegios de `anon` y `authenticated` (incluidos default privileges). El backend accede por conexión directa Postgres / `service_role`.
- **Rate limiting:** `createOrder` admite 10 intentos por minuto por IP y `subscribeNewsletter` 5 por minuto (ventana en memoria por instancia). Si el tráfico crece o hay múltiples instancias, reemplazar el store de `src/lib/rateLimit.ts` por un backend compartido (Redis/Upstash).
- **Logging:** los errores inesperados de server actions y del cron se registran como JSON estructurado con `logError` (`src/lib/logger.ts`), sin datos sensibles.
- **Imágenes:** `next.config.ts` solo permite optimizar imágenes remotas desde `res.cloudinary.com`; el resto de las imágenes son locales o subidas firmadas a Cloudinary.

## Flujo de checkout

1. `CartDrawer` (Zustand, persistido en `localStorage`) → "Ir al checkout".
2. `/checkout` valida con Zod en cliente y servidor, muestra el desglose en vivo.
3. Server Action `createOrder` (`src/features/checkout/actions/createOrder.ts`):
   - relee precios y stock de la DB (ignora precios del cliente),
   - calcula cupón (`ORIGEN10` = 10%), 15% OFF por transferencia y envío ($5.000 / gratis desde $80.000 neto o retiro en local),
   - inserta orden + items y reserva stock en una transacción,
   - genera `order_number` secuencial desde 1001 y `order_hash`.
4. El cliente abre WhatsApp con la plantilla estricta, vacía el carrito y navega a `/checkout/success`.
5. El pedido se identifica como `#OM-1001` en WhatsApp, success y admin (en DB `order_number` sigue siendo entero secuencial).
6. **Sin stock libre suficiente:** el pedido no se bloquea; se registra `PENDING_CONFIRMATION` con `is_under_review = true`, se reserva solo el stock disponible (0 si agotado), WhatsApp agrega la nota de verificación manual en taller y el admin muestra la alerta en listado y detalle.

## Base de datos

Esquema en `src/db/schema/index.ts`, migraciones en `drizzle/`:

- `profiles` (`role`: `admin | customer`)
- `categories`
- `products` (incluye `original_price` para combos/ofertas con precio tachado)
- `inventory` (`stock`, `reserved_stock`)
- `orders` (`status`: `PENDING_CONFIRMATION | CONFIRMED | SHIPPED | CANCELLED`; `is_under_review`; `reservation_expires_at`; totales y datos de cliente/entrega/pago)
- `order_items` (snapshot de título, precio unitario, cantidad y variantes)
- `newsletter_subscribers`
- `app_settings` (`key`, `value`, `updated_at`; guarda por ejemplo `low_stock_threshold`)

## Estructura

```text
src/
├── app/
│   ├── (store)/          # Storefront + checkout
│   ├── (admin)/          # /login y /admin/*
│   ├── globals.css       # Tokens Tailwind v4
│   └── layout.tsx
├── db/                   # Cliente Drizzle, schema, seed, makeAdmin
├── features/
│   ├── admin/            # Auth, backoffice, catálogo, pedidos
│   ├── blog/
│   ├── cart/             # useCartStore (Zustand), CartDrawer
│   ├── catalog/          # StorefrontRepository, ProductCard, CatalogView
│   ├── checkout/         # Dominio de totales, schemas, Server Action, CheckoutForm
│   ├── home/
│   └── layout/
├── lib/
│   ├── cloudinary/       # Firma de subida
│   ├── messaging/        # Estrategia de mensajes para consultas
│   ├── supabase/         # Clientes browser/server (@supabase/ssr)
│   ├── env.ts
│   ├── logger.ts         # Logging estructurado de errores
│   ├── rateLimit.ts      # Rate limiting en memoria
│   ├── whatsapp.ts       # Plantilla estricta + URL wa.me
│   └── proxy.ts (src/proxy.ts) # Protección /admin (Next 16 proxy)
```

## Testing

```bash
npm test
```

Cubre: cálculo de totales/descuentos/envío, plantilla de WhatsApp y encoding, hidratación del carrito, servicio de creación de orden (precios desde DB, cupón, stock, revisión manual y validaciones), máquina de estados de pedidos/efectos de stock, expiración de reservas, rate limiting, schemas de admin, configuración/umbral de stock, blog/Open Graph/aliases y fallback del storefront.

El workflow `.github/workflows/ci.yml` corre `tsc`, `lint`, tests y `build` en cada push a `main` y en pull requests.
