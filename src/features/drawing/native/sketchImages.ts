import {
  SKETCH_IMAGE_MAX_DATA_URL,
  SKETCH_IMAGE_MIME_TYPES,
  createSketchStyle,
  normalizeRect,
  type SketchImageElement,
  type SketchPoint,
  type SketchStyle,
} from "@/core/domain/sketch";
import { uid } from "@/lib/utils";

/** Maior lado (em px) mantido ao redimensionar uma imagem antes de embutir no desenho. */
export const SKETCH_IMAGE_MAX_SIDE = 1600;
/** Maior lado (em px) que uma imagem ocupa ao ser inserida no quadro. */
export const SKETCH_IMAGE_DISPLAY_SIDE = 320;

export interface SketchImageAsset {
  src: string;
  width: number;
  height: number;
  mime: string;
}

export interface SketchImageError extends Error {
  code?: "unsupported" | "too-large" | "invalid";
}

function imageError(message: string, code: NonNullable<SketchImageError["code"]>): SketchImageError {
  const error = new Error(message) as SketchImageError;
  error.code = code;
  return error;
}

export function isSupportedSketchImageType(mime: string): boolean {
  return (SKETCH_IMAGE_MIME_TYPES as readonly string[]).includes(mime.toLowerCase());
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(imageError("Falha ao ler a imagem.", "invalid"));
    reader.readAsDataURL(blob);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(imageError("Imagem inválida ou corrompida.", "invalid"));
    image.src = src;
  });
}

function encodeCanvas(
  canvas: HTMLCanvasElement,
  mime: string,
): { src: string; mime: string } | null {
  const preferred = mime === "image/jpeg" || mime === "image/bmp" ? ["image/jpeg"] : ["image/webp", "image/png"];
  for (const output of preferred) {
    const qualities = output === "image/png" ? [undefined] : [0.9, 0.75, 0.6];
    for (const quality of qualities) {
      try {
        const data = canvas.toDataURL(output, quality);
        if (data.startsWith(`data:${output}`) && data.length <= SKETCH_IMAGE_MAX_DATA_URL) {
          return { src: data, mime: output };
        }
      } catch {
        // Tenta o próximo formato/qualidade.
      }
    }
  }
  return null;
}

async function downscaleImage(
  image: HTMLImageElement,
  width: number,
  height: number,
  mime: string,
): Promise<SketchImageAsset | null> {
  let maxSide = SKETCH_IMAGE_MAX_SIDE;
  while (maxSide >= 480) {
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(image, 0, 0, targetW, targetH);
    const encoded = encodeCanvas(canvas, mime);
    if (encoded) {
      return { src: encoded.src, width: targetW, height: targetH, mime: encoded.mime };
    }
    maxSide = Math.floor(maxSide * 0.75);
  }
  return null;
}

const MIME_BY_EXTENSION: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  bmp: "image/bmp",
  avif: "image/avif",
};

function mimeForFile(file: File): string {
  const declared = (file.type || "").toLowerCase();
  if (declared) return declared;
  const extension = file.name.toLowerCase().split(".").pop() ?? "";
  return MIME_BY_EXTENSION[extension] ?? "";
}

/**
 * Lê um arquivo/blob de imagem e devolve uma data URL segura para embutir no
 * desenho, reduzindo imagens muito grandes para manter o quadro leve.
 */
export async function prepareSketchImage(file: File): Promise<SketchImageAsset> {
  const mime = mimeForFile(file);
  if (!isSupportedSketchImageType(mime)) {
    throw imageError(
      "Formato de imagem não suportado. Use PNG, JPEG, WebP, GIF, BMP ou AVIF.",
      "unsupported",
    );
  }
  const original = await readBlobAsDataUrl(file);
  const image = await loadImage(original);
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (!width || !height) throw imageError("Imagem inválida ou corrompida.", "invalid");
  if (mime === "image/gif") {
    if (original.length > SKETCH_IMAGE_MAX_DATA_URL) {
      throw imageError("Imagem muito grande para o desenho.", "too-large");
    }
    return { src: original, width, height, mime };
  }
  const needsResize =
    width > SKETCH_IMAGE_MAX_SIDE ||
    height > SKETCH_IMAGE_MAX_SIDE ||
    original.length > SKETCH_IMAGE_MAX_DATA_URL;
  if (!needsResize) {
    return { src: original, width, height, mime };
  }
  const scaled = await downscaleImage(image, width, height, mime);
  if (scaled) return scaled;
  if (original.length <= SKETCH_IMAGE_MAX_DATA_URL) {
    return { src: original, width, height, mime };
  }
  throw imageError("Imagem muito grande para o desenho.", "too-large");
}

/** Cria um elemento de imagem centralizado em `at` e com tamanho de exibição limitado. */
export function createSketchImageElement(
  asset: SketchImageAsset,
  at: SketchPoint,
  style: SketchStyle,
  options: { maxDisplaySide?: number } = {},
): SketchImageElement {
  const maxSide = options.maxDisplaySide ?? SKETCH_IMAGE_DISPLAY_SIDE;
  const longest = Math.max(asset.width, asset.height, 1);
  const scale = Math.min(1, maxSide / longest);
  const width = Math.max(8, Math.round(asset.width * scale));
  const height = Math.max(8, Math.round(asset.height * scale));
  return {
    id: uid("sk_img"),
    kind: "image",
    style: createSketchStyle({ ...style, fill: "none" }),
    rect: normalizeRect({ x: at.x - width / 2, y: at.y - height / 2, w: width, h: height }),
    src: asset.src,
  };
}

interface ClipboardItemLike {
  kind?: string;
  type?: string;
  getAsFile?: () => File | null;
}

interface ClipboardDataLike {
  items?: ArrayLike<ClipboardItemLike> | null;
  files?: ArrayLike<File> | null;
}

/** Extrai arquivos de imagem do clipboard (itens colados como imagem). */
export function collectClipboardImageFiles(data: ClipboardDataLike | null | undefined): File[] {
  if (!data) return [];
  const files: File[] = [];
  const items = data.items;
  if (items && items.length > 0) {
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      if (!item) continue;
      const type = (item.type ?? "").toLowerCase();
      if (item.kind === "file" && type.startsWith("image/") && typeof item.getAsFile === "function") {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }
  }
  if (files.length === 0 && data.files && data.files.length > 0) {
    for (let index = 0; index < data.files.length; index += 1) {
      const file = data.files[index];
      if (file && file.type.toLowerCase().startsWith("image/")) files.push(file);
    }
  }
  return files;
}

/** Extrai imagens de uma lista de arquivos (input/drop). */
export function imageFilesFromList(files: ArrayLike<File> | null | undefined): File[] {
  if (!files) return [];
  const result: File[] = [];
  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    if (file && (file.type.toLowerCase().startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(file.name))) {
      result.push(file);
    }
  }
  return result;
}
