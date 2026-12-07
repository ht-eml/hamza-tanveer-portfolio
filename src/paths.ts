/** Prefix a public asset path with Vite's base URL (needed when hosted under a sub-path, e.g. GitHub Pages). */
export const asset = (p: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + p
