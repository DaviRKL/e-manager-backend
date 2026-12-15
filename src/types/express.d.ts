import type { Locale, Translator } from '../i18n';

declare module 'express-serve-static-core' {
  interface Request {
    locale: Locale;
    t: Translator;
  }
}
