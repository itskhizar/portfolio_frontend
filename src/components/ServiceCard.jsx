/**
 * ServiceCard — reusable portfolio service card component.
 *
 * Single source of truth for card design:
 *   bg-[#0B1423] · rounded-2xl sm:rounded-3xl · border-[#1E3A5F]/60
 *   hover:border-[#22D3EE] hover:scale-[1.015]
 *   hover:shadow-[0_8px_25px_rgba(34,211,238,0.08)]
 *
 * Two render modes:
 *  - 'link'   (default) → react-router <Link to="/start-project?service=…">
 *  - 'button'           → <button> for interactive selector (StartProject page)
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { SERVICE_ICON_MAP } from '../hooks/useServices';

/** Resolve the material-symbol icon name for a service */
function resolveIcon(service) {
  const key = service?.icon_url || service?.category?.slug || '';
  if (SERVICE_ICON_MAP[key]) return SERVICE_ICON_MAP[key];

  // Fallback fuzzy match based on title/name if key is not directly in map
  const nameLower = (service?.name || '').toLowerCase();
  if (nameLower.includes('web') || nameLower.includes('website')) return 'code';
  if (nameLower.includes('wordpress')) return 'article';
  if (nameLower.includes('shopify')) return 'shopping_bag';
  if (nameLower.includes('mobile') || nameLower.includes('app')) return 'smartphone';
  if (nameLower.includes('api') || nameLower.includes('backend')) return 'hub';
  if (nameLower.includes('design') || nameLower.includes('ui') || nameLower.includes('ux')) return 'palette';
  if (nameLower.includes('saas') || nameLower.includes('cloud')) return 'rocket_launch';
  if (nameLower.includes('commerce') || nameLower.includes('store')) return 'shopping_cart';

  return 'widgets';
}

const STAGGER_CLASSES = [
  'reveal-delay-1',
  'reveal-delay-2',
  'reveal-delay-3',
  'reveal-delay-4',
];

// ─── Design tokens ─────────────────────────────────────────────────────────────

const BASE   = 'bg-[#0B1423] rounded-2xl sm:rounded-3xl border flex flex-col justify-between items-start transition-all duration-300 group p-6 sm:p-7 min-h-[220px] sm:min-h-[240px]';
const IDLE   = 'border-[#1E3A5F]/60 hover:border-[#22D3EE] hover:scale-[1.015] hover:shadow-[0_8px_25px_rgba(34,211,238,0.08)]';
const ACTIVE = 'border-[#0891B2] bg-[#0F2236]/80 shadow-lg shadow-[#0891B2]/10';

// ─── Sub-components ─────────────────────────────────────────────────────────

function IconBox({ icon, selected }) {
  return (
    <div
      className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 transition-all duration-300 flex-shrink-0 ${
        selected
          ? 'bg-[#22D3EE] border-[#22D3EE] text-[#060D18]'
          : 'bg-[#0891B2]/5 border-[#0891B2]/20 text-[#22D3EE] group-hover:bg-[#22D3EE] group-hover:border-[#22D3EE] group-hover:text-[#060D18]'
      }`}
    >
      <span className="material-symbols-outlined text-[20px]">{icon}</span>
    </div>
  );
}

function PriceBadge({ price }) {
  if (!price) return null;
  return (
    <span className="font-mono text-[10px] text-[#F59E0B] bg-[#F59E0B]/5 border border-[#F59E0B]/20 px-2 py-0.5 rounded uppercase tracking-wider font-semibold">
      From ${Number(price).toLocaleString()}
    </span>
  );
}

function DeliveryBadge({ days }) {
  if (!days) return null;
  return (
    <span className="font-mono text-[10px] text-[#94A3B8] bg-white/[0.03] border border-white/8 px-2 py-0.5 rounded uppercase tracking-wider font-semibold">
      ⚡ {days}d delivery
    </span>
  );
}

function CardContent({ service, selected = false }) {
  const icon = resolveIcon(service);
  const hasBadges = service.price_from || service.delivery_days;

  return (
    <div className="flex flex-col h-full w-full justify-between">
      <div>
        <IconBox icon={icon} selected={selected} />

        <h3 className="font-heading text-base sm:text-[17px] font-bold mb-2.5 text-[#F1F5F9] leading-snug group-hover:text-[#22D3EE] transition-colors duration-300">
          {service.name}
        </h3>

        <p className="text-[#94A3B8] text-xs sm:text-sm leading-relaxed line-clamp-3 mb-4">
          {service.description || 'Professional service tailored to your project requirements.'}
        </p>
      </div>

      <div className="pt-2 w-full">
        {hasBadges && (
          <div className="flex flex-wrap gap-2 mb-3.5">
            <PriceBadge price={service.price_from} />
            <DeliveryBadge days={service.delivery_days} />
          </div>
        )}

        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#22D3EE] tracking-wider uppercase group-hover:gap-2.5 transition-all duration-300">
          {selected ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Selected</span>
            </>
          ) : (
            <>
              <span>Start Project</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function ServiceCard({
  service,
  index = 0,
  as: mode = 'link',
  selected = false,
  onClick,
  reveal = true,
  className = '',
}) {
  const stagger = reveal ? STAGGER_CLASSES[index % STAGGER_CLASSES.length] : '';
  const revealCls = reveal ? `reveal ${stagger}` : '';
  const cardState = selected ? ACTIVE : IDLE;
  const allCls = `${BASE} ${cardState} ${revealCls} ${className}`;

  if (mode === 'button') {
    return (
      <button type="button" onClick={onClick} className={`${allCls} text-left w-full`}>
        <CardContent service={service} selected={selected} />
      </button>
    );
  }

  return (
    <Link
      to={`/start-project?service=${encodeURIComponent(service.name)}`}
      className={allCls}
    >
      <CardContent service={service} />
    </Link>
  );
}
