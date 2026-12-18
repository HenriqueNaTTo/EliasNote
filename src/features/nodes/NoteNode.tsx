import { useState } from "react";
import { FileText, Maximize2, PenTool, Play } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/core/store";
import { useT } from "@/features/i18n/useT";
import { parseRef, refForNode } from "@/core/domain/refs";
import type { CanvasNode } from "@/core/domain/types";
import { importFiles, useAttachmentUrl } from "@/core/media/attachments";
import { focusNode } from "@/features/canvas/viewportActions";
import { cn, stripHtml } from "@/lib/utils";
import { ImageLightbox } from "./ImageLightbox";
import { MarkdownEditor } from "./MarkdownEditor";
import { MarkdownView } from "./MarkdownView";
import { SketchView } from "@/features/drawing/native/SketchView";
import { nodeColorClass, stopDrag } from "./nodeUi";
import type { NodeProps } from "./types";

const MEDIA_TYPES = new Set(["drawing", "image", "video", "file"]);

export function NoteNode({ node, editing, selected }: NodeProps) {
  const t = useT();
  const updateNode = useAppStore((state) => state.updateNode);
  const addNode = useAppStore((state) => state.addNode);
  const addReference = useAppStore((state) => state.addReference);
  const openSketch = useAppStore((state) => state.openSketch);
  const openNote = useAppStore((state) => state.openNote);
  const noteFontSize = useAppStore((state) => state.settings.noteFontSize);
  const board = useAppStore((state) => {
    const tab = state.tabs.find((candidate) => candidate.id === state.activeTabId);
    return tab ? state.boards[tab.boardId] : undefined;
  });
  const [dropActive, setDropActive] = useState(false);
  const content = node.content ?? "";

  const linkedMedia = (node.references ?? [])
    .map((reference) => parseRef(reference))
    .filter((parsed): parsed is { kind: "node"; id: string } => parsed?.kind === "node")
    .map((parsed) => board?.nodes[parsed.id])
    .filter((candidate): candidate is CanvasNode => Boolean(candidate && MEDIA_TYPES.has(candidate.type)))
    .slice(0, 4);

  const createLinkedDrawing = () => {
    const drawingId = addNode("drawing", { x: node.x + node.w + 24, y: node.y }, {
      parentId: node.parentId ?? null,
      title: t("nodes.note.linkDrawingTitle"),
    });
    if (!drawingId) return;
    addReference(node.id, refForNode(drawingId));
    openSketch(drawingId);
  };

  const attachFiles = async (files: File[]) => {
    const store = useAppStore.getState();
    store.beginTransaction(t("nodes.note.attachImages"));
    try {
      const mediaIds = await importFiles(
        files,
        { x: node.x + node.w + 24, y: node.y },
        { boardId: node.boardId },
      );
      for (const mediaId of mediaIds) addReference(node.id, refForNode(mediaId));
      store.endTransaction();
      useAppStore.getState().select([node.id]);
      if (mediaIds.length === 0) {
        toast.error(t("nodes.note.noFilesAttached"));
        return;
      }
      toast.success(
        mediaIds.length === 1
          ? t("nodes.note.imageAdded")
          : t("nodes.note.attachmentsAdded", { count: mediaIds.length }),
        { description: t("nodes.note.imageAddedDescription") },
      );
    } catch (error) {
      store.cancelTransaction();
      toast.error(t("nodes.note.attachImageError"), {
        description: error instanceof Error ? error.message : String(error),
      });
    }
  };

  const isFileDrag = (event: React.DragEvent<HTMLDivElement>) =>
    event.dataTransfer.types.includes("Files");

  return (
    <div
      className={cn(
        "node-surface group/note relative flex h-full flex-col overflow-hidden rounded-none border",
        nodeColorClass(node.color),
        dropActive && "ring-2 ring-primary ring-offset-1",
      )}
      data-drop-target="note"
      onDragOver={(event) => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = "copy";
        setDropActive(true);
      }}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        setDropActive(false);
      }}
      onDrop={(event) => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        event.stopPropagation();
        setDropActive(false);
        const files = Array.from(event.dataTransfer.files);
        if (files.length > 0) void attachFiles(files);
      }}
    >
      <div className={cn("scrollbar-thin flex min-h-0 flex-1 flex-col overflow-auto px-3.5 pb-3.5 pt-3.5", editing && "gap-2")}>
        {!editing ? (
          <div
            className={cn(
              "absolute right-2 top-2 z-10 flex items-center gap-1 transition-opacity",
              selected ? "opacity-100" : "opacity-0 focus-within:opacity-100 group-hover/note:opacity-100",
            )}
          >
            {!node.locked ? (
              <button
                type="button"
                data-no-drag
                onPointerDown={stopDrag}
                onClick={() => openNote(node.id)}
                className="grid h-6 w-6 place-items-center rounded-none bg-current/10 opacity-70 transition-opacity hover:opacity-100"
                title={t("nodes.note.openModal")}
                aria-label={t("nodes.note.openModal")}
              >
                <Maximize2 className="h-3 w-3" />
              </button>
            ) : null}
            {selected ? (
              <button
                type="button"
                data-no-drag
                onPointerDown={stopDrag}
                onClick={createLinkedDrawing}
                className="grid h-6 w-6 place-items-center rounded-none bg-current/10 opacity-70 transition-opacity hover:opacity-100"
                title={t("nodes.note.createLinkedDrawingTitle")}
                aria-label={t("nodes.note.createLinkedDrawing")}
              >
                <PenTool className="h-3 w-3" />
              </button>
            ) : null}
          </div>
        ) : null}
        {editing ? (
          <input
            data-no-drag
            value={node.title ?? ""}
            onChange={(event) => updateNode(node.id, { title: event.target.value }, { label: t("nodes.note.edit") })}
            onPointerDown={stopDrag}
            onContextMenu={(event) => event.stopPropagation()}
            placeholder={t("nodes.note.titlePlaceholder")}
            className="node-input shrink-0 border-b border-current/10 pb-1.5 text-[15px] font-semibold placeholder:opacity-40"
          />
        ) : (
          node.title?.trim() && (
            <h3 className="mb-1.5 shrink-0 pr-16 text-[15px] font-semibold leading-snug">
              {stripHtml(node.title)}
            </h3>
          )
        )}

        {editing ? (
          <MarkdownEditor
            value={content}
            onChange={(value) => updateNode(node.id, { content: value }, { label: t("nodes.note.edit") })}
            autoFocus
            compact
            ariaLabel={t("nodes.note.contentAria")}
            fontSize={noteFontSize}
            className="min-h-0 flex-1"
            placeholder={t("nodes.note.editorPlaceholder")}
          />
        ) : (
          <MarkdownView
            source={content}
            style={{ fontSize: noteFontSize }}
            className="text-[13px] leading-relaxed opacity-95"
            emptyPlaceholder={t("nodes.note.emptyPlaceholder")}
          />
        )}

        {!editing && linkedMedia.length > 0 ? (
          <div className="mt-3 grid shrink-0 grid-cols-2 gap-2">
            {linkedMedia.map((media) => (
              <NoteMediaItem key={media.id} media={media} />
            ))}
          </div>
        ) : null}
      </div>

      {dropActive ? (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-none bg-primary/10 ring-2 ring-primary/60">
          <span className="rounded-none bg-popover px-2 py-1 text-[10px] font-semibold shadow">
            {t("nodes.note.dropHint")}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function NoteMediaItem({ media }: { media: CanvasNode }) {
  const t = useT();
  const openDrawing = useAppStore((state) => state.openDrawing);
  const openSketch = useAppStore((state) => state.openSketch);

  if (media.type === "drawing") {
    const native =
      media.drawingEngine === "native" ||
      (Boolean(media.sketch) && media.drawingEngine !== "excalidraw");
    const open = () => (native ? openSketch(media.id) : openDrawing(media.id));
    return (
      <button
        type="button"
        data-no-drag
        onPointerDown={stopDrag}
        onClick={open}
        className="group/link relative h-24 overflow-hidden rounded-none border border-current/15 bg-white/70 text-left dark:bg-black/25"
        title={t("nodes.note.editMediaTitle", {
          title: media.title || t("nodes.note.drawingFallback"),
        })}
      >
        {native && media.sketch && media.sketch.elements.length > 0 ? (
          <span className="block h-full w-full p-1">
            <SketchView sketch={media.sketch} alt={media.title || t("domain.node.drawing")} />
          </span>
        ) : media.scene?.thumbnail ? (
          <img
            src={media.scene.thumbnail}
            alt={media.title || t("domain.node.drawing")}
            className="h-full w-full object-contain p-1"
            draggable={false}
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center gap-1 text-[10px] opacity-60">
            <PenTool className="h-3 w-3" />
            {media.title || t("domain.node.drawing")}
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 bg-black/55 px-1 py-0.5 text-[9px] font-medium text-white opacity-0 transition-opacity group-hover/link:opacity-100">
          {t("nodes.note.editDrawingText")}
        </span>
      </button>
    );
  }

  if (media.type === "image") {
    return <NoteImage media={media} />;
  }

  const Icon = media.type === "video" ? Play : FileText;
  return (
    <button
      type="button"
      data-no-drag
      onPointerDown={stopDrag}
      onClick={() => focusNode(media.id)}
      className="flex h-24 items-center gap-1.5 overflow-hidden rounded-none border border-current/15 bg-white/60 px-2 text-left text-[10px] dark:bg-black/25"
      title={t("nodes.note.selectMedia", {
        name: media.name || media.title || t("nodes.note.attachmentFallback"),
      })}
    >
      <Icon className="h-4 w-4 shrink-0 opacity-60" />
      <span className="min-w-0 flex-1 truncate">
        {media.name || media.title || t("nodes.note.attachmentDefault")}
      </span>
    </button>
  );
}

function NoteImage({ media }: { media: CanvasNode }) {
  const t = useT();
  const attachmentUrl = useAttachmentUrl(media.attachmentId);
  const url = attachmentUrl ?? media.src ?? null;
  const [preview, setPreview] = useState(false);
  const label = media.caption || media.name || media.title || t("domain.node.image");

  return (
    <>
      <button
        type="button"
        data-no-drag
        onPointerDown={stopDrag}
        onClick={() => {
          if (url) setPreview(true);
          else focusNode(media.id);
        }}
        className="group/link relative h-24 overflow-hidden rounded-none border border-current/15 bg-white/70 dark:bg-black/25"
        title={t("nodes.note.zoomImage", { label })}
      >
        {url ? (
          <img src={url} alt={label} className="h-full w-full object-cover" draggable={false} />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[10px] opacity-60">{label}</span>
        )}
        <span className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-1 py-0.5 text-[9px] font-medium text-white opacity-0 transition-opacity group-hover/link:opacity-100">
          {label}
        </span>
      </button>
      {preview && url ? <ImageLightbox src={url} alt={label} onClose={() => setPreview(false)} /> : null}
    </>
  );
}
