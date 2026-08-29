/** All three compare against the device's local calendar — a rider's own "today"/"this week"/"this month", not UTC. */

export function isToday(isoDate: string): boolean {
  const d = new Date(isoDate);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

/** Current calendar week, Monday through Sunday. */
export function isThisWeek(isoDate: string): boolean {
  const d = new Date(isoDate);
  const now = new Date();

  const startOfWeek = new Date(now);
  const dayOffset = (now.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
  startOfWeek.setDate(now.getDate() - dayOffset);
  startOfWeek.setHours(0, 0, 0, 0);

  return d >= startOfWeek && d <= now;
}

export function isThisMonth(isoDate: string): boolean {
  const d = new Date(isoDate);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}
