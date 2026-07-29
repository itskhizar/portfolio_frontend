/**
 * useSEO – Per-page dynamic meta tag injector
 * Uses react-helmet-async for client-side <head> management.
 * Call this hook at the top of every public page component.
 *
 * Usage:
 *   useSEO({
 *     title: 'Khizar Ahmad | Projects',
 *     description: '...',
 *     canonical: 'https://www.khizarahmad.com/projects',
 *     type: 'website'  // or 'article'
 *   });
 */

import { useHelmet } from 'react-helmet-async';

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
  const { helmet } = useHelmet();

  if (typeof document !== 'undefined') {
    // Title
    document.title = title;

    // Helper to set/update a meta tag
    const setMeta = (selector, attr, value) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    const setLink = (rel, href) => {
      let el = document.querySelector(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        document.head.appendChild(el);
      }
      el.href = href;
    };

    // Primary SEO
    setMeta('meta[name="description"]', 'content', description);
    setLink('canonical', canonical || BASE_URL);

    // Open Graph
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', canonical || BASE_URL);
    setMeta('meta[property="og:image"]', 'content', image);
    setMeta('meta[property="og:type"]', 'content', type);
    setMeta('meta[property="og:site_name"]', 'content', SITE_NAME);

    // Twitter
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setMeta('meta[name="twitter:image"]', 'content', image);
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
