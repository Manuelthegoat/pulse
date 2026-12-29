/** Calendar days are handled as local YYYY-MM-DD strings so time zones never shift a workout. */
export function toDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Noon avoids daylight-saving edges when stepping between days. */
export function fromDay(day: string): Date {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date, 12);
}

export function addDays(day: string, amount: number): string {
  const date = fromDay(day);
  date.setDate(date.getDate() + amount);
  return toDay(date);
}

/** Weeks start on Sunday, matching the calendar. */
export function weekOf(day: string): string[] {
  const start = addDays(day, -fromDay(day).getDay());
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/** Whole weeks covering the month, including the spill-over days on either side. */
export function monthGrid(year: number, month: number): { day: string; inMonth: boolean }[] {
  const first = new Date(year, month, 1, 12);
  const start = addDays(toDay(first), -first.getDay());
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Math.ceil((first.getDay() + daysInMonth) / 7) * 7;
  return Array.from({ length: cells }, (_, i) => {
    const day = addDays(start, i);
    return { day, inMonth: fromDay(day).getMonth() === month };
  });
}

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
