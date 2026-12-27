// The small facts shown one at a time in the sky. To add one, write a function that turns a date into a short text.
import { nextMoon } from './moon.js';
import { dayOfYear, minutesLeftToday } from './time.js';

const inDays = days => (days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`);

function leftToday(date) {
  const minutes = minutesLeftToday(date), hours = Math.floor(minutes / 60), rest = minutes % 60;
  return `${[hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(' ')} left today`;
}

function moon(date) {
  const next = nextMoon(date);
  return next && `${next.name} ${inDays(next.days)}`;
}

function year(date) {
  const { day, of } = dayOfYear(date), left = of - day;
  return left === 0 ? `Last day of ${date.getFullYear()}` : `Day ${day} of ${of}, ${left} to go`;
}

export const skyFacts = date => [leftToday, moon, year].map(fact => fact(date)).filter(Boolean);
