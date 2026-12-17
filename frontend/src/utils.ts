export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

export const percent = (part: number, whole: number): number => (whole === 0 ? 0 : Math.round((part / whole) * 100));

/** "1 resident" / "3 residents"; `many` replaces the whole phrase after the number when given. */
export const plural = (count: number, one: string, many = `${one}s`): string => `${count} ${count === 1 ? one : many}`;

export const classNames = (...names: (string | false | null | undefined)[]): string => names.filter(Boolean).join(' ');

export const padNumber = (value: number, length = 3): string => String(value).padStart(length, '0');
