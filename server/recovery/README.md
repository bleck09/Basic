# Recuperación de contraseña con código

El usuario la solicita, el super admin la aprueba y le manda el código por WhatsApp.

**Está apagado por defecto.** Para usarlo, pon `passwordRecovery: true` en
`src/config/app.ts` y sigue estos pasos.

## Instalar (una vez por proyecto)

1. Crea una cuenta gratis en https://dash.cloudflare.com (no pide tarjeta).
2. En Firebase: Configuración del proyecto > Cuentas de servicio > **Generar nueva clave privada**.
   Guarda el archivo FUERA de este proyecto. Da control total: no lo compartas ni lo subas a git.
3. En `wrangler.toml` pon un `name` distinto por proyecto, escribe `API_KEY` y, al publicar el sistema, añade su dirección en `ALLOWED_ORIGINS`.
4. En una terminal, dentro de esta carpeta:

```bash
npx wrangler login
npx wrangler deploy
npx wrangler secret put SERVICE_ACCOUNT   # pega TODO el contenido del archivo .json
```

5. Copia la dirección que muestra `deploy` en `.env.local` del proyecto:
   `VITE_RECOVERY_URL=https://basic-recuperacion.TU-CUENTA.workers.dev`
6. Publica las reglas de `firestore.rules` y reinicia `npm run dev`.

Sin `VITE_RECOVERY_URL` (y con `passwordRecovery: true`) recupera con un enlace por correo.
