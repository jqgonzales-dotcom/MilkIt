// ==================== HELPER FUNCTIONS ====================

// Formats milk tea items from database/API into usable object structure
function formatMilkTea(item) {
  return {
    name: item.name, // Milk tea name
    priceSmall: parseFloat(item.price_small), // Small size price
    priceMed: parseFloat(item.price_med), // Medium size price
    priceLarge: parseFloat(item.price_large), // Large size price
    desc: item.description, // Description of item
    img: item.img_svg, // Image source
    stars: item.stars || 5 // Default stars if none provided
  };
}

// Formats simple menu items with only one price
function formatSimple(item, singlePriceKey = 'price_single') {
  return {
    name: item.name, // Item name
    price: parseFloat(item[singlePriceKey]), // Single price
    desc: item.description, // Description
    img: item.img_svg, // Image source
    stars: item.stars || 5 // Default stars
  };
}

// Displays small notification toast on screen
function showToast(msg) {
  let d = document.createElement('div');
  d.textContent = msg;

  // Toast styling
  d.style.cssText =
    'position:fixed; bottom:80px; right:20px; background:#8bc34a; color:#1A0F0A; padding:10px 20px; border-radius:30px; z-index:10001; font-weight:bold;';

  document.body.appendChild(d);

  // Remove toast after 2 seconds
  setTimeout(() => d.remove(), 2000);
}

// ==================== CART STATE ====================

// Stores all cart items
let cart = [];

// Unique ID generator for cart items
let nextId = 1;

// Saves cart into localStorage
function saveCart() {
  localStorage.setItem('milkItCart', JSON.stringify(cart));
  updateCartUI();
}

// Adds simple item into cart
function addToCartSimple(name, price) {
  cart.push({
    id: nextId++,
    name,
    price,
    quantity: 1,
    options: ''
  });

  saveCart();
  animateBadge();
}

// Adds customized milk tea into cart
function addCustomized(
  itemName,
  sizeName,
  sizePrice,
  addonsList,
  coffeeType,
  sugarLevel,
  lessIceFlag,
  extraCost
) {
  // Final computed price
  const finalPrice = sizePrice + extraCost;

  // Build customization text
  let opts =
    `${sizeName}, ` +
    `${coffeeType === 'coffee' ? 'Coffee based' : 'Non-coffee'}, ` +
    `${sugarLevel}% sugar` +
    `${lessIceFlag ? ', less ice' : ''}`;

  // Add add-ons if selected
  if (addonsList.length)
    opts += ` +${addonsList.join('+')}`;

  // Push customized item to cart
  cart.push({
    id: nextId++,
    name: itemName,
    price: finalPrice,
    quantity: 1,
    options: opts
  });

  saveCart();
  animateBadge();
}

// Adds combo meal into cart
function addComboToCart(combo) {
  cart.push({
    id: nextId++,
    name: `${combo.name} Combo`,
    price: combo.comboPrice,
    quantity: 1,
    options: `Includes: ${combo.items.map(i => i.name).join(', ')}`
  });

  saveCart();
  animateBadge();

  // Show success message
  showToast(`${combo.name} added to cart!`);
}

// Animates cart badge when item added
function animateBadge() {
  const b = document.getElementById('cart-count-badge');

  // Enlarge effect
  b.style.transform = 'scale(1.3)';

  // Reset scale
  setTimeout(() => b.style.transform = '', 200);
}

// Clears entire cart
function clearCart() {
  cart = [];
  saveCart();
}

// Updates cart display UI
function updateCartUI() {
  const container = document.getElementById('cart-items-container');
  const totalSpan = document.getElementById('cart-total-amount');
  const badge = document.getElementById('cart-count-badge');

  // Total quantity count
  const itemCount = cart.reduce((a, i) => a + i.quantity, 0);

  badge.innerText = itemCount;

  // If cart empty
  if (!cart.length) {
    container.innerHTML =
      '<div class="empty-cart-msg">Your cart is empty.</div>';

    totalSpan.innerText = '₱0';
    return;
  }

  // Render all cart items
  container.innerHTML = cart.map(item => `
    <div class="cart-item">

      <div class="cart-item-info">

        <div class="cart-item-name">
          ${escapeHtml(item.name)}
        </div>

        ${item.options
          ? `<div class="cart-item-options">
              ${escapeHtml(item.options)}
             </div>`
          : ''}

        <div class="cart-item-price">
          ₱${item.price}
        </div>

      </div>

      <div class="cart-item-controls">

        <!-- Decrease quantity -->
        <button class="cart-qty-btn dec-qty"
                data-id="${item.id}">−</button>

        <span class="cart-qty">${item.quantity}</span>

        <!-- Increase quantity -->
        <button class="cart-qty-btn inc-qty"
                data-id="${item.id}">+</button>

        <!-- Remove item -->
        <button class="remove-item"
                data-id="${item.id}">🗑️</button>

      </div>

    </div>
  `).join('');

  // Calculate total cart price
  totalSpan.innerText =
    `₱${cart.reduce((s, i) =>
      s + (i.price * i.quantity), 0)}`;

  // Decrease quantity button events
  document.querySelectorAll('.dec-qty').forEach(btn =>
    btn.addEventListener('click', () => {

      let id = parseInt(btn.dataset.id);

      let idx = cart.findIndex(i => i.id === id);

      if (idx !== -1) {

        if (cart[idx].quantity > 1)
          cart[idx].quantity--;
        else
          cart.splice(idx, 1);

        saveCart();
      }
    })
  );

  // Increase quantity button events
  document.querySelectorAll('.inc-qty').forEach(btn =>
    btn.addEventListener('click', () => {

      let id = parseInt(btn.dataset.id);

      let idx = cart.findIndex(i => i.id === id);

      if (idx !== -1) {
        cart[idx].quantity++;
        saveCart();
      }
    })
  );

  // Remove item button events
  document.querySelectorAll('.remove-item').forEach(btn =>
    btn.addEventListener('click', () => {

      cart = cart.filter(i =>
        i.id !== parseInt(btn.dataset.id));

      saveCart();
    })
  );
}

// Escapes HTML special characters for security
function escapeHtml(str) {

  if (!str) return '';

  return str.replace(/[&<>]/g, function(m) {

    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';

    return m;
  });
}

// Loads cart from localStorage
function loadCart() {

  let saved = localStorage.getItem('milkItCart');

  if (saved)

    try {

      cart = JSON.parse(saved);

      // Validate array
      if (!Array.isArray(cart))
        cart = [];

      // Set next unique ID
      nextId = cart.length
        ? Math.max(...cart.map(i => i.id), 0) + 1
        : 1;

      updateCartUI();

    } catch(e) {

      cart = [];
    }
}