import { describe, expect, it } from 'vitest';
import { darkCss, isDark, palettes } from '../src/content/theme';
import { normalizeSettings, patchSettings } from '../src/shared/settings';
import { SKIN_IDS, skinInfo } from '../src/shared/skins';

describe('theme setting', () => {
  it('follows the computer by default and rejects unknown values', () => {
    expect(normalizeSettings().theme).toBe('system');
    expect(normalizeSettings({ theme: 'blue' as never }).theme).toBe('system');
    expect(patchSettings({ skin: 'jira' }, { theme: 'dark' })).toMatchObject({ skin: 'jira', theme: 'dark' });
  });
  it('is dark only when chosen, or when the computer is', () => {
    expect(isDark({ skin: 'github', theme: 'dark' }, false)).toBe(true);
    expect(isDark({ skin: 'github', theme: 'light' }, true)).toBe(false);
    expect(isDark({ skin: 'github', theme: 'system' }, true)).toBe(true);
    expect(isDark({ skin: 'github', theme: 'system' }, false)).toBe(false);
  });
  it('keeps apps without a dark mode light', () => {
    expect(isDark({ skin: 'sheets', theme: 'dark' }, true)).toBe(false);
    expect(isDark({ skin: 'docs', theme: 'dark' }, true)).toBe(false);
  });
  it('has colours for every dark skin; Slack is written dark', () => {
    for (const id of SKIN_IDS) if (skinInfo[id].dark && id !== 'slack') expect(palettes[id], id).toBeDefined();
  });
});

describe('darkCss', () => {
  const p = { base: '#101010', ink: '#f0f0f0', map: { '#eeeeee': '#222222', 'ink:#0000ff': '#8888ff' } };
  it('turns surfaces dark and text light', () => {
    expect(darkCss('.a{background:#fff;color:#000}', p)).toContain('.a{background:#101010;color:#f0f0f0}');
  });
  it('keeps white text on coloured buttons', () => {
    expect(darkCss('.a{background:#107c41;color:#fff}', p)).toContain('.a{background:#107c41;color:#fff}');
  });
  it('uses the exact colours of the app, by kind', () => {
    expect(darkCss('.a{background:#eeeeee;color:#0000ff}', p)).toContain('.a{background:#222222;color:#8888ff}');
  });
  it('leaves media viewers alone and reaches rules inside media queries', () => {
    expect(darkCss('.lightbox{background:#fff}', p)).toContain('.lightbox{background:#fff}');
    expect(darkCss('@media (max-width: 9px){.a{background:#fff}}', p)).toContain('@media (max-width: 9px){.a{background:#101010}}');
  });
});
