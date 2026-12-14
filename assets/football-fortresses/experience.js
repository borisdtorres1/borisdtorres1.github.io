(() => {
  'use strict';
  const dataNode = document.getElementById('football-explorer-data');
  if (!dataNode) return;
  const data = JSON.parse(dataNode.textContent);
  const format = value => (value >= 0 ? '+' : '−') + Math.abs(value).toFixed(3);
  const interval = row => format(row.low) + ' to ' + format(row.high);
  const normalize = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();

  document.querySelectorAll('[data-ff-carousel]').forEach(carousel => {
    const slides = data.carousels[carousel.dataset.ffCarousel];
    const image = carousel.querySelector('img');
    const source = carousel.querySelector('source');
    const title = carousel.querySelector('.ff-carousel-title');
    const counter = carousel.querySelector('.ff-carousel-count');
    const caption = carousel.querySelector('figcaption');
    const dots = carousel.querySelector('.ff-dots');
    let current = 0;
    function show(index) {
      current = (index + slides.length) % slides.length;
      const slide = slides[current];
      source.srcset = slide.mobile;
      image.src = slide.src;
      image.alt = slide.alt;
      title.textContent = slide.title;
      counter.textContent = (current + 1) + ' / ' + slides.length;
      caption.textContent = slide.caption;
      [...dots.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
    }
    slides.forEach((slide, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ff-dot';
      button.setAttribute('aria-label', 'Show ' + slide.title);
      button.addEventListener('click', () => show(index));
      dots.append(button);
    });
    carousel.querySelector('[data-previous]').addEventListener('click', () => show(current - 1));
    carousel.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
    carousel.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        show(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    let start = null;
    carousel.querySelector('.ff-chart-frame').addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch') start = { x: event.clientX, y: event.clientY };
    });
    carousel.querySelector('.ff-chart-frame').addEventListener('pointerup', event => {
      if (!start) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      start = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(current + (dx < 0 ? 1 : -1));
    });
    carousel.querySelector('.ff-carousel-controls').hidden = false;
    show(0);
  });

  const search = document.getElementById('club-search');
  const league = document.getElementById('club-league');
  const body = document.getElementById('club-rows');
  const status = document.getElementById('club-explorer-status');
  const previous = document.getElementById('club-previous-page');
  const next = document.getElementById('club-next-page');
  const sortButtons = [...document.querySelectorAll('#club-explorer [data-sort]')];
  const labels = { name: 'club', leagueName: 'league', seasons: 'retained seasons', mean: 'mean relative home advantage' };
  let sortKey = 'name';
  let direction = 'ascending';
  let page = 0;
  const pageSize = 10;

  function render() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    const rows = data.clubs.filter(row => {
      const haystack = normalize(row.name + ' ' + row.club + ' ' + row.leagueName + ' ' + row.aliases);
      return terms.every(term => haystack.includes(term)) && (!league.value || row.league === league.value);
    });
    const factor = direction === 'ascending' ? 1 : -1;
    rows.sort((a, b) => {
      const difference = typeof a[sortKey] === 'string' ? a[sortKey].localeCompare(b[sortKey], 'en') : a[sortKey] - b[sortKey];
      return factor * difference || a.name.localeCompare(b.name, 'en') || a.league.localeCompare(b.league, 'en');
    });
    page = Math.min(page, Math.max(0, Math.ceil(rows.length / pageSize) - 1));
    const start = page * pageSize;
    body.replaceChildren();
    rows.slice(start, start + pageSize).forEach(row => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = row.name;
      tr.append(th);
      [row.leagueName, String(row.seasons), format(row.mean), interval(row)].forEach(value => {
        const td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
      });
      body.append(tr);
    });
    if (!rows.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.textContent = 'No clubs match. Try another name or league.';
      tr.append(td);
      body.append(tr);
    }
    const ordering = ['name', 'leagueName'].includes(sortKey)
      ? direction === 'ascending' ? 'A to Z' : 'Z to A'
      : direction === 'ascending' ? 'low to high' : 'high to low';
    status.textContent = rows.length
      ? 'Showing ' + (start + 1) + ' to ' + Math.min(start + pageSize, rows.length) + ' of ' + rows.length + (rows.length === 1 ? ' club' : ' clubs') + '. Sorted by ' + labels[sortKey] + ', ' + ordering + '.'
      : 'No matching clubs.';
    document.getElementById('club-page-label').textContent = 'Page ' + (page + 1) + ' of ' + Math.max(1, Math.ceil(rows.length / pageSize));
    previous.disabled = page === 0;
    next.disabled = start + pageSize >= rows.length;
    sortButtons.forEach(button => {
      const key = button.dataset.sort;
      const active = key === sortKey;
      button.closest('th').setAttribute('aria-sort', active ? direction : 'none');
      button.querySelector('.ff-sort-mark').textContent = active ? direction === 'ascending' ? '▲' : '▼' : '↕';
      const nextDirection = active
        ? direction === 'ascending' ? 'descending' : 'ascending'
        : ['name', 'leagueName'].includes(key) ? 'ascending' : 'descending';
      button.setAttribute('aria-label', 'Sort by ' + labels[key] + ', ' + nextDirection);
    });
  }
  function changed() { page = 0; render(); }
  search.addEventListener('input', changed);
  league.addEventListener('change', changed);
  sortButtons.forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.sort;
    direction = key === sortKey
      ? direction === 'ascending' ? 'descending' : 'ascending'
      : ['name', 'leagueName'].includes(key) ? 'ascending' : 'descending';
    sortKey = key;
    changed();
  }));
  previous.addEventListener('click', () => { page--; render(); });
  next.addEventListener('click', () => { page++; render(); });
  render();
})();
