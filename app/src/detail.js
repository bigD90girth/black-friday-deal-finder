// Deal detail view, opened on hash routes like #/deal/sony-xm6.
// Renders one deal with its full evidence, its store link and the
// same-product comparison table across stores.

import { discountOf, savedOf } from './filters.js';
import { categoryLabel, money } from './render.js';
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

export function renderDetail(container, deal) {
  if (!deal) {
    container.innerHTML = `<p class="empty">That deal is not in this finder. <a href="#/">Back to all deals</a></p>`;
    return;
  }
  const pct = discountOf(deal);
  container.innerHTML = `<article class="detail">
    <p class="detail-back"><a href="#/">← All deals</a></p>
    <div class="card-top">
      <span class="verdict verdict-${deal.verdict.toLowerCase().replace(' ', '-')}">${deal.verdict}</span>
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
    <p class="detail-note">Prices change fast on Black Friday. The store page is the final word; the check time above is when this price was read.</p>
  </article>`;
}
