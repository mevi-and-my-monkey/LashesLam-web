# LashesLam Web

Sitio web de LashesLam (estudio de belleza by Laura Mejía), hecho con **Next.js + TypeScript + Tailwind CSS**.

## Correr en local

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

## Estructura

- `src/app/` — páginas: inicio, `servicios`, `cursos`, `tienda`, `reservar`
- `src/components/` — menú, pie de página, tarjetas, formulario de reserva
- `src/lib/catalog.ts` — servicios, cursos y productos (datos de ejemplo; después se conectará a Firestore)
- `src/lib/site.ts` — número de WhatsApp, redes sociales y menú
- `public/logo.webp` — logo
