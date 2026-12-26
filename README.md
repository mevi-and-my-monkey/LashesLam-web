# LashesLam Web

Sitio web de LashesLam (estudio de belleza by Laura Mejía), hecho con **Next.js + TypeScript + Tailwind CSS**.

Usa el mismo proyecto de Firebase que las apps de Android e iOS.

## Correr en local

1. En Firebase Console → Configuración del proyecto → Tus apps, registra una **app web** y copia su `apiKey` y `appId`.
2. Copia `.env.example` como `.env.local` y pega esos dos valores.
3. Ejecuta:

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Para entrar con Google en producción, agrega el dominio del sitio en Authentication → Settings → Dominios autorizados.

## Quién ve qué

- **Invitada**: todo el catálogo. Al apartar, comprar o guardar favoritos se le pide iniciar sesión.
- **Clienta**: favoritos, carrito y pedidos, cursos, citas y perfil.
- **Administradora**: correos de `list_admin` en Remote Config. La misma lista debe estar en `firestore.rules` (en el repo de Android), que es donde se aplican los permisos.

## Estructura

- `src/app/` — rutas; `(home)/` tiene las tres secciones de inicio y `admin/` los formularios e inscripciones
- `src/components/` — pantallas y piezas compartidas (`ui.tsx`, `icons.tsx`)
- `src/components/store.tsx` — sesión, rol, catálogo en tiempo real y carrito
- `src/lib/data.ts` — todas las lecturas y escrituras de Firebase, con los mismos campos y estados que las apps
- `src/lib/firebase.ts` — conexión y mensajes de error
- `public/assets/` — logos e íconos del diseño
