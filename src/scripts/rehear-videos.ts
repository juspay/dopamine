// Redo knowledge for saved videos that were only seen as still pictures, this time with their sound.
import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { extractKnowledge, type KnowledgeEntry } from "../agents/knowledge.js";
import { describesSameVideo, mergeHeardKnowledge, wordWeights } from "../agents/knowledge-merge.js";
import { CONFIG } from "../pipeline/config.js";
import { acquireLock, releaseLock } from "../pipeline/lock.js";
import { writeJsonAtomic } from "../pipeline/state.js";
import type { Knowledge } from "../schemas/knowledge.js";
import { sleep } from "../utils/rate-limit.js";
import { extractVideoFrames } from "../utils/video.js";

type Entries = Record<string, KnowledgeEntry>;
type Heard = Map<string, Knowledge>;

const SAVE_EVERY = 20;
const LOCK_POLL_MS = 15_000;

/** Videos on disk whose entry was never heard. Entries with an error are the pipeline's to retry. */
export function toRehear(entries: Entries, onDisk: ReadonlySet<string>, max: number): string[] {
  return Object.keys(entries)
    .filter((id) => onDisk.has(id) && !entries[id]?.heard && !entries[id]?.error)
    .slice(0, max);
}

/** Kept forever once present, and just as wrong as the text when an entry was about another video. */
const DERIVED = [
  CONFIG.STATE.LINKS_V2,
  CONFIG.STATE.ANALYSIS,
  CONFIG.STATE.RESEARCH,
  CONFIG.STATE.IMPLEMENTATIONS,
  CONFIG.STATE.VERIFICATIONS,
];

const DERIVED_FIELDS = [
  "verification_status",
  "verification_score",
  "verification_summary",
  "verification_date",
  "actionable_items_count",
  "implementability_score",
];

/**
 * Puts the results into the entries as they are NOW: the pipeline may have changed them since the run began.
 * Returns the ids that changed, and those whose old text was about something else.
 */
export function applyHeard(entries: Entries, heard: Heard): { applied: string[]; replaced: string[] } {
  const applied: string[] = [];
  const replaced: string[] = [];
  const weight = wordWeights(Object.values(entries));
  for (const [id, value] of heard) {
    const existing = entries[id];
    if (!existing || existing.heard) continue;
    const merged = mergeHeardKnowledge(value, existing, weight);
    const kept = { ...existing } as KnowledgeEntry & Record<string, unknown>;
    if (merged === value && !describesSameVideo(value, existing, weight)) {
      for (const f of DERIVED_FIELDS) delete kept[f];
      replaced.push(id);
    }
    entries[id] = { ...kept, ...merged, heard: true };
    applied.push(id);
  }
  return { applied, replaced };
}

const backupPath = (file: string): string => file.replace(/\.json$/, ".before-rehear.json");

/** Only the first run makes the backup, so it always holds the state before any redo. */
async function backUpOnce(file: string): Promise<void> {
  await fs.copyFile(file, backupPath(file), fs.constants.COPYFILE_EXCL).catch((err) => {
    if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
  });
}

/** Removes the ids from every file, so the next pipeline run builds their results again. */
export async function forget(files: string[], ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  for (const file of files) {
    const raw = await fs.readFile(file, "utf8").catch((err) => {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw err;
    });
    if (raw === null) continue;
    const state = JSON.parse(raw) as Record<string, unknown>;
    const present = ids.filter((id) => id in state);
    if (present.length === 0) continue;
    await backUpOnce(file);
    for (const id of present) delete state[id];
    await writeJsonAtomic(file, state);
  }
}

/** Reads strictly: a file that cannot be read must stop the run, not be replaced by an empty one. */
async function readEntries(): Promise<Entries> {
  return JSON.parse(await fs.readFile(CONFIG.STATE.KNOWLEDGE_BASE, "utf8")) as Entries;
}

async function save(heard: Heard): Promise<void> {
  if (heard.size === 0) return;
  const lock = path.resolve(".locks", "pipeline");
  await fs.mkdir(path.dirname(lock), { recursive: true });
  while (!acquireLock(lock)) await sleep(LOCK_POLL_MS);
  try {
    const entries = await readEntries();
    const { applied, replaced } = applyHeard(entries, heard);
    // Before the entries: a crash in between then costs a rebuild, not wrong results that stay.
    await forget(DERIVED, replaced);
    await writeJsonAtomic(CONFIG.STATE.KNOWLEDGE_BASE, entries);
    console.log(`saved ${applied.length}, ${replaced.length} of them were about something else`);
    heard.clear();
  } finally {
    releaseLock(lock);
  }
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: { max: { type: "string", default: "50" }, concurrency: { type: "string", default: "4" } },
  });
  const max = Number(values.max);
  const workers = Number(values.concurrency);
  if (!Number.isInteger(max) || max < 1) throw new Error("--max must be a whole number above 0");
  if (!Number.isInteger(workers) || workers < 1 || workers > 8) throw new Error("--concurrency must be 1 to 8");

  const entries = await readEntries();
  const onDisk = new Set(await fs.readdir(CONFIG.VIDEOS_DIR));
  const ids = toRehear(entries, onDisk, max);
  const left = toRehear(entries, onDisk, Number.POSITIVE_INFINITY).length;
  console.log(`${left} videos were never heard; doing ${ids.length} now`);
  await backUpOnce(CONFIG.STATE.KNOWLEDGE_BASE);

  const heard: Heard = new Map();
  let saving = Promise.resolve();
  let done = 0;
  let failed = 0;
  let stop: unknown = null;
  const queue = [...ids];
  const worker = async (): Promise<void> => {
    for (let id = queue.shift(); id !== undefined && stop === null; id = queue.shift()) {
      const videoPath = path.join(CONFIG.VIDEOS_DIR, id);
      try {
        const frames = await extractVideoFrames(videoPath, 10);
        const r = await extractKnowledge(
          { videoPath, thumbnailPath: null, transcriptText: null },
          frames.length > 0 ? frames : null,
        );
        if (r.success && r.heard) heard.set(id, r.value);
        else {
          failed++;
          console.warn(`${id}: not heard (${r.success ? "the model only got pictures" : r.error.slice(0, 120)})`);
        }
      } catch (err) {
        stop = err;
        return;
      }
      done++;
      if (done % 10 === 0) console.log(`${done}/${ids.length}, ${failed} failed`);
      if (heard.size >= SAVE_EVERY) {
        const batch = new Map(heard);
        heard.clear();
        saving = saving.then(() => save(batch));
        await saving;
      }
    }
  };
  await Promise.all(Array.from({ length: workers }, worker));
  await saving;
  await save(heard);
  console.log(`finished: ${done - failed} heard, ${failed} failed, ${left - done + failed} left`);
  if (stop !== null) throw stop;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(
    () => process.exit(0),
    (err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    },
  );
}
