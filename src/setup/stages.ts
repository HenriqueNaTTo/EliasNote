import { t, type MessageKey } from "@/lib/i18n";
import type { SetupProgress } from "@/setup/api";

/** Etapas reportadas pelo backend Rust durante a cópia e o registro. */

export interface SetupStage {
  id: string;
  labelKey: MessageKey;
}

export const INSTALL_STAGES: SetupStage[] = [
  { id: "prepare", labelKey: "setup.stages.install.prepare" },
  { id: "files", labelKey: "setup.stages.install.files" },
  { id: "shortcuts", labelKey: "setup.stages.install.shortcuts" },
  { id: "registry", labelKey: "setup.stages.install.registry" },
  { id: "finish", labelKey: "setup.stages.install.finish" },
];

export const UNINSTALL_STAGES: SetupStage[] = [
  { id: "shortcuts", labelKey: "setup.stages.uninstall.shortcuts" },
  { id: "registry", labelKey: "setup.stages.uninstall.registry" },
  { id: "files", labelKey: "setup.stages.uninstall.files" },
  { id: "data", labelKey: "setup.stages.uninstall.data" },
  { id: "finish", labelKey: "setup.stages.uninstall.finish" },
];

export const initialProgress = (): SetupProgress => ({
  stage: "",
  percent: 0,
  detail: t("setup.stages.waiting"),
});
