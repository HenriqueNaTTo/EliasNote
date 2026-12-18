import { backups as ptBackups } from "../pt/backups";

export const backups: Record<keyof typeof ptBackups, string> = {
  "backups.dialog.title": "Local backups",
  "backups.dialog.description":
    "Full snapshots of boards and settings. The app keeps the most recent ones according to the configured retention. Storage: {storage}.",
  "backups.storage.memory": "memory",
  "backups.action.createNow": "Create backup now",
  "backups.action.creating": "Creating…",
  "backups.action.refresh": "Refresh",
  "backups.count": "{count} snapshots",
  "backups.empty": "No backups yet.",
  "backups.action.createFirst": "Create first backup",
  "backups.latest": "latest",
  "backups.action.restore": "Restore",
  "backups.deleteAria": "Delete backup",
  "backups.toast.created": "Backup created",
  "backups.toast.createError": "Could not create the backup",
  "backups.toast.restored": "Backup restored",
  "backups.toast.restoredDescription": "Data was reloaded from the snapshot.",
  "backups.toast.invalid": "Backup is invalid or not found.",
  "backups.toast.deleted": "Backup deleted.",
  "backups.confirm.restoreTitle": "Restore this backup?",
  "backups.confirm.restoreDescription":
    "The current state will be replaced by the snapshot. Restoring clears history and does not automatically back up the current state — create a backup first if you might need to go back.",
  "backups.confirm.restoreLabel": "Restore",
  "backups.confirm.deleteTitle": "Delete this backup?",
  "backups.confirm.deleteDescription": "The snapshot will be permanently removed.",
  "backups.confirm.deleteLabel": "Delete",
};
