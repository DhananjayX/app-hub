// The 8 parts of the day. Each runs from its hour until the next one starts; the last runs past midnight.
// The matching sky colors are in styles/sky-colors.css, under the same id.
// Opens are saved by position in this list, so changing the order or number would mix up people's history.
export const TIME_BLOCKS = [
  { id: 'early-morning', name: 'Early morning', hours: '5 to 8 am', from: 5 },
  { id: 'morning', name: 'Morning', hours: '8 to 11 am', from: 8 },
  { id: 'noon', name: 'Noon', hours: '11 am to 1 pm', from: 11 },
  { id: 'early-afternoon', name: 'Early afternoon', hours: '1 to 4 pm', from: 13 },
  { id: 'early-evening', name: 'Early evening', hours: '4 to 6 pm', from: 16 },
  { id: 'evening', name: 'Evening', hours: '6 to 8 pm', from: 18 },
  { id: 'early-night', name: 'Early night', hours: '8 to 11 pm', from: 20 },
  { id: 'night', name: 'Night', hours: '11 pm to 5 am', from: 23 },
];
