import tr from './tr.json';
import atr from './admin-tr.json';
export type Lang = 'ar' | 'en';
const TR = tr as unknown as Record<string, [string, string]>;
const D = atr as unknown as Record<string, [string, string]>;
export const tt = (lang: Lang, k: string): string => (TR[k] ?? [k, k])[lang === 'ar' ? 0 : 1];
export const ta = (lang: Lang, k: string): string => (D[k] ?? TR[k] ?? [k, k])[lang === 'ar' ? 0 : 1];
export const fmtNum = (lang: Lang, n: number) => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US').format(n);
