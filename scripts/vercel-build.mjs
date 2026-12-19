#!/usr/bin/env node
/**
 * Build dos deploys da Vercel.
 *
 * O repositório tem dois projetos Vercel que compartilham o mesmo `vercel.json`:
 * - site (`eliasnote.nattohen.dev` ou outro domínio): gera a landing em `dist-site`;
 * - app web (`app.eliasnote.nattohen.dev`): gera somente o SPA em `dist-site`.
 *
 * O alvo vem de `ELIASNOTE_DEPLOY_TARGET=app|site` (defina `app` no projeto do
 * app web). Sem a variável, o script detecta pelo domínio de produção do
 * projeto: `app.*` → app web; qualquer outro → site.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function resolveDeployTarget(env = process.env) {
  const explicit = (env.ELIASNOTE_DEPLOY_TARGET ?? "").trim().toLowerCase();
  if (explicit === "app" || explicit === "site") return explicit;
  const productionHost = (env.VERCEL_PROJECT_PRODUCTION_URL ?? "").trim().toLowerCase();
  return productionHost.startsWith("app.") ? "app" : "site";
}

function runNpm(args) {
  const isWindows = process.platform === "win32";
  const result = spawnSync(isWindows ? "npm.cmd" : "npm", args, {
    cwd: root,
    stdio: "inherit",
    shell: isWindows,
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const target = resolveDeployTarget();
  const args =
    target === "app"
      ? ["run", "build:web", "--", "--outDir", "dist-site"]
      : ["run", "build:site"];

  console.log(`[vercel] alvo: ${target} → npm ${args.join(" ")}`);
  runNpm(args);
}
