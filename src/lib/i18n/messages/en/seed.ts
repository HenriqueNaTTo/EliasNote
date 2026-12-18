import { seed as ptSeed } from "../pt/seed";

export const seed: Record<keyof typeof ptSeed, string> = {
  "seed.workspace.name": "Personal space",
  "seed.welcome.title": "Welcome to EliasNote",
  "seed.welcome.nestedBoardTitle": "Nested board",
  "seed.welcome.noteTitle": "Start here",
  "seed.welcome.note.intro": "Organize ideas on an **infinite canvas**, with no artificial limits.",
  "seed.welcome.note.tipDrag": "- Drag items using the bottom bar",
  "seed.welcome.note.tipEdit": "- Double-click to edit content",
  "seed.welcome.note.tipUndo": "- `Ctrl/Cmd + Z` undoes changes",
  "seed.welcome.note.tipSearch": "- `Ctrl/Cmd + K` opens global search",
  "seed.welcome.note.outro":
    "Create nested boards and drawings in the full-screen native editor.",
  "seed.welcome.columnTitle": "My plan",
  "seed.welcome.checklistTitle": "First steps",
  "seed.welcome.checklist.explore": "Explore the canvas",
  "seed.welcome.checklist.nestedBoard": "Create a nested board",
  "seed.welcome.checklist.drawingEditor": "Try the drawing editor",
  "seed.welcome.taskTitle": "Plan my next project",
  "seed.welcome.shortcutsTitle": "Essential shortcuts",
  "seed.welcome.shortcut.search": "Global search — Ctrl/Cmd + K",
  "seed.welcome.shortcut.newNote": "New note — N",
  "seed.welcome.shortcut.newColumn": "New column — Shift + K",
  "seed.welcome.ideaTitle": "Idea",
  "seed.welcome.ideaContent":
    "Boards inside boards keep large projects organized without losing context.",
};
