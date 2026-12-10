import "dotenv/config";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NeuroLink } from "@juspay/neurolink";
import { CONFIG } from "../pipeline/config.js";
import { writeJsonAtomic } from "../pipeline/state.js";
import { ProjectsSchema } from "../schemas/projects.js";
import { assertNotTruncated } from "../utils/generation.js";
import { safeJsonParse } from "../utils/json-repair.js";
import {
  applyCommand,
  assertKillSwitchOff,
  bitbucketScannerFromEnv,
  githubScannerFor,
  readDiff,
  requireAuthorPatterns,
  reviewText,
  runCommand,
  scanRoots,
} from "./cli-registry-lib.js";
import { defaultRunGit } from "./git.js";
import { audit, killSwitchOn, loadPolicy } from "./policy.js";
import { buildRepoProfile } from "./profile.js";
import { refreshRegistry } from "./registry.js";
import { createLocalGitScanner } from "./scanners/local-git.js";

async function refresh(projectsFile: string, diffFile: string): Promise<void> {
  // Inputs first: a missing or bad policy or projects.json fails in seconds, before any scan.
  const policy = loadPolicy(() => fs.readFileSync(CONFIG.PROPOSALS.POLICY_FILE, "utf8"));
  const authorPatterns = requireAuthorPatterns(policy.authorPatterns);
  const current = ProjectsSchema.parse(JSON.parse(fs.readFileSync(projectsFile, "utf8")));
  const policyRoots = Object.values(policy.repos)
    .map((r) => r.source.path)
    .filter((p): p is string => typeof p === "string");
  const roots = scanRoots(os.homedir(), policyRoots);
  const neurolink = new NeuroLink();
  try {
    const diff = await refreshRegistry({
      scanners: [
        createLocalGitScanner({ roots, authorPatterns, runGit: defaultRunGit }),
        githubScannerFor(policy.githubLogins, (args) => runCommand("gh", args)),
        bitbucketScannerFromEnv(process.env),
      ],
      now: () => new Date(),
      ignoreRepos: policy.ignoreRepos,
      log: (line) => console.log(line),
      killSwitch: () => killSwitchOn(),
      loadProjects: () => current,
      buildProfile: (r) =>
        buildRepoProfile(r, {
          runGit: defaultRunGit,
          readFile: async (name) => {
            if (!r.localPath) return null;
            try {
              return await fsp.readFile(path.join(r.localPath, name), "utf8");
            } catch {
              return null;
            }
          },
        }),
      generate: async (prompt) => {
        const response = await neurolink.generate({
          input: { text: prompt },
          provider: "vertex",
          model: CONFIG.BRIEF_MODEL,
          output: { format: "json" },
          disableTools: true,
        });
        assertNotTruncated(response, "registry-entry");
        return safeJsonParse(response.content);
      },
      writeDiff: (d) => writeJsonAtomic(diffFile, d),
    });
    console.log(reviewText(diff));
  } catch (e) {
    await audit({
      at: new Date().toISOString(),
      kind: "registry-refresh-stopped",
      detail: e instanceof Error ? e.message : String(e),
    }).catch(() => undefined);
    throw e;
  } finally {
    await neurolink.shutdown();
  }
}

async function main(): Promise<void> {
  const [cmd, ...rest] = process.argv.slice(2);
  const projectsFile = CONFIG.PROJECTS_CONFIG;
  const diffFile = CONFIG.STATE.REGISTRY_DIFF;
  if (cmd) assertKillSwitchOff(cmd, () => killSwitchOn());
  if (cmd === "review") {
    console.log(reviewText(await readDiff(diffFile)));
  } else if (cmd === "apply") {
    const id = rest[0];
    const i = rest.indexOf("--accept");
    const accept = i >= 0 && rest[i + 1] ? rest[i + 1].split(",").filter(Boolean) : undefined;
    if (!id || id.startsWith("--")) throw new Error("usage: registry:apply -- <id> --accept add:X,retire:Y");
    const res = await applyCommand({
      id,
      accept,
      projectsFile,
      diffFile,
      now: () => new Date(),
      audit: (e) => audit(e),
    });
    console.log(`Applied. Backup: ${res.backup}. ${res.projects.length} projects now.`);
  } else if (cmd === "refresh") {
    await refresh(projectsFile, diffFile);
  } else {
    throw new Error("usage: cli-registry <refresh|review|apply>");
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(e instanceof Error ? e.message : String(e));
    process.exit(1);
  });
}
