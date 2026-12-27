// Merges every Instagram video saved under a rounded id into its exact id. Deletes nothing: second files move aside.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { acquireLock, releaseLock } from "../pipeline/lock.js";
import { roundedPk } from "../utils/instagram-id.js";

type Json = Record<string, unknown>;
type Files = Record<string, unknown>;
type Move = { from: string; to: string };
type Metadata = { pk: string; code?: string; username?: string | null; accounts?: string[] };

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
/** X ids look alike but were never rounded. */
const IG_ID = /^(?!x_\d+$)(.*)_(\d{16,})$/s;
const ASIDE = "duplicates-2026-12";
const LOCKS = ["pipeline", "proposals", "piggyback", "xharvest"];

/** Everything else (catalog, search index, dashboard) is rebuilt from these on each run. */
const FILES = [
  "knowledge_base",
  "links_v2",
  "analysis",
  "research",
  "implementations",
  "verifications",
  "classifications",
  "triage",
  "video_properties",
  "metadata",
  "metadata.incoming",
  "project_mappings",
  "project_briefs",
  "digest_state",
  "proposal_ledger",
  "proposal_archive",
  "labels",
  "ideas_state",
];

const bare = (id: string): string => id.replace(/\.(mp4|jpg)$/, "");
const extension = (id: string): string => id.slice(bare(id).length);
const size = (v: unknown): number => (Array.isArray(v) ? v.length : 0);
const textLength = (v: unknown): number => (typeof v === "string" ? v.trim().length : 0);

/** Instagram's short code is the exact id in base 64. A private post adds a suffix after 11 characters. */
export function pkFromCode(code: string): string {
  let n = 0n;
  for (const ch of code.slice(0, 11)) {
    const digit = ALPHABET.indexOf(ch);
    if (digit < 0) throw new Error(`not a short code: ${code}`);
    n = n * 64n + BigInt(digit);
  }
  return n.toString();
}

/** Every exact id we know of, by its rounded form: from the posts' short codes and from exact copies in `ids`. */
function exactByRounded(metadata: Metadata[], ids: ReadonlySet<string>): Map<string, Set<string>> {
  const known = new Map<string, Set<string>>();
  const add = (user: string, pk: string): void => {
    const rounded = `${user}_${roundedPk(pk)}`;
    known.set(rounded, (known.get(rounded) ?? new Set()).add(`${user}_${pk}`));
  };
  for (const m of metadata) {
    if (!m.code || !m.username) continue;
    const pk = pkFromCode(m.code);
    if (roundedPk(pk) !== roundedPk(String(m.pk))) throw new Error(`code and id disagree: ${m.pk}`);
    add(m.username, pk);
  }
  for (const id of ids) {
    const m = IG_ID.exec(id);
    if (m && roundedPk(m[2]) !== m[2]) add(m[1], m[2]);
  }
  return known;
}

/** Rounded id to exact id, both without extension. `unproven` ids look rounded, but nothing shows the exact one. */
export function idMap(metadata: Metadata[], ids: Iterable<string>): { map: Map<string, string>; unproven: string[] } {
  const all = new Set([...ids].map(bare));
  const known = exactByRounded(metadata, all);
  const map = new Map<string, string>();
  const unproven: string[] = [];
  for (const id of all) {
    const m = IG_ID.exec(id);
    if (!m || roundedPk(m[2]) !== m[2]) continue;
    const exact = known.get(id) ?? new Set();
    if (exact.size > 1) throw new Error(`more than one video could be ${id}: ${[...exact].join(", ")}`);
    const [only] = exact;
    if (only === undefined) unproven.push(id);
    else if (only !== id) map.set(id, only);
  }
  return { map, unproven };
}

/** The exact copy leads; each text and list is the fuller of the two. */
export function mergeEntries(exact: Json, second: Json): Json {
  const out: Json = { ...second, ...exact };
  for (const f of ["transcript", "visual_description"]) {
    if (textLength(second[f]) > textLength(exact[f])) out[f] = second[f];
  }
  for (const f of ["key_takeaways", "links_and_resources", "topics"]) {
    if (size(second[f]) > size(exact[f])) out[f] = second[f];
  }
  if (!(exact.low_content && second.low_content)) delete out.low_content;
  return out;
}

const VERDICT_RANK: Record<string, number> = { propose: 3, "already-have": 2, "not-fit": 2, "need-info": 1 };

/** A proposal beats a refusal, a firm answer beats "need-info", and between equals the later one counts. */
export function pickAnswer(a: Json, b: Json): Json {
  const d = (VERDICT_RANK[String(b.verdict)] ?? 0) - (VERDICT_RANK[String(a.verdict)] ?? 0);
  return d > 0 || (d === 0 && String(b.answeredAt) > String(a.answeredAt)) ? b : a;
}

type Pick = (exact: Json, second: Json) => unknown;
const keepExact: Pick = (exact) => exact;

export function mergeFiles(files: Files, map: Map<string, string>): Files {
  const to = (id: string): string => (map.get(bare(id)) ?? bare(id)) + extension(id);
  const pairKey = (key: string): string => {
    const at = key.indexOf("::");
    return at < 0 ? key : to(key.slice(0, at)) + key.slice(at);
  };
  const byId = (value: unknown, pick: Pick = keepExact, rename = to): Json => {
    const out: Json = {};
    const entries = Object.entries(value as Json);
    // Exact ids first, so they lead whatever the order in the file.
    for (const [key, v] of [...entries.filter(([k]) => rename(k) === k), ...entries.filter(([k]) => rename(k) !== k)]) {
      const id = rename(key);
      out[id] = Object.hasOwn(out, id) ? pick(out[id] as Json, v as Json) : v;
      const entry = out[id] as Json | null;
      if (typeof entry?.filename === "string") out[id] = { ...entry, filename: to(entry.filename) };
    }
    return out;
  };
  const deepLists = (v: unknown): unknown => {
    if (Array.isArray(v)) {
      return v.every((x) => typeof x === "string") ? [...new Set(v.map((x) => to(x as string)))] : v.map(deepLists);
    }
    if (v === null || typeof v !== "object") return v;
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepLists(x)]));
  };
  const posts = (v: unknown): Metadata[] => {
    const byPk = new Map<string, Metadata>();
    for (const e of v as Metadata[]) {
      const pk = e.code ? pkFromCode(e.code) : e.pk;
      const seen = byPk.get(pk);
      const accounts = [...new Set([...(seen?.accounts ?? []), ...(e.accounts ?? [])])];
      byPk.set(pk, { ...(seen ?? e), pk, ...(accounts.length > 0 ? { accounts } : {}) });
    }
    return [...byPk.values()];
  };
  const special: Record<string, (v: unknown) => unknown> = {
    knowledge_base: (v) => byId(v, mergeEntries),
    metadata: posts,
    "metadata.incoming": posts,
    classifications: (v) =>
      Object.fromEntries(
        Object.entries(byId(v)).map(([k, x]) => {
          const pk = IG_ID.exec(bare(k))?.[2];
          return [k, pk && (x as Json).pk ? { ...(x as Json), pk } : x];
        }),
      ),
    project_mappings: (v) => {
      const m = v as { videoHashes: Json; mappings: Json };
      const nonEmpty: Pick = (a, b) => (size(a) > 0 ? a : b);
      return { ...m, videoHashes: byId(m.videoHashes), mappings: byId(m.mappings, nonEmpty) };
    },
    proposal_ledger: (v) =>
      Object.fromEntries(
        Object.entries(byId(v, pickAnswer, pairKey)).map(([key, x]) => [key, { ...(x as Json), key }]),
      ),
    ideas_state: (v) => ({ ...(v as Json), written: [...new Set((v as { written: string[] }).written.map(pairKey))] }),
    labels: (v) => ({ ...(v as Json), labels: byId((v as { labels: Json }).labels) }),
    project_briefs: deepLists,
    // A merged id counts as skipped only if none of its copies was digested any other way.
    digest_state: (v) => {
      const { digestedIds, skippedIds } = v as { digestedIds: string[]; skippedIds?: string[] };
      const out = deepLists(v) as { skippedIds?: string[] };
      const skipped = new Set(skippedIds);
      const other = new Set(digestedIds.filter((id) => !skipped.has(id)).map(to));
      return out.skippedIds ? { ...out, skippedIds: out.skippedIds.filter((id) => !other.has(id)) } : out;
    },
    proposal_archive: deepLists,
  };
  return Object.fromEntries(Object.entries(files).map(([f, v]) => [f, (special[f] ?? byId)(v)]));
}

const folders = (dir: string): string[] =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    : [];

const mediaFolders = (videos: string): string[] =>
  folders(videos).filter((d) => d.endsWith("_saved") || d === "thumbnails");

/** A second file moves aside; a video saved only once gets its exact name. The pipeline makes the category links again. */
function planMoves(videos: string, map: Map<string, string>): Move[] {
  const links = folders(path.join(videos, "classified")).map((c) => path.join("classified", c));
  const moves: Move[] = [];
  for (const dir of [...mediaFolders(videos), ...links]) {
    const names = new Set(fs.readdirSync(path.join(videos, dir)));
    for (const name of names) {
      const exact = map.get(bare(name));
      if (exact === undefined) continue;
      const target = exact + extension(name);
      const aside = names.has(target) || links.includes(dir);
      moves.push({ from: path.join(dir, name), to: aside ? path.join(ASIDE, dir, name) : path.join(dir, target) });
    }
  }
  for (const m of moves) {
    if (fs.lstatSync(path.join(videos, m.to), { throwIfNoEntry: false })) throw new Error(`already there: ${m.to}`);
  }
  if (new Set(moves.map((m) => m.to)).size !== moves.length) throw new Error("two files would get one name");
  return moves;
}

const videosOf = (root: string): string => {
  const videos = path.join(fs.realpathSync(root), "videos");
  if (!fs.lstatSync(videos).isDirectory()) throw new Error("videos is not a real folder");
  return videos;
};

function replaceFile(file: string, text: string): void {
  fs.writeFileSync(`${file}.tmp`, text);
  fs.renameSync(`${file}.tmp`, file);
}

const count = (v: unknown): number => (Array.isArray(v) ? v.length : Object.keys(v as Json).length);

export interface MergeReport {
  merged: number;
  unproven: string[];
  counts: Record<string, [number, number]>;
  movedAside: number;
  renamed: number;
  manifest: string | null;
}

function storedIds(videos: string, files: Files): Set<string> {
  const byId = ["knowledge_base", "classifications", "triage", "links_v2", "research"];
  const digested = (files.digest_state as { digestedIds?: string[] } | undefined)?.digestedIds ?? [];
  return new Set([
    ...byId.flatMap((f) => Object.keys((files[f] as Json | undefined) ?? {})),
    ...digested,
    ...mediaFolders(videos).flatMap((dir) => fs.readdirSync(path.join(videos, dir))),
  ]);
}

/** The backup and the list of moves are written before the first change. Returns the path of that list. */
function applyMerge(videos: string, merged: Files, moves: Move[]): string {
  const file = (f: string): string => path.join(videos, `${f}.json`);
  const backup = path.join(videos, "before-id-merge");
  fs.mkdirSync(backup);
  for (const f of Object.keys(merged)) {
    fs.copyFileSync(file(f), path.join(backup, `${f}.json`), fs.constants.COPYFILE_EXCL);
  }
  const manifest = path.join(backup, "manifest.json");
  fs.writeFileSync(manifest, JSON.stringify({ files: Object.keys(merged), moves }, null, 1));
  for (const m of moves) {
    fs.mkdirSync(path.dirname(path.join(videos, m.to)), { recursive: true });
    fs.renameSync(path.join(videos, m.from), path.join(videos, m.to));
  }
  for (const [f, v] of Object.entries(merged)) replaceFile(file(f), JSON.stringify(v, null, 2));
  return manifest;
}

/** Without `apply` it only reports. */
export function mergeRoundedIds(root: string, apply: boolean): MergeReport {
  const videos = videosOf(root);
  const present = FILES.map((f) => [f, path.join(videos, `${f}.json`)]).filter(([, p]) => fs.existsSync(p));
  const files: Files = Object.fromEntries(present.map(([f, p]) => [f, JSON.parse(fs.readFileSync(p, "utf8"))]));
  const { map, unproven } = idMap((files.metadata as Metadata[] | undefined) ?? [], storedIds(videos, files));
  const merged = mergeFiles(files, map);
  const moves = planMoves(videos, map);
  const movedAside = moves.filter((m) => m.to.startsWith(ASIDE)).length;
  return {
    merged: map.size,
    unproven,
    counts: Object.fromEntries(Object.keys(merged).map((f) => [f, [count(files[f]), count(merged[f])]])),
    movedAside,
    renamed: moves.length - movedAside,
    manifest: apply ? applyMerge(videos, merged, moves) : null,
  };
}

/** Puts the files and names back, also after a run that stopped halfway. */
export function undoMerge(root: string): void {
  const videos = videosOf(root);
  const backup = path.join(videos, "before-id-merge");
  const { files, moves } = JSON.parse(fs.readFileSync(path.join(backup, "manifest.json"), "utf8")) as {
    files: string[];
    moves: Move[];
  };
  const there = (p: string): boolean => fs.lstatSync(p, { throwIfNoEntry: false }) !== undefined;
  for (const m of moves) {
    const [from, to] = [path.join(videos, m.from), path.join(videos, m.to)];
    if (there(to) && !there(from)) fs.renameSync(to, from);
  }
  for (const f of files) {
    replaceFile(path.join(videos, `${f}.json`), fs.readFileSync(path.join(backup, `${f}.json`), "utf8"));
  }
}

function main(): void {
  const { values } = parseArgs({
    options: {
      root: { type: "string", default: "." },
      apply: { type: "boolean", default: false },
      undo: { type: "boolean", default: false },
    },
  });
  const held: string[] = [];
  try {
    if (values.apply || values.undo) {
      const dir = path.join(fs.realpathSync(values.root), ".locks");
      fs.mkdirSync(dir, { recursive: true });
      for (const name of LOCKS) {
        const lock = path.join(dir, name);
        if (!acquireLock(lock)) throw new Error(`${name} is running; try again later`);
        held.push(lock);
      }
    }
    if (values.undo) undoMerge(values.root);
    else console.log(JSON.stringify(mergeRoundedIds(values.root, values.apply), null, 1));
  } finally {
    for (const lock of held) releaseLock(lock);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
