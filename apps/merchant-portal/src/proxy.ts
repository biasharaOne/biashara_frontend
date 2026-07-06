import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextRequest } from 'next/server';

const intlMiddleware = createMiddleware({
  ...routing,
  localeDetection: false
});

export default function proxy(request: NextRequest) {
  return intlMiddleware(request);
}

export const config = {
  // Match all pathnames except for
  // - API routes
  // - Static files (_next, etc.)
  // - Images/icons (favicon, etc.)
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
