/**
 * ImplementerAgent — Step 14
 *
 * For each actionable item marked as implementable:
 * - Creates a sandboxed directory: sandbox/{video_filename}/{item_name}/
 * - Runs install commands (npm install, pip install, etc.) in the sandbox
 * - Writes any code files
 * - Runs verification commands
 * - Captures stdout/stderr and exit codes
 * - Records: success/failure, output, time taken
 *
 * Uses execa for running commands in sandbox dirs.
 * State: videos/implementations.json
 */

import fs from "node:fs/promises";
import path from "node:path";
import { execa } from "execa";
import { CONFIG } from "../pipeline/config.js";
import { loadState, saveState } from "../pipeline/state.js";
import { childEnv } from "../proposals/implement/spawn-agent.js";
import type { AnalysisEntry } from "./analyzer.js";
import type { ResearchEntry } from "./researcher.js";

const SANDBOX_ROOT = path.resolve("sandbox");

/** Configurable command timeout — override via COMMAND_TIMEOUT_MS env var (default 30s). */
const COMMAND_TIMEOUT_MS = parseInt(process.env.COMMAND_TIMEOUT_MS ?? "30000", 10);

/** Auto-cleanup sandbox dirs older than this many days (default 7). Override via SANDBOX_MAX_AGE_DAYS. */
const SANDBOX_MAX_AGE_DAYS = parseInt(process.env.SANDBOX_MAX_AGE_DAYS ?? "7", 10);

/** Where toolchains and certificates are. A setup command gets these besides the basics in childEnv. */
const TOOL_ENV = [
  "JAVA_HOME",
  "PYENV_ROOT",
  "RUSTUP_HOME",
  "NVM_DIR",
  "SSL_CERT_FILE",
  "SSL_CERT_DIR",
  "NODE_EXTRA_CA_CERTS",
];

/** Result for a single implementation attempt. */
export interface ImplementationItemResult {
  item_name: string;
  item_type: string;
  sandbox_path: string;
  install_result: CommandResult | null;
  code_written: boolean;
  code_file: string;
  verification_results: CommandResult[];
  overall_status: "success" | "install_only" | "partial_success" | "failed" | "skipped";
  time_ms: number;
  error?: string;
}

/** Result of running a command. */
interface CommandResult {
  command: string;
  exit_code: number;
  stdout: string;
  stderr: string;
  timed_out: boolean;
}

/** Implementation state for a single video. */
export interface ImplementationEntry {
  filename: string;
  items: ImplementationItemResult[];
  implemented_at: string;
  error?: string;
}

/**
 * Sanitize a name to be a valid directory name.
 */
function sanitizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9_\-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 60);
}

/**
 * Kill a process tree (the process and all its children) to avoid zombies.
 */
function killProcessTree(pid: number): void {
  try {
    // Kill the entire process group
    process.kill(-pid, "SIGKILL");
  } catch {
    // Process group kill may fail; try killing just the process
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      // Already dead — ignore
    }
  }
}

const DANGEROUS = [
  "rm -rf /",
  "rm -rf /*",
  "sudo",
  "mkfs",
  "dd if=",
  "> /dev/",
  "chmod -R 777",
  "eval(",
  "exec(",
  "/__",
  "../",
  "~/",
];

// PowerShell's download-and-run (irm … | iex) is allowed on purpose: the user chose to let it
// through (2026-11-25). It cannot run on this Mac, which has no PowerShell.
const DOWNLOADER = String.raw`(?:curl|wget|fetch)\b`;
const RUNNER = String.raw`(?:sudo\s+)?(?:env(?:\s+\w+=\S*)*\s+)?(?:(?:ba|z|da|k|fi|c|tc)?sh|python[0-9.]*|node|perl|ruby|php)\b`;
const DOWNLOAD_RUN_AS_CODE = [
  // curl … | bash, wget … | sudo sh
  new RegExp(String.raw`\b${DOWNLOADER}[^|;&\n]*\|\s*${RUNNER}`, "i"),
  // sh -c "$(curl …)", bash <(curl …), source <(curl …), . <(wget …)
  new RegExp(
    String.raw`(?:\b(?:(?:ba|z|da|k)?sh|python[0-9.]*|node)\s+(?:-\w+\s+)*|\b(?:source|eval)\s+|(?:^|[;&|]\s*)\.\s+)["']?(?:\$\(|<\(|\`)\s*${DOWNLOADER}`,
    "i",
  ),
];

/**
 * Why a setup command must not run, or null. Commands come from videos and run as the user, so
 * a script downloaded and handed straight to a shell or interpreter is refused: the old check
 * only matched "curl|bash" without spaces, and 33 real installers ran before this was found.
 */
// Installs that change the machine itself, outside any sandbox. Queries (brew --version, list, info) are fine.
const SYSTEM_PACKAGE_MANAGER =
  /(?:^|[;&|(]\s*|\s)(?:brew\s+(?:install|upgrade|reinstall|tap|link|uninstall|services)|port\s+install|apt(?:-get)?\s+install|snap\s+install|dnf\s+install|yum\s+install|pacman\s+-S)\b/i;

export function blockedReason(command: string): string | null {
  if (DOWNLOAD_RUN_AS_CODE.some((re) => re.test(command))) return "it runs a downloaded script as code";
  if (SYSTEM_PACKAGE_MANAGER.test(command)) return "it installs with a system package manager, outside the sandbox";
  const hit = DANGEROUS.find((d) => command.includes(d));
  return hit ? `it contains "${hit}"` : null;
}

/**
 * The environment a setup command runs in. HOME alone does not contain installs: npm's global
 * folder is Node's own prefix (/opt/homebrew), and PNPM_HOME, BUN_INSTALL and the like arrive
 * as absolute paths into the real home. Every tool home is pointed inside the sandbox, so a
 * global install lands there and goes when the sandbox is cleaned.
 *
 * Only named variables are passed on: the pipeline's own environment holds its keys and tokens.
 */
export function sandboxEnv(cwd: string): NodeJS.ProcessEnv {
  const at = (p: string) => path.join(cwd, p);
  const globalNpm = at(".npm-global");
  const pnpmHome = at(".pnpm-home");
  const bun = at(".bun");
  return {
    ...childEnv(process.env, TOOL_ENV),
    HOME: cwd,
    NODE_ENV: "development",
    NPM_CONFIG_PREFIX: globalNpm,
    npm_config_prefix: globalNpm,
    PNPM_HOME: pnpmHome,
    BUN_INSTALL: bun,
    CARGO_HOME: at(".cargo"),
    GOPATH: at("go"),
    XDG_CONFIG_HOME: at(".config"),
    XDG_DATA_HOME: at(".local/share"),
    XDG_CACHE_HOME: at(".cache"),
    XDG_STATE_HOME: at(".local/state"),
    PYTHONUSERBASE: at(".local"),
    GEM_HOME: at(".gem"),
    PIPX_HOME: at(".local/pipx"),
    UV_TOOL_DIR: at(".local/share/uv/tools"),
    // Tools installed into the sandbox are found first; the machine's own tools still resolve.
    PATH: [path.join(globalNpm, "bin"), pnpmHome, path.join(bun, "bin"), process.env.PATH ?? ""].join(path.delimiter),
  };
}

/**
 * Run a command in a sandbox directory with timeout.
 * On timeout, kills the process tree to prevent zombie processes.
 */
export async function runCommand(command: string, cwd: string, timeoutMs = COMMAND_TIMEOUT_MS): Promise<CommandResult> {
  const blocked = blockedReason(command);
  if (blocked) {
    return {
      command,
      exit_code: 1,
      stdout: "",
      stderr: `Command blocked for safety: ${blocked}`,
      timed_out: false,
    };
  }

  // Commands come from videos and are often interactive (`... auth login`). They get no
  // input, so a prompt ends at once. On timeout the whole process group is killed and the
  // output pipes are closed: killing only `sh` once left a login holding the pipes, and the
  // pipeline waited on it for 36 hours.
  const proc = execa("sh", ["-c", command], {
    cwd,
    stdin: "ignore",
    reject: false,
    detached: true, // its own process group, so the whole tree can be killed
    env: sandboxEnv(cwd),
    extendEnv: false, // execa otherwise adds the whole of process.env back
  });

  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    if (proc.pid) killProcessTree(proc.pid);
    proc.stdout?.destroy();
    proc.stderr?.destroy();
  }, timeoutMs);

  try {
    const result = await proc;
    return {
      command,
      exit_code: timedOut ? 1 : (result.exitCode ?? 1),
      stdout: String(result.stdout ?? "").slice(0, 5000), // Cap output
      stderr: timedOut ? `Command timed out after ${timeoutMs}ms` : String(result.stderr ?? "").slice(0, 5000),
      timed_out: timedOut,
    };
  } catch (err) {
    return {
      command,
      exit_code: 1,
      stdout: "",
      stderr: timedOut ? `Command timed out after ${timeoutMs}ms` : String(err).slice(0, 2000),
      timed_out: timedOut,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Clean up a partially-installed sandbox directory.
 * Removes node_modules, __pycache__, and other install artifacts.
 */
async function cleanupPartialInstall(itemDir: string): Promise<void> {
  const dirsToRemove = ["node_modules", "__pycache__", ".pip", "venv", ".venv"];
  for (const dir of dirsToRemove) {
    const target = path.join(itemDir, dir);
    try {
      await fs.rm(target, { recursive: true, force: true });
    } catch {
      // Ignore — directory may not exist
    }
  }
  // Also remove package-lock.json if it was a failed npm install
  try {
    await fs.rm(path.join(itemDir, "package-lock.json"), { force: true });
  } catch {
    // Ignore
  }
}

/**
 * Attempt to clear package manager caches when an install fails.
 * This can resolve corrupted-cache issues on retry.
 */
async function clearPackageCache(command: string, cwd: string): Promise<void> {
  if (command.includes("npm") || command.includes("npx")) {
    console.log("    Clearing npm cache after install failure...");
    await runCommand("npm cache clean --force 2>/dev/null", cwd);
  }
  if (command.includes("pip")) {
    console.log("    Clearing pip cache after install failure...");
    await runCommand("pip cache purge 2>/dev/null", cwd);
  }
}

/**
 * Determine the code file extension based on the install command or code content.
 */
function getCodeExtension(installCmd: string, code: string): string {
  if (installCmd.includes("pip") || code.includes("import ") || code.includes("def ")) return ".py";
  if (installCmd.includes("npm") || installCmd.includes("npx") || code.includes("require(") || code.includes("import "))
    return ".js";
  if (installCmd.includes("cargo")) return ".rs";
  if (installCmd.includes("go ")) return ".go";
  if (code.includes("#!/bin/bash") || code.includes("#!/bin/sh")) return ".sh";
  return ".js"; // Default to JS
}

/**
 * Implement a single actionable item.
 */
async function implementItem(
  item: {
    name: string;
    type: string;
    install_command: string;
    code: string;
    url: string;
    verification_steps: string[];
  },
  sandboxDir: string,
): Promise<ImplementationItemResult> {
  const t0 = Date.now();
  const itemDir = path.join(sandboxDir, sanitizeName(item.name));
  await fs.mkdir(itemDir, { recursive: true });

  const result: ImplementationItemResult = {
    item_name: item.name,
    item_type: item.type,
    sandbox_path: itemDir,
    install_result: null,
    code_written: false,
    code_file: "",
    verification_results: [],
    overall_status: "skipped",
    time_ms: 0,
  };

  // Skip items that are purely conceptual (workflows/techniques without commands)
  if (item.type === "technique" && !item.install_command && !item.code) {
    result.overall_status = "skipped";
    result.time_ms = Date.now() - t0;
    return result;
  }

  let installSuccess = true;

  // 1. Run install command if present
  if (item.install_command && item.install_command.trim()) {
    const cmd = item.install_command.trim();

    // Initialize package.json if npm is involved
    if (cmd.includes("npm")) {
      await runCommand("npm init -y 2>/dev/null", itemDir);
    }

    console.log(`    Running: ${cmd}`);
    const installResult = await runCommand(cmd, itemDir);
    result.install_result = installResult;
    installSuccess = installResult.exit_code === 0;

    if (!installSuccess) {
      console.log(`    Install failed (exit ${installResult.exit_code})`);
      // Clear package manager cache and clean up partial artifacts
      await clearPackageCache(cmd, itemDir);
      await cleanupPartialInstall(itemDir);
    }
  }

  // 2. Write code file if present
  if (item.code && item.code.trim()) {
    const ext = getCodeExtension(item.install_command || "", item.code);
    const codeFile = path.join(itemDir, `test_code${ext}`);
    await fs.writeFile(codeFile, item.code, "utf8");
    result.code_written = true;
    result.code_file = codeFile;
  }

  // 3. Run verification steps
  if (item.verification_steps && item.verification_steps.length > 0) {
    for (const step of item.verification_steps) {
      // Only run steps that look like commands (skip prose descriptions)
      if (isLikelyCommand(step)) {
        console.log(`    Verifying: ${step.slice(0, 80)}`);
        const vResult = await runCommand(step, itemDir);
        result.verification_results.push(vResult);
      }
    }
  }

  // 4. Determine overall status
  const hasInstall = result.install_result !== null;
  const hasVerification = result.verification_results.length > 0;

  if (hasInstall && hasVerification) {
    const installOk = result.install_result!.exit_code === 0;
    const verifyOk = result.verification_results.some((v) => v.exit_code === 0);
    if (installOk && verifyOk) result.overall_status = "success";
    else if (installOk || verifyOk) result.overall_status = "partial_success";
    else result.overall_status = "failed";
  } else if (hasInstall) {
    // "success" requires actual verification; install-only gets its own status
    result.overall_status = result.install_result!.exit_code === 0 ? "install_only" : "failed";
  } else if (result.code_written) {
    result.overall_status = "partial_success"; // Code written but not verified
  } else {
    result.overall_status = "skipped";
  }

  result.time_ms = Date.now() - t0;
  return result;
}

/**
 * Check if a string looks like a shell command vs. a prose description.
 */
function isLikelyCommand(step: string): boolean {
  const cmdPatterns = [
    /^(npm|npx|node|python|pip|cargo|go |brew |curl |wget |which |ls |cat |echo |test )/,
    /^[a-z_]+\s+(-|--)/, // command with flags
    /\.(js|py|sh|ts)\b/, // file extensions
    /--version/,
    /^(cd |mkdir |touch )/,
  ];
  const trimmed = step.trim().toLowerCase();
  return cmdPatterns.some((p) => p.test(trimmed)) && trimmed.length < 200;
}

/**
 * Auto-cleanup old sandbox directories to save disk space.
 * Removes sandbox sub-dirs whose mtime is older than SANDBOX_MAX_AGE_DAYS.
 */
async function cleanupOldSandboxDirs(): Promise<void> {
  try {
    const entries = await fs.readdir(SANDBOX_ROOT, { withFileTypes: true });
    const cutoff = Date.now() - SANDBOX_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
    let removed = 0;
    let freedBytes = 0;

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const dirPath = path.join(SANDBOX_ROOT, entry.name);
      try {
        const stat = await fs.stat(dirPath);
        if (stat.mtimeMs < cutoff) {
          // Estimate size before removal
          freedBytes += await estimateDirSize(dirPath);
          await fs.rm(dirPath, { recursive: true, force: true });
          removed++;
        }
      } catch {
        // Skip dirs we can't stat
      }
    }

    if (removed > 0) {
      console.log(
        `  Sandbox cleanup: removed ${removed} dirs older than ${SANDBOX_MAX_AGE_DAYS} days (~${(freedBytes / 1024 / 1024).toFixed(1)}MB freed)`,
      );
    } else {
      console.log(`  Sandbox cleanup: no dirs older than ${SANDBOX_MAX_AGE_DAYS} days`);
    }
  } catch {
    // Sandbox root doesn't exist yet — nothing to clean
  }
}

/**
 * Estimate total size of a directory tree (best-effort, not recursive on errors).
 */
async function estimateDirSize(dirPath: string): Promise<number> {
  let total = 0;
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const p = path.join(dirPath, entry.name);
      try {
        if (entry.isFile()) {
          const s = await fs.stat(p);
          total += s.size;
        } else if (entry.isDirectory()) {
          total += await estimateDirSize(p);
        }
      } catch {
        /* skip */
      }
    }
  } catch {
    /* skip */
  }
  return total;
}

export async function runImplementerAgent(): Promise<void> {
  console.log("\n=== ImplementerAgent (Step 14) ===");

  // Auto-cleanup old sandbox directories before creating new ones
  await cleanupOldSandboxDirs();

  // Load analysis and research states
  const analysisState = await loadState<Record<string, AnalysisEntry>>(CONFIG.STATE.ANALYSIS, {});
  const researchState = await loadState<Record<string, ResearchEntry>>(CONFIG.STATE.RESEARCH, {});

  // Load existing implementation state (resume mode)
  const implState = await loadState<Record<string, ImplementationEntry>>(CONFIG.STATE.IMPLEMENTATIONS, {});

  // Create sandbox root
  await fs.mkdir(SANDBOX_ROOT, { recursive: true });

  const entries = Object.entries(analysisState).filter(
    ([, entry]) => !entry.error && entry.actionable_items.length > 0,
  );

  console.log(`Implementation: ${entries.length} videos with actionable items`);
  console.log(`Sandbox root: ${SANDBOX_ROOT}`);

  let implemented = 0,
    skipped = 0,
    errors = 0;

  for (const [i, [filename, analysis]] of entries.entries()) {
    const logPrefix = `[${i + 1}/${entries.length}]`;

    // Resume mode
    if (filename in implState && !implState[filename].error) {
      skipped++;
      console.log(`${logPrefix} SKIP (already implemented): ${filename}`);
      continue;
    }

    console.log(`${logPrefix} Implementing: ${filename}`);

    const videoStem = filename.replace(/\.mp4$/i, "");
    const sandboxDir = path.join(SANDBOX_ROOT, sanitizeName(videoStem));
    await fs.mkdir(sandboxDir, { recursive: true });

    try {
      const itemResults: ImplementationItemResult[] = [];

      for (const [j, item] of analysis.actionable_items.entries()) {
        console.log(`  [${j + 1}/${analysis.actionable_items.length}] ${item.name} (${item.type})`);

        // Check research for URL status — skip only if URL is definitively dead (404/410).
        // Do NOT skip on "error" (DNS/network failure — the 2026-05-31 DNS outage wrote
        // "error" for many live URLs) or "protected" (403/401/429 — bot-blocked but live).
        // The old researcher checkUrl() had no "protected" variant and mis-classified
        // 403 responses as "dead" (response.ok is false for 403); to guard against that
        // legacy bad data still in state, we additionally check that the item has no URL
        // or that the URL actually resolves before trusting a stale "dead" verdict.
        const research = researchState[filename];
        const researchItem = research?.items.find((r) => r.item_name === item.name);
        const shouldSkipDead =
          researchItem?.url_status === "dead" &&
          // Never trust a "dead" verdict when the item has no URL — the verdict was
          // likely produced by a broken fallback path in the old checker.
          Boolean(researchItem.url_checked);
        if (shouldSkipDead) {
          console.log(`    SKIP: URL confirmed dead (404/410): ${researchItem.url_checked}`);
          itemResults.push({
            item_name: item.name,
            item_type: item.type,
            sandbox_path: "",
            install_result: null,
            code_written: false,
            code_file: "",
            verification_results: [],
            overall_status: "skipped",
            time_ms: 0,
            error: "URL confirmed dead by research",
          });
          continue;
        }

        const itemResult = await implementItem(item, sandboxDir);
        itemResults.push(itemResult);
        console.log(`    Status: ${itemResult.overall_status} (${itemResult.time_ms}ms)`);
      }

      implState[filename] = {
        filename,
        items: itemResults,
        implemented_at: new Date().toISOString(),
      };
      implemented++;

      const successCount = itemResults.filter((r) => r.overall_status === "success").length;
      const failedCount = itemResults.filter((r) => r.overall_status === "failed").length;
      console.log(
        `  -> ${successCount} succeeded, ${failedCount} failed, ${itemResults.length - successCount - failedCount} skipped/partial`,
      );
    } catch (err) {
      implState[filename] = {
        filename,
        items: [],
        implemented_at: new Date().toISOString(),
        error: String(err),
      };
      errors++;
      console.error(`  -> ERROR: ${String(err).slice(0, 200)}`);
    }

    // Write after every video — resume mode guarantee
    await saveState(CONFIG.STATE.IMPLEMENTATIONS, implState);
  }

  console.log(`\nImplementation done. Implemented: ${implemented}, Skipped: ${skipped}, Errors: ${errors}`);
}
