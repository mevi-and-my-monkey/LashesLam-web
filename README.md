# LashesLam Web

Sitio web de LashesLam (estudio de belleza by Laura Mejía), hecho con **Next.js + TypeScript + Tailwind CSS**.

## Correr en local

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

## Estructura

- `src/app/(home)/` — inicio con sus tres secciones: cursos (`/`), `/productos` y `/servicios`
- `src/app/` — detalles (`/cursos/[id]`, `/productos/[id]`, `/servicios/[id]`), reserva, búsqueda, favoritos, carrito, órdenes, perfil y login
- `src/components/` — pantallas y piezas compartidas (`ui.tsx`, `icons.tsx`) y estado de la clienta (`store.tsx`)
- `src/lib/catalog.ts` — cursos, productos y servicios (datos de ejemplo; después se conectará a Firestore)
- `src/lib/demo.ts` — clienta, carrito, favoritos y órdenes de demostración
- `src/lib/site.ts` — WhatsApp, redes, costo de envío y cuenta bancaria
- `public/assets/` — logos e íconos del diseño

## Modo administradora

Para ver los controles de administradora del diseño (solo visuales), crea `.env.local` con:

```
NEXT_PUBLIC_MODO_ADMIN=true
```
