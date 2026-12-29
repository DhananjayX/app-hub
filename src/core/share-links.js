// Web addresses that open another app or site with a message about the hub ready to send.
// Instagram has no such address; there the phone's own share menu or a copied link is needed.
export function shareLinks({ title, text, url }) {
  const message = `${text} ${url}`;
  const address = (base, details) => `${base}?${Object.entries(details).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&')}`;
  return {
    whatsapp: address('https://wa.me/', { text: message }),
    gmail: address('https://mail.google.com/mail/', { view: 'cm', fs: 1, su: title, body: message }),
    x: address('https://x.com/intent/post', { text, url }),
    facebook: address('https://www.facebook.com/sharer/sharer.php', { u: url }),
  };
}
