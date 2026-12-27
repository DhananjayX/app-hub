import { TIME_BLOCKS } from '../config/time-blocks.js';

// Position in TIME_BLOCKS of the block that contains this moment, in the user's own time zone.
export function blockAt(date) {
  const hour = date.getHours();
  const started = TIME_BLOCKS.findLastIndex(block => hour >= block.from);
  return started === -1 ? TIME_BLOCKS.length - 1 : started;  // after midnight it is still last night
}
