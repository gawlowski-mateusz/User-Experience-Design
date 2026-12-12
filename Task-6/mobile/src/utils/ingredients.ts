import type { Ingredient, Step } from '../api/types';

/** Jednostki rozpoznawane w linijce składnika wpisanej „jak w zeszycie”. */
const UNITS = [
  'kg', 'dag', 'g', 'l', 'ml', 'łyżka', 'łyżki', 'łyżek', 'łyżeczka', 'łyżeczki', 'łyżeczek', 'szklanka', 'szklanki',
  'szklanek', 'szt.', 'szt', 'sztuka', 'sztuki', 'sztuk', 'ząbek', 'ząbki', 'ząbków', 'puszka', 'puszki', 'puszek',
  'opakowanie', 'opakowania', 'opakowań', 'pęczek', 'pęczki', 'pęczków', 'plaster', 'plastry', 'plastrów', 'kostka',
  'kostki', 'kostek', 'garść', 'garści', 'szczypta', 'szczypty',
];

const FRACTIONS: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, 'pół': 0.5, 'półtorej': 1.5, 'półtora': 1.5 };

export interface Parsed {
  quantity: number | null;
  unit: string | null;
  name: string;
}

/**
 * Rozpoznaje linijkę składnika, np. „3 łyżki mąki” → ilość 3, jednostka „łyżki”, produkt „mąki”;
 * „szczypta soli” → jednostka „szczypta”; „1 cebula” → 1 szt.
 */
export function parseIngredientLine(line: string): Parsed | null {
  const t = line.trim().replace(/\s+/g, ' ');
  if (!t) return null;
  const m = t.match(/^(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?|\d+\/\d+|½|¼|¾|pół|półtorej|półtora|szczypta|szczypty)\s+(.+)$/i);
  if (!m) return { quantity: null, unit: null, name: t };
  const head = m[1].toLowerCase();
  let rest = m[2];
  let quantity: number | null;
  let unit: string | null = null;
  if (head === 'szczypta' || head === 'szczypty') {
    quantity = null;
    unit = 'szczypta';
  } else if (head in FRACTIONS) {
    quantity = FRACTIONS[head];
  } else if (head.includes('/')) {
    const [a, b] = head.split('/').map(Number);
    quantity = b ? a / b : null;
  } else {
    quantity = parseFloat(head.split(/[-–]/)[0].replace(',', '.'));
  }
  if (!unit) {
    const word = rest.split(' ')[0];
    if (UNITS.includes(word.toLowerCase())) {
      unit = word;
      rest = rest.slice(word.length).trim();
    }
  }
  if (!unit && quantity !== null) unit = 'szt.';
  return { quantity, unit, name: rest || t };
}

export function formatNumber(n: number): string {
  return (Math.round(n * 100) / 100).toString().replace('.', ',');
}

/** Ilość do wyświetlenia przy składniku, np. „200 g”, „2 ząbki”, „szczypta”. */
export function formatQuantity(i: Pick<Ingredient, 'quantity' | 'unit'>): string {
  const q = i.quantity === null || i.quantity === undefined ? '' : formatNumber(Number(i.quantity));
  return [q, i.unit ?? ''].filter(Boolean).join(' ');
}

/** Tekst linijki do edycji przepisu (odwrotność parseIngredientLine). */
export function ingredientToLine(i: Ingredient): string {
  const q = formatQuantity(i);
  return q ? `${q} ${i.name}` : i.name;
}

const norm = (s: string) => s.toLowerCase().trim();

/** Rdzeń słowa – ten sam algorytm co w API (pieczarki → pieczar). */
export function stem(w: string): string {
  const s = norm(w);
  if (s.length > 5) return s.slice(0, -2);
  if (s.length > 3) return s.slice(0, -1);
  return s;
}

/** Składniki potrzebne w kroku (ramka „Potrzebujesz”): zapisane w przepisie albo rozpoznane w treści kroku. */
export function stepIngredients(step: Step, ingredients: Ingredient[]): Ingredient[] {
  if (step.ingredientRefs && step.ingredientRefs.length) {
    return step.ingredientRefs.map((i) => ingredients[i]).filter(Boolean);
  }
  const words = norm(step.text).split(/[^\p{L}0-9]+/u).filter(Boolean);
  return ingredients.filter((ing) => {
    const first = norm(ing.name).split(/\s+/)[0];
    if (first.length < 3) return false;
    const st = stem(first);
    return words.some((w) => w.startsWith(st));
  });
}

/** Czas minutnika w kroku: zapisany w przepisie albo rozpoznany w treści („Piecz 45 minut”, „gotuj 1 godzinę”). */
export function stepTimer(step: Step): number | null {
  if (step.timerMinutes) return step.timerMinutes;
  const h = step.text.match(/(\d+)\s*(godz|h\b)/i);
  if (h) return Number(h[1]) * 60;
  const m = step.text.match(/(\d+)\s*(min)/i);
  return m ? Number(m[1]) : null;
}
