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
