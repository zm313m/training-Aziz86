export type Counts = { total: number; review: number; approved: number; rejected: number; received: number };

/** Adds up the counts. A program without requests has none. */
export function addCounts(list: Iterable<Counts | undefined>): Counts {
  const sum: Counts = { total: 0, review: 0, approved: 0, rejected: 0, received: 0 };
  for (const counts of list) {
    if (counts) for (const name of Object.keys(sum) as (keyof Counts)[]) sum[name] += counts[name];
  }
  return sum;
}
