const DB_URL = "https://earthfishing-default-rtdb.asia-southeast1.firebasedatabase.app";

const STAFF_MENU = [
  { id: 1, name: "ชุดหมูจุ่มรวมมิตร (เล็ก)", price: 159, station: "kitchen" },
  { id: 2, name: "ชุดหมูจุ่มรวมมิตร (ใหญ่)", price: 249, station: "kitchen" },
  { id: 3, name: "ชุดหมูจุ่มเนื้อโคขุน", price: 199, station: "kitchen" },
  { id: 4, name: "สันคอหมูสไลซ์", price: 49, station: "kitchen" },
  { id: 5, name: "หมูสามชั้นสไลซ์", price: 49, station: "kitchen" },
  { id: 6, name: "กุ้งสด & ปลาหมึก", price: 69, station: "kitchen" },
  { id: 7, name: "ชุดผักรวม", price: 35, station: "kitchen" },
  { id: 8, name: "วุ้นเส้น / ไข่ไก่", price: 25, station: "kitchen" },
  { id: 9, name: "ชาไทยเย็น", price: 35, station: "bar" },
  { id: 10, name: "ชาเขียวนมเย็น", price: 35, station: "bar" },
  { id: 11, name: "น้ำเก๊กฮวยเย็น", price: 25, station: "bar" },
  { id: 12, name: "น้ำแข็ง (ถัง) + น้ำเปล่า", price: 30, station: "bar" }
];

let currentZone = "all";
let currentStation = "all";
let staffCart = [];
let ordersCache = [];
let alertsCache = [];
let selectedBillTable = null;

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.view).classList.add('active');
    renderAll();
  });
});

async function syncFromFirebase() {
  try {
    const [ordRes, altRes] = await Promise.all([
      fetch(`${DB_URL}/orders.json`),
      fetch(`${DB_URL}/alerts.json`)
    ]);
    const ordData = await ordRes.json();
    const altData = await altRes.json();

    ordersCache = ordData ? Object.entries(ordData).map(([firebaseKey, val]) => ({ firebaseKey, ...val })) : [];
    alertsCache = altData ? Object.entries(altData).map(([firebaseKey, val]) => ({ firebaseKey, ...val })) : [];
    renderAll();
  } catch (err) {
    console.error("ซิงค์ข้อมูลกับ Firebase ไม่สำเร็จ:", err);
  }
}

function render40Tables() {
  const grid = document.getElementById('grid-40-tables');
  grid.innerHTML = '';

  for (let i = 1; i <= 40; i++) {
    if (currentZone === 'A' && i > 20) continue;
    if (currentZone === 'B' && i <= 20) continue;

    const tableName = `โต๊ะ ${i}`;
    const tableOrders = ordersCache.filter(o => o.table === tableName);
    const isOccupied = tableOrders.length > 0;
    if (currentZone === 'occupied' && !isOccupied) continue;

    const total = tableOrders.reduce((sum, o) => sum + (o.items || []).reduce((s, item) => s + item.price, 0), 0);

    const tile = document.createElement('div');
    tile.className = `table-tile ${isOccupied ? 'occupied' : ''}`;
    tile.innerHTML = `
      <div class="t-name">${tableName}</div>
      <div class="t-status">${isOccupied ? `${total} ฿` : 'ว่าง'}</div>
    `;
    tile.addEventListener('click', () => {
      selectedBillTable = tableName;
      openTableBill(tableName);
    });
    grid.appendChild(tile);
  }

  if (selectedBillTable) {
    openTableBill(selectedBillTable);
  }
}

document.querySelectorAll('.zone-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.zone-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentZone = btn.dataset.zone;
    render40Tables();
  });
});

function openTableBill(tableName) {
  const panel = document.getElementById('staff-bill-panel');
  const tableOrders = ordersCache.filter(o => o.table === tableName);
  const allItems = tableOrders.flatMap(o => o.items || []);
  const total = allItems.reduce((s, i) => s + i.price, 0);

  panel.innerHTML = `
    <h3>จัดการ ${tableName}</h3>
    <div class="qr-preview">
      <div style="font-size:2rem;">📱</div>
      <strong>QR Code สั่งอาหาร (${tableName})</strong>
      <div style="font-size:0.78rem;color:#64748b;">เปิดลิงก์ customer.html แล้วเลือก ${tableName}</div>
    </div>
    <hr style="margin:0.75rem 0;border:0;border-top:1px solid #e2e8f0;">
    ${allItems.length === 0 ? '<p style="color:#64748b;text-align:center;margin:2rem 0;">โต๊ะว่าง ยังไม่มีรายการอาหาร</p>' : `
      <div style="max-height:260px;overflow-y:auto;">
        ${allItems.map(i => `
          <div class="bill-row">
            <span>${i.name} <small style="color:#64748b;">(${i.detail})</small></span>
            <strong>${i.price} ฿</strong>
          </div>
        `).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;font-size:1.25rem;font-weight:700;margin-top:1rem;">
        <span>ยอดสุทธิ</span>
        <span style="color:#d97706;">${total} ฿</span>
      </div>
      <button class="btn-action-primary" onclick="closeAndPayTable('${tableName}')">💰 รับชำระเงิน & เคลียร์โต๊ะ</button>
    `}
  `;
}

window.closeAndPayTable = async function(tableName) {
  const targetOrders = ordersCache.filter(o => o.table === tableName);
  await Promise.all(
    targetOrders.map(o => fetch(`${DB_URL}/orders/${o.firebaseKey}.json`, { method: 'DELETE' }))
  );
  await syncFromFirebase();
  document.getElementById('staff-bill-panel').innerHTML = `<p class="placeholder-text">ปิดบิล ${tableName} เรียบร้อยแล้ว!</p>`;
};

function renderStaffKDS() {
  const cols = {
    pending: document.getElementById('kds-pending'),
    cooking: document.getElementById('kds-cooking'),
    done: document.getElementById('kds-done')
  };
  Object.values(cols).forEach(c => c.innerHTML = '');

  let activeBadge = 0;

  ordersCache.forEach(order => {
    const filteredItems = (order.items || []).filter(i => currentStation === 'all' || i.station === currentStation);
    if (filteredItems.length === 0) return;

    if (order.status !== 'done') activeBadge++;

    const card = document.createElement('div');
    card.className = 'ticket-card';
    card.innerHTML = `
      <div class="ticket-top">
        <span>${order.table}</span>
        <span>${order.time || ''} น.</span>
      </div>
      ${filteredItems.map(i => `
        <div style="margin-bottom:5px;font-size:0.9rem;">
          • <strong>${i.name}</strong> (${i.detail})
          <span class="station-tag">${i.station === 'bar' ? '🧋 บาร์น้ำ' : '🍲 ครัว'}</span>
          ${i.note ? `<div style="color:#dc2626;font-size:0.8rem;">⚠️ ${i.note}</div>` : ''}
        </div>
      `).join('')}
      ${order.status === 'pending' ? `<button class="btn-kds" onclick="updateOrderStatus('${order.firebaseKey}', 'cooking')">🔥 เริ่มทำ</button>` : ''}
      ${order.status === 'cooking' ? `<button class="btn-kds" style="background:#16a34a;" onclick="updateOrderStatus('${order.firebaseKey}', 'done')">✅ เสร็จแล้ว</button>` : ''}
    `;
    cols[order.status].appendChild(card);
  });

  document.getElementById('kds-count-badge').textContent = activeBadge;
}

window.updateOrderStatus = async function(firebaseKey, status) {
  await fetch(`${DB_URL}/orders/${firebaseKey}.json`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  await syncFromFirebase();
};

document.querySelectorAll('.station-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.station-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentStation = btn.dataset.station;
    renderStaffKDS();
  });
});

function initStaffPOS() {
  const sel = document.getElementById('staff-pos-table');
  for (let i = 1; i <= 40; i++) {
    const opt = document.createElement('option');
    opt.value = `โต๊ะ ${i}`;
    opt.textContent = `โต๊ะ ${i}`;
    sel.appendChild(opt);
  }

  const grid = document.getElementById('staff-menu-grid');
  STAFF_MENU.forEach(item => {
    const card = document.createElement('div');
    card.className = 'staff-menu-card';
    card.innerHTML = `<strong>${item.name}</strong><div style="color:#d97706;margin-top:4px;">${item.price} ฿</div>`;
    card.addEventListener('click', () => {
      staffCart.push({ ...item, detail: 'มาตรฐาน', note: '' });
      renderStaffCart();
    });
    grid.appendChild(card);
  });
}

function renderStaffCart() {
  const list = document.getElementById('staff-cart-list');
  list.innerHTML = staffCart.map((i, idx) => `
    <div class="bill-row">
      <span>${i.name}</span>
      <div><strong>${i.price} ฿</strong> <button onclick="removeStaffCart(${idx})" style="color:red;border:none;background:none;cursor:pointer;">x</button></div>
    </div>
  `).join('');
  const total = staffCart.reduce((s, i) => s + i.price, 0);
  document.getElementById('staff-cart-total').textContent = `${total} ฿`;
}

window.removeStaffCart = function(idx) {
  staffCart.splice(idx, 1);
  renderStaffCart();
};

document.getElementById('staff-send-order').addEventListener('click', async () => {
  if (staffCart.length === 0) return;
  const table = document.getElementById('staff-pos-table').value;
  await fetch(`${DB_URL}/orders.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderId: 'ORD-' + Date.now(),
      table: table,
      items: [...staffCart],
      status: 'pending',
      time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
    })
  });
  staffCart = [];
  renderStaffCart();
  await syncFromFirebase();
  alert(`ส่งออเดอร์ ${table} เข้าครัวเรียบร้อย!`);
});

function checkCustomerAlerts() {
  const banner = document.getElementById('staff-alert-banner');
  if (alertsCache.length > 0) {
    const latest = alertsCache[alertsCache.length - 1];
    banner.textContent = `🔔 ${latest.table}: ${latest.type} (${latest.time}) [คลิกเพื่อรับทราบ]`;
    banner.classList.add('has-alert');
  } else {
    banner.textContent = 'ไม่มีการแจ้งเตือนใหม่';
    banner.classList.remove('has-alert');
  }
}

document.getElementById('staff-alert-banner').addEventListener('click', async () => {
  await fetch(`${DB_URL}/alerts.json`, { method: 'DELETE' });
  await syncFromFirebase();
});

function renderAll() {
  render40Tables();
  renderStaffKDS();
  checkCustomerAlerts();
}

initStaffPOS();
syncFromFirebase();
setInterval(syncFromFirebase, 2500);
