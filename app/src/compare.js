// Same-product comparison across stores. A deal carries its own store and
// price plus otherStores: every other store that lists the same product.
// This module turns that into one sorted comparison table.

import { discountOf } from './filters.js';

export function compareRows(deal) {
  const rows = [{ store: deal.store, price: deal.sale, url: deal.url, isMain: true }];
  for (const other of deal.otherStores || []) {
    rows.push({ store: other.store, price: other.price, url: other.url, isMain: false });
  }
  rows.sort((a, b) => a.price - b.price);
  const best = rows[0].price;
  return rows.map((row, index) => ({
    ...row,
    rank: index + 1,
    isBest: row.price === best,
    overBest: Math.round((row.price - best) * 100) / 100,
    discount: discountOf({ sale: row.price, usual: deal.usual }),
  }));
}

export function hasComparison(deal) {
  return (deal.otherStores || []).length > 0;
}

// One-line comparison summary for a card, e.g. "Also at Best Buy $348".
export function compareSummary(deal) {
  if (!hasComparison(deal)) return '';
  const others = deal.otherStores
    .map((o) => `${o.store} $${o.price.toLocaleString('en-US')}`)
    .join(' · ');
  return `Also at ${others}`;
}
