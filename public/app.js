(() => {
  'use strict';

  const grid = document.getElementById('card-grid');
  const template = document.getElementById('card-template');
  const searchInput = document.getElementById('search-input');
  const resultCount = document.getElementById('result-count');
  const emptyState = document.getElementById('empty-state');
  const emptyQuery = document.getElementById('empty-query');
  const clearButton = document.getElementById('clear-search');

  const priceFormat = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });

  let properties = [];

  /** Wrap case-insensitive matches of `query` in <mark>, building nodes (never innerHTML). */
  function highlight(text, query) {
    const fragment = document.createDocumentFragment();
    if (!query) {
      fragment.append(text);
      return fragment;
    }
    const lower = text.toLowerCase();
    const needle = query.toLowerCase();
    let index = 0;
    let found;
    while ((found = lower.indexOf(needle, index)) !== -1) {
      fragment.append(text.slice(index, found));
      const mark = document.createElement('mark');
      mark.textContent = text.slice(found, found + needle.length);
      fragment.append(mark);
      index = found + needle.length;
    }
    fragment.append(text.slice(index));
    return fragment;
  }

  function matches(property, query) {
    return (
      property.name.toLowerCase().includes(query) ||
      property.location.toLowerCase().includes(query)
    );
  }

  function render() {
    const query = searchInput.value.trim();
    const visible = query
      ? properties.filter((p) => matches(p, query.toLowerCase()))
      : properties;

    grid.replaceChildren(
      ...visible.map((property) => {
        const card = template.content.cloneNode(true);
        card.querySelector('.card-name').append(highlight(property.name, query));
        card.querySelector('.card-location').append(highlight(property.location, query));
        card.querySelector('.card-price').textContent = priceFormat.format(property.price);
        return card;
      })
    );

    const isEmpty = visible.length === 0;
    emptyState.hidden = !isEmpty;
    emptyQuery.textContent = query;
    resultCount.textContent = query
      ? `${visible.length} of ${properties.length} properties`
      : `${properties.length} properties`;
  }

  function debounce(fn, delay) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  async function load() {
    try {
      const initialQuery = new URLSearchParams(location.search).get('q');
      if (initialQuery) searchInput.value = initialQuery;
      const response = await fetch('/items');
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      const { data } = await response.json();
      properties = data;
      render();
    } catch (error) {
      resultCount.textContent = 'Could not load properties. Is the server running?';
      console.error(error);
    }
  }

  searchInput.addEventListener('input', debounce(render, 120));

  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      searchInput.value = '';
      render();
    }
  });

  clearButton.addEventListener('click', () => {
    searchInput.value = '';
    render();
    searchInput.focus();
  });

  // Press "/" anywhere to jump to search.
  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && document.activeElement !== searchInput) {
      event.preventDefault();
      searchInput.focus();
    }
  });

  load();
})();
