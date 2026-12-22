import type { Site } from './types';
import { reddit } from './reddit';
import { threads } from './threads';
import { voz } from './voz';
import { x } from './x';

/** Every supported site. Add new adapters here (and their domains to hosts.json). */
export const SITES: Site[] = [threads, reddit, voz, x];

export function siteForHost(hostname: string): Site | undefined {
  return SITES.find((s) => s.domains.some((d) => hostname === d || hostname.endsWith(`.${d}`)));
}
