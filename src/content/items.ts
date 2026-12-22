import { site } from './site';

/** Per page: post code -> index of its item in the (virtualised) list, to scroll it back into view. */
const index = new Map<string, Map<string, number>>();

/** Remembers where the posts now rendered in `doc` sit in the list of the page `path`. */
export function noteItems(path: string, list: Element | null) {
  if (!list) return;
  const m = index.get(path) ?? new Map<string, number>();
  for (const [code, i] of site().indexItems(list)) m.set(code, i);
  index.set(path, m);
}

export const itemsOn = (path: string): ReadonlyMap<string, number> | undefined => index.get(path);
