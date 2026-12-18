import { Archive, Blocks, FolderTree, LayoutGrid, ListTodo, Palette, PenTool, Presentation, Search } from "lucide-react";
import { ShowcaseShell, type ShowcaseShellTab } from "@/landing/components/ShowcaseShell";
import {
  BackupPanel,
  ExcalidrawPanel,
  MergeScenesPanel,
  ModelsPanel,
  NativeDrawingPanel,
  ObsidianImportPanel,
  PresentationPanel,
  SearchPanel,
  TaskPanel,
} from "@/landing/components/ShowcasePanels";
import { useContent } from "@/landing/i18n/LocaleContext";

type DrawingTab = "excalidraw" | "native" | "merge";
type OrganizeTab = "search" | "tasks" | "present";
type DataTab = "models" | "import" | "backup";

/** Vitrine 1: Excalidraw embutido, desenho nativo e mesclagem de cenas. */
export function DrawingShowcase() {
  const c = useContent().home.showcases.drawing;
  const tabs: ShowcaseShellTab<DrawingTab>[] = [
    { id: "excalidraw", ...c.tabs.excalidraw, icon: PenTool },
    { id: "native", ...c.tabs.native, icon: Palette },
    { id: "merge", ...c.tabs.merge, icon: Blocks },
  ];

  return (
    <ShowcaseShell<DrawingTab>
      content={c}
      tabs={tabs}
      initialTab="excalidraw"
      panel={(tab) => {
        if (tab === "native") return <NativeDrawingPanel content={c.native} />;
        if (tab === "merge") return <MergeScenesPanel content={c.merge} />;
        return <ExcalidrawPanel content={c.excalidraw} />;
      }}
    />
  );
}

/** Vitrine 2: busca global, painel de tarefas e modo apresentação. */
export function OrganizeShowcase() {
  const c = useContent().home.showcases.organize;
  const tabs: ShowcaseShellTab<OrganizeTab>[] = [
    { id: "search", ...c.tabs.search, icon: Search },
    { id: "tasks", ...c.tabs.tasks, icon: ListTodo },
    { id: "present", ...c.tabs.present, icon: Presentation },
  ];

  return (
    <ShowcaseShell<OrganizeTab>
      content={c}
      tabs={tabs}
      initialTab="search"
      tone="muted"
      flip
      panel={(tab) => {
        if (tab === "tasks") return <TaskPanel content={c.tasks} />;
        if (tab === "present") return <PresentationPanel content={c.present} />;
        return <SearchPanel content={c.search} />;
      }}
    />
  );
}

/** Vitrine 3: modelos prontos, importação do Obsidian e backups/exportação. */
export function DataShowcase() {
  const c = useContent().home.showcases.data;
  const tabs: ShowcaseShellTab<DataTab>[] = [
    { id: "models", ...c.tabs.models, icon: LayoutGrid },
    { id: "import", ...c.tabs.import, icon: FolderTree },
    { id: "backup", ...c.tabs.backup, icon: Archive },
  ];

  return (
    <ShowcaseShell<DataTab>
      content={c}
      tabs={tabs}
      initialTab="models"
      panel={(tab) => {
        if (tab === "import") return <ObsidianImportPanel content={c.obsidian} />;
        if (tab === "backup") return <BackupPanel content={c.backup} />;
        return <ModelsPanel content={c.models} />;
      }}
    />
  );
}
