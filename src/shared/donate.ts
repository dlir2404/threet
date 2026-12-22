/** Where donations go. The code is a VietQR transfer code without an amount. */
export const DONATE = { bank: 'MB Bank', name: 'VU DINH LINH', account: '3000124042003' };

/** The QR code as an SVG path, one unit per module. */
export const QR_SIZE = 33;
export const QR_PATH =
  'M0 0h7v1h-7zM8 0h1v1h-1zM11 0h2v1h-2zM14 0h2v1h-2zM17 0h8v1h-8zM26 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h2v1h-2zM12 1h3v1h-3zM22 1h1v1h-1zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h4v1h-4zM14 2h3v1h-3zM19 2h1v1h-1zM21 2h4v1h-4zM26 2h1v1h-1zM28 2h3v1h-3zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h2v1h-2zM12 3h1v1h-1zM14 3h3v1h-3zM19 3h2v1h-2zM24 3h1v1h-1zM26 3h1v1h-1zM28 3h3v1h-3zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h2v1h-2zM12 4h1v1h-1zM14 4h4v1h-4zM20 4h3v1h-3zM24 4h1v1h-1zM26 4h1v1h-1zM28 4h3v1h-3zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h2v1h-2zM13 5h1v1h-1zM16 5h2v1h-2zM19 5h2v1h-2zM23 5h1v1h-1zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h7v1h-7zM9 7h1v1h-1zM11 7h4v1h-4zM18 7h1v1h-1zM24 7h1v1h-1zM0 8h1v1h-1zM2 8h1v1h-1zM6 8h2v1h-2zM9 8h3v1h-3zM13 8h4v1h-4zM19 8h5v1h-5zM27 8h1v1h-1zM30 8h1v1h-1zM32 8h1v1h-1zM1 9h1v1h-1zM4 9h2v1h-2zM9 9h1v1h-1zM11 9h1v1h-1zM16 9h5v1h-5zM23 9h1v1h-1zM25 9h4v1h-4zM31 9h1v1h-1zM0 10h1v1h-1zM3 10h2v1h-2zM6 10h3v1h-3zM10 10h1v1h-1zM12 10h3v1h-3zM16 10h4v1h-4zM24 10h1v1h-1zM26 10h2v1h-2zM32 10h1v1h-1zM1 11h1v1h-1zM3 11h2v1h-2zM7 11h1v1h-1zM9 11h1v1h-1zM12 11h1v1h-1zM14 11h1v1h-1zM18 11h1v1h-1zM21 11h2v1h-2zM25 11h2v1h-2zM28 11h1v1h-1zM32 11h1v1h-1zM2 12h3v1h-3zM6 12h1v1h-1zM8 12h1v1h-1zM12 12h5v1h-5zM18 12h12v1h-12zM31 12h1v1h-1zM0 13h1v1h-1zM4 13h1v1h-1zM8 13h1v1h-1zM10 13h1v1h-1zM12 13h1v1h-1zM14 13h1v1h-1zM16 13h1v1h-1zM18 13h1v1h-1zM22 13h3v1h-3zM26 13h4v1h-4zM0 14h2v1h-2zM4 14h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1zM10 14h1v1h-1zM14 14h1v1h-1zM16 14h7v1h-7zM24 14h6v1h-6zM31 14h2v1h-2zM5 15h1v1h-1zM7 15h5v1h-5zM15 15h2v1h-2zM19 15h1v1h-1zM23 15h1v1h-1zM28 15h1v1h-1zM30 15h1v1h-1zM1 16h1v1h-1zM3 16h6v1h-6zM13 16h1v1h-1zM19 16h1v1h-1zM22 16h2v1h-2zM26 16h1v1h-1zM28 16h1v1h-1zM31 16h2v1h-2zM0 17h1v1h-1zM2 17h2v1h-2zM5 17h1v1h-1zM7 17h1v1h-1zM11 17h1v1h-1zM13 17h2v1h-2zM16 17h1v1h-1zM18 17h1v1h-1zM21 17h1v1h-1zM25 17h1v1h-1zM29 17h1v1h-1zM32 17h1v1h-1zM3 18h5v1h-5zM10 18h1v1h-1zM12 18h1v1h-1zM15 18h2v1h-2zM18 18h13v1h-13zM32 18h1v1h-1zM1 19h4v1h-4zM7 19h3v1h-3zM12 19h2v1h-2zM15 19h2v1h-2zM20 19h1v1h-1zM23 19h1v1h-1zM28 19h1v1h-1zM0 20h1v1h-1zM5 20h2v1h-2zM8 20h4v1h-4zM13 20h3v1h-3zM17 20h2v1h-2zM22 20h1v1h-1zM24 20h9v1h-9zM2 21h1v1h-1zM4 21h1v1h-1zM7 21h1v1h-1zM14 21h1v1h-1zM19 21h1v1h-1zM21 21h1v1h-1zM23 21h2v1h-2zM27 21h1v1h-1zM0 22h3v1h-3zM4 22h3v1h-3zM9 22h2v1h-2zM12 22h1v1h-1zM15 22h1v1h-1zM17 22h2v1h-2zM21 22h1v1h-1zM23 22h1v1h-1zM25 22h2v1h-2zM28 22h1v1h-1zM31 22h2v1h-2zM2 23h1v1h-1zM4 23h1v1h-1zM8 23h2v1h-2zM11 23h3v1h-3zM18 23h1v1h-1zM20 23h1v1h-1zM22 23h4v1h-4zM29 23h1v1h-1zM31 23h1v1h-1zM0 24h7v1h-7zM12 24h1v1h-1zM15 24h3v1h-3zM19 24h1v1h-1zM23 24h6v1h-6zM30 24h1v1h-1zM32 24h1v1h-1zM8 25h3v1h-3zM12 25h1v1h-1zM16 25h1v1h-1zM19 25h1v1h-1zM22 25h1v1h-1zM24 25h1v1h-1zM28 25h1v1h-1zM30 25h2v1h-2zM0 26h7v1h-7zM8 26h2v1h-2zM12 26h2v1h-2zM16 26h3v1h-3zM20 26h1v1h-1zM22 26h3v1h-3zM26 26h1v1h-1zM28 26h2v1h-2zM31 26h2v1h-2zM0 27h1v1h-1zM6 27h1v1h-1zM9 27h3v1h-3zM13 27h2v1h-2zM19 27h1v1h-1zM23 27h2v1h-2zM28 27h1v1h-1zM0 28h1v1h-1zM2 28h3v1h-3zM6 28h1v1h-1zM10 28h11v1h-11zM22 28h7v1h-7zM32 28h1v1h-1zM0 29h1v1h-1zM2 29h3v1h-3zM6 29h1v1h-1zM9 29h2v1h-2zM14 29h1v1h-1zM16 29h2v1h-2zM20 29h1v1h-1zM27 29h1v1h-1zM29 29h1v1h-1zM0 30h1v1h-1zM2 30h3v1h-3zM6 30h1v1h-1zM8 30h1v1h-1zM13 30h2v1h-2zM16 30h1v1h-1zM18 30h1v1h-1zM21 30h6v1h-6zM30 30h3v1h-3zM0 31h1v1h-1zM6 31h1v1h-1zM9 31h2v1h-2zM12 31h1v1h-1zM14 31h3v1h-3zM18 31h1v1h-1zM24 31h1v1h-1zM30 31h2v1h-2zM0 32h7v1h-7zM8 32h2v1h-2zM14 32h1v1h-1zM16 32h4v1h-4zM22 32h3v1h-3zM28 32h5v1h-5z';

/** Local calendar day, e.g. "2026-12-22". */
export function dayOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Whether opening a page counts as arriving at the site. Links followed inside it do not, also
 * when they open in a new tab.
 */
export function isArrival(o: { shownInTab: boolean; referrer: string; host: string; hiddenOn: string; today: string }): boolean {
  if (o.shownInTab || o.hiddenOn === o.today) return false;
  try {
    return new URL(o.referrer).host !== o.host;
  } catch {
    return true; // typed, bookmarked or opened from another app
  }
}
