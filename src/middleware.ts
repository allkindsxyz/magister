import { defineMiddleware } from 'astro:middleware';
import { isMobileRequest } from './lib/entryRedirect';

/** Localized marketing home → app on phones/tablets. */
export const onRequest = defineMiddleware((context, next) => {
  const { request, url } = context;
  const match = url.pathname.match(/^\/(en|ru|be|zh)\/?$/);
  if (match && isMobileRequest(request)) {
    const lang = match[1];
    const target = `/${lang}/app${url.search}`;
    if (url.pathname !== `/${lang}/app`) {
      return context.redirect(target, 302);
    }
  }
  return next();
});