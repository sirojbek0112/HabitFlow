/**
 * Local-timezone-safe date helpers (Monday = 0 .. Sunday = 6)
 */

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return formatDateKey(d);
}

/** Returns 0 for Monday, 1 for Tuesday, ..., 6 for Sunday */
export function getWeekdayMonStart(date: Date): number {
  const jsDay = date.getDay(); // 0=Sun..6=Sat
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function getWeekdayMonStartFromKey(dateKey: string): number {
  return getWeekdayMonStart(parseDateKey(dateKey));
}

export function getStartOfWeekKey(dateKey: string): string {
  const dow = getWeekdayMonStartFromKey(dateKey);
  return addDays(dateKey, -dow);
}

export function getWeekDateKeys(referenceDateKey: string): string[] {
  const start = getStartOfWeekKey(referenceDateKey);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function getLastNDaysKeys(endDateKey: string, n: number): string[] {
  const res: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    res.push(addDays(endDateKey, -i));
  }
  return res;
}

export interface CalendarCell {
  dateKey: string;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
}

export function getMonthCalendarCells(year: number, monthIndex: number): CalendarCell[] {
  const todayKey = getTodayKey();
  const firstDay = new Date(year, monthIndex, 1, 12, 0, 0);
  const startOffset = getWeekdayMonStart(firstDay);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalSlots = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalSlots; i++) {
    const d = new Date(year, monthIndex, 1 - startOffset + i, 12, 0, 0);
    const key = formatDateKey(d);
    cells.push({
      dateKey: key,
      day: d.getDate(),
      inCurrentMonth: d.getMonth() === monthIndex,
      isToday: key === todayKey,
      isFuture: key > todayKey,
    });
  }
  return cells;
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getMonthDateKeys(year: number, monthIndex: number): string[] {
  const count = getDaysInMonth(year, monthIndex);
  const res: string[] = [];
  for (let d = 1; d <= count; d++) {
    res.push(formatDateKey(new Date(year, monthIndex, d, 12, 0, 0)));
  }
  return res;
}

export function compareDateKeys(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function formatReadableDate(dateKey: string, monthNames: string[]): string {
  const d = parseDateKey(dateKey);
  return `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
}
