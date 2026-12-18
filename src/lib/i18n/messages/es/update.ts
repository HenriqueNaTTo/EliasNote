import { update as ptUpdate } from "../pt/update";

export const update: Record<keyof typeof ptUpdate, string> = {
  "update.button.ariaLabel": "Actualizar a la versión {version}",
  "update.button.downloading": "Descargando…",
  "update.button.update": "Actualizar",
  "update.toast.downloadedTitle": "Instalador descargado",
  "update.toast.downloadedDescription": "Se ha abierto el instalador. Sigue los pasos para actualizar EliasNote.",
  "update.toast.failedTitle": "No se pudo descargar la actualización",
  "update.tooltip.downloading": "Descargando el instalador…",
  "update.tooltip.available": "Nueva versión v{version} disponible — haz clic para descargar y abrir el instalador",
  "update.error.githubStatus": "GitHub respondió {status}",
  "update.error.noneAvailable": "No hay actualizaciones disponibles.",
  "update.error.noCompatibleAsset": "Esta versión no tiene un instalador compatible con la plataforma actual.",
};
