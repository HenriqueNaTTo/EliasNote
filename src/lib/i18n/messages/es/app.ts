import { app as ptApp } from "../pt/app";

export const app: Record<keyof typeof ptApp, string> = {
  "app.tagline": "Organización visual local-first · 100% offline",
  "app.bootError": "Error al iniciar EliasNote",
  "app.retry": "Reintentar",
  "app.loadingData": "Cargando datos locales…",
  "app.errorBoundary.title": "Algo salió mal en la interfaz",
  "app.errorBoundary.description":
    "Tus datos siguen guardados localmente. Recarga la ventana para continuar; si el problema persiste, abre la configuración de datos para restaurar una copia de seguridad.",
  "app.errorBoundary.reload": "Recargar aplicación",
};
