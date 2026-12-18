import { update as ptUpdate } from "../pt/update";

export const update: Record<keyof typeof ptUpdate, string> = {
  "update.button.ariaLabel": "更新到版本 {version}",
  "update.button.downloading": "正在下载…",
  "update.button.update": "更新",
  "update.toast.downloadedTitle": "安装程序已下载",
  "update.toast.downloadedDescription": "安装程序已打开。请按照步骤更新 EliasNote。",
  "update.toast.failedTitle": "无法下载更新",
  "update.tooltip.downloading": "正在下载安装程序…",
  "update.tooltip.available": "新版本 v{version} 可用 — 点击下载并打开安装程序",
  "update.error.githubStatus": "GitHub 返回了 {status}",
  "update.error.noneAvailable": "没有可用的更新。",
  "update.error.noCompatibleAsset": "此版本没有与当前平台兼容的安装程序。",
};
