export type WithMongoId<T extends { id: string }> = Omit<T, "id"> & {
  _id: string;
  id: string;
};

/**
 * Adds `_id` alongside `id` so existing RentDesh frontend components
 * written for MongoDB `_id` work seamlessly with PostgreSQL records.
 */
export function withMongoId<T extends { id: string }>(record: T): WithMongoId<T>;
export function withMongoId<T extends { id: string }>(record: T | null | undefined): WithMongoId<T> | null;
export function withMongoId<T extends { id: string }>(record: T | null | undefined): WithMongoId<T> | null {
  if (!record) return null;
  const { id, ...rest } = record;
  return { _id: id, id, ...rest };
}

export const withMongoIds = <T extends { id: string }>(records: T[] = []): WithMongoId<T>[] =>
  records.map((record) => withMongoId(record));

export function toInt(value: unknown, fallback: number): number;
export function toInt(value: unknown, fallback: null): number | null;
export function toInt(value: unknown, fallback: number | null = 0): number | null {
  if (value === undefined || value === null || value === "") return fallback;
  const parsed = Number.parseInt(String(value).replace(/,/g, ""), 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}
