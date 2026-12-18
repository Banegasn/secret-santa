import { AngularAppEngine } from '@angular/ssr';
import { normalizeLanguage } from './app/services/language';

const angularApp = new AngularAppEngine({
  allowedHosts: ['secret-santa.banegasn.dev', 'amigo-invisible.banegasn.dev', 'localhost', '127.0.0.1'],
});

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    // Missing assets must never enter SSR: doing so can recursively fetch translations.
    if (pathname === '/assets' || pathname.startsWith('/assets/') || /\.[^/]+$/.test(pathname)) {
      return new Response('Not Found', { status: 404 });
    }

    const subdomain = url.hostname.split('.')[0];
    const acceptLang = request.headers.get('accept-language')?.split(',')[0]?.split('-')[0];
    const hlParam = normalizeLanguage(
      subdomain === 'amigo-invisible'
        ? 'es'
        : url.searchParams.get('hl') ?? acceptLang
    );

    const response = await angularApp.handle(request, { hlParam });
    if (!response) {
      return new Response('Not Found', { status: 404 });
    }

    const headers = new Headers(response.headers);
    // SSR varies by language and may contain reveal data from the URL.
    headers.set('Cache-Control', 'private, no-store');
    if (!headers.has('Vary') || !headers.get('Vary')!.toLowerCase().includes('accept-language')) {
      headers.append('Vary', 'Accept-Language');
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
