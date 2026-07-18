// Product detail page only: image gallery swapping, quantity selector, and
// add-to-cart. Wishlist toggling is handled globally in main.js since the
// same button markup also appears on the home and shop grids.
document.addEventListener('DOMContentLoaded', () => {
  initGallery();
  initQuantitySelector();
  initAddToCart();
});

function initGallery() {
  const mainImage = document.getElementById('gallery-main-image');
  const thumbs = document.querySelectorAll('.product-gallery__thumb');
  if (!mainImage || !thumbs.length) return;

  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      mainImage.src = thumb.dataset.src;
      mainImage.style.opacity = '1';
      thumbs.forEach((t) => t.classList.remove('is-active'));
      thumb.classList.add('is-active');
    });
  });
}

function initQuantitySelector() {
  const input = document.getElementById('qty-input');
  const decreaseBtn = document.getElementById('qty-decrease');
  const increaseBtn = document.getElementById('qty-increase');
  if (!input || !decreaseBtn || !increaseBtn) return;

  const clamp = (value) => {
    const max = parseInt(input.max, 10) || 1;
    return Math.min(Math.max(value, 1), max);
  };

  decreaseBtn.addEventListener('click', () => {
    input.value = clamp(parseInt(input.value, 10) - 1);
  });
  increaseBtn.addEventListener('click', () => {
    input.value = clamp(parseInt(input.value, 10) + 1);
  });
  input.addEventListener('change', () => {
    input.value = clamp(parseInt(input.value, 10) || 1);
  });
}

function initAddToCart() {
  const button = document.getElementById('add-to-cart-btn');
  const message = document.getElementById('add-to-cart-message');
  const qtyInput = document.getElementById('qty-input');
  if (!button) return;

  button.addEventListener('click', async () => {
    const productId = button.dataset.productId;
    const quantity = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;

    button.disabled = true;
    try {
      const response = await fetch('/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity }),
      });
      const data = await response.json();

      message.textContent = data.message;
      message.className = response.ok ? 'form-help' : 'field-error';
      if (response.ok && window.updateCartBadge) window.updateCartBadge(data.cartCount);
    } catch (err) {
      message.textContent = 'Something went wrong. Please try again.';
      message.className = 'field-error';
    } finally {
      button.disabled = false;
    }
  });
}
