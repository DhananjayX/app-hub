// Everything the hub works out from the clock, in the user's own time zone.
import { TIME_BLOCKS } from '../config/time-blocks.js';

const MINUTE = 60_000, DAY = 1440 * MINUTE;

// Position in TIME_BLOCKS of the block that contains this moment.
export function blockAt(date) {
  const hour = date.getHours();
  const started = TIME_BLOCKS.findLastIndex(block => hour >= block.from);
  return started === -1 ? TIME_BLOCKS.length - 1 : started;  // after midnight it is still last night
}

// The time in the phone's own style: { time: '1:42', half: 'PM' }, or { time: '13:42', half: '' }.
export function clockText(date, locale) {
  const parts = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).formatToParts(date);
  const half = parts.find(part => part.type === 'dayPeriod')?.value ?? '';
  return { time: parts.filter(part => part.type !== 'dayPeriod').map(part => part.value).join('').trim(), half };
}

export const dayText = (date, locale) => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(date);

// How far the sun (by day) or moon (by night) is along its path, from 0 when it rises to 1 when it sets.
const SUNRISE = TIME_BLOCKS.find(block => block.id === 'early-morning').from, SUNSET = TIME_BLOCKS.find(block => block.id === 'early-night').from;
export function pathAt(date) {
  const hour = date.getHours() + date.getMinutes() / 60, daylight = SUNSET - SUNRISE;
  if (hour >= SUNRISE && hour < SUNSET) return (hour - SUNRISE) / daylight;
  return ((hour - SUNSET + 24) % 24) / (24 - daylight);
}

export const minutesLeftToday = date => Math.ceil((new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1) - date) / MINUTE);

// Counted in UTC, where every day has 24 hours.
export function dayOfYear(date) {
  const start = Date.UTC(date.getFullYear(), 0, 1);
  return {
    day: (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / DAY + 1,
    of: (Date.UTC(date.getFullYear() + 1, 0, 1) - start) / DAY,
  };
}
