import { enUs } from './en-us';
import { ptBr } from './pt-br';
import type { Locale, TranslationDictionary, TranslationKey, Translator } from './types';

export const DEFAULT_LOCALE: Locale = 'pt-br';

const dictionaries: Record<Locale, TranslationDictionary> = {
  'pt-br': ptBr,
  'en-us': enUs,
};

/**
 * Checks whether a string corresponds to a known i18n translation key.
 */
export function isTranslationKey(value: string): value is TranslationKey {
  return Object.prototype.hasOwnProperty.call(ptBr, value);
}

/**
 * Resolves a localized message string for the given locale and translation key.
 */
export function translate(locale: Locale, key: TranslationKey): string {
  return dictionaries[locale][key];
}

/**
 * Creates a translator function bound to a specific locale.
 */
export function createTranslator(locale: Locale): Translator {
  return (key: TranslationKey): string => translate(locale, key);
}

export type { Locale, TranslationDictionary, TranslationKey, Translator };
