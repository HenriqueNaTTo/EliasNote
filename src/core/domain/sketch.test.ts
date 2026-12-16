import { describe, expect, it } from "vitest";
import {
  DEFAULT_SKETCH_STYLE,
  arrowHeadPath,
  cloneElements,
  constrainPointToAngle,
  createSketch,
  duplicateElements,
  elementBounds,
  elementPath,
  hitTestElement,
  moveElement,
  moveSegmentEndpoint,
  parseSketchClipboard,
  reorderElements,
  resizeElement,
  resizeElements,
  resizeRectFromHandle,
  sanitizeSketch,
  serializeSketchClipboard,
  sketchBounds,
  sketchViewBox,
  strokePath,
  type SketchElement,
  type SketchImageElement,
} from "./sketch";

const style = { ...DEFAULT_SKETCH_STYLE };

const rectangle: SketchElement = {
  id: "shape-1",
  kind: "rect",
  style,
  rect: { x: 100, y: 50, w: 80, h: 40 },
};

const stroke: SketchElement = {
  id: "stroke-1",
  kind: "stroke",
  style,
  points: [
    { x: 10, y: 10 },
    { x: 40, y: 30 },
    { x: 70, y: 12 },
  ],
};

const text: SketchElement = {
  id: "text-1",
  kind: "text",
  style,
  at: { x: 0, y: 0 },
  text: "Duas\nlinhas",
  fontSize: 20,
};

describe("modelo do desenho nativo", () => {
  it("cria um documento vazio e válido", () => {
    const sketch = createSketch();
    expect(sketch.version).toBe(1);
    expect(sketch.elements).toEqual([]);
  });

  it("calcula limites de formas, traços e texto", () => {
    expect(elementBounds(rectangle)).toEqual({ x: 100, y: 50, w: 80, h: 40 });
    expect(elementBounds(stroke)).toEqual({ x: 10, y: 10, w: 60, h: 20 });
    const textBounds = elementBounds(text);
    expect(textBounds.h).toBeGreaterThan(40);
    expect(textBounds.w).toBeGreaterThan(20);

    const bounds = sketchBounds([rectangle, stroke, text]);
    expect(bounds).not.toBeNull();
    expect(bounds?.x).toBeLessThanOrEqual(0);
    expect(bounds?.w).toBeGreaterThanOrEqual(180);
    expect(sketchViewBox([rectangle]).startsWith("76 26")).toBe(true);
  });

  it("atinge o contorno e o interior conforme o preenchimento", () => {
    expect(hitTestElement(rectangle, { x: 100, y: 70 }, 4)).toBe(true);
    expect(hitTestElement(rectangle, { x: 140, y: 70 }, 4)).toBe(false);
    expect(hitTestElement({ ...rectangle, style: { ...style, fill: "#eee" } }, { x: 140, y: 70 }, 4)).toBe(true);
    expect(hitTestElement(stroke, { x: 40, y: 31 }, 4)).toBe(true);
    expect(hitTestElement(stroke, { x: 40, y: 70 }, 4)).toBe(false);
  });

  it("move elementos de todos os tipos", () => {
    const movedShape = moveElement(rectangle, { x: 10, y: -5 });
    expect(movedShape.kind === "rect" && movedShape.rect).toEqual({ x: 110, y: 45, w: 80, h: 40 });

    const movedStroke = moveElement(stroke, { x: 5, y: 5 });
    expect(movedStroke.kind === "stroke" && movedStroke.points[0]).toEqual({ x: 15, y: 15 });

    const movedText = moveElement(text, { x: 2, y: 3 });
    expect(movedText.kind === "text" && movedText.at).toEqual({ x: 2, y: 3 });
  });

  it("duplica elementos selecionados com novos ids e deslocamento", () => {
    const clones = duplicateElements([rectangle, stroke, text], [rectangle.id, text.id]);
    expect(clones).toHaveLength(2);
    expect(clones[0].id).not.toBe(rectangle.id);
    expect(clones[1].id).not.toBe(text.id);
    expect(elementBounds(clones[0])).toEqual({ x: 124, y: 74, w: 80, h: 40 });
    expect(clones[1].kind === "text" && clones[1].at).toEqual({ x: 24, y: 24 });
    expect(duplicateElements([rectangle], [])).toEqual([]);
  });

  it("gera caminhos SVG com curvas e setas", () => {
    expect(strokePath([{ x: 0, y: 0 }])).toContain("M 0 0");
    expect(strokePath(stroke.kind === "stroke" ? stroke.points : [])).toContain("C ");
    expect(elementPath(rectangle)).toBe("M 100 50 H 180 V 90 H 100 Z");
    expect(
      arrowHeadPath({
        id: "arrow-1",
        kind: "arrow",
        style,
        from: { x: 0, y: 0 },
        to: { x: 100, y: 0 },
      }),
    ).toContain("L");
  });

  it("normaliza dados carregados e descarta elementos inválidos", () => {
    const sketch = sanitizeSketch({
      version: 99,
      updatedAt: 1234,
      elements: [
        { id: "a", kind: "rect", rect: { x: 10, y: 10, w: -20, h: 5 }, style: { stroke: "#000", width: 999 } },
        { id: "b", kind: "stroke", points: [{ x: 1, y: 2 }, { x: "x", y: 2 }] },
        { id: "c", kind: "desconhecido" },
        null,
      ],
    });

    expect(sketch?.version).toBe(1);
    expect(sketch?.updatedAt).toBe(1234);
    expect(sketch?.elements).toHaveLength(2);
    const shape = sketch?.elements[0];
    expect(shape?.kind === "rect" && shape.rect).toEqual({ x: -10, y: 10, w: 20, h: 5 });
    expect(shape?.style.width).toBe(24);
    const line = sketch?.elements[1];
    expect(line?.kind === "stroke" && line.points).toEqual([{ x: 1, y: 2 }]);

    expect(sanitizeSketch(null)).toBeNull();
    expect(sanitizeSketch({ elements: "não é lista" })).toBeNull();
  });

  it("normaliza a cor de fundo e usa branco em documentos antigos", () => {
    expect(sanitizeSketch({ elements: [] })?.background).toBe("#ffffff");
    expect(sanitizeSketch({ elements: [], background: "#112233" })?.background).toBe("#112233");
    expect(sanitizeSketch({ elements: [], background: "  " })?.background).toBe("#ffffff");
  });

  it("aceita imagens raster válidas e descarta fontes inseguras", () => {
    const image: SketchImageElement = {
      id: "img-1",
      kind: "image",
      style,
      rect: { x: 10, y: 20, w: 120, h: 80 },
      src: "data:image/png;base64,AAAA",
    };
    expect(elementBounds(image)).toEqual({ x: 10, y: 20, w: 120, h: 80 });
    expect(hitTestElement(image, { x: 60, y: 60 }, 4)).toBe(true);
    expect(hitTestElement(image, { x: 300, y: 60 }, 4)).toBe(false);
    const moved = moveElement(image, { x: 5, y: -5 });
    expect(moved.kind === "image" && moved.rect).toEqual({ x: 15, y: 15, w: 120, h: 80 });

    const sanitized = sanitizeSketch({
      elements: [
        image,
        { ...image, id: "http", src: "https://exemplo.com/foto.png" },
        { ...image, id: "svg", src: "data:image/svg+xml;base64,AAAA" },
        { ...image, id: "vazia", rect: { x: 0, y: 0, w: 0, h: 0 } },
      ],
    });
    expect(sanitized?.elements).toHaveLength(1);
    expect(sanitized?.elements[0].id).toBe("img-1");
  });

  it("redimensiona retângulos por alça, preservando proporção com Shift", () => {
    const base = { x: 10, y: 20, w: 100, h: 50 };
    expect(resizeRectFromHandle(base, "se", { x: 20, y: 10 })).toEqual({
      x: 10,
      y: 20,
      w: 120,
      h: 60,
    });
    expect(resizeRectFromHandle(base, "nw", { x: -10, y: -10 })).toEqual({
      x: 0,
      y: 10,
      w: 110,
      h: 60,
    });
    expect(
      resizeRectFromHandle(base, "se", { x: 100, y: 0 }, { preserveAspect: true }),
    ).toEqual({ x: 10, y: 20, w: 200, h: 100 });
    expect(
      resizeRectFromHandle(base, "se", { x: -500, y: -500 }, { minSize: 4 }),
    ).toEqual({ x: 10, y: 20, w: 4, h: 4 });
  });

  it("redimensiona formas, traços, texto e grupos", () => {
    const resizedRect = resizeElement(rectangle, "se", { x: 20, y: 10 });
    expect(resizedRect.kind === "rect" && resizedRect.rect).toEqual({ x: 100, y: 50, w: 100, h: 50 });

    const resizedStroke = resizeElement(stroke, "se", { x: 60, y: 20 });
    expect(resizedStroke.kind === "stroke" && resizedStroke.points).toEqual([
      { x: 10, y: 10 },
      { x: 70, y: 50 },
      { x: 130, y: 14 },
    ]);

    const resizedText = resizeElement(text, "se", { x: 50, y: 100 });
    expect(resizedText.kind === "text" && resizedText.fontSize).toBeGreaterThan(text.fontSize);
    expect(resizedText.kind === "text" && resizedText.fontSize).toBeLessThanOrEqual(96);

    const image: SketchElement = {
      id: "image-1",
      kind: "image",
      style,
      rect: { x: 0, y: 0, w: 80, h: 40 },
      src: "data:image/png;base64,AAAA",
    };
    const resizedImage = resizeElement(image, "e", { x: 40, y: 0 });
    expect(resizedImage.kind === "image" && resizedImage.rect).toEqual({ x: 0, y: 0, w: 120, h: 40 });

    const group = resizeElements([rectangle, stroke, text], [rectangle.id, stroke.id], "e", { x: 60, y: 0 });
    const groupRect = group.find((element) => element.id === rectangle.id);
    expect(groupRect?.kind === "rect" && groupRect.rect.w).toBeCloseTo((80 * 230) / 170);
    expect(group.find((element) => element.id === text.id)).toBe(text);
    expect(resizeElements([rectangle], [], "se", { x: 10, y: 10 })[0]).toBe(rectangle);
  });

  it("move extremos de linha/seta e trava o ângulo", () => {
    const line: SketchElement = {
      id: "line-1",
      kind: "line",
      style,
      from: { x: 0, y: 0 },
      to: { x: 100, y: 0 },
    };
    const moved = moveSegmentEndpoint(line, "to", { x: 30, y: 40 });
    expect(moved.from).toEqual({ x: 0, y: 0 });
    expect(moved.to).toEqual({ x: 30, y: 40 });

    const constrained = moveSegmentEndpoint(line, "to", { x: 100, y: 10 }, { constrainAngle: true });
    expect(constrained.to.x).toBeCloseTo(100, 0);
    expect(constrained.to.y).toBeCloseTo(0, 0);

    const snapped = constrainPointToAngle({ x: 0, y: 0 }, { x: 10, y: 10 }, 45);
    expect(snapped.x).toBeCloseTo(snapped.y, 5);
  });

  it("reordena elementos e clona com novos ids", () => {
    const front = reorderElements([rectangle, stroke, text], [rectangle.id], "front");
    expect(front.map((element) => element.id)).toEqual([stroke.id, text.id, rectangle.id]);
    const back = reorderElements([rectangle, stroke, text], [text.id], "back");
    expect(back.map((element) => element.id)).toEqual([text.id, rectangle.id, stroke.id]);
    expect(reorderElements([rectangle], [], "front")).toEqual([rectangle]);

    const clones = cloneElements([rectangle, text], { x: 5, y: 5 });
    expect(clones).toHaveLength(2);
    expect(clones[0].id).not.toBe(rectangle.id);
    expect(elementBounds(clones[0])).toEqual({ x: 105, y: 55, w: 80, h: 40 });
  });

  it("serializa e interpreta o clipboard do app com sanitização", () => {
    const payload = serializeSketchClipboard([rectangle, text]);
    const parsed = parseSketchClipboard(payload);
    expect(parsed).toHaveLength(2);
    expect(parsed?.[0].id).toBe(rectangle.id);
    expect(parseSketchClipboard("texto comum")).toBeNull();
    expect(parseSketchClipboard("eliasnote-sketch:1:não-json")).toBeNull();

    const withInvalid = `eliasnote-sketch:1:${JSON.stringify([
      rectangle,
      { id: "x", kind: "image", style, rect: { x: 0, y: 0, w: 10, h: 10 }, src: "javascript:alert(1)" },
      { id: "y", kind: "desconhecido" },
    ])}`;
    expect(parseSketchClipboard(withInvalid)).toHaveLength(1);
  });
});
