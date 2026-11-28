// Rendering for Bargain Beacon: deal cards, the featured shelf, the stats
// strip and the result count. No data lives here; it only turns deals into
// HTML. All money is formatted en-US dollars.

import { discountOf, savedOf, bestPriceOf } from './filters.js';
import { compareSummary, hasComparison } from './compare.js';
import { CATEGORIES } from './deals.js';

export function money(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : id;
}

function verdictClass(verdict) {
  return 'verdict-' + verdict.toLowerCase().replace(' ', '-');
}

export function dealCard(deal) {
  const pct = discountOf(deal);
  const best = bestPriceOf(deal);
  const bestNote = best.store !== deal.store
    ? `<p class="best-note">Cheaper at ${best.store}: ${money(best.price)}</p>`
    : '';
  const compare = hasComparison(deal)
    ? `<p class="compare-line">${compareSummary(deal)}</p>`
    : '';
  return `<article class="card" data-id="${deal.id}">
    <div class="card-top">
      <span class="verdict ${verdictClass(deal.verdict)}">${deal.verdict}</span>
      <span class="off">-${pct}%</span>
    </div>
    <h3 class="card-name"><a href="#/deal/${deal.id}">${deal.name}</a></h3>
    <p class="card-cat">${categoryLabel(deal.category)} · ${deal.store}</p>
    <p class="card-price"><span class="sale">${money(deal.sale)}</span> <s class="usual">${money(deal.usual)}</s></p>
    <p class="card-save">You save ${money(savedOf(deal))}</p>
    ${bestNote}${compare}
    <p class="card-evidence">${deal.evidence}</p>
    <p class="card-meta">Checked ${deal.checkedAt} · Source: ${deal.source}</p>
    <div class="card-actions">
      <a class="btn-store" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
      <a class="btn-detail" href="#/deal/${deal.id}">Details</a>
    </div>
  </article>`;
}

export function renderList(container, deals) {
  if (!deals.length) {
    container.innerHTML = `<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>`;
    return;
  }
  container.innerHTML = deals.map(dealCard).join('');
}

export function renderFeatured(container, deals) {
  container.innerHTML = deals.map(dealCard).join('');
}

export function renderStats(container, deals) {
  const lows = deals.filter((d) => d.verdict === 'NEW LOW').length;
  const totalSaved = deals.reduce((sum, d) => sum + savedOf(d), 0);
  const biggest = deals.reduce((best, d) => (discountOf(d) > discountOf(best) ? d : best), deals[0]);
  container.innerHTML = `
    <div class="stat"><strong>${deals.length}</strong><span>verified deals</span></div>
    <div class="stat"><strong>${lows}</strong><span>new all-time lows</span></div>
    <div class="stat"><strong>${money(totalSaved)}</strong><span>total savings if you bought one of each</span></div>
    <div class="stat"><strong>-${discountOf(biggest)}%</strong><span>biggest cut: ${biggest.name}</span></div>`;
}

export function renderCount(container, shown, total) {
  container.textContent = total === shown
    ? `Showing all ${total} deals`
    : `Showing ${shown} of ${total} deals`;
}
