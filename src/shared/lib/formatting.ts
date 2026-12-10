/** Number formatting shared by screens. */

/** "850 m" / "3,2 km" (fr) or "3.2 km" (en). */
export function formatDistance(meters: number, language: string): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  const km = (meters / 1000).toFixed(1);
  return `${language === 'fr' ? km.replace('.', ',') : km} km`;
}

/** "76 %" (fr, with a space) or "76%" (en). */
export function formatPercent(value: number, language: string): string {
  const rounded = Math.round(value);
  return language === 'fr' ? `${rounded} %` : `${rounded}%`;
}

/** "0:12" for a 12-second voice message. */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;
}
