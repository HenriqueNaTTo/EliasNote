import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  DEFAULT_SKETCH_STYLE,
  createSketch,
  createSketchStyle,
  serializeSketchClipboard,
  type SketchDocument,
  type SketchElement,
  type SketchStyle,
  type SketchTool,
} from "@/core/domain/sketch";
import { SketchEditor } from "./SketchEditor";

vi.mock("./sketchImages", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./sketchImages")>();
  return {
    ...actual,
    prepareSketchImage: vi.fn(async () => ({
      src: "data:image/png;base64,AAAA",
      width: 100,
      height: 80,
      mime: "image/png",
    })),
  };
});

type ChangeSpy = (
  elements: SketchElement[],
  options?: { history?: boolean; historyBase?: SketchElement[] },
) => void;

function renderEditor(
  onChange: ChangeSpy = vi.fn(),
  options: {
    tool?: SketchTool;
    doc?: SketchDocument;
    selectedIds?: string[];
    style?: SketchStyle;
    fontSize?: number;
    onToolChange?: (tool: SketchTool) => void;
    onSelectionChange?: (ids: string[]) => void;
  } = {},
) {
  const {
    tool = "rect",
    doc = createSketch(),
    selectedIds = [],
    style = createSketchStyle(),
    fontSize,
    onToolChange = vi.fn(),
    onSelectionChange = vi.fn(),
  } = options;
  const result = render(
    <SketchEditor
      doc={doc}
      tool={tool}
      style={style}
      selectedIds={selectedIds}
      fitNonce={0}
      fontSize={fontSize}
      onToolChange={onToolChange}
      onSelectionChange={onSelectionChange}
      onChange={onChange}
    />,
  );
  const svg = result.container.querySelector("svg");
  expect(svg).not.toBeNull();
  return { ...result, svg: svg as SVGSVGElement, onChange, onToolChange, onSelectionChange };
}

function ControlledEditor({
  initialDoc,
  initialTool,
  onChangeSpy,
  onToolChangeSpy,
}: {
  initialDoc: SketchDocument;
  initialTool: SketchTool;
  onChangeSpy?: ChangeSpy;
  onToolChangeSpy?: (tool: SketchTool) => void;
}) {
  const [doc, setDoc] = useState(initialDoc);
  const [selection, setSelection] = useState<string[]>([]);
  const [tool, setTool] = useState<SketchTool>(initialTool);
  return (
    <SketchEditor
      doc={doc}
      tool={tool}
      style={createSketchStyle()}
      selectedIds={selection}
      fitNonce={0}
      onToolChange={(next) => {
        setTool(next);
        onToolChangeSpy?.(next);
      }}
      onSelectionChange={setSelection}
      onChange={(elements, options) => {
        onChangeSpy?.(elements, options);
        setDoc((current) => ({ ...current, elements }));
      }}
    />
  );
}

function rectDoc(rect = { x: 0, y: 0, w: 100, h: 80 }): SketchDocument {
  return {
    version: 1,
    updatedAt: 1,
    elements: [
      {
        id: "r",
        kind: "rect",
        style: { ...DEFAULT_SKETCH_STYLE, fill: "#c7e3f7" },
        rect,
      },
    ],
  };
}

function dispatchPaste(clipboardData: unknown) {
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", { value: clipboardData });
  window.dispatchEvent(event);
}

describe("editor do desenho nativo", () => {
  it("desenha um retângulo por arraste e salva no histórico", () => {
    const onChange = vi.fn();
    const { svg } = renderEditor(onChange);
    fireEvent.pointerDown(svg, { button: 0, clientX: 20, clientY: 20, pointerId: 1 });
    fireEvent.pointerMove(svg, { clientX: 140, clientY: 100, pointerId: 1 });
    fireEvent.pointerUp(svg, { clientX: 140, clientY: 100, pointerId: 1 });

    expect(onChange).toHaveBeenCalled();
    const [elements, options] = onChange.mock.calls.at(-1) as [SketchElement[], { history?: boolean }];
    expect(options?.history).toBe(true);
    const shape = elements.find((element) => element.kind === "rect");
    expect(shape?.kind).toBe("rect");
    expect(shape?.style).toEqual(DEFAULT_SKETCH_STYLE);
    if (shape?.kind === "rect") {
      expect(Number.isFinite(shape.rect.x)).toBe(true);
      expect(shape.rect.w).toBeGreaterThan(50);
      expect(shape.rect.h).toBeGreaterThan(30);
    }
  });

  it("cria uma forma de tamanho padrão ao clicar sem arrastar", () => {
    const onChange = vi.fn();
    const { svg } = renderEditor(onChange);
    fireEvent.pointerDown(svg, { button: 0, clientX: 10, clientY: 10, pointerId: 2 });
    fireEvent.pointerUp(svg, { clientX: 10, clientY: 10, pointerId: 2 });
    const [elements] = onChange.mock.calls.at(-1) as [SketchElement[]];
    const shape = elements.find((element) => element.kind === "rect");
    expect(shape?.kind === "rect" && shape.rect.w).toBe(150);
    expect(shape?.kind === "rect" && shape.rect.h).toBe(100);
  });

  it("redimensiona pela alça de canto com uma única entrada de histórico", () => {
    const onChange = vi.fn();
    const { svg } = renderEditor(onChange, {
      tool: "select",
      doc: rectDoc({ x: 0, y: 0, w: 100, h: 80 }),
      selectedIds: ["r"],
    });
    fireEvent.pointerDown(svg, { button: 0, clientX: 160, clientY: 120, pointerId: 1 });
    fireEvent.pointerMove(svg, { clientX: 200, clientY: 160, pointerId: 1 });
    fireEvent.pointerUp(svg, { clientX: 200, clientY: 160, pointerId: 1 });

    const [elements, options] = onChange.mock.calls.at(-1) as [
      SketchElement[],
      { history?: boolean; historyBase?: SketchElement[] },
    ];
    expect(options?.history).toBe(true);
    expect(options?.historyBase?.[0].kind === "rect" && options.historyBase[0].rect).toEqual({
      x: 0,
      y: 0,
      w: 100,
      h: 80,
    });
    expect(elements[0].kind === "rect" && elements[0].rect).toEqual({
      x: 0,
      y: 0,
      w: 140,
      h: 120,
    });
  });

  it("mantém a proporção ao redimensionar com Shift", () => {
    const onChange = vi.fn();
    const { svg } = renderEditor(onChange, {
      tool: "select",
      doc: rectDoc({ x: 0, y: 0, w: 100, h: 50 }),
      selectedIds: ["r"],
    });
    fireEvent.pointerDown(svg, { button: 0, clientX: 160, clientY: 90, pointerId: 1 });
    fireEvent.pointerMove(svg, { clientX: 260, clientY: 90, shiftKey: true, pointerId: 1 });
    fireEvent.pointerUp(svg, { clientX: 260, clientY: 90, pointerId: 1 });

    const [elements] = onChange.mock.calls.at(-1) as [SketchElement[]];
    expect(elements[0].kind === "rect" && elements[0].rect).toEqual({
      x: 0,
      y: 0,
      w: 200,
      h: 100,
    });
  });

  it("arrasta os extremos de uma linha para redimensioná-la", () => {
    const doc: SketchDocument = {
      version: 1,
      updatedAt: 1,
      elements: [
        {
          id: "line",
          kind: "line",
          style: { ...DEFAULT_SKETCH_STYLE },
          from: { x: 0, y: 0 },
          to: { x: 100, y: 0 },
        },
      ],
    };
    const onChange = vi.fn();
    const { svg } = renderEditor(onChange, { tool: "select", doc, selectedIds: ["line"] });
    fireEvent.pointerDown(svg, { button: 0, clientX: 160, clientY: 40, pointerId: 1 });
    fireEvent.pointerMove(svg, { clientX: 160, clientY: 140, pointerId: 1 });
    fireEvent.pointerUp(svg, { clientX: 160, clientY: 140, pointerId: 1 });

    const [elements, options] = onChange.mock.calls.at(-1) as [
      SketchElement[],
      { history?: boolean },
    ];
    expect(options?.history).toBe(true);
    expect(elements[0].kind === "line" && elements[0].to).toEqual({ x: 100, y: 100 });
    expect(elements[0].kind === "line" && elements[0].from).toEqual({ x: 0, y: 0 });
  });

  it("seleciona elementos com uma caixa de seleção no vazio", () => {
    const onSelectionChange = vi.fn();
    const { svg } = renderEditor(vi.fn(), {
      tool: "select",
      doc: rectDoc({ x: 0, y: 0, w: 100, h: 100 }),
      onSelectionChange,
    });
    fireEvent.pointerDown(svg, { button: 0, clientX: 50, clientY: 30, pointerId: 1 });
    fireEvent.pointerMove(svg, { clientX: 180, clientY: 160, pointerId: 1 });
    fireEvent.pointerUp(svg, { clientX: 180, clientY: 160, pointerId: 1 });

    expect(onSelectionChange).toHaveBeenLastCalledWith(["r"]);
  });

  it("não registra histórico quando a borracha clica no vazio", () => {
    const onChange = vi.fn();
    const { svg } = renderEditor(onChange, { tool: "eraser", doc: createSketch() });
    fireEvent.pointerDown(svg, { button: 0, clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.pointerUp(svg, { clientX: 10, clientY: 10, pointerId: 1 });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("digita texto sem trocar de ferramenta e registra uma única entrada de histórico", () => {
    const onChangeSpy = vi.fn();
    const onToolChangeSpy = vi.fn();
    const { container } = render(
      <ControlledEditor
        initialDoc={createSketch()}
        initialTool="text"
        onChangeSpy={onChangeSpy}
        onToolChangeSpy={onToolChangeSpy}
      />,
    );
    const svg = container.querySelector("svg") as SVGSVGElement;
    fireEvent.pointerDown(svg, { button: 0, clientX: 80, clientY: 60, pointerId: 1 });
    const textarea = screen.getByLabelText("Editar texto do desenho");

    fireEvent.keyDown(textarea, { key: "r" });
    expect(onToolChangeSpy).not.toHaveBeenCalled();

    fireEvent.change(textarea, { target: { value: "Oi" } });
    fireEvent.keyDown(textarea, { key: "Enter" });

    const last = onChangeSpy.mock.calls.at(-1) as [
      SketchElement[],
      { history?: boolean; historyBase?: SketchElement[] },
    ];
    expect(last[1]?.history).toBe(true);
    expect(last[1]?.historyBase).toEqual([]);
    const text = last[0].find((element) => element.kind === "text");
    expect(text?.kind === "text" && text.text).toBe("Oi");
    expect(screen.queryByLabelText("Editar texto do desenho")).toBeNull();
  });

  it("mantém o foco no campo de texto e bloqueia o foco padrão do clique", async () => {
    const onChangeSpy = vi.fn();
    const { container } = render(
      <ControlledEditor initialDoc={createSketch()} initialTool="text" onChangeSpy={onChangeSpy} />,
    );
    const svg = container.querySelector("svg") as SVGSVGElement;
    const pointerResult = fireEvent.pointerDown(svg, {
      button: 0,
      clientX: 80,
      clientY: 60,
      pointerId: 1,
    });
    expect(pointerResult).toBe(false);
    const textarea = screen.getByLabelText("Editar texto do desenho");
    await waitFor(() => expect(textarea).toHaveFocus());
    expect(fireEvent.mouseDown(svg)).toBe(false);
    expect(textarea).toHaveFocus();
    fireEvent.change(textarea, { target: { value: "Título" } });
    expect(textarea).toHaveValue("Título");
  });

  it("cancela a edição de texto com Esc sem deixar alterações", () => {
    const onChangeSpy = vi.fn();
    const { container } = render(
      <ControlledEditor initialDoc={createSketch()} initialTool="text" onChangeSpy={onChangeSpy} />,
    );
    const svg = container.querySelector("svg") as SVGSVGElement;
    fireEvent.pointerDown(svg, { button: 0, clientX: 80, clientY: 60, pointerId: 1 });
    const textarea = screen.getByLabelText("Editar texto do desenho");
    fireEvent.change(textarea, { target: { value: "Oi" } });
    fireEvent.keyDown(textarea, { key: "Escape" });

    expect(screen.queryByLabelText("Editar texto do desenho")).toBeNull();
    const last = onChangeSpy.mock.calls.at(-1) as [SketchElement[]];
    expect(last[0]).toEqual([]);
  });

  it("cola imagem do clipboard como elemento de imagem", async () => {
    const onChange = vi.fn();
    renderEditor(onChange);
    const file = new File(["x"], "captura.png", { type: "image/png" });
    dispatchPaste({
      getData: () => "",
      items: [{ kind: "file", type: "image/png", getAsFile: () => file }],
      files: [],
    });
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    const call = onChange.mock.calls.at(-1) as [
      SketchElement[],
      { history?: boolean },
    ];
    const image = call[0].find((element) => element.kind === "image");
    expect(image?.kind === "image" && image.src).toBe("data:image/png;base64,AAAA");
    expect(call[1]?.history).toBe(true);
  });

  it("cola texto puro como elemento de texto e elementos do app com novos ids", () => {
    const onChange = vi.fn();
    renderEditor(onChange);
    dispatchPaste({
      getData: (type: string) => (type === "text/plain" ? "Olá mundo" : ""),
      items: [],
      files: [],
    });
    const first = onChange.mock.calls.at(-1) as [SketchElement[]];
    const text = first[0].find((element) => element.kind === "text");
    expect(text?.kind === "text" && text.text).toBe("Olá mundo");

    const payload = serializeSketchClipboard([
      {
        id: "r",
        kind: "rect",
        style: { ...DEFAULT_SKETCH_STYLE, fill: "#fff" },
        rect: { x: 0, y: 0, w: 50, h: 50 },
      },
    ]);
    dispatchPaste({
      getData: (type: string) => (type === "text/plain" ? payload : ""),
      items: [],
      files: [],
    });
    const second = onChange.mock.calls.at(-1) as [SketchElement[]];
    const pasted = second[0].find((element) => element.kind === "rect");
    expect(pasted).toBeDefined();
    expect(pasted?.id).not.toBe("r");
  });

  it("insere imagem arrastada e solta no quadro", async () => {
    const onChange = vi.fn();
    const { container } = renderEditor(onChange);
    const outer = container.firstChild as HTMLElement;
    const file = new File(["x"], "soltar.png", { type: "image/png" });
    const dataTransfer = { files: [file], types: ["Files"], dropEffect: "" };
    fireEvent.dragOver(outer, { dataTransfer });
    fireEvent.drop(outer, { clientX: 120, clientY: 90, dataTransfer });
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    const call = onChange.mock.calls.at(-1) as [SketchElement[], { history?: boolean }];
    const image = call[0].find((element) => element.kind === "image");
    expect(image?.kind === "image" && image.src).toBe("data:image/png;base64,AAAA");
    expect(call[1]?.history).toBe(true);
  });

  it("copia e cola a seleção usando o clipboard interno como fallback", () => {
    const onChange = vi.fn();
    renderEditor(onChange, {
      tool: "select",
      doc: rectDoc(),
      selectedIds: ["r"],
    });
    fireEvent.keyDown(window, { key: "c", ctrlKey: true });
    dispatchPaste(null);
    const call = onChange.mock.calls.at(-1) as [SketchElement[]];
    expect(call[0]).toHaveLength(2);
    expect(call[0][1].id).not.toBe("r");
    expect(call[0][1].kind).toBe("rect");
  });
});
