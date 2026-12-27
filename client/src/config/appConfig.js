export const APP_CONFIG = {
  name: 'Paperis',
  slogan: 'Just write.',
  fullSlogan: 'Paperis. Just write.',
  platform: 'iPad + Apple Pencil',
  footerNote: '© 2026 Paperis. Все права защищены.',
  version: 'v0.8 Beta',
  adminEmail: import.meta.env.VITE_ADMIN_EMAIL || 'admin@example.com',
  navLinks: [
    { to: '/', label: 'Главная' },
    { to: '/features', label: 'Возможности' },
    { to: '/news', label: 'Новости' },
    { to: '/support', label: 'FAQ и помощь' },
    { to: '/donate', label: 'Донат' },
  ],
};
