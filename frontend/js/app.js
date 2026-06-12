/**
 * app.js — Valley Fuel frontend logic
 * Handles UI state, event binding, and API calls.
 */

// ── State ──────────────────────────────────────────────────────────────────
const state = {
  boats:       [],
  orders:      [],
  selectedBoat: null,
  currentRate:  5.89,
  currentFuelName: 'Ethanol-Free 90',
  selectedLoc: 'slip',
  selectedSched: 'asap',
  deliveryFee: 12.00,
};

// ── DOM refs ───────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

// ── Init ───────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  bindTabs();
  bindFuelPills();
  bindLocOpts();
  bindSchedOpts();
  bindFillOption();
  bindQtyInput();
  bindPlaceOrder();
  bindAddBoat();

  $('sel-marina').addEventListener('change', updateSummaryLoc);  // ADD
  $('inp-slip').addEventListener('input', updateSummaryLoc);     // ADD

  await Promise.all([
    loadBoats(),
    loadOrders(),
    loadConditions(),
    loadStats(),
  ]);

  setPriceLockTime();
});

// ── Tabs ───────────────────────────────────────────────────────────────────
function bindTabs() {
  $$('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      $$('.tab-content').forEach(c => c.style.display = 'none');
      $(`tab-${btn.dataset.tab}`).style.display = 'block';
    });
  });
}

// ── Boats ──────────────────────────────────────────────────────────────────
async function loadBoats() {
  try {
    state.boats = await Api.getBoats();
  } catch {
    // Fall back to mock data while backend is being built
    state.boats = MOCK_BOATS;
  }
  renderBoatList();
  renderBoatSelect();
}

function renderBoatList() {
  const container = $('boat-list');
  container.innerHTML = state.boats.map((boat, i) => {
    const pct = boat.fuelPct;
    const level = pct <= 20 ? 'low' : pct <= 50 ? 'mid' : 'ok';
    const label = pct <= 20 ? 'Low' : pct <= 50 ? 'Mid' : 'OK';
    const isSelected = state.selectedBoat?.id === boat.id;
    return `
      <div class="boat-item ${isSelected ? 'selected' : ''}" data-boat-id="${boat.id}">
        <div class="bi-top">
          <div>
            <div class="bi-name">${boat.name}</div>
            <div class="bi-type">${boat.year} ${boat.make} ${boat.model} · ${boat.slip}</div>
          </div>
          <span class="bi-badge ${level}">${label}</span>
        </div>
        <div class="bar-wrap"><div class="bar ${level}" style="width:${pct}%"></div></div>
        <div class="bi-meta">${pct}% · ~${boat.rangeMiles} mi range</div>
      </div>
    `;
  }).join('');

  // Set first boat as selected by default
  if (!state.selectedBoat && state.boats.length) selectBoat(state.boats[0]);

  $$('.boat-item').forEach(el => {
    el.addEventListener('click', () => {
      const boat = state.boats.find(b => b.id === el.dataset.boatId);
      if (boat) selectBoat(boat);
    });
  });
}

function selectBoat(boat) {
  state.selectedBoat = boat;
  $$('.boat-item').forEach(el => {
    el.classList.toggle('selected', el.dataset.boatId === boat.id);
  });
  $('sel-boat').value = boat.id;
  $('sel-contact').value = boat.ownerContact || '';
  $('sum-boat').textContent = boat.name;
  updateSummary();
}

function renderBoatSelect() {
  const sel = $('sel-boat');
  sel.innerHTML = state.boats.map(b =>
    `<option value="${b.id}">${b.name} — ${b.make} ${b.model}</option>`
  ).join('');
  sel.addEventListener('change', () => {
    const boat = state.boats.find(b => b.id === sel.value);
    if (boat) selectBoat(boat);
  });
}

function bindAddBoat() {
  $('add-boat-btn').addEventListener('click', () => {
    // TODO: open add-boat modal
    showToast('Add boat flow coming soon!');
  });
}

// ── Fuel pills ─────────────────────────────────────────────────────────────
function bindFuelPills() {
  $$('.fuel-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      $$('.fuel-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.currentRate = parseFloat(pill.dataset.rate);
      state.currentFuelName = pill.dataset.name;
      $('sum-fuel').textContent = state.currentFuelName;
      $('sum-rate').textContent = `$${pill.dataset.rate}/gal`;
      $('ethanol-note').style.display = state.currentFuelName.includes('Ethanol') ? 'block' : 'none';
      updateSummary();
    });
  });
}

// ── Location options ───────────────────────────────────────────────────────
function bindLocOpts() {
  $$('.loc-opt').forEach(opt => {
    opt.addEventListener('click', () => {
      $$('.loc-opt').forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      state.selectedLoc = opt.dataset.loc;
      updateSummaryLoc();
    });
  });
}

function updateSummaryLoc() {
  const marina = $('sel-marina').options[$('sel-marina').selectedIndex]?.text || '';
  const slip = $('inp-slip').value || '';
  $('sum-loc').textContent = slip ? `${marina} · ${slip}` : marina;
}

//$('sel-marina')?.addEventListener('change', updateSummaryLoc);
//$('inp-slip')?.addEventListener('input', updateSummaryLoc);

// ── Schedule options ───────────────────────────────────────────────────────
function bindSchedOpts() {
  $$('.sched-opt').forEach(opt => {
    opt.addEventListener('click', () => {
      $$('.sched-opt').forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      state.selectedSched = opt.dataset.sched;
      const label = opt.querySelector('.so-label').textContent;
      $('sum-window').textContent = label;
    });
  });
}

// ── Quantity & fill ────────────────────────────────────────────────────────
function bindQtyInput() {
  $('inp-qty').addEventListener('input', updateSummary);
}

function bindFillOption() {
  $('sel-fill').addEventListener('change', e => {
    if (e.target.value) {
      $('inp-qty').value = e.target.value;
      updateSummary();
    }
  });
}

// ── Summary ────────────────────────────────────────────────────────────────
function updateSummary() {
  const qty = parseFloat($('inp-qty').value) || 0;
  const fuelCost = qty * state.currentRate;
  const total = fuelCost + state.deliveryFee;

  $('sum-qty').textContent = `${qty} gal`;
  $('sum-fuel-cost').textContent = `$${fuelCost.toFixed(2)}`;
  $('sum-delivery-fee').textContent = `$${state.deliveryFee.toFixed(2)}`;
  $('sum-total').textContent = `$${total.toFixed(2)}`;
}

// ── Place order ────────────────────────────────────────────────────────────
function bindPlaceOrder() {
  $('place-btn').addEventListener('click', submitOrder);
}

async function submitOrder() {
  const btn = $('place-btn');
  const qty = parseFloat($('inp-qty').value);

  if (!state.selectedBoat) { showToast('Please select a boat.', 'error'); return; }
  if (!qty || qty < 5)      { showToast('Minimum order is 5 gallons.', 'error'); return; }

  const order = {
    boatId:    state.selectedBoat.id,
    boatName:  state.selectedBoat.name,
    fuelType:  state.currentFuelName,
    fuelRate:  state.currentRate,
    quantity:  qty,
    marina:    $('sel-marina').value,
    slip:      $('inp-slip').value,
    locType:   state.selectedLoc,
    schedule:  state.selectedSched,
    oilAddon:  $('sel-oil').value,
    billing:   $('sel-billing').value,
    notes:     $('inp-notes').value,
    total:     qty * state.currentRate + state.deliveryFee,
  };

  btn.textContent = 'Placing order…';
  btn.disabled = true;

  try {
    await Api.placeOrder(order);
    btn.textContent = '✓ Order placed — on our way!';
    btn.style.background = 'var(--green)';
    showToast('Order confirmed! Estimated arrival ~35 min.', 'success');
    await loadOrders();
    const historyTab = document.querySelector('.tab[data-tab="history"]');
    if (historyTab) historyTab.click();
  } catch (err) {
    showToast(err.message || 'Could not place order. Try again.', 'error');
    btn.textContent = 'Place Order';
    btn.style.background = '';
  } finally {
    btn.disabled = false;
    setTimeout(() => {
      btn.textContent = 'Place Order';
      btn.style.background = '';
    }, 4000);
  }
}

// ── Marina name lookup ─────────────────────────────────────────────────────
const MARINA_NAMES = {
  'havasu-landing': 'Havasu Landing Marina',
  'lake-mohave':    'Lake Mohave Marina',
  'rotary-ramp':    'Rotary Community Park',
  'cattail-cove':   'Cattail Cove State Park',
  'other':          'Custom Location',
};

function formatLocation(o) {
  const marina = MARINA_NAMES[o.marina] || o.marina || o.location || '—';
  return o.slip ? `${marina} · ${o.slip}` : marina;
}

// ── Order history ──────────────────────────────────────────────────────────
async function loadOrders() {
  try {
    state.orders = await Api.getOrders();
  } catch {
    state.orders = MOCK_ORDERS;
  }
  renderOrderHistory();
}

function renderOrderHistory() {
  const body = $('order-history-body');
  if (!state.orders.length) {
    body.innerHTML = '<div style="padding:24px;text-align:center;color:var(--muted);font-size:13px">No orders yet.</div>';
    return;
  }
  body.innerHTML = state.orders.map(o => `
    <div class="tr">
      <div><div class="tr-name">${o.boatName}</div><div class="tr-sub">${o.boatDetail || ''}</div></div>
      <div>${o.fuelType} · ${o.quantity} gal</div>
      <div style="font-size:12px;color:var(--muted)">${formatLocation(o)}</div>
      <div style="font-size:12px">${o.date}</div>
      <div style="font-weight:600">$${Number(o.total).toFixed(2)}</div>
      <div><span class="pill p-${o.status}">${o.status.charAt(0).toUpperCase() + o.status.slice(1)}</span></div>
    </div>
  `).join('');
}

// ── Conditions ─────────────────────────────────────────────────────────────
async function loadConditions() {
  try {
    const c = await Api.getConditions();
    $('cond-water-temp').textContent = c.waterTemp;
    $('cond-wind').textContent       = c.wind;
    $('cond-visibility').textContent = c.visibility;
    $('cond-waves').textContent      = c.waveHeight;
    const accessEl = $('cond-access');
    accessEl.textContent = c.deliveryAccess;
    accessEl.style.color = c.deliveryAccess === 'Open' ? 'var(--green)' : 'var(--warn)';
  } catch {
    // Use mock fallback
    $('cond-water-temp').textContent = '84°F';
    $('cond-wind').textContent       = '6 mph SW';
    $('cond-visibility').textContent = 'Clear';
    $('cond-waves').textContent      = '< 1 ft';
    const a = $('cond-access');
    a.textContent = 'Open';
    a.style.color = 'var(--green)';
  }
  $('weather-badge').textContent = '🌡 107°F · Low Wind';
}

// ── Stats ──────────────────────────────────────────────────────────────────
async function loadStats() {
  try {
    const s = await Api.getStats();
    $('stat-season-gal').innerHTML   = `${s.seasonGallons} <span class="stat-unit">gal</span>`;
    $('stat-season-delta').textContent = s.seasonDelta;
    $('stat-ef-rate').innerHTML      = `${s.ethanolFreeRate}<span class="stat-unit">/gal</span>`;
    $('stat-ef-delta').textContent   = s.ethanolFreeDelta;
    $('stat-boats').textContent      = s.boatsRegistered;
    $('stat-boats-sub').textContent  = s.boatsSub;
    $('stat-eta').innerHTML          = `${s.etaMinutes} <span class="stat-unit">min</span>`;
  } catch {
    $('stat-season-gal').innerHTML   = `480 <span class="stat-unit">gal</span>`;
    $('stat-season-delta').className = 'stat-sub up';
    $('stat-season-delta').textContent = '↑ 18% vs last year';
    $('stat-ef-rate').innerHTML      = `$5.89<span class="stat-unit">/gal</span>`;
    $('stat-ef-delta').textContent   = '↑ $0.20 this week';
    $('stat-boats').textContent      = '3';
    $('stat-boats-sub').textContent  = '1 needs fuel now';
    $('stat-eta').innerHTML          = `35 <span class="stat-unit">min</span>`;
  }
}

// ── Price lock time ────────────────────────────────────────────────────────
function setPriceLockTime() {
  const d = new Date();
  d.setHours(d.getHours() + 2);
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  const ampm = d.getHours() >= 12 ? 'PM' : 'AM';
  $('price-lock-time').textContent = `${h}:${m} ${ampm}`;
}

// ── Toast ──────────────────────────────────────────────────────────────────
function showToast(msg, type = '') {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// ── Mock data (used while backend is being wired up) ───────────────────────
const MOCK_BOATS = [
  { id: 'b1', name: 'Desert Storm', year: 2019, make: 'Mastercraft', model: 'X22',    slip: 'Slip 14A', fuelPct: 16, rangeMiles: 22,  ownerContact: 'Chris Navarro · (928) 555-0142' },
  { id: 'b2', name: 'Lake Runner',  year: 2021, make: 'Sea Ray',     model: '270',    slip: 'Slip 7B',  fuelPct: 38, rangeMiles: 95,  ownerContact: '' },
  { id: 'b3', name: 'Havasu Drifter', year: 2018, make: 'Yamaha',   model: 'AR240',  slip: 'Slip 3C',  fuelPct: 72, rangeMiles: 210, ownerContact: '' },
];

const MOCK_ORDERS = [
  { boatName: 'Havasu Drifter', boatDetail: 'Yamaha AR240 · Slip 3C', fuelType: 'Ethanol-Free', quantity: 55, location: 'Lake Mohave Marina', date: 'Jun 1, 9:00 AM',   total: 336.95, status: 'delivered' },
  { boatName: 'Desert Storm',   boatDetail: 'Mastercraft X22 · Slip 14A', fuelType: 'Ethanol-Free', quantity: 40, location: 'Havasu Landing', date: 'Jun 2, 11:30 AM', total: 247.60, status: 'enroute'   },
  { boatName: 'Lake Runner',    boatDetail: 'Sea Ray 270 · Slip 7B',  fuelType: '93 Premium',    quantity: 30, location: 'Havasu Landing', date: 'Jun 2, 3:00 PM',  total: 179.70, status: 'scheduled' },
  { boatName: 'Desert Storm',   boatDetail: 'Mastercraft X22 · Slip 14A', fuelType: 'Ethanol-Free', quantity: 60, location: 'Havasu Landing', date: 'May 28, 8:00 AM', total: 365.40, status: 'delivered' },
];
