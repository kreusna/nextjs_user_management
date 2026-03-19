import {getRequestConfig} from 'next-intl/server';
import {notFound} from 'next/navigation';

const locales = ['en', 'km'];

const messages: any = {
  en: () => import('../messages/en.json'),
  km: () => import('../messages/km.json'),
};

export default getRequestConfig(async ({locale}) => {
  const targetLocale = locales.includes(locale as any) ? (locale as string) : 'en';

  return {
    locale: targetLocale,
    messages: (await messages[targetLocale]()).default
  };
});
