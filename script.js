const CUTOFF_MINUTES = 10 * 60; // 10:00 AM (600 minutes from midnight)
const STORAGE_KEY = 'annapoorna_tiffin_orders_v1';

function parseTimeToMinutes(timeStr) {
  if (typeof timeStr !== 'string') return null;
  const trimmed = timeStr.trim();

  const match24 = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
  if (match24) {
    const h = parseInt(match24[1], 10);
    const m = parseInt(match24[2], 10);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return h * 60 + m;
    return null;
  }

  const match12 = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(trimmed);
  if (match12) {
    let h = parseInt(match12[1], 10);
    const m = parseInt(match12[2], 10);
    const period = match12[3].toUpperCase();
    if (h < 1 || h > 12 || m < 0 || m > 59) return null;
    if (period === 'AM' && h === 12) h = 0;
    if (period === 'PM' && h !== 12) h += 12;
    return h * 60 + m;
  }

  return null;
}

function formatMinutesTo12h(totalMinutes) {
  const h24 = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  let h12 = h24 % 12;
  if (h12 === 0) h12 = 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

function isWithinCutoff(orderTime) {
  const minutes = parseTimeToMinutes(orderTime);
  if (minutes === null) return false;
  return minutes <= CUTOFF_MINUTES;
}

function processOrder({ officeName, vegQty = 0, nonVegQty = 0, orderTime }) {
  const cleanOffice = typeof officeName === 'string' ? officeName.trim() : '';
  if (!cleanOffice) {
    return { accepted: false, reason: 'Office name is required.', order: null };
  }

  const veg = Number(vegQty);
  const nonVeg = Number(nonVegQty);

  if (!Number.isInteger(veg) || veg < 0 || !Number.isInteger(nonVeg) || nonVeg < 0) {
    return { accepted: false, reason: 'Quantities must be non-negative whole numbers.', order: null };
  }

  if (veg === 0 && nonVeg === 0) {
    return { accepted: false, reason: 'Order must include at least 1 veg or non-veg box.', order: null };
  }

  const minutes = parseTimeToMinutes(orderTime);
  if (minutes === null) {
    return { accepted: false, reason: 'Invalid order time format.', order: null };
  }

  const formattedTime = formatMinutesTo12h(minutes);
  const withinCutoff = minutes <= CUTOFF_MINUTES;

  const order = {
    officeName: cleanOffice,
    vegQty: veg,
    nonVegQty: nonVeg,
    totalQty: veg + nonVeg,
    orderTime: formattedTime,
    status: withinCutoff ? 'ACCEPTED' : 'REJECTED',
    reason: withinCutoff
      ? 'Accepted before 10:00 AM cutoff'
      : `Rejected: Placed at ${formattedTime} (after 10:00 AM cutoff)`
  };

  return { accepted: withinCutoff, reason: order.reason, order };
}

function calculateKitchenTotals(orders) {
  const acceptedOrders = [];
  const rejectedOrders = [];
  let vegKitchenTotal = 0;
  let nonVegKitchenTotal = 0;

  for (const order of orders) {
    if (order && order.status === 'ACCEPTED') {
      acceptedOrders.push(order);
      vegKitchenTotal += order.vegQty || 0;
      nonVegKitchenTotal += order.nonVegQty || 0;
    } else if (order && order.status === 'REJECTED') {
      rejectedOrders.push(order);
    }
  }

  return {
    vegKitchenTotal,
    nonVegKitchenTotal,
    grandTotal: vegKitchenTotal + nonVegKitchenTotal,
    acceptedCount: acceptedOrders.length,
    rejectedCount: rejectedOrders.length,
    acceptedOrders,
    rejectedOrders
  };
}

function getSampleOrders() {
  return [
    { officeName: 'Hebbal software office', vegQty: 40, nonVegQty: 20, orderTime: '9:12 AM' },
    { officeName: 'Saraswathipuram bank branch', vegQty: 15, nonVegQty: 0, orderTime: '9:58 AM' },
    { officeName: 'Law college office', vegQty: 0, nonVegQty: 10, orderTime: '10:04 AM' },
    { officeName: 'Hospital admin', vegQty: 30, nonVegQty: 0, orderTime: '8:40 AM' }
  ].map((item) => processOrder(item).order);
}

// Browser UI initialization (skipped in Node.js test environment)
function initApp() {
  let orders = loadOrders();

  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');
  const orderForm = document.getElementById('orderForm');
  const useCustomTime = document.getElementById('useCustomTime');
  const customTimeControls = document.getElementById('customTimeControls');
  const customTimeInput = document.getElementById('customTimeInput');
  const orderFeedback = document.getElementById('orderFeedback');
  const clockDisplay = document.getElementById('clockDisplay');

  function loadOrders() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return getSampleOrders();
  }

  function saveOrders() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch (e) {}
  }

  function getCurrentISTTime24() {
    return new Date().toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }

  function updateClock() {
    const time24 = getCurrentISTTime24();
    const mins = parseTimeToMinutes(time24);
    const label = formatMinutesTo12h(mins);
    const status = isWithinCutoff(time24) ? 'Orders Open' : 'Cutoff Passed';
    clockDisplay.textContent = `${label} IST (${status})`;
  }

  function switchTab(targetId) {
    tabButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === targetId));
    tabPanels.forEach((panel) => panel.classList.toggle('active', panel.id === targetId));
    if (targetId === 'kitchen-tab') {
      window.location.hash = 'kitchen';
    } else {
      history.replaceState(null, '', window.location.pathname);
    }
  }

  tabButtons.forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
  if (window.location.hash === '#kitchen') switchTab('kitchen-tab');

  useCustomTime.addEventListener('change', () => {
    customTimeControls.classList.toggle('hidden', !useCustomTime.checked);
  });

  document.querySelectorAll('.btn-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      customTimeInput.value = chip.dataset.preset;
    });
  });

  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const officeName = document.getElementById('officeName').value;
    const vegQty = parseInt(document.getElementById('vegQty').value || '0', 10);
    const nonVegQty = parseInt(document.getElementById('nonVegQty').value || '0', 10);
    const orderTime = useCustomTime.checked ? customTimeInput.value : getCurrentISTTime24();

    const result = processOrder({ officeName, vegQty, nonVegQty, orderTime });
    if (result.order) {
      orders.unshift(result.order);
      saveOrders();
      renderAll();
    }

    orderFeedback.classList.remove('hidden', 'success', 'error');
    if (result.accepted) {
      orderFeedback.classList.add('success');
      orderFeedback.textContent = `Confirmed: ${result.order.officeName} (${result.order.vegQty} Veg, ${result.order.nonVegQty} Non-Veg) at ${result.order.orderTime}.`;
      orderForm.reset();
      document.getElementById('vegQty').value = '0';
      document.getElementById('nonVegQty').value = '0';
    } else {
      orderFeedback.classList.add('error');
      orderFeedback.textContent = result.reason;
    }
  });

  document.getElementById('loadSampleBtn').addEventListener('click', () => {
    orders = getSampleOrders();
    saveOrders();
    renderAll();
    orderFeedback.classList.add('hidden');
  });

  document.getElementById('clearOrdersBtn').addEventListener('click', () => {
    orders = [];
    saveOrders();
    renderAll();
    orderFeedback.classList.add('hidden');
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderAll() {
    const totals = calculateKitchenTotals(orders);

    document.getElementById('summaryVeg').textContent = totals.vegKitchenTotal;
    document.getElementById('summaryNonVeg').textContent = totals.nonVegKitchenTotal;
    document.getElementById('summaryTotal').textContent = totals.grandTotal;
    document.getElementById('summaryOrdersCount').textContent = `${totals.acceptedCount} accepted`;

    document.getElementById('kitchenVegTotal').textContent = totals.vegKitchenTotal;
    document.getElementById('kitchenNonVegTotal').textContent = totals.nonVegKitchenTotal;
    document.getElementById('kitchenGrandTotal').textContent = totals.grandTotal;
    document.getElementById('kitchenRejectedBadge').textContent = `${totals.rejectedCount} late orders blocked`;

    const recentList = document.getElementById('recentOrdersList');
    recentList.innerHTML = orders.length === 0
      ? '<p class="muted">No orders yet today. Submit an order or load sample data.</p>'
      : orders.map((o) => `
        <div class="log-item ${o.status === 'REJECTED' ? 'rejected' : ''}">
          <div>
            <strong>${escapeHtml(o.officeName)}</strong>
            <div class="muted" style="margin:0">${o.vegQty} Veg, ${o.nonVegQty} Non-Veg &bull; ${o.orderTime}</div>
          </div>
          <span class="badge ${o.status === 'ACCEPTED' ? 'badge-ok' : 'badge-no'}">${o.status}</span>
        </div>
      `).join('');

    const acceptedBody = document.getElementById('acceptedTableBody');
    acceptedBody.innerHTML = totals.acceptedOrders.length === 0
      ? '<tr><td colspan="5" class="muted">No accepted orders yet.</td></tr>'
      : totals.acceptedOrders.map((o) => `
        <tr>
          <td>${escapeHtml(o.officeName)}</td>
          <td>${o.orderTime}</td>
          <td class="num">${o.vegQty}</td>
          <td class="num">${o.nonVegQty}</td>
          <td class="num"><strong>${o.totalQty}</strong></td>
        </tr>
      `).join('');

    const rejectedBody = document.getElementById('rejectedTableBody');
    rejectedBody.innerHTML = totals.rejectedOrders.length === 0
      ? '<tr><td colspan="4" class="muted">No late orders blocked.</td></tr>'
      : totals.rejectedOrders.map((o) => `
        <tr>
          <td>${escapeHtml(o.officeName)}</td>
          <td>${o.orderTime}</td>
          <td class="num">${o.totalQty}</td>
          <td>${escapeHtml(o.reason)}</td>
        </tr>
      `).join('');
  }

  updateClock();
  setInterval(updateClock, 30000);
  renderAll();
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', initApp);
}

if (typeof module === 'object' && module.exports) {
  module.exports = {
    parseTimeToMinutes,
    formatMinutesTo12h,
    isWithinCutoff,
    processOrder,
    calculateKitchenTotals,
    getSampleOrders
  };
}
