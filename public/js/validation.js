// Checkout page only: toggling the new-address fields and formatting the
// demo card inputs as the shopper types. Real validation still happens
// server-side in checkoutController — this is just for a smoother feel.
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('checkout-form')) return;
  initAddressToggle();
  initCardFormatting();
});

function initAddressToggle() {
  const radios = document.querySelectorAll('input[name="addressOption"]');
  const newAddressFields = document.getElementById('new-address-fields');
  if (!radios.length || !newAddressFields) return;

  const update = () => {
    const selected = document.querySelector('input[name="addressOption"]:checked');
    newAddressFields.style.display = selected && selected.value === 'new' ? 'block' : 'none';
  };
  radios.forEach((radio) => radio.addEventListener('change', update));
  update();
}

function initCardFormatting() {
  const cardNumber = document.getElementById('cardNumber');
  const cardExpiry = document.getElementById('cardExpiry');

  if (cardNumber) {
    cardNumber.addEventListener('input', () => {
      const digits = cardNumber.value.replace(/\D/g, '').slice(0, 19);
      cardNumber.value = digits.replace(/(.{4})/g, '$1 ').trim();
    });
  }

  if (cardExpiry) {
    cardExpiry.addEventListener('input', () => {
      let digits = cardExpiry.value.replace(/\D/g, '').slice(0, 4);
      if (digits.length >= 3) {
        digits = digits.slice(0, 2) + '/' + digits.slice(2);
      }
      cardExpiry.value = digits;
    });
  }
}
