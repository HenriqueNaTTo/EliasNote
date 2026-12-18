import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Maximize, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  SKETCH_FONT_SIZE,
  cloneElements,
  constrainPointToAngle,
  createSketchStyle,
  elementBounds,
  moveElement,
  moveSegmentEndpoint,
  normalizeRect,
  parseSketchClipboard,
  resizeElements,
  serializeSketchClipboard,
  sketchBackground,
  sketchBounds,
  sketchElement,
  topmostElementAt,
  type SketchDocument,
  type SketchElement,
  type SketchPoint,
  type SketchRect,
  type SketchResizeHandle,
  type SketchStyle,
  type SketchTool,
} from "@/core/domain/sketch";
import { clamp, isEditableTarget, uid } from "@/lib/utils";
import { useT } from "@/features/i18n/useT";
import { SketchElementShape } from "./SketchView";
import {
  collectClipboardImageFiles,
  createSketchImageElement,
  imageFilesFromList,
  prepareSketchImage,
} from "./sketchImages";

interface ViewState {
  x: number;
  y: number;
  zoom: number;
}

interface TextEditState {
  id: string;
  value: string;
  original: string;
  at: SketchPoint;
  fontSize: number;
  stroke: string;
  baseElements: SketchElement[];
}

export interface SketchEditorHandle {
  /** Insere uma ou mais imagens (clipboard, arquivo ou arrastar-soltar). */
  insertImages: (files: File[], at?: SketchPoint) => Promise<void>;
  /** Insere texto colado como um elemento de texto centralizado. */
  insertText: (text: string, at?: SketchPoint) => void;
}

interface SketchEditorProps {
  doc: SketchDocument;
  tool: SketchTool;
  style: SketchStyle;
  selectedIds: string[];
  fitNonce: number;
  fontSize?: number;
  onToolChange: (tool: SketchTool) => void;
  onSelectionChange: (ids: string[]) => void;
  onChange: (
    elements: SketchElement[],
    options?: { history?: boolean; historyBase?: SketchElement[] },
  ) => void;
}

type Gesture =
  | {
      kind: "move";
      start: SketchPoint;
      elements: SketchElement[];
      ids: Set<string>;
      historyPushed: boolean;
    }
  | {
      kind: "resize";
      handle: SketchResizeHandle;
      start: SketchPoint;
      elements: SketchElement[];
      ids: Set<string>;
      historyPushed: boolean;
    }
  | {
      kind: "resizeEndpoint";
      endpoint: "from" | "to";
      elementId: string;
      start: SketchPoint;
      elements: SketchElement[];
      historyPushed: boolean;
    }
  | { kind: "marquee"; start: SketchPoint; additive: boolean; baseSelection: string[] }
  | { kind: "draw"; start: SketchPoint; element: SketchElement }
  | { kind: "erase"; remaining: SketchElement[]; historyPushed: boolean }
  | { kind: "pan"; startClient: SketchPoint; view: ViewState };

type HandleHit =
  | { type: "endpoint"; endpoint: "from" | "to"; elementId: string }
  | { type: "handle"; handle: SketchResizeHandle };

const CURSORS: Record<SketchTool, string> = {
  select: "default",
  hand: "grab",
  pen: "crosshair",
  line: "crosshair",
  arrow: "crosshair",
  rect: "crosshair",
  ellipse: "crosshair",
  diamond: "crosshair",
  text: "text",
  eraser: "cell",
};

function DEFAULT_SHAPE_SIZE(tool: SketchTool): { w: number; h: number } {
  return tool === "line" || tool === "arrow" ? { w: 120, h: 0 } : { w: 150, h: 100 };
}

function handlePoints(bounds: SketchRect): { handle: SketchResizeHandle; x: number; y: number }[] {
  const { x, y, w, h } = bounds;
  const midX = x + w / 2;
  const midY = y + h / 2;
  return [
    { handle: "nw", x, y },
    { handle: "n", x: midX, y },
    { handle: "ne", x: x + w, y },
    { handle: "e", x: x + w, y: midY },
    { handle: "se", x: x + w, y: y + h },
    { handle: "s", x: midX, y: y + h },
    { handle: "sw", x, y: y + h },
    { handle: "w", x, y: midY },
  ];
}

function resizeCursor(handle: SketchResizeHandle): string {
  switch (handle) {
    case "nw":
    case "se":
      return "nwse-resize";
    case "ne":
    case "sw":
      return "nesw-resize";
    case "n":
    case "s":
      return "ns-resize";
    default:
      return "ew-resize";
  }
}

function rectsIntersect(a: SketchRect, b: SketchRect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function resolveSelectionHandle(
  elements: readonly SketchElement[],
  selectedIds: readonly string[],
  point: SketchPoint,
  zoom: number,
): HandleHit | null {
  if (selectedIds.length === 0) return null;
  const selectedSet = new Set(selectedIds);
  const selected = elements.filter((element) => selectedSet.has(element.id));
  if (selected.length === 0) return null;
  if (
    selected.length === 1 &&
    (selected[0].kind === "line" || selected[0].kind === "arrow")
  ) {
    const line = selected[0];
    const threshold = 10 / zoom;
    if (Math.hypot(point.x - line.from.x, point.y - line.from.y) <= threshold) {
      return { type: "endpoint", endpoint: "from", elementId: line.id };
    }
    if (Math.hypot(point.x - line.to.x, point.y - line.to.y) <= threshold) {
      return { type: "endpoint", endpoint: "to", elementId: line.id };
    }
    return null;
  }
  const bounds = sketchBounds(selected);
  if (!bounds) return null;
  const threshold = 9 / zoom;
  let best: HandleHit | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const candidate of handlePoints(bounds)) {
    const distance = Math.hypot(point.x - candidate.x, point.y - candidate.y);
    if (distance <= threshold && distance < bestDistance) {
      best = { type: "handle", handle: candidate.handle };
      bestDistance = distance;
    }
  }
  return best;
}

function constrainDraftPoint(tool: SketchTool, from: SketchPoint, to: SketchPoint): SketchPoint {
  if (tool === "line" || tool === "arrow") return constrainPointToAngle(from, to);
  if (tool === "rect" || tool === "ellipse" || tool === "diamond") {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const size = Math.max(Math.abs(dx), Math.abs(dy));
    return {
      x: from.x + (dx < 0 ? -1 : 1) * size,
      y: from.y + (dy < 0 ? -1 : 1) * size,
    };
  }
  return to;
}

export const SketchEditor = forwardRef<SketchEditorHandle, SketchEditorProps>(function SketchEditor(
  {
    doc,
    tool,
    style,
    selectedIds,
    fitNonce,
    fontSize = SKETCH_FONT_SIZE,
    onToolChange,
    onSelectionChange,
    onChange,
  },
  ref,
) {
  const t = useT();
  const containerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<ViewState>({ x: 60, y: 40, zoom: 1 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const docRef = useRef(doc);
  docRef.current = doc;
  const styleRef = useRef(style);
  styleRef.current = style;
  const fontSizeRef = useRef(fontSize);
  fontSizeRef.current = fontSize;
  const selectionRef = useRef(selectedIds);
  selectionRef.current = selectedIds;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onSelectionChangeRef = useRef(onSelectionChange);
  onSelectionChangeRef.current = onSelectionChange;
  const gestureRef = useRef<Gesture | null>(null);
  const clipboardRef = useRef<SketchElement[]>([]);
  const mountedRef = useRef(true);
  const [draft, setDraft] = useState<SketchElement | null>(null);
  const draftRef = useRef<SketchElement | null>(null);
  const [marquee, setMarquee] = useState<SketchRect | null>(null);
  const marqueeRef = useRef<SketchRect | null>(null);
  const [textEdit, setTextEdit] = useState<TextEditState | null>(null);
  const textEditRef = useRef<TextEditState | null>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const [hoverCursor, setHoverCursor] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fittedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const updateDraft = useCallback((next: SketchElement | null) => {
    draftRef.current = next;
    setDraft(next);
  }, []);

  const updateMarquee = useCallback((next: SketchRect | null) => {
    marqueeRef.current = next;
    setMarquee(next);
  }, []);

  const updateTextEdit = useCallback((next: TextEditState | null) => {
    textEditRef.current = next;
    setTextEdit(next);
  }, []);

  // Garante o foco no campo de texto depois que ele é montado no clique. Sem
  // isso, o mousedown nativo que acompanha o pointerdown devolve o foco para o
  // quadro e o onBlur encerra a edição vazia — o clique parecia não fazer nada.
  const editingTextId = textEdit?.id ?? null;
  useEffect(() => {
    if (!editingTextId) return;
    const area = textAreaRef.current;
    if (!area) return;
    const frame = requestAnimationFrame(() => {
      if (textEditRef.current?.id !== editingTextId) return;
      area.focus();
      const end = area.value.length;
      try {
        area.setSelectionRange(end, end);
      } catch {
        // Campo pode ter sido desmontado entre o agendamento e o frame.
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [editingTextId]);

  const fitToContent = useCallback(() => {
    const element = containerRef.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const bounds = sketchBounds(docRef.current.elements);
    if (!bounds || rect.width === 0 || rect.height === 0) {
      setView({ x: 60, y: 40, zoom: 1 });
      return;
    }
    const padding = 56;
    const zoom = clamp(
      Math.min((rect.width - padding * 2) / bounds.w, (rect.height - padding * 2) / bounds.h),
      0.2,
      2.5,
    );
    fittedRef.current = true;
    setView({
      zoom,
      x: (rect.width - bounds.w * zoom) / 2 - bounds.x * zoom,
      y: (rect.height - bounds.h * zoom) / 2 - bounds.y * zoom,
    });
  }, []);

  useEffect(() => {
    fitToContent();
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      if (!fittedRef.current) fitToContent();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [fitToContent]);

  useEffect(() => {
    if (fitNonce === 0) return;
    fitToContent();
  }, [fitNonce, fitToContent]);

  // Pan/zoom com a roda: roda = rolar, Ctrl/Cmd + roda = zoom no ponteiro.
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      event.stopPropagation();
      const current = viewRef.current;
      if (event.ctrlKey || event.metaKey) {
        const rect = element.getBoundingClientRect();
        const factor = Math.exp(-event.deltaY * 0.0016);
        const zoom = clamp(current.zoom * factor, 0.15, 4);
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        const worldX = (px - current.x) / current.zoom;
        const worldY = (py - current.y) / current.zoom;
        setView({ zoom, x: px - worldX * zoom, y: py - worldY * zoom });
      } else {
        setView({ ...current, x: current.x - event.deltaX, y: current.y - event.deltaY });
      }
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  const toWorld = useCallback((clientX: number, clientY: number): SketchPoint => {
    const rect = containerRef.current?.getBoundingClientRect();
    const current = viewRef.current;
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - current.x) / current.zoom,
      y: (clientY - rect.top - current.y) / current.zoom,
    };
  }, []);

  const viewportCenterWorld = useCallback((): SketchPoint => {
    const rect = containerRef.current?.getBoundingClientRect();
    const width = rect && rect.width > 0 ? rect.width : 800;
    const height = rect && rect.height > 0 ? rect.height : 600;
    const current = viewRef.current;
    return {
      x: (width / 2 - current.x) / current.zoom,
      y: (height / 2 - current.y) / current.zoom,
    };
  }, []);

  const visibleWorldRect = useCallback((): SketchRect | null => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const width = rect.width > 0 ? rect.width : 800;
    const height = rect.height > 0 ? rect.height : 600;
    const current = viewRef.current;
    return {
      x: (0 - current.x) / current.zoom,
      y: (0 - current.y) / current.zoom,
      w: width / current.zoom,
      h: height / current.zoom,
    };
  }, []);

  const zoomAtCenter = (factor: number) => {
    const element = containerRef.current;
    const rect = element?.getBoundingClientRect();
    const width = rect && rect.width > 0 ? rect.width : 800;
    const height = rect && rect.height > 0 ? rect.height : 600;
    const current = viewRef.current;
    const zoom = clamp(current.zoom * factor, 0.15, 4);
    const worldX = (width / 2 - current.x) / current.zoom;
    const worldY = (height / 2 - current.y) / current.zoom;
    setView({ zoom, x: width / 2 - worldX * zoom, y: height / 2 - worldY * zoom });
  };

  const updateText = (id: string, value: string) => {
    const elements = docRef.current.elements.map((element) =>
      element.id === id && element.kind === "text" ? { ...element, text: value } : element,
    );
    onChangeRef.current(elements);
  };

  const commitText = (cancel = false) => {
    const editing = textEditRef.current;
    if (!editing) return;
    updateTextEdit(null);
    if (cancel) {
      onChangeRef.current(editing.baseElements);
      const baseIds = new Set(editing.baseElements.map((element) => element.id));
      onSelectionChangeRef.current(selectionRef.current.filter((id) => baseIds.has(id)));
      return;
    }
    const value = editing.value;
    const current = docRef.current.elements;
    if (!value.trim()) {
      const remaining = current.filter((element) => element.id !== editing.id);
      if (remaining.length !== current.length) onChangeRef.current(remaining);
      onSelectionChangeRef.current(selectionRef.current.filter((id) => id !== editing.id));
      return;
    }
    const baseHasElement = editing.baseElements.some((element) => element.id === editing.id);
    const existing = current.find((element) => element.id === editing.id);
    const nextElements: SketchElement[] = existing
      ? current.map((element) =>
          element.id === editing.id && element.kind === "text" ? { ...element, text: value } : element,
        )
      : [
          ...current,
          {
            id: editing.id,
            kind: "text",
            style: { ...styleRef.current, stroke: editing.stroke, fill: "none" },
            at: editing.at,
            text: value,
            fontSize: editing.fontSize,
          },
        ];
    if (!baseHasElement || value !== editing.original) {
      // Preserva o estado anterior (antes de digitar) como uma única entrada de histórico.
      onChangeRef.current(nextElements, { history: true, historyBase: editing.baseElements });
    } else {
      onChangeRef.current(nextElements);
    }
  };

  const startTextEditing = (
    elementId: string,
    value = "",
    source?: SketchElement,
    baseElements?: SketchElement[],
  ) => {
    const existing =
      source ?? docRef.current.elements.find((candidate) => candidate.id === elementId);
    const textValue = value || (existing?.kind === "text" ? existing.text : "");
    updateTextEdit({
      id: elementId,
      value: textValue,
      original: existing?.kind === "text" ? existing.text : textValue,
      at: existing?.kind === "text" ? existing.at : { x: 0, y: 0 },
      fontSize: existing?.kind === "text" ? existing.fontSize : fontSizeRef.current,
      stroke: existing?.kind === "text" ? existing.style.stroke : styleRef.current.stroke,
      baseElements: baseElements ?? docRef.current.elements,
    });
  };

  const insertImages = useCallback(
    async (files: File[], at?: SketchPoint) => {
      if (files.length === 0) return;
      const inserted: SketchElement[] = [];
      let failed = 0;
      let lastError: string | null = null;
      const base = at ?? viewportCenterWorld();
      for (let index = 0; index < files.length; index += 1) {
        try {
          const asset = await prepareSketchImage(files[index]);
          const center = { x: base.x + index * 24, y: base.y + index * 24 };
          inserted.push(createSketchImageElement(asset, center, styleRef.current));
        } catch (error) {
          failed += 1;
          lastError = error instanceof Error ? error.message : String(error);
        }
      }
      if (!mountedRef.current) return;
      if (inserted.length > 0) {
        onChangeRef.current([...docRef.current.elements, ...inserted], { history: true });
        onSelectionChangeRef.current(inserted.map((element) => element.id));
      }
      if (failed > 0) {
        toast.error(
          failed === 1
            ? t("drawing.toast.imageOneFailed")
            : t("drawing.toast.imagesFailed", { count: failed }),
          lastError ? { description: lastError } : undefined,
        );
      }
    },
    [t, viewportCenterWorld],
  );

  const insertText = useCallback(
    (text: string, at?: SketchPoint) => {
      const content = text.replace(/\r\n/g, "\n").slice(0, 8000);
      if (!content.trim()) return;
      const center = at ?? viewportCenterWorld();
      const fontSizeValue = fontSizeRef.current;
      const base: SketchElement = {
        id: uid("sk_text"),
        kind: "text",
        style: { ...styleRef.current, fill: "none" },
        at: { x: center.x, y: center.y },
        text: content,
        fontSize: fontSizeValue,
      };
      const bounds = elementBounds(base);
      const element: SketchElement = {
        ...base,
        at: { x: center.x - bounds.w / 2, y: center.y - bounds.h / 2 },
      };
      onChangeRef.current([...docRef.current.elements, element], { history: true });
      onSelectionChangeRef.current([element.id]);
    },
    [viewportCenterWorld],
  );

  useImperativeHandle(ref, () => ({ insertImages, insertText }), [insertImages, insertText]);

  const copySelection = useCallback(() => {
    const ids = new Set(selectionRef.current);
    const selected = docRef.current.elements.filter((element) => ids.has(element.id));
    if (selected.length === 0) return false;
    clipboardRef.current = selected;
    const payload = serializeSketchClipboard(selected);
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(payload).catch(() => undefined);
      }
    } catch {
      // Clipboard indisponível: o fallback interno continua funcionando.
    }
    return true;
  }, []);

  const removeSelection = useCallback(() => {
    const ids = new Set(selectionRef.current);
    if (ids.size === 0) return;
    onChangeRef.current(
      docRef.current.elements.filter((element) => !ids.has(element.id)),
      { history: true },
    );
    onSelectionChangeRef.current([]);
  }, []);

  const cutSelection = useCallback(() => {
    if (copySelection()) removeSelection();
  }, [copySelection, removeSelection]);

  const pasteElements = useCallback(
    (source: SketchElement[]) => {
      if (source.length === 0) return;
      let clones = cloneElements(source, { x: 24, y: 24 });
      const bounds = sketchBounds(clones);
      const visible = visibleWorldRect();
      if (bounds && visible && !rectsIntersect(bounds, visible)) {
        const center = viewportCenterWorld();
        clones = cloneElements(source, {
          x: center.x - (bounds.x + bounds.w / 2),
          y: center.y - (bounds.y + bounds.h / 2),
        });
      }
      onChangeRef.current([...docRef.current.elements, ...clones], { history: true });
      onSelectionChangeRef.current(clones.map((clone) => clone.id));
    },
    [viewportCenterWorld, visibleWorldRect],
  );

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      if (isEditableTarget(event.target)) return;
      const data = event.clipboardData;
      if (!data) {
        if (clipboardRef.current.length > 0) {
          event.preventDefault();
          pasteElements(clipboardRef.current);
        }
        return;
      }
      const text = data.getData("text/plain");
      const fromClipboard = parseSketchClipboard(text);
      if (fromClipboard) {
        event.preventDefault();
        pasteElements(fromClipboard);
        return;
      }
      const imageFiles = collectClipboardImageFiles(data);
      if (imageFiles.length > 0) {
        event.preventDefault();
        void insertImages(imageFiles);
        return;
      }
      if (text && text.trim()) {
        event.preventDefault();
        insertText(text);
        return;
      }
      if (clipboardRef.current.length > 0) {
        event.preventDefault();
        pasteElements(clipboardRef.current);
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [insertImages, insertText, pasteElements]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      const mod = event.ctrlKey || event.metaKey;
      if (!mod || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "c") {
        if (copySelection()) event.preventDefault();
      } else if (key === "x") {
        if (selectionRef.current.length > 0) {
          event.preventDefault();
          cutSelection();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [copySelection, cutSelection]);

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (event.button === 2) return;
    if (textEditRef.current) commitText();
    if (tool !== "text") containerRef.current?.focus();
    const point = toWorld(event.clientX, event.clientY);
    const currentDoc = docRef.current;

    if (event.button === 1 || tool === "hand") {
      event.preventDefault();
      gestureRef.current = {
        kind: "pan",
        startClient: { x: event.clientX, y: event.clientY },
        view: { ...viewRef.current },
      };
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }

    if (tool === "select") {
      if (event.button === 0) {
        const handleHit = resolveSelectionHandle(
          currentDoc.elements,
          selectionRef.current,
          point,
          viewRef.current.zoom,
        );
        if (handleHit?.type === "endpoint") {
          gestureRef.current = {
            kind: "resizeEndpoint",
            endpoint: handleHit.endpoint,
            elementId: handleHit.elementId,
            start: point,
            elements: currentDoc.elements,
            historyPushed: false,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
          return;
        }
        if (handleHit?.type === "handle") {
          gestureRef.current = {
            kind: "resize",
            handle: handleHit.handle,
            start: point,
            elements: currentDoc.elements,
            ids: new Set(selectionRef.current),
            historyPushed: false,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
          return;
        }
      }
      const shift = event.shiftKey;
      const hit = topmostElementAt(currentDoc.elements, point, 8 / viewRef.current.zoom);
      if (hit) {
        const nextSelection = shift
          ? selectedIds.includes(hit.id)
            ? selectedIds.filter((id) => id !== hit.id)
            : [...selectedIds, hit.id]
          : selectedIds.includes(hit.id)
            ? selectedIds
            : [hit.id];
        onSelectionChange(nextSelection);
        gestureRef.current = {
          kind: "move",
          start: point,
          elements: currentDoc.elements,
          ids: new Set(nextSelection),
          historyPushed: false,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
        return;
      }
      gestureRef.current = {
        kind: "marquee",
        start: point,
        additive: shift,
        baseSelection: shift ? [...selectedIds] : [],
      };
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }

    if (tool === "eraser") {
      const hit = topmostElementAt(currentDoc.elements, point, 10 / viewRef.current.zoom);
      const remaining = hit
        ? currentDoc.elements.filter((element) => element.id !== hit.id)
        : currentDoc.elements;
      gestureRef.current = { kind: "erase", remaining, historyPushed: Boolean(hit) };
      if (hit) onChangeRef.current(remaining, { history: true, historyBase: currentDoc.elements });
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }

    if (tool === "text") {
      // Evita que o mousedown/click nativo roube o foco do textarea recém-criado.
      event.preventDefault();
      const element: Extract<SketchElement, { kind: "text" }> = {
        id: uid("sk_text"),
        kind: "text",
        style: { ...style, fill: "none" },
        at: point,
        text: "",
        fontSize,
      };
      const baseElements = currentDoc.elements;
      onChange([...currentDoc.elements, element]);
      onSelectionChange([element.id]);
      startTextEditing(element.id, "", element, baseElements);
      return;
    }

    const element = createDraftElement(tool, point, point, style);
    if (!element) return;
    gestureRef.current = { kind: "draw", start: point, element };
    updateDraft(element);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const gesture = gestureRef.current;
    if (!gesture) {
      if (tool === "select") {
        const point = toWorld(event.clientX, event.clientY);
        const hit = resolveSelectionHandle(
          docRef.current.elements,
          selectionRef.current,
          point,
          viewRef.current.zoom,
        );
        let nextCursor = "default";
        if (hit) {
          nextCursor = hit.type === "endpoint" ? "crosshair" : resizeCursor(hit.handle);
        } else if (topmostElementAt(docRef.current.elements, point, 8 / viewRef.current.zoom)) {
          nextCursor = "move";
        }
        setHoverCursor((current) => (current === nextCursor ? current : nextCursor));
      }
      return;
    }

    if (gesture.kind === "pan") {
      setView({
        ...gesture.view,
        x: gesture.view.x + (event.clientX - gesture.startClient.x),
        y: gesture.view.y + (event.clientY - gesture.startClient.y),
      });
      return;
    }

    if (gesture.kind === "move") {
      const point = toWorld(event.clientX, event.clientY);
      const delta = { x: point.x - gesture.start.x, y: point.y - gesture.start.y };
      if (Math.abs(delta.x) + Math.abs(delta.y) < 2 / viewRef.current.zoom) return;
      const moved = gesture.elements.map((element) =>
        gesture.ids.has(element.id) ? moveElement(element, delta) : element,
      );
      if (!gesture.historyPushed) {
        gesture.historyPushed = true;
        onChangeRef.current(moved, { history: true, historyBase: gesture.elements });
      } else {
        onChangeRef.current(moved);
      }
      return;
    }

    if (gesture.kind === "resize") {
      const point = toWorld(event.clientX, event.clientY);
      const delta = { x: point.x - gesture.start.x, y: point.y - gesture.start.y };
      if (Math.abs(delta.x) + Math.abs(delta.y) < 2 / viewRef.current.zoom) return;
      const resized = resizeElements(gesture.elements, gesture.ids, gesture.handle, delta, {
        preserveAspect: event.shiftKey,
      });
      if (!gesture.historyPushed) {
        gesture.historyPushed = true;
        onChangeRef.current(resized, { history: true, historyBase: gesture.elements });
      } else {
        onChangeRef.current(resized);
      }
      return;
    }

    if (gesture.kind === "resizeEndpoint") {
      const point = toWorld(event.clientX, event.clientY);
      const element = gesture.elements.find((candidate) => candidate.id === gesture.elementId);
      if (!element || (element.kind !== "line" && element.kind !== "arrow")) return;
      const anchorPoint = gesture.endpoint === "from" ? element.from : element.to;
      if (
        !gesture.historyPushed &&
        Math.abs(point.x - anchorPoint.x) + Math.abs(point.y - anchorPoint.y) <
          1 / viewRef.current.zoom
      ) {
        return;
      }
      const moved = moveSegmentEndpoint(element, gesture.endpoint, point, {
        constrainAngle: event.shiftKey,
      });
      const nextElements = gesture.elements.map((candidate) =>
        candidate.id === gesture.elementId ? moved : candidate,
      );
      if (!gesture.historyPushed) {
        gesture.historyPushed = true;
        onChangeRef.current(nextElements, { history: true, historyBase: gesture.elements });
      } else {
        onChangeRef.current(nextElements);
      }
      return;
    }

    if (gesture.kind === "marquee") {
      const point = toWorld(event.clientX, event.clientY);
      if (
        !marqueeRef.current &&
        Math.abs(point.x - gesture.start.x) + Math.abs(point.y - gesture.start.y) <
          3 / viewRef.current.zoom
      ) {
        return;
      }
      updateMarquee(
        normalizeRect({
          x: gesture.start.x,
          y: gesture.start.y,
          w: point.x - gesture.start.x,
          h: point.y - gesture.start.y,
        }),
      );
      return;
    }

    if (gesture.kind === "draw") {
      const point = toWorld(event.clientX, event.clientY);
      if (gesture.element.kind === "stroke") {
        // Acumula os pontos no próprio gesto: o estado `draft` é somente a
        // representação visual, então usá-lo como fonte perderia o traço.
        const points = gesture.element.points;
        const native = event.nativeEvent;
        const coalesced =
          typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [];
        const samples: readonly { clientX: number; clientY: number }[] =
          coalesced.length > 0 ? coalesced : [native];
        let changed = false;
        for (const sample of samples) {
          const next = toWorld(sample.clientX, sample.clientY);
          const last = points[points.length - 1];
          if (last && Math.hypot(next.x - last.x, next.y - last.y) < 1.2 / viewRef.current.zoom) {
            continue;
          }
          points.push(next);
          changed = true;
        }
        if (changed) updateDraft({ ...gesture.element, points: [...points] });
      } else {
        const target = event.shiftKey
          ? constrainDraftPoint(tool, gesture.start, point)
          : point;
        const element = createDraftElement(tool, gesture.start, target, style);
        if (element) updateDraft(element);
      }
      return;
    }

    if (gesture.kind === "erase") {
      const point = toWorld(event.clientX, event.clientY);
      const hit = topmostElementAt(gesture.remaining, point, 10 / viewRef.current.zoom);
      if (!hit) return;
      gesture.remaining = gesture.remaining.filter((element) => element.id !== hit.id);
      if (!gesture.historyPushed) {
        gesture.historyPushed = true;
        onChangeRef.current(gesture.remaining, { history: true });
      } else {
        onChangeRef.current(gesture.remaining);
      }
    }
  };

  const finishGesture = (event: React.PointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handlePointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
    const gesture = gestureRef.current;
    gestureRef.current = null;
    if (!gesture) return;
    finishGesture(event);

    if (gesture.kind === "draw") {
      const point = toWorld(event.clientX, event.clientY);
      let element = draftRef.current ?? gesture.element;
      updateDraft(null);
      if (!element) return;
      if (element.kind === "stroke") {
        const points = [...element.points];
        const last = points[points.length - 1];
        if (!last || Math.hypot(point.x - last.x, point.y - last.y) > 0) points.push(point);
        element = { ...element, points };
      } else if (element.kind === "line" || element.kind === "arrow") {
        if (Math.hypot(element.to.x - element.from.x, element.to.y - element.from.y) < 3) return;
      } else if (
        element.kind === "rect" ||
        element.kind === "ellipse" ||
        element.kind === "diamond"
      ) {
        const rect = normalizeRect(element.rect);
        if (rect.w < 3 || rect.h < 3) {
          const fallback = DEFAULT_SHAPE_SIZE(element.kind);
          element = {
            ...element,
            rect: {
              x: gesture.start.x - fallback.w / 2,
              y: gesture.start.y - fallback.h / 2,
              w: fallback.w,
              h: fallback.h,
            },
          };
        } else {
          element = { ...element, rect };
        }
      } else {
        return;
      }
      onChange([...docRef.current.elements, element], { history: true });
      onSelectionChange([element.id]);
      return;
    }

    if (gesture.kind === "marquee") {
      const box = marqueeRef.current;
      updateMarquee(null);
      if (box) {
        const hits = docRef.current.elements
          .filter((element) => rectsIntersect(elementBounds(element), box))
          .map((element) => element.id);
        const next = gesture.additive
          ? Array.from(new Set([...gesture.baseSelection, ...hits]))
          : hits;
        onSelectionChangeRef.current(next);
      } else if (!gesture.additive) {
        onSelectionChangeRef.current([]);
      }
    }
  };

  const handlePointerCancel = (event: React.PointerEvent<SVGSVGElement>) => {
    const gesture = gestureRef.current;
    if (!gesture) return;
    if (gesture.kind === "draw") {
      gestureRef.current = null;
      updateDraft(null);
      finishGesture(event);
      return;
    }
    if (gesture.kind === "marquee") {
      gestureRef.current = null;
      updateMarquee(null);
      finishGesture(event);
      return;
    }
    handlePointerUp(event);
  };

  const handleDoubleClick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (tool !== "select") return;
    const point = toWorld(event.clientX, event.clientY);
    const hit = topmostElementAt(docRef.current.elements, point, 8 / viewRef.current.zoom);
    if (hit?.kind === "text") {
      onSelectionChange([hit.id]);
      startTextEditing(hit.id, "", hit, docRef.current.elements);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    const transfer = event.dataTransfer;
    if (!transfer) return;
    const hasFiles =
      (transfer.files && transfer.files.length > 0) ||
      Array.from(transfer.types ?? []).includes("Files");
    if (!hasFiles) return;
    event.preventDefault();
    event.stopPropagation();
    transfer.dropEffect = "copy";
    if (!dragActive) setDragActive(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setDragActive(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    const transfer = event.dataTransfer;
    if (!transfer) return;
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    const rawFiles = Array.from(transfer.files ?? []);
    const images = imageFilesFromList(rawFiles);
    if (images.length === 0) {
      if (rawFiles.length > 0) {
        toast.error(t("drawing.toast.unsupportedImage"), {
          description: t("drawing.toast.unsupportedImage.description"),
        });
      }
      return;
    }
    const point = toWorld(event.clientX, event.clientY);
    void insertImages(images, point);
  };

  const handleContainerKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isEditableTarget(event.target)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const shortcut: Record<string, SketchTool> = {
      v: "select",
      h: "hand",
      p: "pen",
      l: "line",
      a: "arrow",
      r: "rect",
      o: "ellipse",
      d: "diamond",
      t: "text",
      e: "eraser",
    };
    const next = shortcut[event.key.toLowerCase()];
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    setHoverCursor(null);
    onToolChange(next);
  };

  const selectedSet = new Set(selectedIds);
  const selectedElements = doc.elements.filter((element) => selectedSet.has(element.id));
  const selectionBounds = selectedElements.length > 0 ? sketchBounds(selectedElements) : null;
  const singleSegment =
    selectedElements.length === 1 &&
    (selectedElements[0].kind === "line" || selectedElements[0].kind === "arrow")
      ? selectedElements[0]
      : null;
  const cursor = tool === "select" ? hoverCursor ?? CURSORS.select : CURSORS[tool];

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      data-no-drag
      className="relative h-full w-full overflow-hidden outline-none"
      style={{ backgroundColor: sketchBackground(doc), cursor }}
      onPointerDown={(event) => event.stopPropagation()}
      onPointerLeave={() => {
        if (!gestureRef.current && tool === "select") setHoverCursor(null);
      }}
      onKeyDown={handleContainerKeyDown}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <svg
        className="absolute inset-0 h-full w-full touch-none"
        onMouseDown={(event) => event.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onDoubleClick={handleDoubleClick}
      >
        <g transform={`translate(${view.x} ${view.y}) scale(${view.zoom})`}>
          {doc.elements.map((element) =>
            element.kind === "text" && textEdit?.id === element.id ? null : (
              <SketchElementShape key={element.id} element={element} />
            ),
          )}
          {draft ? <SketchElementShape element={draft} /> : null}
          {doc.elements
            .filter((element) => selectedSet.has(element.id))
            .map((element) => {
              const bounds = elementBounds(element);
              return (
                <rect
                  key={`selection-${element.id}`}
                  x={bounds.x - 6 / view.zoom}
                  y={bounds.y - 6 / view.zoom}
                  width={bounds.w + 12 / view.zoom}
                  height={bounds.h + 12 / view.zoom}
                  fill="none"
                  stroke="#3d8fd6"
                  strokeWidth={1.5 / view.zoom}
                  strokeDasharray={`${6 / view.zoom} ${4 / view.zoom}`}
                  pointerEvents="none"
                />
              );
            })}
          {selectionBounds && !singleSegment ? (
            <g pointerEvents="none">
              {selectedElements.length > 1 ? (
                <rect
                  x={selectionBounds.x}
                  y={selectionBounds.y}
                  width={selectionBounds.w}
                  height={selectionBounds.h}
                  fill="none"
                  stroke="#3d8fd6"
                  strokeWidth={1.5 / view.zoom}
                />
              ) : null}
              {handlePoints(selectionBounds).map((candidate) => (
                <rect
                  key={`handle-${candidate.handle}`}
                  x={candidate.x - 4 / view.zoom}
                  y={candidate.y - 4 / view.zoom}
                  width={8 / view.zoom}
                  height={8 / view.zoom}
                  fill="#ffffff"
                  stroke="#3d8fd6"
                  strokeWidth={1.5 / view.zoom}
                />
              ))}
            </g>
          ) : null}
          {singleSegment ? (
            <g pointerEvents="none">
              <circle
                cx={singleSegment.from.x}
                cy={singleSegment.from.y}
                r={5 / view.zoom}
                fill="#ffffff"
                stroke="#3d8fd6"
                strokeWidth={1.5 / view.zoom}
              />
              <circle
                cx={singleSegment.to.x}
                cy={singleSegment.to.y}
                r={5 / view.zoom}
                fill="#ffffff"
                stroke="#3d8fd6"
                strokeWidth={1.5 / view.zoom}
              />
            </g>
          ) : null}
          {marquee ? (
            <rect
              x={marquee.x}
              y={marquee.y}
              width={marquee.w}
              height={marquee.h}
              fill="rgba(61, 143, 214, 0.12)"
              stroke="#3d8fd6"
              strokeWidth={1 / view.zoom}
              strokeDasharray={`${5 / view.zoom} ${4 / view.zoom}`}
              pointerEvents="none"
            />
          ) : null}
        </g>
      </svg>

      {doc.elements.length === 0 && !draft && !textEdit ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-[#94a3b8]">
          <span className="text-sm font-medium">{t("drawing.empty.title")}</span>
          <span className="text-xs">{t("drawing.empty.hint")}</span>
        </div>
      ) : null}

      {tool === "text" && !textEdit ? (
        <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center">
          <span className="rounded bg-black/60 px-2 py-1 text-[11px] font-medium text-white">
            {t("drawing.textHint")}
          </span>
        </div>
      ) : null}

      {dragActive ? (
        <div className="pointer-events-none absolute inset-2 flex items-center justify-center rounded-lg border-2 border-dashed border-primary/60 bg-primary/5 text-xs font-medium text-primary">
          {t("drawing.dropHint")}
        </div>
      ) : null}

      {textEdit ? (
        <textarea
          ref={textAreaRef}
          autoFocus
          data-no-drag
          value={textEdit.value}
          onChange={(event) => {
            const value = event.target.value;
            const current = textEditRef.current;
            if (!current) return;
            updateTextEdit({ ...current, value });
            updateText(current.id, value);
          }}
          onBlur={() => commitText()}
          onPointerDown={(event) => event.stopPropagation()}
          onDoubleClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              commitText(true);
              containerRef.current?.focus();
              return;
            }
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.stopPropagation();
              commitText();
              containerRef.current?.focus();
            }
          }}
          rows={Math.max(1, textEdit.value.split("\n").length)}
          placeholder={t("drawing.textArea.placeholder")}
          aria-label={t("drawing.textArea.aria")}
          className="absolute z-10 resize-none border border-primary bg-white/95 px-1 py-0.5 leading-tight shadow outline-none"
          style={{
            left: view.x + textEdit.at.x * view.zoom,
            top: view.y + textEdit.at.y * view.zoom,
            minWidth: 180 * view.zoom,
            fontSize: textEdit.fontSize * view.zoom,
            color: textEdit.stroke,
          }}
        />
      ) : null}

      <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded border border-border bg-white/95 p-1 text-[#1f2328] shadow">
        <button
          type="button"
          aria-label={t("drawing.zoom.out")}
          title={t("drawing.zoom.out")}
          onClick={() => zoomAtCenter(1 / 1.2)}
          className="grid h-6 w-6 place-items-center rounded hover:bg-black/5"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-10 text-center text-[10.5px] tabular-nums">{Math.round(view.zoom * 100)}%</span>
        <button
          type="button"
          aria-label={t("drawing.zoom.in")}
          title={t("drawing.zoom.in")}
          onClick={() => zoomAtCenter(1.2)}
          className="grid h-6 w-6 place-items-center rounded hover:bg-black/5"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <span className="mx-0.5 h-4 w-px bg-black/10" />
        <button
          type="button"
          aria-label={t("drawing.zoom.fit")}
          title={t("drawing.zoom.fit")}
          onClick={fitToContent}
          className="grid h-6 w-6 place-items-center rounded hover:bg-black/5"
        >
          <Maximize className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
});

function createDraftElement(
  tool: SketchTool,
  from: SketchPoint,
  to: SketchPoint,
  style: SketchStyle,
): SketchElement | null {
  const draftStyle = createSketchStyle(style);
  switch (tool) {
    case "pen":
      return sketchElement({ kind: "stroke", style: draftStyle, points: [from] });
    case "line":
    case "arrow":
      return sketchElement({ kind: tool, style: draftStyle, from, to });
    case "rect":
    case "ellipse":
    case "diamond":
      return sketchElement({
        kind: tool,
        style: draftStyle,
        rect: normalizeRect({ x: from.x, y: from.y, w: to.x - from.x, h: to.y - from.y }),
      });
    default:
      return null;
  }
}
