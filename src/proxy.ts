import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';

export default createMiddleware({
  ...routing,
  localeDetection: false
});

export const config = {
  // Match all pathnames except for
  // - API routes
  // - Static files (_next, etc.)
  // - Images/icons (favicon, etc.)
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
