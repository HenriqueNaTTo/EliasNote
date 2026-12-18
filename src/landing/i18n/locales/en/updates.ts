import type { UpdatesContent } from "@/landing/i18n/types";

export const enUpdates: UpdatesContent = {
  header: {
    eyebrow: "Updates",
    title: "Everything that changed, release by release.",
    description:
      "The public EliasNote history: every feature, fix and infrastructure milestone that shipped, from the first beta to native drawing and live-preview notes.",
  },
  current: "Current version",
  allReleases: "View all on GitHub",
  releaseLink: "Open release",
  changesLabel: "What changed",
  kindLabels: {
    initial: "Initial beta",
    feature: "New features",
    fix: "Fix",
    infra: "Infrastructure",
  },
  releases: {
    "0.15.5": {
      title: "Smart alignment guides and multi-select for connectors",
      summary:
        "Align elements like in Figma and Photoshop with smart guides while dragging and resizing, and select several connectors to edit or delete in batch.",
      changes: [
        "Smart alignment guides snap edges and centers of nearby elements and panels while dragging, with visible guide lines",
        "Resizing also snaps to the edges of neighboring elements; hold Ctrl/Cmd to temporarily disable",
        "New Smart alignment guides option in Settings → Canvas",
        "Multi-select connectors with Shift/Ctrl/Cmd+click or a selection box, with a count on the canvas",
        "Inspector edits shape, color, dashes and arrows of several connectors together and deletes them all in one action (or with the Delete shortcut)",
      ],
    },
    "0.15.0": {
      title: "Interface in 4 languages: Portuguese, English, Spanish and Chinese",
      summary:
        "EliasNote now ships a fully translated interface for Brazilian Portuguese, English, Spanish and Chinese, switchable instantly in Settings → General.",
      changes: [
        "Message dictionaries in all 4 languages (pt-BR, en, es, zh) with formatting, dates and relative times in the active language",
        "Language selector in Settings → General, saved in your preferences and applied instantly across every panel, dialog and menu",
        "Setup assistant translated into all 4 languages, with a language selector in the header",
        "Default content (titles, templates, palettes and welcome board) created in the active language, with site and documentation updated",
      ],
    },
    "0.14.1": {
      title: "Redesigned landing: centered hero and alternating showcases",
      summary:
        "The home page adopts the layout of the best sites in the segment: a centered hero with a wide app preview, alternating showcase rows and a local-first bento.",
      changes: [
        "Centered hero with a wide app preview: a window with sidebar, tabs and a readable canvas showing notes, an Excalidraw scene, a palette, a checklist, a board and a task",
        "Windows, Linux and macOS chips right below the hero buttons",
        "Drawing, organization and template showcases as alternating rows: copy and a vertical scene picker on one side, the app frame on the other",
        "New local-first bento merges the pillars, the toolkit and the Obsidian integration into a single grid",
        "Visual style preserved: same colors, square borders, dotted canvas and animations",
      ],
    },
    "0.14.0": {
      title: "Canvas tables and diagram auto-layout",
      summary:
        "EliasNote gained an editable table element and automatically arranges connected diagrams as a tree or mind map.",
      changes: [
        "New Table element (B shortcut) with inline editable columns and rows, add/remove rows and columns, TSV copy and Markdown export",
        "Table inspector renames and removes columns, adds rows, clears cells and shows counts",
        "Auto-layout from the context menu or inspector arranges selected elements as a tree or mind map using connectors, with a single undo step",
        "Table included in the GDD template, global search filters tables and exported board keeps the table as Markdown",
      ],
    },
    "0.13.0": {
      title: "Task panel as a horizontal timeline",
      summary:
        "The task panel now shows cards side by side, ordered from the nearest due date to the farthest.",
      changes: [
        "Vertical cards in a horizontal timeline with side scrolling; the mouse wheel also scrolls the row",
        "Tasks sorted by due date, from nearest to farthest, with undated tasks at the end",
        "Each card shows due date, priority and board path, and lets you complete it or open it on the canvas",
      ],
    },
    "0.12.0": {
      title: "Color palettes on the canvas",
      summary:
        "EliasNote gained an editable palette card to keep colors, names and hex codes right on the board.",
      changes: [
        "New Palette element with editable hex and named swatches, color picker and one-click copy of each tone",
        "Inspector edits hex, name and color, adds suggested colors and removes tones; up to 24 colors per palette",
        "P shortcut and toolbar tool create palettes; Copy palette copies every hex code and exported Markdown includes the colors",
        "Moodboard template updated with an editable palette card and global search filters palettes",
      ],
    },
    "0.11.0": {
      title: "Landing page with an interactive canvas and creative workflows",
      summary:
        "The site's home page gained an interactive board with draggable cards, a carousel of creative workflows for game devs and original vector illustrations.",
      changes: [
        "New interactive board: drag cards across Moodboard and Story & GDD and watch the connections follow in real time",
        "“Made for creative work” section with a six-workflow game dev carousel and illustrated previews",
        "Original vector illustrations in the board and app preview, with no external images or requests",
        "App preview updated with an illustrated moodboard and keyboard shortcuts to move board cards",
      ],
    },
    "0.10.1": {
      title: "Fix inserting text in drawings",
      summary:
        "Clicking with the Text tool now opens and keeps focus on the text field, even with the browser's default focus handling.",
      changes: [
        "Fixes the text field closing immediately when clicking the board with the Text tool",
        "Keeps focus on the newly created field (or double-clicked one) and returns focus to the board when confirming with Enter or cancelling with Esc",
      ],
    },
    "0.10.0": {
      title: "Native drawing with resizing, images and layers",
      summary:
        "The drawing board gained resize handles, images pasted from the clipboard, adjustable text size, layers and editing fixes.",
      changes: [
        "Resize shapes, text, strokes and groups with handles (Shift keeps proportions) and lines/arrows by their endpoints",
        "Paste images from the clipboard (Ctrl/Cmd+V), insert with the button or drag and drop files; images are embedded and included in exports",
        "Adjustable text size, opacity, marquee selection, copy/cut/paste and layer shortcuts (] and [)",
        "Fixes: typing no longer switches tools, Esc cancels text/clears selection and each text edit is a single history step",
      ],
    },
    "0.9.3": {
      title: "Linux packages republished",
      summary: "Rebuild of the v0.9.2 installers after an infrastructure failure in the Linux build.",
      changes: [
        "AppImage, .deb and .rpm republished from v0.9.3 with the same code as v0.9.2",
        "Windows and macOS keep the v0.9.2 behavior",
      ],
    },
    "0.9.2": {
      title: "Full containment panel and blurred header",
      summary: "The panel moves only elements fully inside it, and the board header now has a blurred background.",
      changes: [
        "The panel moves only elements entirely within its bounds",
        "Board header with a translucent background, border and blur behind the text",
      ],
    },
    "0.9.1": {
      title: "Independent background panel",
      summary: "The panel is now just a colored background, always behind, and moves the elements on top of it.",
      changes: [
        "Panel with no children, always rendered behind elements",
        "Dragging, arrow keys or the inspector move the panel together with the elements over it",
        "Existing panels migrate automatically and elements keep their positions",
      ],
    },
    "0.9.0": {
      title: "Automatic updates, panels and spelling",
      summary: "The app downloads the new installer, notes get spelling suggestions and elements can sit on colored panels.",
      changes: [
        "The Update button downloads the platform installer and opens it automatically",
        "Colored panels with a custom background, automatic contrast and creation from the canvas toolbar",
        "Native spellcheck on right-click in notes, plus text color",
        "Native drawing fixes for continuous pen strokes, text and background colors",
      ],
    },
    "0.8.0": {
      title: "Text color in notes and drawing fixes",
      summary: "Native drawing fixes plus text colors for note content.",
      changes: [
        "Text color in notes, with a picker in the formatting bar, live preview and exports",
        "Background color and free color palette in native drawing, kept in previews and exported files",
        "Fixes for the pen stroke, text insertion and drawing history",
      ],
    },
    "0.7.0": {
      title: "Native drawing and live-preview notes",
      summary: "An in-house drawing engine, Obsidian-style note editing and clearer duplication.",
      changes: [
        "Native drawing editor with pen, shapes, arrows, text, zoom, history and PNG/SVG/PDF export",
        "Live-preview notes: markup only appears on the active line, with a bottom formatting bar",
        "Duplicate selections on the canvas and inside the native drawing, with feedback and shortcuts",
      ],
    },
    "0.6.0": {
      title: "Modal notes and a cleaner inspector",
      summary: "Long notes now open in a large editor, with the title and Markdown in one place.",
      changes: [
        "Expand button on the note card, inspector and context menu",
        "Large modal editor with title and Markdown, keeping autosave and history",
        "HTML titles render as clean text in the inspector and search",
      ],
    },
    "0.5.0": {
      title: "Presentation mode",
      summary: "Present a board without the app interface and move through the workspace.",
      changes: [
        "Read-only mode that hides the sidebar, top bar, inspector and controls",
        "Automatic fit and navigation with arrows, PageUp/PageDown or buttons",
        "On exit, restores tabs, active tab and viewports; the tag filter is preserved",
      ],
    },
    "0.4.0": {
      title: "Editable tags and tag filter",
      summary: "Organize elements with tags and keep focus on what matters.",
      changes: [
        "Tag editor with chips, board suggestions and deduplication",
        "Canvas tag filter that keeps context columns",
        "Connectors, minimap and selection respect the active filter",
      ],
    },
    "0.3.0": {
      title: "Global task panel",
      summary: "Due dates and priorities from every board in one view.",
      changes: [
        "Tasks from every workspace with their board path",
        "Groups for overdue, today, next 7 days, later and no due date",
        "Complete and open on the canvas; Ctrl/Cmd+Shift+P shortcut",
      ],
    },
    "0.2.6": {
      title: "Centered arrows and pan over elements",
      summary: "More precise connectors and smoother canvas navigation.",
      changes: [
        "Connected arrows point at element centers",
        "Pan with space or middle mouse even over an element",
        "12 px tolerance when dropping a connector on a target",
      ],
    },
    "0.2.5": {
      title: "More resilient releases",
      summary: "The publishing flow now respects the GitHub API rate limit.",
      changes: [
        "Workflow tracking with request throttling",
        "Fixes to the publishing process and attachments",
        "No changes to the data format",
      ],
    },
    "0.2.4": {
      title: "Free text with formatting",
      summary: "Write directly on the canvas with typography controls.",
      changes: [
        "Bold, italic, underline, strikethrough and colors",
        "Size, font family and alignment per element",
        "Floating bar, inspector and formatting shortcuts",
      ],
    },
    "0.2.3": {
      title: "Release in one command",
      summary: "Checks, version, tag, push and site in a single flow.",
      changes: [
        "Single release script with typecheck, tests and builds",
        "Version sync across manifests and Cargo.lock",
        "Workflow tracking through the installers",
      ],
    },
    "0.2.2": {
      title: "Code, game templates and releases",
      summary: "More tools for game developers and a publishing routine.",
      changes: [
        "Code node with highlighting for GDScript, C#, shaders, JSON and more",
        "GDD, level design, systems and game sprint templates",
        "First release routine and project assets",
      ],
    },
    "0.2.1": {
      title: "Flexible inspector and updates",
      summary: "More room to edit and a notice when a new version is available.",
      changes: [
        "Resizable inspector with saved width",
        "Latest GitHub release check",
        "Update button in the top bar when a newer version exists",
      ],
    },
    "0.2.0": {
      title: "First public beta",
      summary: "The local-first, offline canvas with native Excalidraw goes public.",
      changes: [
        "Infinite canvas, nested boards and editable Excalidraw",
        "Notes, tasks, checklists, columns, connectors, search and references",
        "SQLite/IndexedDB autosave, backups and Obsidian vault import",
      ],
    },
  },
};
