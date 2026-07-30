/**
 * useServices — shared data-fetching hook for portfolio services.
 *
 * Features:
 *  - Normalises all API response shapes  (array / { data: [] } / { data: { data: [] } })
 *  - Falls back to FALLBACK_SERVICES when the API is empty or unreachable
 *  - Cancels the in-flight request if the component unmounts (no memory leaks)
 *  - Accepts { limit, activeOnly } for flexible usage across pages
 *
 * Usage examples:
 *   const { services, loading } = useServices();                // all active
 *   const { services }          = useServices({ limit: 6 });    // home section
 */

import { useState, useEffect } from 'react';
import api from '../services/api';

// ─── Category & icon map ────────────────────────────────────────────────────
// Single source of truth — used by ServiceCard and Services.jsx category tabs.
export const SERVICE_ICON_MAP = {
  'web-development': 'code',
  'wordpress':       'article',
  'shopify':         'shopping_bag',
  'mobile-app':      'smartphone',
  'api-development': 'hub',
  'ui-ux-design':    'palette',
  'saas':            'rocket_launch',
  'e-commerce':      'shopping_cart',
};

// Ordered list driving the Services page category tabs.
// slug must match icon_url values stored in the DB.
export const SERVICE_CATEGORIES = [
  { slug: 'web-development', label: 'Web Development' },
  { slug: 'wordpress',       label: 'WordPress'       },
  { slug: 'shopify',         label: 'Shopify'         },
  { slug: 'mobile-app',      label: 'Mobile App'      },
  { slug: 'api-development', label: 'API Development' },
  { slug: 'ui-ux-design',    label: 'UI/UX Design'    },
  { slug: 'saas',            label: 'SaaS Development' },
  { slug: 'e-commerce',      label: 'E-Commerce'      },
];

// ─── Fallback data (always shown if API is empty) ──────────────────────────
export const FALLBACK_SERVICES = [
  {
    id: 'f1',
    icon_url: 'web-development',
    name: 'Custom Web Application',
    description: 'Scalable, secure web apps built with modern stacks — React, Next.js, NestJS, and PostgreSQL.',
    price_from: 750,
    delivery_days: 14,
  },
  {
    id: 'f2',
    icon_url: 'saas',
    name: 'SaaS Platform Development',
    description: 'Multi-tenant SaaS platforms with role-based auth, subscription billing, and admin dashboards.',
    price_from: 2000,
    delivery_days: 30,
  },
  {
    id: 'f3',
    icon_url: 'wordpress',
    name: 'WordPress Development',
    description: 'Custom themes, plugins, and WooCommerce stores optimised for speed and SEO.',
    price_from: 500,
    delivery_days: 7,
  },
  {
    id: 'f4',
    icon_url: 'e-commerce',
    name: 'E-Commerce Store',
    description: 'Feature-rich stores with secure payment gateways, inventory management, and mobile-first UX.',
    price_from: 850,
    delivery_days: 21,
  },
  {
    id: 'f5',
    icon_url: 'api-development',
    name: 'REST API & Backend',
    description: 'High-performance, documented APIs with JWT auth, rate-limiting, and Swagger docs.',
    price_from: 600,
    delivery_days: 10,
  },
  {
    id: 'f6',
    icon_url: 'ui-ux-design',
    name: 'UI/UX Design & Prototyping',
    description: 'Figma prototypes, design systems, and pixel-perfect implementation for any platform.',
    price_from: 400,
    delivery_days: 7,
  },
];

// ─── Utility: normalise any API list response ──────────────────────────────
function toList(res) {
  const d = res?.data;
  if (Array.isArray(d))       return d;
  if (Array.isArray(d?.data)) return d.data;
  return [];
}

// ─── Hook ──────────────────────────────────────────────────────────────────
/**
 * @param {object} opts
 * @param {number}  opts.limit      – 0 means no limit (default)
 * @param {boolean} opts.activeOnly – filter is_active (default true)
 * @param {boolean} opts.withFallback – show fallback when API empty (default true)
 */
export function useServices({ limit = 0, activeOnly = true, withFallback = true } = {}) {
  const [services, setServices] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    api.get('/services')
      .then(res => {
        if (cancelled) return;

        let list = toList(res);
        if (activeOnly) list = list.filter(s => s.is_active);
        list = list.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
        if (limit > 0) list = list.slice(0, limit);

        // Use fallback when API returns nothing
        if (withFallback && list.length === 0) {
          const fb = limit > 0 ? FALLBACK_SERVICES.slice(0, limit) : FALLBACK_SERVICES;
          setServices(fb);
        } else {
          setServices(list);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err);
          if (withFallback) {
            const fb = limit > 0 ? FALLBACK_SERVICES.slice(0, limit) : FALLBACK_SERVICES;
            setServices(fb);
          }
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [limit, activeOnly, withFallback]);

  return { services, loading, error };
}
