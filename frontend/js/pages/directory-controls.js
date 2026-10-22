export function sortDirectoryEntries(entries, sort) {
  return [...entries].sort((a, b) => {
    if (sort === 'price-low') return a.price - b.price || a.index - b.index;
    if (sort === 'price-high') return b.price - a.price || a.index - b.index;
    if (sort === 'experience') return b.experience - a.experience || a.index - b.index;
    return b.rating - a.rating || a.index - b.index;
  });
}

export function initializeDirectory({ gridId, searchId, sortId, label }) {
  const grid = document.getElementById(gridId);
  const root = grid.closest('[class^="page-"]') || grid.parentElement.parentElement;
  const search = document.getElementById(searchId);
  const sort = document.getElementById(sortId);
  const count = document.getElementById('results-count');
  const chips = root.querySelectorAll('.filter-chip');
  let specialty = root.querySelector('.filter-chip.active')?.dataset.filter || 'all';
  const entries = [...grid.querySelectorAll(':scope > [data-specialty]')].map((card, index) => ({
    card, index, price: Number(card.dataset.price), rating: Number(card.dataset.rating),
    experience: Number(card.dataset.experience || card.textContent.match(/(\d+)\s*(?:years|yrs)/i)?.[1] || 0),
    text: card.textContent.toLowerCase(),
  }));

  function update() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    for (const entry of sortDirectoryEntries(entries, sort.value)) {
      const show = (specialty === 'all' || entry.card.dataset.specialty === specialty) && entry.text.includes(query);
      entry.card.style.display = show ? '' : 'none';
      if (show) visible++;
      grid.appendChild(entry.card);
    }
    count.textContent = `Showing ${visible} ${label}`;
  }
  chips.forEach((chip) => chip.addEventListener('click', () => {
    specialty = chip.dataset.filter;
    chips.forEach((item) => item.classList.toggle('active', item === chip));
    update();
  }));
  search.addEventListener('input', update);
  sort.addEventListener('change', update);
  count.setAttribute('aria-live', 'polite');
  update();
}
