import type { ShoppingItem } from '../api/types';

/** Działy sklepu (M8 – alejki sklepu), w tej samej kolejności co w API. */
export const DEPARTMENTS = ['Warzywa i owoce', 'Mięso i ryby', 'Nabiał i jajka', 'Pieczywo i sypkie', 'Przyprawy i dodatki', 'Inne'];
export const DEPARTMENT_ICON = ['carrot', 'food-drumstick-outline', 'egg-outline', 'baguette', 'shaker-outline', 'basket-outline'];

export interface DepartmentGroup<T> {
  index: number;
  name: string;
  icon: string;
  items: T[];
}

export function groupByDepartment<T extends Pick<ShoppingItem, 'department'>>(items: T[]): DepartmentGroup<T>[] {
  return DEPARTMENTS.map((name, index) => ({
    index,
    name,
    icon: DEPARTMENT_ICON[index],
    items: items.filter((i) => (i.department >= 0 && i.department < DEPARTMENTS.length ? i.department : 5) === index),
  })).filter((g) => g.items.length > 0);
}
