import { search as ptSearch } from "../pt/search";

export const search: Record<keyof typeof ptSearch, string> = {
  "search.dialog.title": "全局搜索",
  "search.input.placeholder": "在所有画板、笔记、任务和绘图中搜索…",
  "search.filter.all": "全部",
  "search.filter.note": "笔记",
  "search.filter.text": "文本",
  "search.filter.code": "代码",
  "search.filter.task": "任务",
  "search.filter.checklist": "清单",
  "search.filter.board": "画板",
  "search.filter.drawing": "绘图",
  "search.filter.link": "链接",
  "search.filter.image": "图片",
  "search.filter.comment": "评论",
  "search.filter.palette": "调色板",
  "search.filter.table": "表格",
  "search.empty.noResults": "未找到匹配结果。",
  "search.empty.noRecent": "暂无最近项目。",
  "search.footer.results": "{count} 个结果",
  "search.footer.hints": "↑ ↓ 导航 · Enter 打开 · Esc 关闭",
};
