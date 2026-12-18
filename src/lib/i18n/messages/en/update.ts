import { update as ptUpdate } from "../pt/update";

export const update: Record<keyof typeof ptUpdate, string> = {
  "update.button.ariaLabel": "Update to version {version}",
  "update.button.downloading": "Downloading…",
  "update.button.update": "Update",
  "update.toast.downloadedTitle": "Installer downloaded",
  "update.toast.downloadedDescription": "The installer has opened. Follow the steps to update EliasNote.",
  "update.toast.failedTitle": "Could not download the update",
  "update.tooltip.downloading": "Downloading the installer…",
  "update.tooltip.available": "New version v{version} available — click to download and open the installer",
  "update.error.githubStatus": "GitHub responded {status}",
  "update.error.noneAvailable": "No update available.",
  "update.error.noCompatibleAsset": "This release has no installer compatible with the current platform.",
};
