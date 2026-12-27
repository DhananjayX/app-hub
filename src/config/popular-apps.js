// Well-known apps that people can add with one tap.
// `web` is required: phones usually open the installed app from it, and computers open the website.
// `android` and `iphone` are only for apps whose web link does not open the installed app.
// Android only opens apps that allow it. For one that does not, such as Gmail, its Play Store page has an Open button.
// `logo` is an image in assets/logos/ on a `color` background; `icon` is a drawing from assets/icons.svg.
// Check every entry on real phones and record it in docs/shortcut-checks.md.
export const POPULAR_APPS = [
  {
    id: 'whatsapp', name: 'WhatsApp', category: 'communication', logo: 'assets/logos/whatsapp.svg', color: '#ffffff',
    links: {
      web: 'https://web.whatsapp.com/',
      android: 'intent://app#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.whatsapp;end',
      iphone: 'whatsapp://app',
    },
  },
  { id: 'gmail', name: 'Gmail', category: 'communication', logo: 'assets/logos/gmail.svg', color: '#ffffff',
    links: { web: 'https://mail.google.com/', android: 'https://play.google.com/store/apps/details?id=com.google.android.gm', iphone: 'googlegmail://' } },
  { id: 'instagram', name: 'Instagram', category: 'communication', logo: 'assets/logos/instagram.svg', color: '#d62976',
    links: { web: 'https://www.instagram.com/' } },
  { id: 'facebook', name: 'Facebook', category: 'communication', logo: 'assets/logos/facebook.svg', color: '#ffffff',
    links: { web: 'https://www.facebook.com/' } },
  { id: 'telegram', name: 'Telegram', category: 'communication', logo: 'assets/logos/telegram.svg', color: '#ffffff',
    links: { web: 'https://web.telegram.org/', iphone: 'tg://' } },
  { id: 'linkedin', name: 'LinkedIn', category: 'communication', icon: 'people', color: '#17629c',
    links: { web: 'https://www.linkedin.com/' } },
  { id: 'zoom', name: 'Zoom', category: 'communication', logo: 'assets/logos/zoom.svg', color: '#ffffff',
    links: { web: 'https://app.zoom.us/wc/home', iphone: 'zoomus://' } },
  { id: 'youtube', name: 'YouTube', category: 'media', logo: 'assets/logos/youtube.svg', color: '#ffffff',
    links: { web: 'https://www.youtube.com/' } },
  { id: 'spotify', name: 'Spotify', category: 'media', logo: 'assets/logos/spotify.svg', color: '#ffffff',
    links: { web: 'https://open.spotify.com/' } },
  { id: 'netflix', name: 'Netflix', category: 'media', logo: 'assets/logos/netflix.svg', color: '#000000',
    links: { web: 'https://www.netflix.com/' } },
  { id: 'google-maps', name: 'Google Maps', category: 'travel', logo: 'assets/logos/google-maps.svg', color: '#ffffff',
    links: { web: 'https://www.google.com/maps' } },
  { id: 'uber', name: 'Uber', category: 'travel', logo: 'assets/logos/uber.svg', color: '#000000',
    links: { web: 'https://m.uber.com/ul/' } },
  { id: 'google-calendar', name: 'Google Calendar', category: 'everyday', logo: 'assets/logos/google-calendar.svg', color: '#ffffff',
    links: { web: 'https://calendar.google.com/' } },
  { id: 'google-photos', name: 'Google Photos', category: 'everyday', logo: 'assets/logos/google-photos.svg', color: '#ffffff',
    links: { web: 'https://photos.google.com/' } },
  { id: 'google-drive', name: 'Google Drive', category: 'everyday', logo: 'assets/logos/google-drive.svg', color: '#ffffff',
    links: { web: 'https://drive.google.com/' } },
  { id: 'paypal', name: 'PayPal', category: 'money', logo: 'assets/logos/paypal.svg', color: '#ffffff',
    links: { web: 'https://www.paypal.com/' } },
  { id: 'amazon', name: 'Amazon', category: 'shopping', icon: 'bag', color: '#b8620b',
    links: { web: 'https://www.amazon.com/' } },
];
