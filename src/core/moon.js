// Works out the moon from the date alone, so it needs no internet and no location.
// The formula is a short version of Jean Meeus's, right to within about an hour or two.
const DAY = 86_400_000, YEAR_2000 = Date.UTC(2000, 0, 1, 12);
const sin = degrees => Math.sin(degrees * Math.PI / 180);
const SEARCH_DAYS = 30;  // new and full moons are never further apart than this

// How far around its cycle the moon is, in degrees: 0 is new, 90 first quarter, 180 full, 270 last quarter.
export function moonAngle(date) {
  const days = (date - YEAR_2000) / DAY;
  const fromSun = 297.8502 + 12.19074912 * days, sun = 357.5291 + 0.98560028 * days, moon = 134.9634 + 13.06499295 * days;
  const angle = fromSun + 6.289 * sin(moon) - 2.1 * sin(sun) + 1.274 * sin(2 * fromSun - moon) + 0.658 * sin(2 * fromSun) + 0.214 * sin(2 * moon) + 0.11 * sin(fromSun);
  return ((angle % 360) + 360) % 360;
}

// The next full or new moon: { name, days }, where 0 days is today in the user's own time zone.
export function nextMoon(date) {
  const midnight = days => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  for (let days = 0; days < SEARCH_DAYS; days++) {
    const start = moonAngle(midnight(days)), end = moonAngle(midnight(days + 1));
    if (start < 180 && end >= 180) return { name: 'Full moon', days };
    if (end < start) return { name: 'New moon', days };
  }
  return null;
}

// The outline of the lit part, for an SVG path around the point 0,0. It grows from the right, as seen from the north.
export function litMoonPath(angle, radius) {
  const growing = angle < 180, bulge = Math.cos(angle * Math.PI / 180);
  const edge = Math.abs(bulge * radius).toFixed(2), outer = growing ? 1 : 0;
  const inner = (bulge > 0) === growing ? 0 : 1;
  return `M0 ${-radius}A${radius} ${radius} 0 0 ${outer} 0 ${radius}A${edge} ${radius} 0 0 ${inner} 0 ${-radius}Z`;
}
