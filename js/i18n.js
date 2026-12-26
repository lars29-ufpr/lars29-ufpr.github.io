/**
 * 12-Language Internationalization Controller
 * ---------------------------------------------------------------------------
 * Priority: URL ?lang= -> saved localStorage preference -> navigator.languages
 *           -> navigator.language -> English ('en') fallback.
 */

export const SUPPORTED_LANGS = [
  { code: 'pt-br', bcp47: 'pt-BR', flag: '🇧🇷', short: 'PT', native: 'Português (BR)' },
  { code: 'en',    bcp47: 'en',    flag: '🇺🇸', short: 'EN', native: 'English' },
  { code: 'es',    bcp47: 'es',    flag: '🇪🇸', short: 'ES', native: 'Español' },
  { code: 'fr',    bcp47: 'fr',    flag: '🇫🇷', short: 'FR', native: 'Français' },
  { code: 'de',    bcp47: 'de',    flag: '🇩🇪', short: 'DE', native: 'Deutsch' },
  { code: 'it',    bcp47: 'it',    flag: '🇮🇹', short: 'IT', native: 'Italiano' },
  { code: 'ca',    bcp47: 'ca',    flag: '🏴', short: 'CA', native: 'Català' },
  { code: 'ru',    bcp47: 'ru',    flag: '🇷🇺', short: 'RU', native: 'Русский' },
  { code: 'bg',    bcp47: 'bg',    flag: '🇧🇬', short: 'BG', native: 'Български' },
  { code: 'uk',    bcp47: 'uk',    flag: '🇺🇦', short: 'UK', native: 'Українська' },
  { code: 'ja',    bcp47: 'ja',    flag: '🇯🇵', short: 'JA', native: '日本語' },
  { code: 'zh-cn', bcp47: 'zh-CN', flag: '🇨🇳', short: 'ZH', native: '简体中文' }
];

const SUPPORTED_SET = new Set(SUPPORTED_LANGS.map((l) => l.code));
const STORAGE_KEY = 'lars_site_lang';
const bundleCache = new Map();

export function matchSupportedLang(raw) {
  if (!raw) return null;
  const s = String(raw).trim().toLowerCase().replace('_', '-');
  if (SUPPORTED_SET.has(s)) return s;
  if (s === 'pt' || s.startsWith('pt-')) return 'pt-br';
  if (s === 'zh' || s.startsWith('zh-')) return 'zh-cn';
  if (s === 'jp' || s === 'ja' || s.startsWith('ja-')) return 'ja';
  const base = s.split('-')[0];
  return SUPPORTED_SET.has(base) ? base : null;
}

export function detectInitialLang() {
  try {
    const fromUrl = matchSupportedLang(new URLSearchParams(window.location.search).get('lang'));
    if (fromUrl) return fromUrl;
  } catch {}

  try {
    const fromSaved = matchSupportedLang(localStorage.getItem(STORAGE_KEY));
    if (fromSaved) return fromSaved;
  } catch {}

  const candidates = [];
  if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
    if (navigator.language) candidates.push(navigator.language);
  }
  for (const raw of candidates) {
    const matched = matchSupportedLang(raw);
    if (matched) return matched;
  }
  return 'en';
}

export async function loadLocaleBundle(code) {
  const normalized = matchSupportedLang(code) || 'en';
  if (bundleCache.has(normalized)) return bundleCache.get(normalized);

  const resp = await fetch(`./i18n/${normalized}.json`, { cache: 'no-cache' });
  if (!resp.ok) {
    if (normalized !== 'en') return loadLocaleBundle('en');
    throw new Error(`Failed to load i18n/${normalized}.json`);
  }
  const data = await resp.json();
  bundleCache.set(normalized, data);
  return data;
}

export class SiteI18n {
  constructor() {
    this.lang = 'en';
    this.dict = {};
    this.fallbackDict = {};
  }

  async init() {
    const target = detectInitialLang();
    this.fallbackDict = await loadLocaleBundle('en');
    await this.setLanguage(target, { persist: false });
    return this.lang;
  }

  async setLanguage(rawLang, { persist = true } = {}) {
    const code = matchSupportedLang(rawLang) || 'en';
    this.lang = code;
    this.dict = code === 'en' ? this.fallbackDict : await loadLocaleBundle(code);

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, code);
      } catch {}
    }

    const meta = SUPPORTED_LANGS.find((l) => l.code === code) || SUPPORTED_LANGS[1];
    document.documentElement.lang = meta.bcp47;
    document.title = this.t('meta.title');

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', this.t('meta.description'));

    this.applyToDom();
    return this.lang;
  }

  t(key) {
    return this.dict[key] ?? this.fallbackDict[key] ?? key;
  }

  applyToDom(root = document) {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = this.t(key);
    });
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', this.t(key));
    });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', this.t(key));
    });
  }
}
