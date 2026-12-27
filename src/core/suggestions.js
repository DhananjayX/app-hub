// Picks the apps the user most likely wants at this time of day, from what they opened before.
import { opensOf, totalOpens } from './hub.js';

const WEIGHT = { thisBlock: 3, nextToIt: 1, overall: 0.1 };
const HABIT = 2;  // opens in this block before we call it something the user "usually" does

function score(hub, id, block) {
  const opens = opensOf(hub, id), count = opens.length;
  return opens[block] * WEIGHT.thisBlock
    + (opens[(block + 1) % count] + opens[(block + count - 1) % count]) * WEIGHT.nextToIt
    + totalOpens(hub, id) * WEIGHT.overall;
}

export function suggest(hub, apps, block, limit = 3) {
  return apps
    .map(app => ({ app, score: score(hub, app.id, block) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.app);
}

export const isHabit = (hub, app, block) => opensOf(hub, app.id)[block] >= HABIT;
