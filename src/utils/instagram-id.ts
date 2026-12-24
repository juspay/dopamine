/** X ids look alike but were always read as text, so two close ones are two posts. */
const IG_ID = /^(?!x_\d+$)(.*)_(\d{16,})(\.mp4)?$/s;

/**
 * JSON.parse that keeps whole numbers too long for a JS number as their exact text. Instagram sends media ids as
 * bare numbers, and the last digits of a 19-digit id are lost when it is read as one.
 */
export function parseKeepingLongIds(text: string): unknown {
  const keep = (_key: string, value: unknown, context?: { source?: string }): unknown =>
    typeof value === "number" &&
    !Number.isSafeInteger(value) &&
    context?.source !== undefined &&
    /^-?\d+$/.test(context.source)
      ? context.source
      : value;
  return JSON.parse(text, keep);
}

/** The id as it was stored while ids were still read as numbers (November and December 2026). */
export const roundedPk = (pk: string): string => (/^\d{16,}$/.test(pk) ? String(Number(pk)) : pk);

/** One key for an Instagram video id and its rounded copy. Any other id is its own key. */
export function sameVideoKey(id: string): string {
  const m = IG_ID.exec(id);
  return m ? `${m[1]}_${roundedPk(m[2])}` : id;
}

const MEDIA_ID = /^(?!x_\d+$).*_(\d{17,20})(?:\.mp4)?$/s;

/**
 * One key for an Instagram media id whatever account name it was saved under: a collaboration post is saved once
 * per author. Stored names keep the username; this is only for asking whether two of them are one video.
 */
export function mediaKey(id: string): string {
  const m = MEDIA_ID.exec(id);
  return m ? `ig_${roundedPk(m[1])}` : sameVideoKey(id);
}

/**
 * Keeps the rounded id for a video saved only under that name, so it is not downloaded and studied a second time.
 */
export function keepStoredIds<T extends { pk: string; username: string | null }>(
  entries: T[],
  onDisk: ReadonlySet<string>,
): T[] {
  return entries.map((e) => {
    const file = (pk: string): string => `${e.username ?? ""}_${pk}.mp4`;
    const rounded = roundedPk(e.pk);
    return !onDisk.has(file(e.pk)) && onDisk.has(file(rounded)) ? { ...e, pk: rounded } : e;
  });
}
