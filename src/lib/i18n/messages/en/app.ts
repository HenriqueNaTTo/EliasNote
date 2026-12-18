import { app as ptApp } from "../pt/app";

export const app: Record<keyof typeof ptApp, string> = {
  "app.tagline": "Local-first visual organization · 100% offline",
  "app.bootError": "Failed to start EliasNote",
  "app.retry": "Try again",
  "app.loadingData": "Loading local data…",
  "app.errorBoundary.title": "Something went wrong in the interface",
  "app.errorBoundary.description":
    "Your data remains saved locally. Reload the window to continue; if the problem persists, open the data settings to restore a backup.",
  "app.errorBoundary.reload": "Reload application",
};
