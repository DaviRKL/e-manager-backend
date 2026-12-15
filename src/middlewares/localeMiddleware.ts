import type { NextFunction, Request, Response } from 'express';
import { createTranslator, DEFAULT_LOCALE, type Locale } from '../i18n';

function normalizeLocaleTag(tag: string): Locale | undefined {
  const normalized = tag.trim().toLowerCase().replace('_', '-');

  if (normalized === 'en' || normalized.startsWith('en-')) {
    return 'en-us';
  }

  if (normalized === 'pt' || normalized.startsWith('pt-')) {
    return 'pt-br';
  }

  return undefined;
}

function parseAcceptLanguageHeader(header: string | undefined): Locale | undefined {
  if (!header) {
    return undefined;
  }

  const candidates = header
    .split(',')
    .map((entry, index) => {
      const segments = entry.trim().split(';');
      const tag = segments[0]?.trim() ?? '';
      const qSegment = segments.find((segment) => segment.trim().startsWith('q='));
      const qValue = qSegment ? Number.parseFloat(qSegment.trim().slice(2)) : 1;
      const quality = Number.isNaN(qValue) ? 0 : qValue;
      return { tag, quality, index };
    })
    .filter((candidate) => candidate.tag.length > 0 && candidate.quality > 0)
    .sort((a, b) => b.quality - a.quality || a.index - b.index);

  for (const candidate of candidates) {
    const matched = normalizeLocaleTag(candidate.tag);
    if (matched) {
      return matched;
    }
  }

  return undefined;
}

function extractQueryLang(queryLang: Request['query']['lang']): string | undefined {
  if (typeof queryLang === 'string') {
    return queryLang;
  }

  if (Array.isArray(queryLang)) {
    const first = queryLang[0];
    if (typeof first === 'string') {
      return first;
    }
  }

  return undefined;
}

/**
 * Resolves the request locale from `?lang=` or `Accept-Language`, defaulting to `pt-br`.
 */
export function resolveLocale(req: Request): Locale {
  const queryLang = extractQueryLang(req.query.lang);
  if (queryLang) {
    const matchedQuery = normalizeLocaleTag(queryLang);
    if (matchedQuery) {
      return matchedQuery;
    }
  }

  const headerValue = req.headers['accept-language'];
  const rawHeader = Array.isArray(headerValue) ? headerValue.join(',') : headerValue;
  const matchedHeader = parseAcceptLanguageHeader(rawHeader);
  if (matchedHeader) {
    return matchedHeader;
  }

  return DEFAULT_LOCALE;
}

/**
 * Attaches `req.locale` and `req.t` translator to incoming requests.
 */
export function localeMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const locale = resolveLocale(req);
  req.locale = locale;
  req.t = createTranslator(locale);
  next();
}
