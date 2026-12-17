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
