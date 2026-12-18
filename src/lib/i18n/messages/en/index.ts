import { app } from "./app";
import { common } from "./common";
import { domain } from "./domain";
import { hotkeys } from "./hotkeys";
import { settings } from "./settings";
import { shell } from "./shell";
import { presentation } from "./presentation";
import { canvas } from "./canvas";
import { inspector } from "./inspector";
import { nodes } from "./nodes";
import { drawing } from "./drawing";
import { update } from "./update";
import { templates } from "./templates";
import { tasks } from "./tasks";
import { search } from "./search";
import { backups } from "./backups";
import { exporting } from "./exporting";
import { importing } from "./importing";
import { core } from "./core";
import { seed } from "./seed";
import { setup } from "./setup";

export const en = {
  ...app,
  ...common,
  ...domain,
  ...hotkeys,
  ...settings,
  ...shell,
  ...presentation,
  ...canvas,
  ...inspector,
  ...nodes,
  ...drawing,
  ...update,
  ...templates,
  ...tasks,
  ...search,
  ...backups,
  ...exporting,
  ...importing,
  ...core,
  ...seed,
  ...setup,
};
