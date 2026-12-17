# LECCIONES

## 2026-12-16 · F0 baseline · antipatrón
- Qué pasó: el `layout.tsx` de `(admin)` renderizaba un `<html><body>` anidado y arrastraba Navbar/CartDrawer/Footer del storefront.
- Por qué: el grupo de rutas se creó copiando el root layout en vez de separar layouts por grupo.
- Regla nueva: un solo `<html><body>` en `src/app/layout.tsx`; cada grupo de rutas define su chrome en su propio `layout.tsx`.

## 2026-12-16 · F1 persistencia · lección
- Qué pasó: el catálogo mock usa ids `'1'..'9'` en el carrito; con `products.id` UUID la creación de orden fallaba al buscar productos.
- Por qué: el carrito y la spec de DB asumían tipos de id distintos sin contrato compartido.
- Regla nueva: `products.id` es `text` (compatible con los ids del catálogo actual) y los precios/totales se calculan siempre en el servidor desde la DB.

## 2026-12-16 · F2 checkout · lección
- Qué pasó: `window.open` asíncrono tras esperar la Server Action puede ser bloqueado como popup.
- Por qué: los navegadores solo permiten abrir ventanas dentro del gesto del usuario.
- Regla nueva: abrir una ventana en blanco durante el submit, redirigirla al recibir la respuesta y dejar el link de respaldo en `sessionStorage` para `/checkout/success`.

## 2026-12-16 · F3 backoffice · lección
- Qué pasó: el rol admin se valida en dos capas: middleware (chequeo de sesión + `profiles.role` vía service role) y `getAdminUser()` en layout y server actions.
- Por qué: el middleware no puede usar el cliente Drizzle en runtime edge y las server actions pueden invocarse fuera del flujo de navegación.
- Regla nueva: toda server action de admin verifica `getAdminUser()` antes de tocar la DB; los efectos de stock de las transiciones se aplican en una sola transacción con `FOR UPDATE`.

## 2026-12-16 · F4 storefront · lección
- Qué pasó: las páginas que leen la DB deben exportar `dynamic = 'force-dynamic'` y el repositorio de storefront cae a los datos mock si no hay `DATABASE_URL` o la query falla.
- Por qué: con `generateMetadata`/páginas async, Next intenta prerenderizar en build y falla sin credenciales; además se pierde el preview local sin DB.
- Regla nueva: las lecturas de storefront pasan por `storefrontRepository` con fallback, y cualquier página que consulte la DB se marca dinámica.

## 2026-12-16 · F5 QA · lección
- Qué pasó: se validó el flujo completo contra un Postgres 17 temporal (migrate + seed + orden + transiciones + KPIs + CRUD + newsletter), además de 31 tests unitarios.
- Por qué: los tests unitarios no cubren SQL real, constraints ni efectos de stock en transacción.
- Regla nueva: antes de mergear cambios de DB/persistencia, correr una verificación de integración contra un Postgres local temporal e incluir en el README los pasos reproducibles.

## 2026-12-16 · Sprint hardening · lección
- Qué pasó: la migración de RLS debe contemplar roles de Supabase (`anon`/`authenticated`) que no existen en un Postgres local; se resolvió con un bloque `DO` condicionado por `pg_roles` y `REVOKE` vía `EXECUTE`.
- Por qué: si se escribe `REVOKE ... FROM anon` directo, la migración falla en local/CI sin Supabase y no se puede verificar el resto del esquema.
- Regla nueva: toda migración con políticas/grants específicos de Supabase va dentro de `DO` con chequeo de rol, y el job de reservas vencidas se prueba con reloj controlado + idempotencia contra Postgres local; el rate limit en memoria es por instancia y debe migrarse a Redis si se escala a múltiples instancias.

## 2026-12-17 · Alineación e2e (catálogo, revisión de stock, OM-) · lección
- Qué pasó: re-ejecutar el seed con `onConflictDoUpdate` actualizó nombres/precios/combos sin duplicar, pero el inventario se dejó con `onConflictDoNothing` para no pisar stock/reservas existentes; los pedidos sin stock libre ahora se crean con `is_under_review` y reservan solo lo disponible (`min(disponible, cantidad)`).
- Por qué: el seed debe ser idempotente para datos de catálogo, pero destructivo con inventario si se sobreescribe stock en una base viva; bloquear el checkout por falta de stock contradecía el flujo de revisión manual de taller.
- Regla nueva: el número visible de pedido se centraliza en `formatOrderNumberDisplay` (`OM-####`) manteniendo `order_number` entero en DB; cualquier cambio de stock en creación de orden debe ser no bloqueante y quedar marcado en el pedido para revisión del admin.

## 2026-12-17 · A.4-A.6 (blog, settings, estética) · lección
- Qué pasó: los slugs viejos del blog se resolvieron con alias + `redirect()` en la página canónica, y el umbral de stock se movió a `app_settings` con fallback a env; la nueva tabla requirió RLS explícito en su migración porque `0002` solo cubrió las tablas existentes.
- Porqué: renombrar slugs rompe enlaces compartidos, y una tabla nueva en Supabase sin RLS queda expuesta aunque las anteriores estén protegidas.
- Regla nueva: todo cambio de slug de contenido deja alias/redirect y test; toda tabla nueva debe incluir `ENABLE ROW LEVEL SECURITY` + revoke de roles en su propia migración; los ajustes editables por admin viven en `app_settings` con fallback por env y validación de rango.

## 2026-12-17 · Supabase API keys nuevas y pooler · lección
- Qué pasó: el proyecto Supabase usa las API keys nuevas (`sb_publishable_...` y `sb_secret_...`) en lugar de `anon`/`service_role`, y la conexión directa `db.<ref>.supabase.co` es solo IPv6 (sin ruta en esta red). El host del shared pooler no se deriva de la región: el índice del cluster puede ser no obvio (`aws-2-us-east-1.pooler.supabase.com:6543` en este proyecto).
- Por qué: `@supabase/ssr` acepta las keys nuevas pero el código leía los nombres legacy; además la connection string debe copiarse del diálogo Connect de Supabase y usar transaction pooler (6543) con `prepare: false` y `sslmode=require`.
- Regla nueva: leer publishable/secret con fallback a anon/service_role para mantener compatibilidad; documentar y tomar `DATABASE_URL` del Connect → Transaction pooler, nunca asumir `aws-0` ni conexión directa en redes sin IPv6.
