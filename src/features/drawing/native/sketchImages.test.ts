import { describe, expect, it } from "vitest";
import { DEFAULT_SKETCH_STYLE } from "@/core/domain/sketch";
import {
  collectClipboardImageFiles,
  createSketchImageElement,
  imageFilesFromList,
  isSupportedSketchImageType,
  prepareSketchImage,
} from "./sketchImages";

describe("imagens do desenho nativo", () => {
  it("aceita apenas formatos raster suportados", () => {
    expect(isSupportedSketchImageType("image/png")).toBe(true);
    expect(isSupportedSketchImageType("IMAGE/JPEG")).toBe(true);
    expect(isSupportedSketchImageType("image/webp")).toBe(true);
    expect(isSupportedSketchImageType("image/svg+xml")).toBe(false);
    expect(isSupportedSketchImageType("application/pdf")).toBe(false);
  });

  it("rejeita formatos não suportados sem tentar decodificar", async () => {
    const file = new File(["<svg/>"], "figura.svg", { type: "image/svg+xml" });
    await expect(prepareSketchImage(file)).rejects.toThrow("Formato de imagem não suportado");
  });

  it("cria elemento de imagem centralizado e limitado ao tamanho de exibição", () => {
    const large = createSketchImageElement(
      { src: "data:image/png;base64,AAAA", width: 800, height: 400, mime: "image/png" },
      { x: 200, y: 150 },
      { ...DEFAULT_SKETCH_STYLE, fill: "#fff" },
    );
    expect(large.kind).toBe("image");
    expect(large.rect).toEqual({ x: 40, y: 70, w: 320, h: 160 });
    expect(large.style.fill).toBe("none");

    const small = createSketchImageElement(
      { src: "data:image/png;base64,AAAA", width: 100, height: 80, mime: "image/png" },
      { x: 200, y: 150 },
      DEFAULT_SKETCH_STYLE,
    );
    expect(small.rect).toEqual({ x: 150, y: 110, w: 100, h: 80 });
  });

  it("extrai imagens coladas do clipboard e de listas de arquivos", () => {
    const png = new File(["x"], "captura.png", { type: "image/png" });
    const pdf = new File(["x"], "doc.pdf", { type: "application/pdf" });
    const fromItems = collectClipboardImageFiles({
      items: [
        { kind: "file", type: "image/png", getAsFile: () => png },
        { kind: "string", type: "text/plain" },
      ],
    });
    expect(fromItems).toEqual([png]);

    const fromFiles = collectClipboardImageFiles({ items: [], files: [png, pdf] });
    expect(fromFiles).toEqual([png]);

    expect(imageFilesFromList([png, pdf])).toEqual([png]);
    expect(imageFilesFromList(null)).toEqual([]);
  });
});
