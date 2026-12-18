import type { Point } from "@/lib/geometry";
import { t } from "@/lib/i18n";
import { DEFAULT_PALETTE_COLORS } from "./palette";
import { cloneTableData } from "./table";
import {
  columnContentHeight,
  createChecklistItem,
  createConnector,
  createNode,
  layoutColumnNodes,
} from "./factories";
import type {
  Board,
  CanvasNode,
  Connector,
  NodeColor,
  NodeType,
  TableData,
  TemplateDefinition,
  TemplateItem,
  TemplatePayload,
} from "./types";

interface ItemOptions {
  w?: number;
  h?: number;
  color?: NodeColor;
  fields?: Partial<CanvasNode>;
  children?: TemplateItem[];
}

function item(key: string, type: NodeType, x: number, y: number, options: ItemOptions = {}): TemplateItem {
  const defaults: Record<NodeType, { w: number; h: number }> = {
    note: { w: 300, h: 240 },
    text: { w: 280, h: 64 },
    code: { w: 460, h: 280 },
    card: { w: 260, h: 160 },
    task: { w: 280, h: 64 },
    checklist: { w: 290, h: 210 },
    image: { w: 300, h: 220 },
    video: { w: 340, h: 220 },
    file: { w: 280, h: 84 },
    link: { w: 290, h: 140 },
    board: { w: 300, h: 190 },
    column: { w: 320, h: 320 },
    panel: { w: 360, h: 420 },
    drawing: { w: 420, h: 300 },
    comment: { w: 260, h: 160 },
    palette: { w: 260, h: 230 },
    table: { w: 440, h: 240 },
  };
  const size = defaults[type];
  return {
    key,
    type,
    x,
    y,
    w: options.w ?? size.w,
    h: options.h ?? size.h,
    fields: { color: options.color ?? "none", ...options.fields },
    children: options.children,
  };
}

const note = (key: string, x: number, y: number, title: string, content: string, color: NodeColor = "amber", h = 240) =>
  item(key, "note", x, y, { color, h, fields: { title, content } });

const card = (key: string, x: number, y: number, title: string, description = "", color: NodeColor = "none") =>
  item(key, "card", x, y, { color, fields: { title, description } });

const task = (key: string, x: number, y: number, title: string, priority: "low" | "medium" | "high" = "medium") =>
  item(key, "task", x, y, { fields: { title, priority } });

const checklist = (
  key: string,
  x: number,
  y: number,
  title: string,
  items: string[],
  color: NodeColor = "none",
) =>
  item(key, "checklist", x, y, {
    color,
    fields: { title, items: items.map((text) => createChecklistItem(text)) },
  });

const column = (key: string, x: number, y: number, title: string, color: NodeColor, children: TemplateItem[]) =>
  item(key, "column", x, y, { color, h: 340, children, fields: { title } });

const drawing = (key: string, x: number, y: number, title: string) =>
  item(key, "drawing", x, y, { fields: { title } });

const palette = (
  key: string,
  x: number,
  y: number,
  title: string,
  colors: readonly { color: string; name: string }[] = DEFAULT_PALETTE_COLORS,
) =>
  item(key, "palette", x, y, {
    fields: {
      title,
      palette: colors.map((entry) => ({ id: "", color: entry.color, name: entry.name })),
    },
  });

const table = (
  key: string,
  x: number,
  y: number,
  title: string,
  columns: string[],
  rows: string[][],
  color: NodeColor = "none",
) => {
  const data: TableData = {
    columns: columns.map((name, index) => ({ id: `col-${index + 1}`, name })),
    rows: rows.map((cells, index) => ({
      id: `row-${index + 1}`,
      cells: Object.fromEntries(
        columns.map((_, columnIndex) => [`col-${columnIndex + 1}`, cells[columnIndex] ?? ""]),
      ),
    })),
  };
  return item(key, "table", x, y, {
    color,
    h: Math.max(180, 92 + rows.length * 30),
    fields: { title, table: data },
  });
};

const code = (
  key: string,
  x: number,
  y: number,
  title: string,
  content: string,
  language: string,
  color: NodeColor = "none",
  h = 220,
) => item(key, "code", x, y, { color, h, fields: { title, content, language } });

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: "blank",
    get name() {
      return t("templates.blank.name");
    },
    get description() {
      return t("templates.blank.description");
    },
    category: "criativo",
    accent: "none",
    build: () => ({
      title: t("templates.blank.title"),
      items: [
        note(
          "start",
          120,
          120,
          t("templates.blank.startTitle"),
          t("templates.blank.startContent"),
        ),
      ],
    }),
  },
  {
    id: "brainstorm",
    get name() {
      return t("templates.brainstorm.name");
    },
    get description() {
      return t("templates.brainstorm.description");
    },
    category: "criativo",
    accent: "amber",
    build: () => ({
      title: t("templates.brainstorm.title"),
      items: [
        note(
          "brief",
          100,
          100,
          t("templates.brainstorm.briefTitle"),
          t("templates.brainstorm.briefContent"),
          "sand",
          220,
        ),
        card(
          "idea-1",
          100,
          360,
          t("templates.brainstorm.ideaTitle", { index: 1 }),
          t("templates.brainstorm.ideaDescription"),
          "amber",
        ),
        card(
          "idea-2",
          400,
          360,
          t("templates.brainstorm.ideaTitle", { index: 2 }),
          t("templates.brainstorm.ideaDescription"),
          "rose",
        ),
        card(
          "idea-3",
          700,
          360,
          t("templates.brainstorm.ideaTitle", { index: 3 }),
          t("templates.brainstorm.ideaDescription"),
          "sky",
        ),
        column("pick", 100, 600, t("templates.brainstorm.priorities"), "mint", [
          task("p1", 0, 0, t("templates.brainstorm.task1"), "high"),
          task("p2", 0, 0, t("templates.brainstorm.task2")),
          task("p3", 0, 0, t("templates.brainstorm.task3"), "low"),
        ]),
      ],
    }),
  },
  {
    id: "project",
    get name() {
      return t("templates.project.name");
    },
    get description() {
      return t("templates.project.description");
    },
    category: "planejamento",
    accent: "sky",
    build: () => ({
      title: t("templates.project.title"),
      items: [
        note(
          "goal",
          100,
          100,
          t("templates.project.goalTitle"),
          t("templates.project.goalContent"),
          "sky",
          220,
        ),
        column("backlog", 100, 360, t("templates.project.todo"), "slate", [
          task("b1", 0, 0, t("templates.project.task1")),
          task("b2", 0, 0, t("templates.project.task2")),
        ]),
        column("doing", 460, 360, t("templates.project.doing"), "amber", [
          task("d1", 0, 0, t("templates.project.task3"), "high"),
        ]),
        column("done", 820, 360, t("templates.project.done"), "mint", [
          task("c1", 0, 0, t("templates.project.task4")),
        ]),
        checklist("delivery", 1180, 100, t("templates.project.checklistTitle"), [
          t("templates.project.checklistItem1"),
          t("templates.project.checklistItem2"),
          t("templates.project.checklistItem3"),
        ]),
      ],
    }),
  },
  {
    id: "kanban",
    get name() {
      return t("templates.kanban.name");
    },
    get description() {
      return t("templates.kanban.description");
    },
    category: "planejamento",
    accent: "mint",
    build: () => ({
      title: t("templates.kanban.title"),
      items: [
        column("todo", 100, 100, t("templates.kanban.todo"), "slate", [
          task("t1", 0, 0, t("templates.kanban.task1")),
          task("t2", 0, 0, t("templates.kanban.task2")),
        ]),
        column("doing", 460, 100, t("templates.kanban.doing"), "amber", [
          task("t3", 0, 0, t("templates.kanban.task3"), "high"),
        ]),
        column("review", 820, 100, t("templates.kanban.review"), "sky", [
          task("t4", 0, 0, t("templates.kanban.task4")),
        ]),
        column("done", 1180, 100, t("templates.kanban.done"), "mint", [
          task("t5", 0, 0, t("templates.kanban.task5")),
        ]),
      ],
    }),
  },
  {
    id: "meeting",
    get name() {
      return t("templates.meeting.name");
    },
    get description() {
      return t("templates.meeting.description");
    },
    category: "projeto",
    accent: "lilac",
    build: () => ({
      title: t("templates.meeting.title"),
      items: [
        note(
          "agenda",
          100,
          100,
          t("templates.meeting.agendaTitle"),
          t("templates.meeting.agendaContent"),
          "lilac",
          240,
        ),
        note("decisions", 440, 100, t("templates.meeting.decisionsTitle"), "- ", "mint", 240),
        checklist("actions", 780, 100, t("templates.meeting.actionsTitle"), [
          t("templates.meeting.actionItem"),
        ], "sky"),
        drawing("sketch", 100, 380, t("templates.meeting.sketchTitle")),
      ],
    }),
  },
  {
    id: "research",
    get name() {
      return t("templates.research.name");
    },
    get description() {
      return t("templates.research.description");
    },
    category: "estudo",
    accent: "rose",
    build: () => ({
      title: t("templates.research.title"),
      items: [
        note(
          "question",
          100,
          100,
          t("templates.research.questionTitle"),
          t("templates.research.questionContent"),
          "rose",
          200,
        ),
        column("sources", 100, 340, t("templates.research.sources"), "sky", [
          card(
            "s1",
            0,
            0,
            t("templates.research.sourceTitle", { index: 1 }),
            t("templates.research.sourceDescription"),
          ),
          card(
            "s2",
            0,
            0,
            t("templates.research.sourceTitle", { index: 2 }),
            t("templates.research.sourceDescription"),
          ),
        ]),
        column("insights", 460, 340, t("templates.research.insights"), "mint", [
          note(
            "i1",
            0,
            0,
            t("templates.research.insightTitle"),
            t("templates.research.insightContent"),
            "mint",
            160,
          ),
        ]),
        column("open", 820, 340, t("templates.research.openQuestions"), "amber", [
          note(
            "q1",
            0,
            0,
            t("templates.research.openQuestionTitle"),
            t("templates.research.openQuestionContent"),
            "amber",
            160,
          ),
        ]),
      ],
    }),
  },
  {
    id: "moodboard",
    get name() {
      return t("templates.moodboard.name");
    },
    get description() {
      return t("templates.moodboard.description");
    },
    category: "criativo",
    accent: "sand",
    build: () => ({
      title: t("templates.moodboard.title"),
      items: [
        note(
          "direction",
          100,
          100,
          t("templates.moodboard.directionTitle"),
          t("templates.moodboard.directionContent"),
          "sand",
          200,
        ),
        card("ref-1", 100, 340, t("templates.moodboard.refTitle", { index: 1 }), t("templates.moodboard.refDescription"), "rose"),
        card("ref-2", 400, 340, t("templates.moodboard.refTitle", { index: 2 }), t("templates.moodboard.refDescription"), "sky"),
        card("ref-3", 700, 340, t("templates.moodboard.refTitle", { index: 3 }), t("templates.moodboard.refDescription"), "mint"),
        card("ref-4", 100, 540, t("templates.moodboard.refTitle", { index: 4 }), t("templates.moodboard.refDescription"), "amber"),
        palette("palette", 700, 540, t("templates.moodboard.paletteTitle")),
        drawing("sketch", 1000, 540, t("templates.moodboard.sketchTitle")),
      ],
    }),
  },
  {
    id: "weekly",
    get name() {
      return t("templates.weekly.name");
    },
    get description() {
      return t("templates.weekly.description");
    },
    category: "pessoal",
    accent: "amber",
    build: () => ({
      title: t("templates.weekly.title"),
      items: [
        note(
          "focus",
          100,
          100,
          t("templates.weekly.focusTitle"),
          t("templates.weekly.focusContent"),
          "amber",
          200,
        ),
        checklist("priorities", 440, 100, t("templates.weekly.prioritiesTitle"), [
          t("templates.weekly.priority", { index: 1 }),
          t("templates.weekly.priority", { index: 2 }),
          t("templates.weekly.priority", { index: 3 }),
        ], "none"),
        column("mon-wed", 100, 340, t("templates.weekly.monWed"), "sky", [
          task("m1", 0, 0, t("templates.weekly.task1")),
          task("m2", 0, 0, t("templates.weekly.task2")),
        ]),
        column("thu-fri", 460, 340, t("templates.weekly.thuFri"), "mint", [
          task("f1", 0, 0, t("templates.weekly.task3")),
          task("f2", 0, 0, t("templates.weekly.task4")),
        ]),
        drawing("notes", 820, 340, t("templates.weekly.notesTitle")),
      ],
    }),
  },
  {
    id: "writing",
    get name() {
      return t("templates.writing.name");
    },
    get description() {
      return t("templates.writing.description");
    },
    category: "criativo",
    accent: "slate",
    build: () => ({
      title: t("templates.writing.title"),
      items: [
        note(
          "premise",
          100,
          100,
          t("templates.writing.premiseTitle"),
          t("templates.writing.premiseContent"),
          "slate",
          220,
        ),
        column("scenes", 440, 100, t("templates.writing.blocks"), "lilac", [
          note(
            "scene-1",
            0,
            0,
            t("templates.writing.openingTitle"),
            t("templates.writing.openingContent"),
            "lilac",
            150,
          ),
          note(
            "scene-2",
            0,
            0,
            t("templates.writing.developmentTitle"),
            t("templates.writing.developmentContent"),
            "lilac",
            150,
          ),
          note(
            "scene-3",
            0,
            0,
            t("templates.writing.closingTitle"),
            t("templates.writing.closingContent"),
            "lilac",
            150,
          ),
        ]),
        checklist("review", 780, 100, t("templates.writing.reviewTitle"), [
          t("templates.writing.reviewItem1"),
          t("templates.writing.reviewItem2"),
          t("templates.writing.reviewItem3"),
        ], "mint"),
        drawing("arc", 100, 380, t("templates.writing.arcTitle")),
      ],
    }),
  },
  {
    id: "retro",
    get name() {
      return t("templates.retro.name");
    },
    get description() {
      return t("templates.retro.description");
    },
    category: "projeto",
    accent: "rose",
    build: () => ({
      title: t("templates.retro.title"),
      items: [
        column("good", 100, 100, t("templates.retro.good"), "mint", [
          note(
            "g1",
            0,
            0,
            t("templates.retro.goodNoteTitle"),
            t("templates.retro.goodNoteContent"),
            "mint",
            150,
          ),
        ]),
        column("bad", 460, 100, t("templates.retro.bad"), "rose", [
          note(
            "b1",
            0,
            0,
            t("templates.retro.badNoteTitle"),
            t("templates.retro.badNoteContent"),
            "rose",
            150,
          ),
        ]),
        column("actions", 820, 100, t("templates.retro.actions"), "sky", [
          task("a1", 0, 0, t("templates.retro.actionTask"), "high"),
        ]),
      ],
    }),
  },
  {
    id: "gdd",
    get name() {
      return t("templates.gdd.name");
    },
    get description() {
      return t("templates.gdd.description");
    },
    category: "jogo",
    accent: "mint",
    build: () => ({
      title: t("templates.gdd.title"),
      items: [
        item("heading", "text", 100, 40, { fields: { content: t("templates.gdd.heading") } }),
        note(
          "vision",
          100,
          136,
          t("templates.gdd.visionTitle"),
          t("templates.gdd.visionContent"),
          "amber",
          220,
        ),
        note(
          "pillars",
          440,
          136,
          t("templates.gdd.pillarsTitle"),
          t("templates.gdd.pillarsContent"),
          "sky",
          220,
        ),
        column("systems", 780, 136, t("templates.gdd.systems"), "mint", [
          checklist("system-list", 0, 0, t("templates.gdd.systemListTitle"), [
            t("templates.gdd.systemItem1"),
            t("templates.gdd.systemItem2"),
            t("templates.gdd.systemItem3"),
            t("templates.gdd.systemItem4"),
          ]),
          note(
            "loop",
            0,
            0,
            t("templates.gdd.loopTitle"),
            t("templates.gdd.loopContent"),
            "mint",
            150,
          ),
        ]),
        code(
          "player",
          100,
          400,
          "player.gd",
          "extends CharacterBody2D\n\n@export var speed := 220.0\n@export var gravity := 980.0\n\nfunc _physics_process(delta: float) -> void:\n\tvelocity.y += gravity * delta\n\tmove_and_slide()",
          "gdscript",
        ),
        code(
          "balance",
          620,
          400,
          "balance.json",
          '{\n  "enemy_hp": 40,\n  "player_damage": 8,\n  "crit_chance": 0.15\n}',
          "json",
        ),
        table(
          "balance-table",
          100,
          680,
          t("templates.gdd.balanceTitle"),
          [
            t("templates.gdd.balanceColumn1"),
            t("templates.gdd.balanceColumn2"),
            t("templates.gdd.balanceColumn3"),
          ],
          [
            [t("templates.gdd.balanceItem1"), "8", "20"],
            [t("templates.gdd.balanceItem2"), "—", "10"],
          ],
          "sky",
        ),
        note(
          "refs",
          100,
          936,
          t("templates.gdd.refsTitle"),
          t("templates.gdd.refsContent"),
          "sand",
          180,
        ),
      ],
    }),
  },
  {
    id: "level-design",
    get name() {
      return t("templates.levelDesign.name");
    },
    get description() {
      return t("templates.levelDesign.description");
    },
    category: "jogo",
    accent: "lilac",
    build: () => ({
      title: t("templates.levelDesign.title"),
      items: [
        item("heading", "text", 100, 40, { fields: { content: t("templates.levelDesign.heading") } }),
        note(
          "goal",
          100,
          136,
          t("templates.levelDesign.goalTitle"),
          t("templates.levelDesign.goalContent"),
          "sky",
          180,
        ),
        column("beats", 440, 136, t("templates.levelDesign.beats"), "lilac", [
          card(
            "b1",
            0,
            0,
            t("templates.levelDesign.beat1Title"),
            t("templates.levelDesign.beat1Description"),
            "lilac",
          ),
          card(
            "b2",
            0,
            0,
            t("templates.levelDesign.beat2Title"),
            t("templates.levelDesign.beat2Description"),
            "lilac",
          ),
          card(
            "b3",
            0,
            0,
            t("templates.levelDesign.beat3Title"),
            t("templates.levelDesign.beat3Description"),
            "lilac",
          ),
        ]),
        checklist("checks", 780, 136, t("templates.levelDesign.checklistTitle"), [
          t("templates.levelDesign.checkItem1"),
          t("templates.levelDesign.checkItem2"),
          t("templates.levelDesign.checkItem3"),
        ]),
        drawing("map", 100, 380, t("templates.levelDesign.mapTitle")),
        code(
          "spawn",
          620,
          380,
          "spawn_table.json",
          '[\n  { "enemy": "slime", "x": 12, "y": 4 },\n  { "enemy": "bat", "x": 18, "y": 2 }\n]',
          "json",
        ),
      ],
    }),
  },
  {
    id: "systems",
    get name() {
      return t("templates.systems.name");
    },
    get description() {
      return t("templates.systems.description");
    },
    category: "jogo",
    accent: "sky",
    build: () => ({
      title: t("templates.systems.title"),
      items: [
        item("heading", "text", 100, 40, { fields: { content: t("templates.systems.heading") } }),
        note(
          "rules",
          100,
          136,
          t("templates.systems.rulesTitle"),
          t("templates.systems.rulesContent"),
          "amber",
          180,
        ),
        column("states", 440, 136, t("templates.systems.states"), "sky", [
          card(
            "s1",
            0,
            0,
            t("templates.systems.state1Title"),
            t("templates.systems.state1Description"),
            "sky",
          ),
          card(
            "s2",
            0,
            0,
            t("templates.systems.state2Title"),
            t("templates.systems.state2Description"),
            "sky",
          ),
          card(
            "s3",
            0,
            0,
            t("templates.systems.state3Title"),
            t("templates.systems.state3Description"),
            "sky",
          ),
        ]),
        checklist("tests", 780, 136, t("templates.systems.testsTitle"), [
          t("templates.systems.testItem1"),
          t("templates.systems.testItem2"),
          t("templates.systems.testItem3"),
        ]),
        code(
          "state-machine",
          100,
          380,
          "state_machine.gd",
          "enum State { IDLE, RUN, HIT }\n\nvar current: State = State.IDLE\n\nfunc transition(next: State) -> void:\n\tcurrent = next",
          "gdscript",
        ),
        code(
          "damage",
          620,
          380,
          "damage.hlsl",
          "float3 ApplyHit(float3 color, float amount) {\n    return color * (1.0 - saturate(amount));\n}",
          "glsl",
        ),
      ],
    }),
  },
  {
    id: "game-sprint",
    get name() {
      return t("templates.gameSprint.name");
    },
    get description() {
      return t("templates.gameSprint.description");
    },
    category: "jogo",
    accent: "rose",
    build: () => ({
      title: t("templates.gameSprint.title"),
      items: [
        column("backlog", 100, 100, t("templates.gameSprint.backlog"), "slate", [
          task("s1", 0, 0, t("templates.gameSprint.task1"), "high"),
          task("s2", 0, 0, t("templates.gameSprint.task2")),
        ]),
        column("doing", 460, 100, t("templates.gameSprint.doing"), "sky", [
          task("s3", 0, 0, t("templates.gameSprint.task3"), "high"),
        ]),
        column("done", 820, 100, t("templates.gameSprint.done"), "mint", [
          task("s4", 0, 0, t("templates.gameSprint.task4")),
        ]),
        note(
          "goal",
          100,
          520,
          t("templates.gameSprint.goalTitle"),
          t("templates.gameSprint.goalContent"),
          "amber",
          180,
        ),
        code(
          "build",
          620,
          520,
          "build.cmd",
          'godot --headless --export-release "Windows Desktop" build/game.exe',
          "bash",
          "none",
          220,
        ),
      ],
    }),
  },
];

export function getTemplate(id: string): TemplateDefinition | undefined {
  return TEMPLATES.find((template) => template.id === id);
}

export function templateCategories(): { id: TemplateDefinition["category"]; label: string }[] {
  return [
    { id: "planejamento", label: t("templates.category.planejamento") },
    { id: "criativo", label: t("templates.category.criativo") },
    { id: "jogo", label: t("templates.category.jogo") },
    { id: "projeto", label: t("templates.category.projeto") },
    { id: "estudo", label: t("templates.category.estudo") },
    { id: "pessoal", label: t("templates.category.pessoal") },
  ];
}

/**
 * Materializa um template dentro de um quadro, preservando o vínculo das colunas
 * com seus itens e conectores declarativos.
 */
export function instantiateTemplate(
  board: Board,
  payload: TemplatePayload,
  origin: Point,
): { nodes: CanvasNode[]; connectors: Connector[] } {
  const created: CanvasNode[] = [];
  const byKey = new Map<string, CanvasNode>();

  const materialize = (templateItem: TemplateItem, parentId: string | null, order?: number): CanvasNode => {
    const node = createNode(board.id, {
      type: templateItem.type,
      x: origin.x + templateItem.x,
      y: origin.y + templateItem.y,
      w: templateItem.w,
      h: templateItem.h,
      parentId,
      order,
      ...templateItem.fields,
    });
    created.push(node);
    byKey.set(templateItem.key, node);
    return node;
  };

  for (const templateItem of payload.items) {
    const node = materialize(templateItem, null);
    templateItem.children?.forEach((child, index) => {
      materialize(child, node.id, index);
    });
  }

  // Layout das colunas depois que todos os filhos existem.
  const record: Record<string, CanvasNode> = {};
  for (const node of created) record[node.id] = node;
  for (const node of created) {
    if (node.type !== "column") continue;
    const laidOut = layoutColumnNodes(record, node);
    for (const child of laidOut) {
      record[child.id] = child;
      const index = created.findIndex((candidate) => candidate.id === child.id);
      if (index >= 0) created[index] = child;
    }
    node.h = Math.max(node.h, columnContentHeight(record, node.id));
  }

  const connectors: Connector[] = [];
  for (const spec of payload.connectors ?? []) {
    const from = byKey.get(spec.fromKey);
    const to = byKey.get(spec.toKey);
    if (!from || !to) continue;
    connectors.push(
      createConnector(board.id, from.id, to.id, {
        kind: spec.kind ?? "curve",
        label: spec.label,
        color: "lilac",
      }),
    );
  }

  return { nodes: created, connectors };
}

/** Extrai um modelo reutilizável a partir de um quadro existente. */
export function boardToTemplatePayload(board: Board, name?: string): TemplatePayload {
  const nodes = Object.values(board.nodes).filter((node) => node.type !== "board" && !node.hidden);
  const roots = nodes.filter((node) => !node.parentId || !board.nodes[node.parentId]);
  const included = new Set<string>();
  const minX = Math.min(...roots.map((node) => node.x), 0);
  const minY = Math.min(...roots.map((node) => node.y), 0);

  const fieldsOf = (node: CanvasNode): Partial<CanvasNode> => {
    const fields: Partial<CanvasNode> = { color: node.color };
    if (node.backgroundColor) fields.backgroundColor = node.backgroundColor;
    if (node.title) fields.title = node.title;
    if (node.content) fields.content = node.content;
    if (node.description) fields.description = node.description;
    if (node.label) fields.label = node.label;
    if (node.language) fields.language = node.language;
    if (node.fontSize !== undefined) fields.fontSize = node.fontSize;
    if (node.bold !== undefined) fields.bold = node.bold;
    if (node.italic !== undefined) fields.italic = node.italic;
    if (node.underline !== undefined) fields.underline = node.underline;
    if (node.strike !== undefined) fields.strike = node.strike;
    if (node.fontFamily) fields.fontFamily = node.fontFamily;
    if (node.align) fields.align = node.align;
    if (node.done !== undefined) fields.done = node.done;
    if (node.due) fields.due = node.due;
    if (node.priority) fields.priority = node.priority;
    if (node.items?.length) fields.items = node.items.map((item) => ({ ...item }));
    if (node.palette?.length) fields.palette = node.palette.map((swatch) => ({ ...swatch }));
    if (node.table) {
      const tableCopy = cloneTableData(node.table);
      if (tableCopy) fields.table = tableCopy;
    }
    if (node.caption) fields.caption = node.caption;
    if (node.fit) fields.fit = node.fit;
    if (node.url) fields.url = node.url;
    if (node.name) fields.name = node.name;
    if (node.mime) fields.mime = node.mime;
    if (node.author) fields.author = node.author;
    if (node.resolved !== undefined) fields.resolved = node.resolved;
    if (node.replies?.length) fields.replies = node.replies.map((reply) => ({ ...reply }));
    if (node.tags?.length) fields.tags = [...node.tags];
    if (node.scene) {
      fields.scene = {
        ...node.scene,
        elements: node.scene.elements.map((element) => ({ ...(element as Record<string, unknown>) })),
        appState: { ...node.scene.appState },
        files: { ...node.scene.files },
      };
    }
    if (node.sketch) {
      fields.sketch = {
        version: node.sketch.version,
        background: node.sketch.background,
        updatedAt: node.sketch.updatedAt,
        elements: JSON.parse(JSON.stringify(node.sketch.elements)) as typeof node.sketch.elements,
      };
    }
    if (node.drawingEngine) fields.drawingEngine = node.drawingEngine;
    return fields;
  };

  const items: TemplateItem[] = roots.map((node) => {
    included.add(node.id);
    const children =
      node.type === "column"
        ? nodes
            .filter((child) => child.parentId === node.id)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((child) => {
              included.add(child.id);
              return {
                key: child.id,
                type: child.type,
                x: 0,
                y: 0,
                w: child.w,
                h: child.h,
                fields: fieldsOf(child),
              };
            })
        : undefined;
    return {
      key: node.id,
      type: node.type,
      x: node.x - minX,
      y: node.y - minY,
      w: node.w,
      h: node.h,
      fields: fieldsOf(node),
      children,
    };
  });

  const connectors = Object.values(board.connectors)
    .filter(
      (connector) =>
        connector.from.nodeId &&
        connector.to.nodeId &&
        included.has(connector.from.nodeId) &&
        included.has(connector.to.nodeId),
    )
    .map((connector) => ({
      fromKey: connector.from.nodeId as string,
      toKey: connector.to.nodeId as string,
      label: connector.label,
      kind: connector.kind,
    }));

  return {
    title: name ?? board.title,
    description: board.description,
    items,
    connectors,
  };
}
