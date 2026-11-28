// Bargain Beacon wiring: search, filters, sorting, hash-routed detail view
// and shareable filter state in the URL (?q=&cat=&store=&min=&sort=).
// All deal data lives in deals.js; this file only moves state to the screen.

import { DEALS, CATEGORIES, CHECKED_AT } from './deals.js';
import { applyFilters, sortDeals, featuredDeals, storeList, SORTS } from './filters.js';
import { renderList, renderFeatured, renderStats, renderCount } from './render.js';
import { renderDetail } from './detail.js';

const $ = (selector) => document.querySelector(selector);

const state = { q: '', category: 'all', store: 'all', minDiscount: 0, sort: 'discount' };

function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('q')) state.q = params.get('q');
  if (params.get('cat')) state.category = params.get('cat');
  if (params.get('store')) state.store = params.get('store');
  if (params.get('min')) state.minDiscount = Number(params.get('min')) || 0;
  if (params.get('sort') && SORTS[params.get('sort')]) state.sort = params.get('sort');
}

function writeUrlParams() {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category !== 'all') params.set('cat', state.category);
  if (state.store !== 'all') params.set('store', state.store);
  if (state.minDiscount) params.set('min', String(state.minDiscount));
  if (state.sort !== 'discount') params.set('sort', state.sort);
  const query = params.toString();
  const next = query ? `?${query}` : window.location.pathname;
  window.history.replaceState(null, '', next + window.location.hash);
}

function buildControls() {
  const categoryChips = $('#category-chips');
  categoryChips.innerHTML = `<button type="button" data-cat="all" class="chip active">All</button>` +
    CATEGORIES.map((c) => `<button type="button" data-cat="${c.id}" class="chip">${c.label}</button>`).join('');
  categoryChips.addEventListener('click', (event) => {
    const button = event.target.closest('[data-cat]');
    if (!button) return;
    state.category = button.dataset.cat;
    categoryChips.querySelectorAll('.chip').forEach((chip) => {
      chip.classList.toggle('active', chip === button);
    });
    refresh();
  });

  const storeSelect = $('#store-filter');
  storeSelect.innerHTML = '<option value="all">All stores</option>' +
    storeList(DEALS).map((s) => `<option value="${s}">${s}</option>`).join('');
  storeSelect.addEventListener('change', () => { state.store = storeSelect.value; refresh(); });

  const discountSelect = $('#discount-filter');
  discountSelect.addEventListener('change', () => { state.minDiscount = Number(discountSelect.value); refresh(); });

  const sortSelect = $('#sort-select');
  sortSelect.innerHTML = Object.entries(SORTS).map(([key, sort]) =>
    `<option value="${key}">${sort.label}</option>`).join('');
  sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; refresh(); });

  const search = $('#search');
  search.addEventListener('input', () => { state.q = search.value; refresh(); });
}

function syncControls() {
  $('#search').value = state.q;
  $('#store-filter').value = state.store;
  $('#discount-filter').value = String(state.minDiscount);
  $('#sort-select').value = state.sort;
  document.querySelectorAll('#category-chips .chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.cat === state.category);
  });
}

function filteringActive() {
  return !!(state.q || state.category !== 'all' || state.store !== 'all' || state.minDiscount);
}

function refresh() {
  const filtered = applyFilters(DEALS, state);
  const sorted = sortDeals(filtered, state.sort);
  renderList($('#deal-grid'), sorted);
  renderCount($('#result-count'), sorted.length, DEALS.length);
  // While the shopper is narrowing the list, the featured shelf steps aside
  // so the matching deals are what they see.
  $('#featured').hidden = filteringActive();
  writeUrlParams();
}

function route() {
  const hash = window.location.hash;
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  const listView = $('#list-view');
  const detailView = $('#detail-view');
  if (match) {
    const deal = DEALS.find((d) => d.id === match[1]);
    renderDetail(detailView, deal);
    listView.hidden = true;
    detailView.hidden = false;
    $('#featured').hidden = true;
    detailView.scrollIntoView();
  } else {
    listView.hidden = false;
    detailView.hidden = true;
    $('#featured').hidden = filteringActive();
  }
}

function init() {
  readUrlParams();
  buildControls();
  syncControls();
  renderStats($('#stats'), DEALS);
  renderFeatured($('#featured-grid'), featuredDeals(DEALS, 6));
  $('#checked-line').textContent = `All ${DEALS.length} prices checked ${CHECKED_AT}. Sale runs 19–30 Nov 2026.`;
  refresh();
  route();
  window.addEventListener('hashchange', route);
}

init();
