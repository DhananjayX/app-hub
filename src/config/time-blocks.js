// The 8 parts of the day. Each runs from its hour until the next one starts; the last runs past midnight.
// The matching sky colors are in styles/sky-colors.css, under the same id.
// `tagline` is the line beside the hub's name at that time. Keep it under 28 letters so it fits in two lines on a small phone.
// Opens are saved by position in this list, so changing the order or number would mix up people's history.
export const TIME_BLOCKS = [
  { id: 'early-morning', from: 5, tagline: 'Rise, tap, go' },
  { id: 'morning', from: 8, tagline: 'Your day, one tap away' },
  { id: 'noon', from: 11, tagline: 'Every app in one sunny spot' },
  { id: 'early-afternoon', from: 13, tagline: 'Less hunting, more doing' },
  { id: 'early-evening', from: 16, tagline: 'All your apps, one sky' },
  { id: 'evening', from: 18, tagline: 'Everything in easy reach' },
  { id: 'early-night', from: 20, tagline: 'Lined up like stars' },
  { id: 'night', from: 23, tagline: 'All quiet, all in one place' },
];
