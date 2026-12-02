function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function button(label, action) {
  const node = element('button', label, 'secondary');
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

const key = 'hashim-shopsphere-v1';
const products = [
  {id: 'notebook', name: 'Grid Notebook', category: 'Desk', price: 1200, detail: 'Dot-grid pages for sketches and notes.'},
  {id: 'stand', name: 'Aluminum Laptop Stand', category: 'Desk', price: 3900, detail: 'A compact riser for a tidy desk.'},
  {id: 'pouch', name: 'Canvas Tech Pouch', category: 'Travel', price: 2400, detail: 'Keep cables and adapters together.'},
  {id: 'bottle', name: 'Insulated Bottle', category: 'Travel', price: 2800, detail: 'A stainless-steel bottle for your commute.'}
];
const specifications = {
  notebook: {Format: 'A5 · 148 × 210 mm', Paper: '160 dot-grid pages', Binding: 'Cloth cover with elastic closure'},
  stand: {Material: 'Brushed aluminum', Footprint: '24 × 19 cm', Features: 'Raised deck with an open cable path'},
  pouch: {Material: 'Woven canvas', Size: '20 × 12 × 6 cm', Storage: 'Zip closure with two inner sleeves'},
  bottle: {Capacity: '500 ml', Material: 'Double-wall stainless steel', Care: 'Hand wash and air dry'}
};

function productDetails(product) {
  const details = element('details', '', 'specs');
  details.append(element('summary', 'Product details'));
  const list = element('dl');
  for (const [label, value] of Object.entries(specifications[product.id])) {
    list.append(element('dt', label), element('dd', value));
  }
  details.append(list);
  return details;
}

let cart = load(key, {});
const money = cents => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'}).format(cents / 100);
const catalog = document.querySelector('#catalog');
const items = document.querySelector('#items');
const checkout = document.querySelector('#checkout');
const notice = document.querySelector('#notice');

function change(product, amount) {
  const quantity = (cart[product.id] ?? 0) + amount;
  if (quantity > 0) cart[product.id] = quantity;
  else delete cart[product.id];
  save(key, cart);
  renderCart();
  notice.textContent = product.name + ' quantity ' + quantity;
}

function renderCatalog() {
  const query = document.querySelector('#search').value.trim().toLowerCase();
  const category = document.querySelector('#category').value;
  const visible = products.filter(product => product.name.toLowerCase().includes(query) &&
    (category === 'All' || product.category === category));
  catalog.replaceChildren();
  if (!visible.length) catalog.append(element('p', 'No matching products.'));
  for (const product of visible) {
    const card = element('article', '', 'card');
    const photo = element('div', '', 'photo ' + product.id);
    photo.setAttribute('aria-hidden', 'true');
    photo.append(element('span', '', 'object'));
    card.append(photo, element('p', product.category, 'eyebrow'), element('h2', product.name),
      element('p', product.detail), productDetails(product), element('p', money(product.price), 'price'),
      button('Add to cart', () => change(product, 1)));
    catalog.append(card);
  }
}

function renderCart() {
  let total = 0;
  items.replaceChildren();
  for (const product of products) {
    const quantity = cart[product.id] ?? 0;
    if (!quantity) continue;
    total += quantity * product.price;
    const row = element('div', '', 'actions');
    row.append(element('span', product.name + ' × ' + quantity + ' · ' + money(product.price * quantity)),
      button('Remove one', () => change(product, -1)), button('Add one', () => change(product, 1)));
    items.append(row);
  }
  if (!total) items.append(element('p', 'Your cart is empty.'));
  document.querySelector('#total').textContent = 'Total ' + money(total);
  checkout.disabled = total === 0;
}

document.querySelector('#search').addEventListener('input', renderCatalog);
document.querySelector('#category').addEventListener('change', renderCatalog);
function renderReceipt(order) {
  if (!order) return;
  const panel = element('details', '', 'receipt-panel');
  panel.open = true;
  panel.append(element('summary', 'Last demo order'));
  const lines = element('ul');
  for (const line of order.lines) lines.append(element('li', line));
  panel.append(element('p', new Date(order.at).toLocaleString()), lines, element('strong', order.total));
  document.querySelector('#receipt').replaceChildren(panel);
}

renderReceipt(load('hashim-last-demo-order', null));
checkout.addEventListener('click', () => {
  const lines = products.filter(product => cart[product.id]).map(product =>
    product.name + ' × ' + cart[product.id] + ' · ' + money(product.price * cart[product.id]));
  const order = {at: new Date().toISOString(), lines, total: document.querySelector('#total').textContent};
  save('hashim-last-demo-order', order);
  renderReceipt(order);
  cart = {};
  save(key, cart);
  renderCart();
  notice.textContent = 'Demo order placed. No payment was collected.';
});
renderCatalog();
renderCart();
