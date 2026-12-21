// Public website address, used for the sitemap, robots.txt and search metadata.
// Set NEXT_PUBLIC_SITE_URL in frontend/.env.local when the domain is live.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.greatwallaacblocks.com').replace(/\/$/, '');
