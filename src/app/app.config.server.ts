import { provideServerRendering, withRoutes } from '@angular/ssr';
import { ApplicationConfig, inject, mergeApplicationConfig, provideAppInitializer, REQUEST_CONTEXT, TransferState } from '@angular/core';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { INITIAL_LANGUAGE, Language, Translations, TRANSLATIONS_STATE, TranslationService } from './services/translation.service';
import { normalizeLanguage } from './services/language';
import { SSR_HL_PARAM } from './tokens/ssr-hl-param.token';
import en from '../assets/i18n/en.json';
import es from '../assets/i18n/es.json';
import fr from '../assets/i18n/fr.json';
import de from '../assets/i18n/de.json';
import it from '../assets/i18n/it.json';
import pt from '../assets/i18n/pt.json';
import ja from '../assets/i18n/ja.json';
import nl from '../assets/i18n/nl.json';
import pl from '../assets/i18n/pl.json';

const BUNDLED_TRANSLATIONS: Record<Language, Translations> = {
  en,
  es,
  fr,
  de,
  it,
  pt,
  ja,
  nl,
  pl,
};

function preloadTranslationsFactory(
  translationService: TranslationService,
  transferState: TransferState
): () => void {
  return () => {
    try {
      const hlParam = inject(SSR_HL_PARAM, { optional: true });
      const lang = normalizeLanguage(hlParam);
      const translations = BUNDLED_TRANSLATIONS[lang];

      if (translations) {
        translationService.loadTranslations(lang, translations);
        transferState.set(INITIAL_LANGUAGE, lang);
        transferState.set(TRANSLATIONS_STATE, { [lang]: translations } as Record<Language, Translations>);
        return;
      }

      console.warn(`[SSR] Could not find ${lang} translation file, browser will load it`);
    } catch (error) {
      console.error('[SSR] Could not preload translations:', error);
    }
  };
}

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    {
      provide: SSR_HL_PARAM,
      useFactory: () => {
        const ctx = inject(REQUEST_CONTEXT, { optional: true }) as { hlParam?: string } | null;
        return ctx?.hlParam;
      },
    },
    provideAppInitializer(() => {
      const translationService = inject(TranslationService);
      const transferState = inject(TransferState);
      const initializer = preloadTranslationsFactory(translationService, transferState);
      return initializer();
    })
  ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
