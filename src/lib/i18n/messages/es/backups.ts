import { backups as ptBackups } from "../pt/backups";

export const backups: Record<keyof typeof ptBackups, string> = {
  "backups.dialog.title": "Copias de seguridad locales",
  "backups.dialog.description":
    "Instantáneas completas de tableros y ajustes. La app conserva las más recientes según la retención configurada. Almacenamiento: {storage}.",
  "backups.storage.memory": "memoria",
  "backups.action.createNow": "Crear copia ahora",
  "backups.action.creating": "Creando…",
  "backups.action.refresh": "Actualizar",
  "backups.count": "{count} instantáneas",
  "backups.empty": "Aún no hay copias de seguridad.",
  "backups.action.createFirst": "Crear la primera copia",
  "backups.latest": "más reciente",
  "backups.action.restore": "Restaurar",
  "backups.deleteAria": "Eliminar copia de seguridad",
  "backups.toast.created": "Copia de seguridad creada",
  "backups.toast.createError": "No se pudo crear la copia de seguridad",
  "backups.toast.restored": "Copia de seguridad restaurada",
  "backups.toast.restoredDescription": "Los datos se recargaron desde la instantánea.",
  "backups.toast.invalid": "Copia de seguridad inválida o no encontrada.",
  "backups.toast.deleted": "Copia de seguridad eliminada.",
  "backups.confirm.restoreTitle": "¿Restaurar esta copia de seguridad?",
  "backups.confirm.restoreDescription":
    "El estado actual será reemplazado por la instantánea. La restauración borra el historial y no crea una copia automática del estado actual: crea una copia antes si necesitas volver.",
  "backups.confirm.restoreLabel": "Restaurar",
  "backups.confirm.deleteTitle": "¿Eliminar esta copia de seguridad?",
  "backups.confirm.deleteDescription": "La instantánea se eliminará permanentemente.",
  "backups.confirm.deleteLabel": "Eliminar",
};
