export type TableValue = string | number | null | undefined;
export type SortDirection = 'ascending' | 'descending';

export function normalizePageSize(value: number): number {
  return Number.isFinite(value) ? Math.min(100, Math.max(1, Math.floor(value))) : 10;
}
export function normalizeProgress(value: number, max = 100): { value: number; max: number; percent: number } {
  const limit = Number.isFinite(max) && max > 0 ? max : 100;
  const current = Number.isFinite(value) ? Math.min(limit, Math.max(0, value)) : 0;
  return {value: current, max: limit, percent: Math.round(current / limit * 100)};
}
export function filterRows<T>(rows: readonly T[], query: string, values: (row: T) => readonly TableValue[]): T[] {
  const needle = query.trim().toLowerCase();
  return rows.filter(row => !needle || values(row).some(value => String(value ?? '').toLowerCase().includes(needle)));
}
function missing(value: TableValue): boolean {
  return value == null || (typeof value === 'number' && !Number.isFinite(value));
}
export function sortRows<T>(rows: readonly T[], value: (row: T) => TableValue, direction: SortDirection): T[] {
  return [...rows].sort((a, b) => {
    const x = value(a), y = value(b);
    // Missing values remain last in either direction.
    if (missing(x)) return missing(y) ? 0 : 1;
    if (missing(y)) return -1;
    const comparison = typeof x === 'number' && typeof y === 'number'
      ? (x === y ? 0 : x < y ? -1 : 1)
      : typeof x === 'number' ? -1
      : typeof y === 'number' ? 1
      : String(x).localeCompare(String(y), 'en', {numeric: true, sensitivity: 'base'});
    return direction === 'ascending' ? comparison : -comparison;
  });
}
export function paginateRows<T>(rows: readonly T[], requested: number, size: number) {
  const pageSize = normalizePageSize(size);
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(pageCount - 1, Math.max(0, Number.isFinite(requested) ? Math.floor(requested) : 0));
  return {page, pageCount, pageSize, items: rows.slice(page * pageSize, (page + 1) * pageSize)};
}
