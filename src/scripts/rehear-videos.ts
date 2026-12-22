// Redo knowledge for saved videos that were only seen as still pictures, this time with their sound.
import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { extractKnowledge, type KnowledgeEntry } from "../agents/knowledge.js";
import { mergeHeardKnowledge } from "../agents/knowledge-merge.js";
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

/** Puts the results into the entries as they are NOW: the pipeline may have changed them since the run began. */
export function applyHeard(entries: Entries, heard: Heard): number {
  let applied = 0;
  for (const [id, value] of heard) {
    const existing = entries[id];
    if (!existing || existing.heard) continue;
    entries[id] = { ...existing, ...mergeHeardKnowledge(value, existing), heard: true };
    applied++;
  }
  return applied;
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
    const applied = applyHeard(entries, heard);
    await writeJsonAtomic(CONFIG.STATE.KNOWLEDGE_BASE, entries);
    console.log(`saved ${applied}`);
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
  const backup = CONFIG.STATE.KNOWLEDGE_BASE.replace(/\.json$/, ".before-rehear.json");
  // COPYFILE_EXCL: only the first run makes the backup, so it always holds the state before any redo.
  await fs.copyFile(CONFIG.STATE.KNOWLEDGE_BASE, backup, fs.constants.COPYFILE_EXCL).catch((err) => {
    if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
  });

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
