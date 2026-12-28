import { site } from '@/data/site';

/** Splits `Plain *italic* plain` into parts, so copy can mark its italic phrase without HTML. */
export function parts(text: string): { text: string; italic: boolean }[] {
  return text.split(/(\*[^*]+\*)/).filter(Boolean).map((t) => (t.startsWith('*') ? { text: t.slice(1, -1), italic: true } : { text: t, italic: false }));
}

export const plain = (text: string) => text.replaceAll('*', '');

export const nav = [...site.nav, site.talk];
