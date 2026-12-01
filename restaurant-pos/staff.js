// ฐานข้อมูลเมนูหมูจุ่ม & เครื่องดื่ม
const MENU_ITEMS = [
  { id: 1, icon: "🍲", name: "ชุดหมูจุ่มรวมมิตร (เล็ก)", desc: "หมูนุ่ม ตับ หมึก กุ้ง ชุดผัก วุ้นเส้น", cat: "ชุดหมูจุ่ม", price: 159, type: "set", station: "kitchen" },
  { id: 2, icon: "🥘", name: "ชุดหมูจุ่มรวมมิตร (ใหญ่)", desc: "ชุดใหญ่จุใจ พร้อมไข่ไก่ 2 ฟอง", cat: "ชุดหมูจุ่ม", price: 249, type: "set", station: "kitchen" },
  { id: 3, icon: "🥩", name: "ชุดหมูจุ่มเนื้อโคขุน", desc: "เนื้อสไลซ์นุ่มละมุน + ชุดผักรวม", cat: "ชุดหมูจุ่ม", price: 199, type: "set", station: "kitchen" },
  { id: 4, icon: "🥓", name: "สันคอหมูสไลซ์ (ถาด)", desc: "สไลซ์บางกำลังดี", cat: "เนื้อสัตว์ & ทะเล", price: 49, type: "normal", station: "kitchen" },
  { id: 5, icon: "🍖", name: "หมูสามชั้นสไลซ์ (ถาด)", desc: "มันแทรกนุ่มเด้ง", cat: "เนื้อสัตว์ & ทะเล", price: 49, type: "normal", station: "kitchen" },
  { id: 6, icon: "🦐", name: "กุ้งสด & ปลาหมึก (ถาด)", desc: "สดใหม่เด้งกรอบ", cat: "เนื้อสัตว์ & ทะเล", price: 69, type: "normal", station: "kitchen" },
  { id: 7, icon: "🥬", name: "ชุดผักรวมเพื่อสุขภาพ", desc: "ผักบุ้ง กะหล่ำปลี โหระพา เห็ดเข็มทอง", cat: "ผัก & เส้น", price: 35, type: "normal", station: "kitchen" },
  { id: 8, icon: "🍜", name: "วุ้นเส้น / มาม่า / ไข่ไก่", desc: "ชุดเส้นพร้อมไข่ไก่ 1 ฟอง", cat: "ผัก & เส้น", price: 25, type: "normal", station: "kitchen" },
  { id: 9, icon: "🧋", name: "ชาไทยเย็น", desc: "หอมชาเข้มข้น หวานมัน", cat: "เมนูน้ำ", price: 35, type: "drink", station: "bar" },
  { id: 10, icon: "🍵", name: "ชาเขียวนมเย็น", desc: "มัทฉะหอมละมุน", cat: "เมนูน้ำ", price: 35, type: "drink", station: "bar" },
  { id: 11, icon: "🌼", name: "น้ำเก๊กฮวยเย็น", desc: "ต้มสดชื่น แก้เผ็ดร้อน", cat: "เมนูน้ำ", price: 25, type: "drink", station: "bar" },
  { id: 12, icon: "🧊", name: "น้ำแข็ง (ถัง) + น้ำเปล่า", desc: "ชุดน้ำดื่มประจำโต๊ะ", cat: "เมนูน้ำ", price: 30, type: "normal", station: "bar" }
];

let currentTable = "โต๊ะ 1";
let currentCat = "ทั้งหมด";
let custCart = [];
let selectedItem = null;

// สร้างตัวเลือกโต๊ะ 1 - 40
const tableSelect = document.getElementById('cust-table-select');
for (let i = 1; i <= 40; i++) {
  const opt = document.createElement('option');
  opt.value = `โต๊ะ ${i}`;
  opt.textContent = `โต๊ะ ${i}`;
  tableSelect.appendChild(opt);
}

tableSelect.addEventListener('change', (e) => {
  currentTable = e.target.value;
  updateOrderedBadge();
});

// แสดงรายการเมนู
function renderCustomerMenu() {
  const list = document.getElementById('cust-menu-list');
  list.innerHTML = '';
  const filtered = MENU_ITEMS.filter(m => currentCat === "ทั้งหมด" || m.cat === currentCat);

  filtered.forEach(item => {
    const card = document.createElement('div');
    card.className = 'food-card';
    card.innerHTML = `
      <div>
        <div class="food-icon">${item.icon}</div>
        <div class="food-title">${item.name}</div>
        <div class="food-desc">${item.desc}</div>
      </div>
      <div class="food-bottom">
        <span class="food-price">${item.price} ฿</span>
        <button class="btn-add">+</button>
      </div>
    `;
    card.querySelector('.btn-add').addEventListener('click', () => openItemOption(item));
    list.appendChild(card);
  });
}

document.querySelectorAll('.cat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCat = btn.dataset.cat;
    renderCustomerMenu();
  });
});

// เปิด Modal ปรับแต่ง (น้ำซุป / ความหวาน)
function openItemOption(item) {
  selectedItem = item;
  const optArea = document.getElementById('modal-options-area');
  document.getElementById('modal-item-title').textContent = `${item.name} (${item.price}฿)`;
  document.getElementById('cust-note-input').value = '';
  optArea.innerHTML = '';

  if (item.type === 'set') {
    optArea.innerHTML = `
      <div class="option-title">เลือกน้ำซุปหมูจุ่ม:</div>
      <div class="chip-list">
        <label class="chip-item"><input type="radio" name="opt1" value="ซุปใสสมุนไพร" checked><span>ซุปใสสมุนไพร</span></label>
        <label class="chip-item"><input type="radio" name="opt1" value="ซุปแจ่วฮ้อน"><span>ซุปแจ่วฮ้อน</span></label>
        <label class="chip-item"><input type="radio" name="opt1" value="ซุปหมาล่า"><span>ซุปหมาล่า 🔥</span></label>
      </div>
    `;
  } else if (item.type === 'drink') {
    optArea.innerHTML = `
      <div class="option-title">ระดับความหวาน:</div>
      <div class="chip-list">
        <label class="chip-item"><input type="radio" name="opt1" value="หวานปกติ (100%)" checked><span>หวานปกติ 100%</span></label>
        <label class="chip-item"><input type="radio" name="opt1" value="หวานน้อย (50%)"><span>หวานน้อย 50%</span></label>
        <label class="chip-item"><input type="radio" name="opt1" value="ไม่หวาน (0%)"><span>ไม่หวาน 0%</span></label>
      </div>
    `;
  }

  document.getElementById('cust-custom-modal').classList.add('show');
}

document.getElementById('close-custom-modal').addEventListener('click', () => {
  document.getElementById('cust-custom-modal').classList.remove('show');
});

document.getElementById('cust-add-cart-btn').addEventListener('click', () => {
  const optEl = document.querySelector('input[name="opt1"]:checked');
  const note = document.getElementById('cust-note-input').value.trim();
  const detail = optEl ? optEl.value : 'มาตรฐาน';

  custCart.push({
    name: selectedItem.name,
    detail: detail,
    note: note,
    price: selectedItem.price,
    station: selectedItem.station
  });

  document.getElementById('cust-custom-modal').classList.remove('show');
  updateCartBar();
});

function updateCartBar() {
  const bar = document.getElementById('bottom-cart-bar');
  if (custCart.length === 0) {
    bar.style.display = 'none';
    return;
  }
  bar.style.display = 'flex';
  const total = custCart.reduce((s, i) => s + i.price, 0);
  document.getElementById('cust-cart-qty').textContent = custCart.length;
  document.getElementById('cust-cart-total').textContent = `${total} ฿`;
}

// เปิดตะกร้า & ส่งออเดอร์เข้า LocalStorage (เชื่อมกับหน้าร้าน)
document.getElementById('open-cart-modal').addEventListener('click', () => {
  document.getElementById('modal-table-label').textContent = currentTable;
  const list = document.getElementById('cust-cart-items');
  list.innerHTML = custCart.map((item, idx) => `
    <div class="cart-row">
      <div>
        <strong>${item.name}</strong>
        <div style="font-size:0.8rem;color:#64748b;">${item.detail} ${item.note ? `(${item.note})` : ''}</div>
      </div>
      <div>
        <strong>${item.price} ฿</strong>
        <button onclick="removeCustItem(${idx})" style="color:red;border:none;background:none;margin-left:6px;cursor:pointer;">ลบ</button>
      </div>
    </div>
  `).join('');
  const total = custCart.reduce((s, i) => s + i.price, 0);
  document.getElementById('modal-cart-total').textContent = `${total} ฿`;
  document.getElementById('cust-cart-modal').classList.add('show');
});

window.removeCustItem = function(idx) {
  custCart.splice(idx, 1);
  updateCartBar();
  document.getElementById('open-cart-modal').click();
  if (custCart.length === 0) document.getElementById('cust-cart-modal').classList.remove('show');
};

document.getElementById('close-cart-modal').addEventListener('click', () => {
  document.getElementById('cust-cart-modal').classList.remove('show');
});

document.getElementById('confirm-send-order').addEventListener('click', () => {
  if (custCart.length === 0) return;

  const orders = JSON.parse(localStorage.getItem('moojum_orders') || '[]');
  orders.push({
    orderId: 'ORD-' + Date.now(),
    table: currentTable,
    items: [...custCart],
    status: 'pending',
    time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
  });
  localStorage.setItem('moojum_orders', JSON.stringify(orders));

  custCart = [];
  updateCartBar();
  updateOrderedBadge();
  document.getElementById('cust-cart-modal').classList.remove('show');
  alert(`ส่งรายการอาหารของ ${currentTable} เข้าครัวเรียบร้อยแล้ว!`);
});

// แจ้งเตือนเรียกพนักงาน / ขอเช็กบิล
function sendServiceAlert(type) {
  const alerts = JSON.parse(localStorage.getItem('moojum_alerts') || '[]');
  alerts.push({
    id: Date.now(),
    table: currentTable,
    type: type,
    time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
  });
  localStorage.setItem('moojum_alerts', JSON.stringify(alerts));
  alert(`แจ้ง "${type}" สำหรับ ${currentTable} ไปยังเคาน์เตอร์เรียบร้อยครับ`);
}

document.getElementById('call-staff-btn').addEventListener('click', () => sendServiceAlert('เรียกพนักงาน'));
document.getElementById('request-bill-btn').addEventListener('click', () => sendServiceAlert('ขอเช็กบิล'));

// ดูรายการที่สั่งไปแล้ว
function updateOrderedBadge() {
  const orders = JSON.parse(localStorage.getItem('moojum_orders') || '[]');
  const myItems = orders.filter(o => o.table === currentTable).flatMap(o => o.items);
  document.getElementById('ordered-count').textContent = myItems.length;
}

document.getElementById('view-history-btn').addEventListener('click', () => {
  const orders = JSON.parse(localStorage.getItem('moojum_orders') || '[]');
  const myItems = orders.filter(o => o.table === currentTable).flatMap(o => o.items);
  document.getElementById('hist-table-label').textContent = currentTable;

  const list = document.getElementById('cust-history-list');
  if (myItems.length === 0) {
    list.innerHTML = '<p style="text-align:center;padding:1.5rem;color:#64748b;">ยังไม่มีรายการที่สั่งในโต๊ะนี้</p>';
    document.getElementById('hist-total-price').textContent = '0 ฿';
  } else {
    list.innerHTML = myItems.map(i => `
      <div class="cart-row">
        <span>${i.name} (${i.detail})</span>
        <strong>${i.price} ฿</strong>
      </div>
    `).join('');
    const total = myItems.reduce((s, i) => s + i.price, 0);
    document.getElementById('hist-total-price').textContent = `${total} ฿`;
  }
  document.getElementById('cust-history-modal').classList.add('show');
});

document.getElementById('close-history-modal').addEventListener('click', () => {
  document.getElementById('cust-history-modal').classList.remove('show');
});

renderCustomerMenu();
updateOrderedBadge();