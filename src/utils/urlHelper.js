/**
 * Ensures external URLs have a valid protocol (http:// or https://)
 * Prevents relative navigation issues on domain-only strings (e.g. blogging.khizarahmad.com)
 */
export function formatExternalUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}
