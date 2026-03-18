export const BACKEND = (import.meta.env.VITE_BACKEND_URL as string) || 'https://achyut1324.pythonanywhere.com';

export function toAbsoluteMediaUrl(path?: string | null) {
  if (!path) return '';
  return path.startsWith('http') ? path : `${BACKEND}${path}`;
}

/** Convert any string to a URL-friendly slug, e.g. "DJI Air 3" → "dji-air-3" */
export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
