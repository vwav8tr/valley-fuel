/**
 * api.js — Valley Fuel API client
 * All communication with the Express backend lives here.
 * Swap BASE_URL for your Amplify environment variable in production.
 */

const API_BASE = window.location.hostname === 'localhost'
  ? 'http://localhost:3001/api'
  : 'https://va-56cef187f84244c9973598c3f01fa600.ecs.us-west-2.on.aws/api';

const Api = (() => {

  async function request(method, path, body = null) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(`${API_BASE}${path}`, opts);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error(err.message || 'Request failed');
    }
    return res.json();
  }

  // ── Boats ──────────────────────────────────────────────
  async function getBoats()        { return request('GET',  '/boats'); }
  async function addBoat(data)     { return request('POST', '/boats', data); }
  async function deleteBoat(id)    { return request('DELETE', `/boats/${id}`); }

  // ── Orders ─────────────────────────────────────────────
  async function getOrders()       { return request('GET',  '/orders'); }
  async function placeOrder(data)  { return request('POST', '/orders', data); }

  // ── Fuel Prices ────────────────────────────────────────
  async function getFuelPrices()   { return request('GET',  '/fuel-prices'); }

  // ── Conditions ─────────────────────────────────────────
  async function getConditions()   { return request('GET',  '/conditions'); }

  // ── Stats ──────────────────────────────────────────────
  async function getStats()        { return request('GET',  '/stats'); }

  return { getBoats, addBoat, deleteBoat, getOrders, placeOrder, getFuelPrices, getConditions, getStats };
})();
