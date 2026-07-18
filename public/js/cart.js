document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('cart-items');
  if (!container) return;

  container.addEventListener('click', (event) => {
    const row = event.target.closest('.cart-item');
    if (!row) return;
    const productId = row.dataset.productId;
    const input = row.querySelector('.cart-qty-input');

    if (event.target.classList.contains('cart-qty-increase')) {
      updateQuantity(row, productId, parseInt(input.value, 10) + 1);
    } else if (event.target.classList.contains('cart-qty-decrease')) {
      updateQuantity(row, productId, parseInt(input.value, 10) - 1);
    } else if (event.target.classList.contains('cart-remove')) {
      removeItem(row, productId);
    }
  });

  container.addEventListener('change', (event) => {
    if (!event.target.classList.contains('cart-qty-input')) return;
    const row = event.target.closest('.cart-item');
    const quantity = Math.max(parseInt(event.target.value, 10) || 1, 1);
    updateQuantity(row, row.dataset.productId, quantity);
  });
});

async function updateQuantity(row, productId, quantity) {
  const response = await fetch('/cart/update', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity }),
  });
  const data = await response.json();
  if (!response.ok) return;

  if (data.removed) {
    row.remove();
  } else {
    row.querySelector('.cart-qty-input').value = data.quantity;
    const price = parseFloat(row.querySelector('.cart-item__price').textContent.replace('$', ''));
    row.querySelector('.cart-item__line-total').textContent = '$' + (price * data.quantity).toFixed(2);
  }

  applyTotals(data);
  checkEmpty();
}

async function removeItem(row, productId) {
  const response = await fetch('/cart/remove', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId }),
  });
  const data = await response.json();
  if (!response.ok) return;

  row.remove();
  applyTotals(data);
  checkEmpty();
}

function applyTotals(data) {
  document.getElementById('cart-subtotal').textContent = '$' + data.subtotal.toFixed(2);
  document.getElementById('cart-shipping').textContent = data.shipping === 0 ? 'Free' : '$' + data.shipping.toFixed(2);
  document.getElementById('cart-total').textContent = '$' + data.total.toFixed(2);
  if (window.updateCartBadge) window.updateCartBadge(data.cartCount);
}

// Reloads to show the "cart is empty" state once the last item is removed —
// simpler and more reliable than rebuilding that whole layout with JS.
function checkEmpty() {
  if (document.querySelectorAll('.cart-item').length === 0) {
    window.location.reload();
  }
}
