// The sky at the top: the time, the day, one small fact, and the sun or moon where it is on its way across.
import { TIME_BLOCKS } from '../../config/time-blocks.js';
import { litMoonPath, moonAngle } from '../../core/moon.js';
import { skyFacts } from '../../core/sky-facts.js';
import { blockAt, clockText, dayText, pathAt } from '../../core/time.js';
import { el } from '../../shared/dom.js';

const STARS = 26, MOON_RADIUS = 23;

// Spreads stars over the sky without lining them up.
const star = (_, i) => el('i', { vars: { left: `${(i * 61.8 + 7) % 100}%`, top: `${(i * i * 7.3 + i * 13 + 4) % 62}%`, 'animation-delay': `-${(i % 7) * 0.6}s` } });

// The path rises from behind the hills, beside the clock, and sets behind them at the right. It has steep sides and a flat top, so that it goes around the title and never covers it. In % of the sky.
const LEFT = 54, WIDTH = 43, HORIZON = 74, HEIGHT = 58, SQUARENESS = 4;
const placeOnPath = along => ({ x: LEFT + WIDTH * along, y: HORIZON - HEIGHT * (1 - (2 * along - 1) ** SQUARENESS) ** (1 / SQUARENESS) });
const pathLine = Array.from({ length: 101 }, (_, i) => placeOnPath(i / 100)).map(({ x, y }, i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('');

export function createSky(root) {
  const find = selector => root.querySelector(selector);
  const orb = find('.orb'), fact = find('.sky-fact');
  let factIndex = 0, facts = [];
  find('.stars').append(...Array.from({ length: STARS }, star));
  find('.sky-path path').setAttribute('d', pathLine);

  // Colors the phone's status bar like the sky, once the sky has finished changing.
  const page = document.documentElement, barColor = document.querySelector('meta[name=theme-color]');
  const matchBar = () => { barColor.content = getComputedStyle(page).getPropertyValue('--sky-top'); };
  page.addEventListener('transitionend', event => { if (event.propertyName === '--sky-top') matchBar(); });

  function drawFact() {
    fact.querySelector('span').textContent = facts[factIndex % facts.length];
    fact.querySelector('.fact-dots').replaceChildren(...facts.map((_, i) => el('i', { class: i === factIndex % facts.length && 'on' })));
  }
  fact.addEventListener('click', () => { factIndex++; drawFact(); });

  return {
    render(now) {
      const { id, tagline } = TIME_BLOCKS[blockAt(now)];
      page.dataset.time = id;
      find('.sky-title span').textContent = tagline;
      matchBar();
      const { time, half } = clockText(now), { x, y } = placeOnPath(pathAt(now));
      find('.clock').replaceChildren(time, half && el('small', {}, ` ${half}`));
      find('.today').textContent = dayText(now);
      orb.style.left = `${x}%`;
      orb.style.top = `${y}%`;
      orb.querySelector('path').setAttribute('d', litMoonPath(moonAngle(now), MOON_RADIUS));
      facts = skyFacts(now);
      drawFact();
    },
  };
}
