// Progressive enhancement for the shop page: the sort <select> lives inside a
// real GET form (so it works with no JS at all), this just auto-submits it
// on change instead of making the shopper click an extra "Apply" button.
document.addEventListener('DOMContentLoaded', () => {
  const sortForm = document.getElementById('sort-form');
  if (!sortForm) return;

  const sortSelect = sortForm.querySelector('select[name="sort"]');
  sortSelect.addEventListener('change', () => sortForm.submit());
});
