import { seed as ptSeed } from "../pt/seed";

export const seed: Record<keyof typeof ptSeed, string> = {
  "seed.workspace.name": "Espacio personal",
  "seed.welcome.title": "Bienvenido a EliasNote",
  "seed.welcome.nestedBoardTitle": "Tablero anidado",
  "seed.welcome.noteTitle": "Empieza aquí",
  "seed.welcome.note.intro": "Organiza ideas en un **lienzo infinito**, sin límites artificiales.",
  "seed.welcome.note.tipDrag": "- Arrastra elementos desde la barra inferior",
  "seed.welcome.note.tipEdit": "- Haz doble clic para editar el contenido",
  "seed.welcome.note.tipUndo": "- `Ctrl/Cmd + Z` deshace los cambios",
  "seed.welcome.note.tipSearch": "- `Ctrl/Cmd + K` abre la búsqueda global",
  "seed.welcome.note.outro":
    "Crea tableros anidados y dibujos en el editor nativo a pantalla completa.",
  "seed.welcome.columnTitle": "Mi plan",
  "seed.welcome.checklistTitle": "Primeros pasos",
  "seed.welcome.checklist.explore": "Explorar el lienzo",
  "seed.welcome.checklist.nestedBoard": "Crear un tablero anidado",
  "seed.welcome.checklist.drawingEditor": "Probar el editor de dibujo",
  "seed.welcome.taskTitle": "Definir mi próximo proyecto",
  "seed.welcome.shortcutsTitle": "Atajos esenciales",
  "seed.welcome.shortcut.search": "Búsqueda global — Ctrl/Cmd + K",
  "seed.welcome.shortcut.newNote": "Nueva nota — N",
  "seed.welcome.shortcut.newColumn": "Nueva columna — Shift + K",
  "seed.welcome.ideaTitle": "Idea",
  "seed.welcome.ideaContent":
    "Tableros dentro de tableros organizan proyectos grandes sin perder contexto.",
};
