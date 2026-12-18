import { app as ptApp } from "../pt/app";

export const app: Record<keyof typeof ptApp, string> = {
  "app.tagline": "本地优先的视觉化整理 · 100% 离线",
  "app.bootError": "启动 EliasNote 失败",
  "app.retry": "重试",
  "app.loadingData": "正在加载本地数据…",
  "app.errorBoundary.title": "界面出现错误",
  "app.errorBoundary.description":
    "你的数据仍保存在本地。请重新加载窗口以继续；如果问题仍然存在，请打开数据设置以恢复备份。",
  "app.errorBoundary.reload": "重新加载应用",
};
