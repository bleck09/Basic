/** Ruta de un archivo de `public/`; funciona también si el sitio vive en una subcarpeta. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
