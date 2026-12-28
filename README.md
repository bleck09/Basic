# Basic

Base para sistemas: React + TypeScript + Vite + Tailwind.

```
npm install
npm run dev
```

Flujo: `/` (landing) → `/login` → `/app` (panel).

## Modo demo

Sin claves de Firebase, `npm run dev` permite entrar con `usuario`, `admin` o `superadmin` (clave `123`).
Los datos se pierden al recargar y este modo no existe en producción.

## Roles

Se definen en `src/config/permissions.ts`. Si cambias quién puede hacer qué, ajusta también `firestore.rules`.

## Conectar Firebase (en cada proyecto nuevo)

1. Crea una app web en la consola de Firebase y copia sus claves en `.env.local` (ver `.env.example`).
2. Authentication > Sign-in method: activa **Correo/contraseña**.
3. Firestore > Reglas: pega el contenido de `firestore.rules` y publica.
4. Primer super admin, a mano:
   - Authentication > Users > Agregar usuario.
   - Firestore: colección `users`, documento con ID igual al **UID** de ese usuario y los campos de texto
     `name`, `email`, `role` = `superadmin`, `status` = `active`.
5. Reinicia `npm run dev`.

## Dónde cambiar cada cosa

| Qué | Archivo |
|---|---|
| Colores, letra, bordes | `src/styles/theme.css` |
| Nombre, logo, duración de sesión | `src/config/app.ts` |
| Menú | `src/config/menu.ts` |
| Logos | `src/assets/logos/` (y `public/favicon.svg`) |

## Crear un sistema desde esta base

Primero crea en GitHub dos repositorios vacíos: el del código (privado) y el de publicación (público).

```bash
git clone https://github.com/bleck09/Basic.git mi-sistema
cd mi-sistema
git remote rename origin base
git remote add origin https://github.com/TU_CUENTA/mi-sistema.git
git push -u origin main
npm install
```

- Crea su proyecto de Firebase y su propio `.env.local`.
- En `brand.json`: nombre, colores, `"base": "/mi-sistema-web/"` y `"repo"` (el de publicación).
- `npm run dev` para trabajar; `npm run publicar` para publicar solo `docs/`.
- Mejoras de la base: `git pull base main`.

## Marca de cada sistema

1. Edita `brand.json` (nombre, colores y carpeta del sitio, p. ej. `/mi-sistema/`).
2. Reemplaza `src/assets/logos/logo-mark.svg`.
3. Ejecuta `npm run brand`: genera iconos, favicon, manifiesto, colores y título.

La página pública se edita en `src/modules/landing/content.ts`. La app solo se instala desde la versión publicada.

## Publicar en GitHub Pages

`npm run build:pages` deja el sitio en `docs/`; súbelo con git y activa Settings → Pages → `main` + `/docs`.

## Estructura

- `src/components/` interfaz (atoms, molecules, organisms, templates).
- `src/modules/` un directorio por módulo de negocio.
- `src/app/router/` rutas y protección.

## Módulo nuevo

Copia `src/modules/users`, registra sus rutas en `src/app/router/router.tsx` y agrégalo a `src/config/menu.ts`.

## Seguridad

Quien protege los datos son las reglas de Firestore. Cada colección nueva necesita su regla en `firestore.rules`.
Una cuenta sin perfil activo en `users` no puede leer ni escribir nada.
