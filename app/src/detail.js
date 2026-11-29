// Deal detail view, opened on hash routes like #/deal/airpods-pro-3.
// One deal with its full evidence, its store link, the same-product
// comparison table across stores, and a strip of more new lows.

import { discountOf, savedOf, featuredDeals } from './filters.js';
import { categoryLabel, money, dealCard } from './render.js';
import { compareRows, hasComparison } from './compare.js';

function comparisonTable(deal) {
  if (!hasComparison(deal)) return '';
  const rows = compareRows(deal).map((row) => `<tr>
      <td>${row.rank}</td>
      <td>${row.store}${row.isBest ? ' <span class="best-tag">best</span>' : ''}</td>
      <td>${money(row.price)}</td>
      <td>-${row.discount}%</td>
      <td>${row.isBest ? '—' : '+' + money(row.overBest)}</td>
      <td><a href="${row.url}" target="_blank" rel="noopener">View ↗</a></td>
    </tr>`).join('');
  return `<section class="detail-compare">
    <h3>Same product, every store we found</h3>
    <table>
      <thead><tr><th>#</th><th>Store</th><th>Price</th><th>Off</th><th>vs best</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>`;
}

function moreLows(deal, allDeals) {
  const others = featuredDeals(allDeals, 6).filter((d) => d.id !== deal.id).slice(0, 3);
  if (!others.length) return '';
  return `<section class="more-lows">
    <h3>More new all-time lows</h3>
    <div class="grid">${others.map(dealCard).join('')}</div>
  </section>`;
}

export function renderDetail(container, deal, allDeals) {
  if (!deal) {
    container.innerHTML = `<p class="empty">That deal is not in this finder. <a href="#/">Back to all deals</a></p>`;
    return;
  }
  const pct = discountOf(deal);
  container.innerHTML = `<article class="detail">
    <p class="detail-back"><a href="#/">← All deals</a></p>
    <div class="card-top">
      <span class="verdict verdict-${deal.verdict.toLowerCase().split(' ').join('-')}">${deal.verdict}</span>
      <span class="off">-${pct}%</span>
    </div>
    <h2>${deal.name}</h2>
    <p class="card-cat">${categoryLabel(deal.category)} · ${deal.store}</p>
    <p class="detail-price"><span class="sale">${money(deal.sale)}</span> <s class="usual">${money(deal.usual)}</s></p>
    <p class="card-save">You save ${money(savedOf(deal))} (${pct}% off the usual price)</p>
    <p class="detail-evidence"><strong>Why this verdict:</strong> ${deal.evidence}</p>
    <p class="card-meta">Price checked ${deal.checkedAt} · Source: ${deal.source}</p>
    <div class="card-actions">
      <a class="btn-store" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
    </div>
    ${comparisonTable(deal)}
    ${moreLows(deal, allDeals)}
    <p class="detail-note">Prices change fast on Black Friday. The store page is the final word; the check time above is when this price was read.</p>
  </article>`;
}
