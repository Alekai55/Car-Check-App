/** A month of records, newest first, with the sum of their amounts. */
export type MonthSection<T> = { month: string; total: number; data: T[] };

/**
 * Groups records by calendar month ('YYYY-MM'), keeping their order. Expects the input
 * already sorted by date, newest first, as the lists load it.
 */
export function groupByMonth<T>(
  items: T[],
  dateOf: (item: T) => string,
  amountOf: (item: T) => number | null,
): MonthSection<T>[] {
  const sections: MonthSection<T>[] = [];
  for (const item of items) {
    const month = dateOf(item).slice(0, 7);
    let section = sections.at(-1);
    if (!section || section.month !== month) {
      section = { month, total: 0, data: [] };
      sections.push(section);
    }
    section.data.push(item);
    section.total += amountOf(item) ?? 0;
  }
  return sections;
}
