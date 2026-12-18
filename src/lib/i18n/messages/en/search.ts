import { search as ptSearch } from "../pt/search";

export const search: Record<keyof typeof ptSearch, string> = {
  "search.dialog.title": "Global search",
  "search.input.placeholder": "Search all boards, notes, tasks and drawings…",
  "search.filter.all": "All",
  "search.filter.note": "Notes",
  "search.filter.text": "Texts",
  "search.filter.code": "Code",
  "search.filter.task": "Tasks",
  "search.filter.checklist": "Checklists",
  "search.filter.board": "Boards",
  "search.filter.drawing": "Drawings",
  "search.filter.link": "Links",
  "search.filter.image": "Images",
  "search.filter.comment": "Comments",
  "search.filter.palette": "Palettes",
  "search.filter.table": "Tables",
  "search.empty.noResults": "Nothing found for this search.",
  "search.empty.noRecent": "No recent items.",
  "search.footer.results": "{count} results",
  "search.footer.hints": "↑ ↓ navigate · Enter open · Esc close",
};
