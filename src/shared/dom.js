// Small helpers for building the page. Text is always added as text, never as markup.
const SVG = 'http://www.w3.org/2000/svg';

// el('button', { class: 'x', 'aria-label': 'Close', onclick: fn, vars: { '--a': 1 } }, 'text', childElement)
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (name === 'vars') for (const [key, setting] of Object.entries(value)) node.style.setProperty(key, setting);
    else if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else node.setAttribute(name, value === true ? '' : value);
  }
  node.append(...children.filter(child => child !== null && child !== undefined && child !== false));
  return node;
}

// `file` is icons, or brands for the logos of known apps.
export function icon(name, file = 'icons') {
  const svg = document.createElementNS(SVG, 'svg'), use = document.createElementNS(SVG, 'use');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', `assets/${file}.svg#${name}`);
  svg.append(use);
  return svg;
}

// Swaps the contents but leaves keyboard focus on the matching new element (same data-key).
export function replaceContents(container, ...children) {
  const key = container.contains(document.activeElement) ? document.activeElement.closest('[data-key]')?.dataset.key : undefined;
  container.replaceChildren(...children);
  const match = key && [...container.querySelectorAll('[data-key]')].find(node => node.dataset.key === key);
  if (match) (match.matches('a, button') ? match : match.querySelector('a, button'))?.focus({ preventScroll: true });
}
