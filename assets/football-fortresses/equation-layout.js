(() => {
  'use strict';
  const formulas = [...document.querySelectorAll('.formula-scroll')];
  const measurements = new WeakMap();
  const originals = new WeakMap();
  const mathNamespace = 'http://www.w3.org/1998/Math/MathML';

  function wrapLongFormula(math, nodes, available) {
    const groups = [];
    let group = [];
    for (const node of nodes) {
      if (group.length && node.localName === 'mo' && ['+', '−'].includes(node.textContent)) {
        groups.push(group);
        group = [];
      }
      group.push(node);
    }
    if (group.length) groups.push(group);
    const table = document.createElementNS(mathNamespace, 'mtable');
    table.setAttribute('columnalign', 'left');
    table.setAttribute('rowspacing', '.45em');
    function newCell() {
      const row = document.createElementNS(mathNamespace, 'mtr');
      const cell = document.createElementNS(mathNamespace, 'mtd');
      row.append(cell);
      table.append(row);
      return cell;
    }
    let cell = newCell();
    math.replaceChildren(table);
    for (const term of groups) {
      const previousCount = cell.children.length;
      cell.append(...term);
      if (math.getBoundingClientRect().width > available && previousCount) {
        cell = newCell();
        cell.append(...term);
      }
      // If even the first term is too long, keep the left side and equality
      // together, and continue with its right side on the next line.
      if (math.getBoundingClientRect().width > available) {
        const children = [...cell.children];
        const equal = children.findIndex(node => node.localName === 'mo' && node.textContent === '=');
        if (equal >= 0 && equal < children.length - 1) {
          cell = newCell();
          cell.append(...children.slice(equal + 1));
        }
      }
    }
  }

  function fitFormula(container, force = false) {
    const math = container.querySelector('math');
    if (!math) return;
    const available = container.getBoundingClientRect().width;
    if (available <= 0) return;
    const baseSize = window.matchMedia('(max-width: 650px)').matches ? 20 : 22;
    const key = available.toFixed(1) + ':' + baseSize;
    if (!force && measurements.get(container) === key) return;
    measurements.set(container, key);
    if (!originals.has(math)) {
      originals.set(math, { row: math.firstElementChild, nodes: [...math.firstElementChild.children] });
    }
    const original = originals.get(math);
    original.row.replaceChildren(...original.nodes);
    math.replaceChildren(original.row);
    math.style.fontSize = baseSize + 'px';
    let natural = math.getBoundingClientRect().width;
    if (natural > available && baseSize * available / natural < 16) {
      wrapLongFormula(math, original.nodes, available);
      natural = math.getBoundingClientRect().width;
    }
    if (natural > available) {
      math.style.fontSize = Math.floor(baseSize * available / natural * 10) / 10 + 'px';
    }
  }

  function fitAll(force = false) { formulas.forEach(container => fitFormula(container, force)); }
  fitAll();
  window.addEventListener('resize', () => fitAll());
  window.addEventListener('load', () => fitAll(true));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitAll(true));
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(entries => entries.forEach(entry => fitFormula(entry.target)));
    formulas.forEach(container => observer.observe(container));
  }
})();
