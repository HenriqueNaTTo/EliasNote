import type { LucideIcon } from "lucide-react";
import {
  CheckSquare,
  Code2,
  Columns3,
  FileText,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  ListChecks,
  MessageCircle,
  Palette,
  PanelsTopLeft,
  PenTool,
  Square,
  StickyNote,
  Table2,
  Type,
  Video,
} from "lucide-react";
import type { NodeColor, NodeType } from "@/core/domain/types";
import { nodeLabel } from "@/core/domain/constants";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const NODE_ICONS: Record<NodeType, LucideIcon> = {
  note: StickyNote,
  text: Type,
  code: Code2,
  card: Square,
  task: CheckSquare,
  checklist: ListChecks,
  image: ImageIcon,
  video: Video,
  file: FileText,
  link: Globe,
  board: LayoutDashboard,
  column: Columns3,
  panel: PanelsTopLeft,
  drawing: PenTool,
  comment: MessageCircle,
  palette: Palette,
  table: Table2,
};

export function nodeColorClass(color: NodeColor): string {
  return `node-color-${color}`;
}

export function NodeTypeIcon({
  type,
  className,
}: {
  type: NodeType;
  className?: string;
}) {
  const Icon = NODE_ICONS[type] ?? Square;
  return <Icon className={cn("h-3.5 w-3.5", className)} />;
}

export function stopDrag(event: React.SyntheticEvent): void {
  event.stopPropagation();
}

export function priorityDotClass(priority: string | undefined): string {
  switch (priority) {
    case "high":
      return "bg-rose-500";
    case "low":
      return "bg-sky-500";
    default:
      return "bg-amber-500";
  }
}

const KNOWN_NODE_TYPES = new Set<string>(Object.keys(NODE_ICONS));

export function nodeDisplayName(type: NodeType): string {
  return KNOWN_NODE_TYPES.has(type) ? nodeLabel(type) : t("nodes.unknownType");
}
