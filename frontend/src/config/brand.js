// Centralized brand identity & public URLs read cleanly from .env.
export const BRAND = {
  name: 'VERVE',
  tagline: 'Share What Moves You.',
  year: 2026,
  officialLogoUrl: '/assets/logos/verve-logo-light.png',
  officialLogoDarkUrl: '/assets/logos/verve-logo-dark.png',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || 'support@verve.social',
  colors: {
    burgundy: '#481C37',
    deepPlum: '#321526',
    rose: '#A83D68',
    blush: '#D77F91',
    ivory: '#FAF3EC',
    dark: '#171619',
  },
};

export const EXTERNAL_LINKS = {
  about: import.meta.env.VITE_ABOUT_URL || '#about-verve',
  helpCentre: import.meta.env.VITE_HELP_URL || '/settings?tab=help',
  privacyPolicy: import.meta.env.VITE_PRIVACY_URL || '/settings?tab=privacy-policy',
  terms: import.meta.env.VITE_TERMS_URL || '/settings?tab=terms',
  press: import.meta.env.VITE_PRESS_URL || '#press',
  careers: import.meta.env.VITE_CAREERS_URL || '#careers',
  instagram: import.meta.env.VITE_SOCIAL_INSTAGRAM || 'https://instagram.com',
  x: import.meta.env.VITE_SOCIAL_X || 'https://x.com',
  pinterest: import.meta.env.VITE_SOCIAL_PINTEREST || 'https://pinterest.com',
};

export const FOOTER_LINKS = [
  { label: 'About', href: EXTERNAL_LINKS.about },
  { label: 'Help', href: EXTERNAL_LINKS.helpCentre, internal: true },
  { label: 'Privacy', href: EXTERNAL_LINKS.privacyPolicy, internal: true },
  { label: 'Terms', href: EXTERNAL_LINKS.terms, internal: true },
  { label: 'Press', href: EXTERNAL_LINKS.press },
];
