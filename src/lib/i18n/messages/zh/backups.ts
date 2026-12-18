import { backups as ptBackups } from "../pt/backups";

export const backups: Record<keyof typeof ptBackups, string> = {
  "backups.dialog.title": "本地备份",
  "backups.dialog.description":
    "画板和设置的完整快照。应用会按配置的保留策略保留最新快照。存储：{storage}。",
  "backups.storage.memory": "内存",
  "backups.action.createNow": "立即创建备份",
  "backups.action.creating": "创建中…",
  "backups.action.refresh": "刷新",
  "backups.count": "{count} 个快照",
  "backups.empty": "还没有备份。",
  "backups.action.createFirst": "创建第一个备份",
  "backups.latest": "最新",
  "backups.action.restore": "恢复",
  "backups.deleteAria": "删除备份",
  "backups.toast.created": "备份已创建",
  "backups.toast.createError": "无法创建备份",
  "backups.toast.restored": "备份已恢复",
  "backups.toast.restoredDescription": "已从快照重新加载数据。",
  "backups.toast.invalid": "备份无效或未找到。",
  "backups.toast.deleted": "备份已删除。",
  "backups.confirm.restoreTitle": "恢复此备份？",
  "backups.confirm.restoreDescription":
    "当前状态将被快照替换。恢复会清空历史记录，且不会自动备份当前状态——如需回退，请先创建备份。",
  "backups.confirm.restoreLabel": "恢复",
  "backups.confirm.deleteTitle": "删除此备份？",
  "backups.confirm.deleteDescription": "快照将被永久移除。",
  "backups.confirm.deleteLabel": "删除",
};
