/** Mirrors backend/app/core/pagination.py's generic Page[T] response shape exactly. */
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}
