/** Daty w planie tygodnia. Tydzień kalendarzowy zaczyna się w poniedziałek (poprawka R13). */

export const DAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
export const DAYS_SHORT = ['nd', 'pn', 'wt', 'śr', 'czw', 'pt', 'sob'];
export const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września',
  'października', 'listopada', 'grudnia'];

/**
 * „Dziś”. Zmienna EXPO_PUBLIC_TODAY (np. 2026-11-22) ustawia stałą datę,
 * aby scenariusze testów użyteczności były powtarzalne.
 */
export function today(): Date {
  const fixed = process.env.EXPO_PUBLIC_TODAY;
  if (fixed && /^\d{4}-\d{2}-\d{2}$/.test(fixed)) return fromIso(fixed);
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function fromIso(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Poniedziałek tygodnia, w którym leży data. */
export const weekStart = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));

/** W sobotę i niedzielę plan otwiera się na następnym tygodniu – wtedy zwykle planuje się kolejny tydzień. */
export function defaultWeekOffset(): number {
  const day = today().getDay();
  return day === 0 || day === 6 ? 1 : 0;
}

export function weekDays(offset: number): Date[] {
  const start = addDays(weekStart(today()), offset * 7);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export const dayShort = (d: Date) => `${DAYS_SHORT[d.getDay()]} ${d.getDate()}`;
export const dayLong = (d: Date) => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;

/** „pn 23 – nd 29 listopada” albo „pn 28 grudnia – nd 3 stycznia”. */
export function rangeLabel(a: Date, b: Date): string {
  const month = a.getMonth() === b.getMonth() ? '' : ` ${MONTHS[a.getMonth()]}`;
  return `${dayShort(a)}${month} – ${dayShort(b)} ${MONTHS[b.getMonth()]}`;
}

export function rangeLabelIso(from?: string, to?: string): string | null {
  if (!from || !to) return null;
  return rangeLabel(fromIso(from), fromIso(to));
}

export function weekName(offset: number): string {
  if (offset === 0) return 'ten tydzień';
  if (offset === 1) return 'następny tydzień';
  if (offset === -1) return 'poprzedni tydzień';
  if (offset > 1) return `za ${offset} tyg.`;
  return `${-offset} tyg. temu`;
}

export const isToday = (d: Date) => iso(d) === iso(today());
