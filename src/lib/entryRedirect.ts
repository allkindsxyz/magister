export type SiteLang = 'en' | 'ru' | 'be' | 'zh';

const LANG_ORDER: SiteLang[] = ['zh', 'be', 'ru', 'en'];

export function localeFromAcceptLanguage(acceptLanguage: string): SiteLang {
  const acceptLang = acceptLanguage.toLowerCase();
  const tags = acceptLang.split(',').map((part) => part.split(';')[0].trim());
  const wants = (code: string) => tags.some((tag) => tag === code || tag.startsWith(`${code}-`));
  if (wants('zh')) return 'zh';
  if (wants('be')) return 'be';
  if (wants('ru')) return 'ru';
  return 'en';
}

/** Coarse mobile / tablet UA — good enough for marketing → app entry. */
export function isMobileUserAgent(userAgent: string): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(userAgent);
}

export function isMobileRequest(request: Request): boolean {
  return isMobileUserAgent(request.headers.get('user-agent') ?? '');
}