/**
 * useSEO – Per-page dynamic meta tag injector
 * Updates document.title, meta tags, OpenGraph, Twitter Cards, canonical links,
 * and JSON-LD structured data directly in the document <head>.
 */

const SITE_NAME = 'Khizar Ahmad – Software Engineer';
const BASE_URL = 'https://www.khizarahmad.com';
const OG_IMAGE = 'https://www.khizarahmad.com/portfolio_image.png';
const TWITTER_HANDLE = '@khizarahmad_dev';

export function useSEO({
  title,
  description,
  canonical,
  image = OG_IMAGE,
  type = 'website',
  schema = null,
}) {
  if (typeof document !== 'undefined') {
    // Title
    if (title) {
      document.title = title;
    }

    // Helper to set/update a meta tag
    const setMeta = (selector, attr, value) => {
      if (!value) return;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('property=')) {
          const propMatch = selector.match(/property="([^"]+)"/);
          if (propMatch) el.setAttribute('property', propMatch[1]);
        } else if (selector.includes('name=')) {
          const nameMatch = selector.match(/name="([^"]+)"/);
          if (nameMatch) el.setAttribute('name', nameMatch[1]);
        }
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    const setLink = (rel, href) => {
      if (!href) return;
      let el = document.querySelector(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        document.head.appendChild(el);
      }
      el.href = href;
    };

    // Primary SEO
    if (description) setMeta('meta[name="description"]', 'content', description);
    if (canonical) setLink('canonical', canonical);

    // Open Graph
    if (title) setMeta('meta[property="og:title"]', 'content', title);
    if (description) setMeta('meta[property="og:description"]', 'content', description);
    if (canonical) setMeta('meta[property="og:url"]', 'content', canonical);
    if (image) setMeta('meta[property="og:image"]', 'content', image);
    if (type) setMeta('meta[property="og:type"]', 'content', type);
    setMeta('meta[property="og:site_name"]', 'content', SITE_NAME);

    // Twitter
    if (title) setMeta('meta[name="twitter:title"]', 'content', title);
    if (description) setMeta('meta[name="twitter:description"]', 'content', description);
    if (image) setMeta('meta[name="twitter:image"]', 'content', image);
    setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');
    setMeta('meta[name="twitter:creator"]', 'content', TWITTER_HANDLE);

    // Inject page-specific JSON-LD schema
    if (schema) {
      let schemaEl = document.getElementById('page-schema-ld');
      if (!schemaEl) {
        schemaEl = document.createElement('script');
        schemaEl.type = 'application/ld+json';
        schemaEl.id = 'page-schema-ld';
        document.head.appendChild(schemaEl);
      }
      schemaEl.textContent = JSON.stringify(schema);
    }
  }
}

export { SITE_NAME, BASE_URL, OG_IMAGE, TWITTER_HANDLE };
