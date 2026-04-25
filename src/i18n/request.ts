import {getRequestConfig} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from './routing';

export default getRequestConfig(async ({requestLocale}) => {
  const locale = await requestLocale;
  console.log('I18N Request Locale:', locale);

  if (!locale || !routing.locales.includes(locale as typeof routing.locales[number])) {
    console.warn('I18N Locale mismatch or missing, calling notFound()');
    notFound();
  }

  return {
    locale: locale as typeof routing.locales[number],
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});
