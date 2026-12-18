import { search as ptSearch } from "../pt/search";

export const search: Record<keyof typeof ptSearch, string> = {
  "search.dialog.title": "Búsqueda global",
  "search.input.placeholder": "Buscar en todos los tableros, notas, tareas y dibujos…",
  "search.filter.all": "Todo",
  "search.filter.note": "Notas",
  "search.filter.text": "Textos",
  "search.filter.code": "Código",
  "search.filter.task": "Tareas",
  "search.filter.checklist": "Checklists",
  "search.filter.board": "Tableros",
  "search.filter.drawing": "Dibujos",
  "search.filter.link": "Enlaces",
  "search.filter.image": "Imágenes",
  "search.filter.comment": "Comentarios",
  "search.filter.palette": "Paletas",
  "search.filter.table": "Tablas",
  "search.empty.noResults": "Nada encontrado para esta búsqueda.",
  "search.empty.noRecent": "No hay elementos recientes.",
  "search.footer.results": "{count} resultados",
  "search.footer.hints": "↑ ↓ navegar · Enter abrir · Esc cerrar",
};
