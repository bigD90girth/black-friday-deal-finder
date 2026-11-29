// Filtering and sorting for Bargain Beacon. Pure functions: given the deal
// list and a state object, they return the deals to show, in order.

export function discountOf(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function savedOf(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

const VERDICT_RANK = { 'NEW LOW': 0, STRONG: 1, ROUTINE: 2, INFLATED: 3 };

export function verdictRank(deal) {
  return VERDICT_RANK[deal.verdict] ?? 9;
}

// The best price for a deal across its own store and every other store
// that carries the same product.
export function bestPriceOf(deal) {
  let best = { store: deal.store, price: deal.sale };
  for (const other of deal.otherStores || []) {
    if (other.price < best.price) best = { store: other.store, price: other.price };
  }
  return best;
}

export function storeList(deals) {
  const seen = new Map();
  for (const deal of deals) {
    if (!seen.has(deal.store)) seen.set(deal.store, deal.store);
    for (const other of deal.otherStores || []) {
      if (!seen.has(other.store)) seen.set(other.store, other.store);
    }
  }
  return [...seen.keys()].sort();
}

export function applyFilters(deals, state) {
  const q = (state.q || '').trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.category && state.category !== 'all' && deal.category !== state.category) return false;
    if (state.store && state.store !== 'all') {
      const stores = [deal.store, ...(deal.otherStores || []).map((o) => o.store)];
      if (!stores.includes(state.store)) return false;
    }
    if (state.minDiscount && discountOf(deal) < state.minDiscount) return false;
    if (q) {
      const hay = `${deal.name} ${deal.store} ${deal.verdict}`.toLowerCase();
      if (!q.split(/\s+/).every((word) => hay.includes(word))) return false;
    }
    return true;
  });
}

export const SORTS = {
  discount: { label: 'Biggest discount', fn: (a, b) => discountOf(b) - discountOf(a) || a.sale - b.sale },
  verdict: { label: 'Best verdict first', fn: (a, b) => verdictRank(a) - verdictRank(b) || discountOf(b) - discountOf(a) },
  price: { label: 'Lowest price', fn: (a, b) => a.sale - b.sale },
  savings: { label: 'Most dollars saved', fn: (a, b) => savedOf(b) - savedOf(a) },
};

export function sortDeals(deals, sortKey) {
  const sort = SORTS[sortKey] || SORTS.discount;
  return [...deals].sort(sort.fn);
}

// Featured shelf: new lows first, then the biggest discounts.
export function featuredDeals(deals, count = 6) {
  const lows = deals.filter((d) => d.verdict === 'NEW LOW');
  const ranked = sortDeals(lows.length ? lows : deals, 'discount');
  return ranked.slice(0, count);
}
