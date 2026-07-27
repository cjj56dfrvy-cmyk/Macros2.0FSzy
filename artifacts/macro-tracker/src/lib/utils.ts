import { twMerge } from 'tailwind-merge';

import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Parse a number string that accepts both ',' and '.' as decimal separator. */
export function parseDecimal(value: string): number {
  return parseFloat(value.replace(',', '.')) || 0;
}
