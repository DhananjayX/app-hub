// The 8 parts of the day. Each runs from its hour until the next one starts; the last runs past midnight.
// The matching sky colors are in styles/sky-colors.css, under the same id.
// Opens are saved by position in this list, so changing the order or number would mix up people's history.
export const TIME_BLOCKS = [
  { id: 'early-morning', from: 5 },
  { id: 'morning', from: 8 },
  { id: 'noon', from: 11 },
  { id: 'early-afternoon', from: 13 },
  { id: 'early-evening', from: 16 },
  { id: 'evening', from: 18 },
  { id: 'early-night', from: 20 },
  { id: 'night', from: 23 },
];
