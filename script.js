// Cart State Management (localStorage)
function getCart() {
    return JSON.parse(localStorage.getItem('ala_el_saree_cart') || '[]');
}

function saveCart(cart) {
    localStorage.setItem('ala_el_saree_cart', JSON.stringify(cart));
    updateCartBadge();
}

function updateCartBadge() {
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    const cart = getCart();
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    badge.textContent = totalQty;
}

function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2800);
}

function addToCart(name, price, category) {
    const cart = getCart();
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, category, qty: 1 });
    }
    saveCart(cart);
    showToast('Added "' + name + '" to your cart!');
}

// Catalog Filtering & Live Search (Restaurants, Supermarket, Pharmacy)
function filterItems(category, btnElement) {
    if (btnElement) {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btnElement.classList.add('active');
    }
    const searchVal = (document.getElementById('search-box')?.value || '').toLowerCase();
    document.querySelectorAll('.product-card').forEach(card => {
        const cardCat = card.getAttribute('data-category');
        const cardTitle = card.querySelector('h3').textContent.toLowerCase();
        const matchCat = category === 'all' || cardCat === category;
        const matchText = cardTitle.includes(searchVal);
        card.style.display = (matchCat && matchText) ? 'flex' : 'none';
    });
}

function searchItems() {
    const activeBtn = document.querySelector('.filter-btn.active');
    const currentCat = activeBtn ? activeBtn.getAttribute('data-filter') : 'all';
    filterItems(currentCat, null);
}

// Delivery Fee & ETA Calculator (services.html)
function calculateDelivery() {
    const zoneFee = parseFloat(document.getElementById('zone-select').value);
    const speedMultiplier = parseFloat(document.getElementById('speed-select').value);
    const weight = parseFloat(document.getElementById('weight-input').value) || 1;
    const total = Math.round((zoneFee + (weight * 3)) * speedMultiplier);
    const eta = speedMultiplier > 1 ? '15 - 20 mins' : '25 - 35 mins';
    document.getElementById('calc-result').innerHTML =
        'Estimated Fee: <strong style="color:#ff6b35;">' + total + ' EGP</strong> &bull; Arrival Time: <strong style="color:#10b981;">' + eta + '</strong>';
}

// Cart Page Rendering & Promo Codes (cart.html)
let appliedDiscount = 0;
let freeShipping = false;

function renderCartPage() {
    const tbody = document.getElementById('cart-tbody');
    if (!tbody) return;
    const cart = getCart();
    if (cart.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:30px; color:#94a3b8;">Your cart is empty. Explore Restaurants, Supermarket, or Pharmacy!</td></tr>';
        updateSummary(0);
        return;
    }
    let subtotal = 0;
    tbody.innerHTML = cart.map((item, idx) => {
        const lineTotal = item.price * item.qty;
        subtotal += lineTotal;
        return `<tr>
            <td><strong>${item.name}</strong><br><small style="color:#94a3b8;">${item.category}</small></td>
            <td>${item.price} EGP</td>
            <td>
                <button class="qty-btn" onclick="changeQty(${idx}, -1)">-</button>
                <span style="margin:0 10px;">${item.qty}</span>
                <button class="qty-btn" onclick="changeQty(${idx}, 1)">+</button>
            </td>
            <td style="color:#ff6b35; font-weight:bold;">${lineTotal} EGP</td>
            <td><button class="qty-btn" style="color:#f87171;" onclick="removeItem(${idx})">&times;</button></td>
        </tr>`;
    }).join('');
    updateSummary(subtotal);
}

function changeQty(index, delta) {
    const cart = getCart();
    cart[index].qty += delta;
    if (cart[index].qty <= 0) cart.splice(index, 1);
    saveCart(cart);
    renderCartPage();
}

function removeItem(index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCartPage();
}

function applyPromo() {
    const code = (document.getElementById('promo-input').value || '').trim().toUpperCase();
    if (code === 'SAREE20') {
        appliedDiscount = 0.20;
        freeShipping = false;
        showToast('Promo SAREE20 applied: 20% OFF!');
    } else if (code === 'FREEDEL') {
        appliedDiscount = 0;
        freeShipping = true;
        showToast('Promo FREEDEL applied: Free Delivery!');
    } else {
        appliedDiscount = 0;
        freeShipping = false;
        showToast('Invalid promo code. Try SAREE20 or FREEDEL.');
    }
    renderCartPage();
}

function updateSummary(subtotal) {
    const delivery = subtotal === 0 ? 0 : (freeShipping ? 0 : 25);
    const discountAmount = Math.round(subtotal * appliedDiscount);
    const grandTotal = Math.max(0, subtotal - discountAmount + delivery);
    if (document.getElementById('sub-val')) document.getElementById('sub-val').textContent = subtotal + ' EGP';
    if (document.getElementById('del-val')) document.getElementById('del-val').textContent = delivery + ' EGP';
    if (document.getElementById('disc-val')) document.getElementById('disc-val').textContent = '-' + discountAmount + ' EGP';
    if (document.getElementById('total-val')) document.getElementById('total-val').textContent = grandTotal + ' EGP';
}

// Checkout Submission (checkout.html)
function submitCheckout(event) {
    event.preventDefault();
    const name = document.getElementById('cust-name').value.trim();
    const phone = document.getElementById('cust-phone').value.trim();
    const address = document.getElementById('cust-address').value.trim();
    if (!name || !phone || !address) {
        showToast('Please fill in all required delivery fields.');
        return;
    }
    const orderId = 'AS-' + Math.floor(1000 + Math.random() * 9000);
    localStorage.setItem('ala_el_saree_last_order', orderId);
    localStorage.removeItem('ala_el_saree_cart');
    updateCartBadge();
    document.getElementById('checkout-result').innerHTML = `
        <div style="background:rgba(16,185,129,0.14); border:1px solid #10b981; padding:20px; border-radius:12px; margin-top:20px;">
            <h4 style="color:#34d399; margin-bottom:6px;"><i class="fa-solid fa-circle-check"></i> Order Confirmed!</h4>
            <p style="font-size:14px;">Thank you <strong>${name}</strong>! Your Tracking ID is <strong style="color:#ff6b35;">${orderId}</strong>.</p>
            <a href="tracking.html" class="btn-primary" style="margin-top:12px; padding:10px 20px; font-size:13px;">Track Your Rider Live</a>
        </div>`;
}

// Live Order Tracking Simulation (tracking.html)
let currentStage = 2;
function updateTrackerUI() {
    for (let i = 1; i <= 4; i++) {
        const el = document.getElementById('step-' + i);
        if (el) {
            if (i <= currentStage) el.classList.add('done');
            else el.classList.remove('done');
        }
    }
    const statusTexts = [
        'Order received by store and queued for preparation.',
        'Chef / Pharmacist is packing your order carefully.',
        'Captain Ahmed Hassan picked up your order and is on the way!',
        'Delivered at your doorstep! Enjoy your order.'
    ];
    const statusLabel = document.getElementById('live-status-text');
    if (statusLabel) statusLabel.textContent = statusTexts[currentStage - 1];
}

function advanceStage() {
    currentStage = currentStage >= 4 ? 1 : currentStage + 1;
    updateTrackerUI();
    showToast('Order status updated to Stage ' + currentStage + ' of 4');
}

function trackOrder() {
    const val = document.getElementById('track-input').value.trim();
    if (!val) {
        showToast('Enter an Order ID (e.g., AS-4821)');
        return;
    }
    document.getElementById('active-order-id').textContent = val.toUpperCase();
    currentStage = 3;
    updateTrackerUI();
    showToast('Live GPS telemetry synced for ' + val.toUpperCase());
}

// Copy Coupon Code (offers.html)
function copyCode(code) {
    if (navigator.clipboard) navigator.clipboard.writeText(code);
    showToast('Coupon "' + code + '" copied to clipboard!');
}

// Captain Earnings Calculator (captain.html)
function calcCaptainEarnings() {
    const hours = parseFloat(document.getElementById('cap-hours').value) || 6;
    const rate = parseFloat(document.getElementById('cap-vehicle').value) || 85;
    const weekly = Math.round(hours * rate * 6);
    document.getElementById('cap-earnings').textContent = weekly.toLocaleString() + ' EGP / Week';
}

function submitCaptainForm(e) {
    e.preventDefault();
    showToast('Application submitted! Our captain onboarding team will call you within 24 hours.');
    e.target.reset();
}

// Contact Form & FAQ Accordion (contact.html)
function submitContactForm(e) {
    e.preventDefault();
    showToast('Message received! Support team will reply shortly.');
    e.target.reset();
}

function toggleFaq(btn) {
    const item = btn.parentElement;
    item.classList.toggle('open');
}

document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();
    renderCartPage();
    updateTrackerUI();
    const lastOrder = localStorage.getItem('ala_el_saree_last_order');
    if (lastOrder && document.getElementById('track-input')) {
        document.getElementById('track-input').value = lastOrder;
        document.getElementById('active-order-id').textContent = lastOrder;
    }
});
