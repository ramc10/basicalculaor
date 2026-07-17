export interface Tally {
  counts: Record<string, number>;
  tied: boolean;
  suggested: string | null;
  tiedIds: string[];
}

export function computeTally(votes: Record<string, string>): Tally {
  const counts: Record<string, number> = {};
  for (const targetId of Object.values(votes)) {
    counts[targetId] = (counts[targetId] ?? 0) + 1;
  }
  let max = 0;
  for (const c of Object.values(counts)) {
    if (c > max) max = c;
  }
  const tiedIds =
    max > 0 ? Object.entries(counts).filter(([, c]) => c === max).map(([id]) => id) : [];
  const tied = tiedIds.length > 1;
  const suggested = !tied && tiedIds.length === 1 ? tiedIds[0] : null;
  return { counts, tied, suggested, tiedIds };
}
