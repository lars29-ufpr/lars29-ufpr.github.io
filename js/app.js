import { SUPPORTED_LANGS, SiteI18n } from './i18n.js';
import { initPhaseHero } from './phase-hero.js';

const i18n = new SiteI18n();

const state = {
  links: null,
  software: null,
  publications: [],
  activePubFilter: 'all'
};

function isConfiguredUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('[')) return false;
  return /^(https?:\/\/|mailto:|\.?\/|docs\/|assets\/)/i.test(trimmed);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSvgIcon(name) {
  const icons = {
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.26C22 6.58 17.52 2 12 2z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5.5" width="19" height="13" rx="3.5"/><polygon points="10 9.5 15.5 12 10 14.5 10 9.5" fill="currentColor" stroke="none"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
    orcid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><line x1="9" y1="9" x2="9" y2="16"/><circle cx="9" cy="6.8" r="0.8" fill="currentColor" stroke="none"/><path d="M12.5 9h2.2a3.3 3.3 0 0 1 0 6.6h-2.2V9z"/></svg>',
    graduation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="8" y1="11" x2="8" y2="16"/><circle cx="8" cy="8" r="0.9" fill="currentColor" stroke="none"/><path d="M12 16v-5m0 2c0-1.4 1-2.2 2.2-2.2S16 11.6 16 13v3"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/></svg>',
    poincare: '<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="16" stroke="#38BDF8" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M8 24 C13 12, 27 12, 32 24" stroke="#EAB308" stroke-width="1.7" stroke-linecap="round"/><path d="M12 11 C19 18, 21 22, 28 29" stroke="#38BDF8" stroke-width="1.6" stroke-linecap="round"/><circle cx="20" cy="20" r="2.6" fill="#38BDF8"/><circle cx="36" cy="20" r="2.1" fill="#EAB308"/><circle cx="4" cy="20" r="2.1" fill="#EAB308"/></svg>',
    attractor: '<svg viewBox="0 0 40 40" fill="none"><path d="M20 20 C12 8, 5 14, 9 23 C12 30, 19 26, 20 20 C21 14, 28 10, 31 17 C35 26, 28 32, 20 20 Z" stroke="#EAB308" stroke-width="1.8" stroke-linecap="round"/><path d="M20 20 C15 13, 10 16, 12 22 C14 27, 18 24, 20 20 C22 16, 26 13, 28 18 C30 24, 25 27, 20 20 Z" stroke="#38BDF8" stroke-width="1.5" stroke-linecap="round"/><circle cx="20" cy="20" r="2.2" fill="#F1F5F9"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
  };
  return icons[name] || icons.link;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {}
    document.body.removeChild(ta);
    return ok;
  }
}

function populateLangSelect() {
  const select = document.getElementById('lang-select');
  if (!select) return;
  select.innerHTML = SUPPORTED_LANGS.map(
    (l) => `<option value="${l.code}" title="${l.native}">${l.flag} ${l.short}</option>`
  ).join('');
  select.value = i18n.lang;

  select.addEventListener('change', async () => {
    await i18n.setLanguage(select.value, { persist: true });
    renderAllDynamic();
  });
}

function syncHeroLattesCta() {
  const btn = document.getElementById('hero-lattes-btn');
  if (!btn || !state.links) return;
  const lattesUrl = state.links.primary?.lattes;
  if (isConfiguredUrl(lattesUrl)) {
    btn.href = lattesUrl;
    btn.target = '_blank';
    btn.rel = 'noopener noreferrer';
    btn.querySelector('span').textContent = i18n.t('hero.ctaLattes');
  } else {
    btn.href = '#contato';
    btn.removeAttribute('target');
    btn.removeAttribute('rel');
    btn.querySelector('span').textContent = i18n.t('hero.ctaLattes');
  }
}

function renderSoftware() {
  const grid = document.getElementById('software-grid');
  if (!grid || !state.software) return;

  const projects = (state.software.projects || []).filter((sw) => sw.status !== 'archived');
  grid.innerHTML = projects
    .map((sw) => {
      const isLive = sw.status === 'live';
      const statusText = isLive ? i18n.t('software.liveBadge') : i18n.t('software.inDevBadge');
      const statusClass = isLive ? 'sw-status-live' : 'sw-status-dev';

      const iconHtml =
        sw.iconType === 'image'
          ? `<img src="${escapeHtml(sw.icon)}" alt="${escapeHtml(sw.name)}" width="42" height="42" loading="lazy" />`
          : getSvgIcon(sw.icon);

      const hasWeb = isConfiguredUrl(sw.webUrl);
      const hasPortal = isConfiguredUrl(sw.portalUrl);

      let actionHtml = '';
      if (isLive && hasWeb) {
        actionHtml = `<a href="${escapeHtml(sw.webUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${escapeHtml(i18n.t('software.openWeb'))} ${getSvgIcon('external')}</a>`;
      } else if (hasPortal) {
        actionHtml = `<a href="${escapeHtml(sw.portalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">${escapeHtml(i18n.t('software.portalTitle'))} ${getSvgIcon('external')}</a>`;
      } else {
        actionHtml = `<span class="btn btn-ghost btn-sm btn-disabled">${escapeHtml(i18n.t('software.inDevBadge'))}</span>`;
      }

      return `
        <article class="sw-card sw-card-compact">
          <div class="sw-card-head">
            <div class="sw-icon-box" aria-hidden="true">${iconHtml}</div>
            <div class="sw-card-meta">
              <div class="sw-name-row">
                <h3 class="sw-name">${escapeHtml(sw.name)}</h3>
                <span class="sw-status ${statusClass}">${escapeHtml(statusText)}</span>
              </div>
              <p class="sw-role">${escapeHtml(i18n.t(sw.roleKey))}</p>
            </div>
          </div>
          <div class="sw-actions">${actionHtml}</div>
        </article>
      `;
    })
    .join('');

  const archivedWrap = document.getElementById('software-archived');
  if (!archivedWrap) return;

  const archived = state.software.archived || [];
  if (!archived.length) {
    archivedWrap.hidden = true;
    archivedWrap.innerHTML = '';
    return;
  }

  archivedWrap.hidden = false;
  archivedWrap.innerHTML = `
    <div style="margin-top: 28px; padding-top: 22px; border-top: 1px solid var(--border-hairline);">
      <p class="section-eyebrow" style="color: var(--text-muted); margin-bottom: 12px;">${escapeHtml(i18n.t('software.archivedTitle'))}</p>
      <div class="pub-list">
        ${archived
          .map((sw) => {
            const roleText = sw.roleKey ? i18n.t(sw.roleKey) : '';
            const dateText = sw.dateKey ? i18n.t(sw.dateKey) : (sw.archivedDate || '');
            const metaLine = [roleText, dateText].filter(Boolean).join(' · ');
            const descText = sw.descKey ? i18n.t(sw.descKey) : '';
            const creditsText = sw.creditsKey ? i18n.t(sw.creditsKey) : '';
            const hasSuccessor = isConfiguredUrl(sw.successorUrl);
            const openLabel = sw.successorLabelKey ? i18n.t(sw.successorLabelKey) : (sw.successorName || '');
            const hasArchive = isConfiguredUrl(sw.archiveUrl);
            const archiveLabel = sw.archiveLabelKey ? i18n.t(sw.archiveLabelKey) : sw.name;

            const actionsHtml = [
              hasSuccessor
                ? `<a href="${escapeHtml(sw.successorUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm"><span>${escapeHtml(openLabel)}</span> ${getSvgIcon('external')}</a>`
                : '',
              hasArchive
                ? `<a href="${escapeHtml(sw.archiveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm"><span>${escapeHtml(archiveLabel)}</span> ${getSvgIcon('external')}</a>`
                : ''
            ]
              .filter(Boolean)
              .join('');

            return `
              <article class="pub-card pub-card-compact" style="opacity: 0.92;">
                <div class="pub-meta">
                  <span class="pub-badge pub-badge-archive">${escapeHtml(i18n.t('software.archivedBadge'))}</span>
                  <span class="pub-venue">${escapeHtml(sw.name)}</span>
                  ${metaLine ? `<span class="pub-date">${escapeHtml(metaLine)}</span>` : ''}
                </div>
                ${descText ? `<p class="pub-summary" style="margin-bottom: 10px;">${escapeHtml(descText)}</p>` : ''}
                ${creditsText ? `<p class="pub-note" style="margin-bottom: 14px;">${escapeHtml(creditsText)}</p>` : ''}
                ${
                  actionsHtml
                    ? `
                      <div class="pub-footer" style="padding-top: 12px;">
                        <div class="pub-actions">${actionsHtml}</div>
                      </div>
                    `
                    : ''
                }
              </article>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function renderPubFilters() {
  const bar = document.getElementById('pub-filters');
  if (!bar) return;

  const counts = {
    all: state.publications.length,
    article: state.publications.filter((p) => p.type === 'article').length,
    communication: state.publications.filter((p) => p.type === 'communication').length,
    submission: state.publications.filter((p) => p.type === 'submission').length,
    book: state.publications.filter((p) => p.type === 'book').length,
    thesis: state.publications.filter((p) => p.type === 'thesis').length
  };

  const defs = [
    { key: 'all', labelKey: 'pubs.filter.all' },
    { key: 'article', labelKey: 'pubs.filter.article' },
    { key: 'communication', labelKey: 'pubs.filter.communication' },
    { key: 'submission', labelKey: 'pubs.filter.submission' },
    { key: 'book', labelKey: 'pubs.filter.book' },
    { key: 'thesis', labelKey: 'pubs.filter.thesis' }
  ];

  bar.innerHTML = defs
    .map((d) => {
      const active = state.activePubFilter === d.key ? ' is-active' : '';
      return `
        <button type="button" class="filter-btn${active}" data-pub-filter="${d.key}" aria-pressed="${state.activePubFilter === d.key}">
          <span>${escapeHtml(i18n.t(d.labelKey))}</span>
          <span class="filter-count">${counts[d.key]}</span>
        </button>
      `;
    })
    .join('');

  bar.querySelectorAll('[data-pub-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activePubFilter = btn.getAttribute('data-pub-filter') || 'all';
      renderPubFilters();
      renderPublications();
    });
  });
}

function renderPublications() {
  const list = document.getElementById('publications-list');
  if (!list) return;

  const filtered =
    state.activePubFilter === 'all'
      ? state.publications
      : state.publications.filter((p) => p.type === state.activePubFilter);

  list.innerHTML = filtered
    .map((pub) => {
      const badgeClass =
        pub.statusKey === 'pubs.status.archive'
          ? 'pub-badge-archive'
          : pub.type === 'article'
            ? 'pub-badge-published'
            : pub.type === 'communication'
              ? 'pub-badge-communication'
              : pub.type === 'book'
                ? 'pub-badge-book'
                : pub.type === 'thesis'
                  ? 'pub-badge-thesis'
                  : 'pub-badge-submitted';

      const statusText = i18n.t(pub.statusKey);
      const dateText = pub.dateLabelKey
        ? i18n.t(pub.dateLabelKey)
        : pub.date || (pub.year ? String(pub.year) : '');
      const titleText = pub.title && pub.title.trim() ? pub.title : i18n.t(pub.titleFallbackKey || 'pubs.cqd.placeholderTitle');
      const venueBase = pub.venueKey ? i18n.t(pub.venueKey) : (pub.venue || '');
      const venueLine = venueBase && pub.details ? `${venueBase} · ${pub.details}` : (venueBase || pub.details || '');
      const affiliationText = pub.affiliationKey ? i18n.t(pub.affiliationKey) : '';
      const summaryText = pub.summaryKey ? i18n.t(pub.summaryKey) : '';
      const keywords = Array.isArray(pub.keywordsKeys)
        ? pub.keywordsKeys.map((k) => i18n.t(k)).filter(Boolean)
        : [];
      const keywordsHtml = keywords.length
        ? `<ul class="pub-keywords" aria-label="${escapeHtml(i18n.t('pubs.keywordsLabel'))}">${keywords
            .map((kw) => `<li class="pub-keyword">${escapeHtml(kw)}</li>`)
            .join('')}</ul>`
        : '';
      const noteText = pub.noteKey ? i18n.t(pub.noteKey) : '';

      const doiHtml = pub.doi
        ? `<a class="pub-doi" href="${escapeHtml(pub.doiUrl || `https://doi.org/${pub.doi}`)}" target="_blank" rel="noopener noreferrer">DOI: ${escapeHtml(pub.doi)}</a>`
        : pub.isbn
          ? `<span class="pub-isbn">ISBN: ${escapeHtml(pub.isbn)}</span>`
          : (dateText ? `<span class="pub-date">${escapeHtml(dateText)}</span>` : '');

      const abntHtml = pub.abnt
        ? `
          <div class="pub-abnt">
            <div class="pub-abnt-head">
              <span class="pub-abnt-label">${escapeHtml(i18n.t('pubs.abntLabel'))}</span>
              <button type="button" class="btn btn-ghost btn-xs" data-copy-abnt="${escapeHtml(pub.id)}">
                ${getSvgIcon('copy')}
                <span>${escapeHtml(i18n.t('pubs.copyAbnt'))}</span>
              </button>
            </div>
            <p class="pub-abnt-text">${escapeHtml(pub.abnt)}</p>
          </div>
        `
        : '';

      const isPdfLink = typeof pub.url === 'string' && /\.pdf($|\?)/i.test(pub.url.trim());
      const openLabel = i18n.t(pub.openLabelKey || (isPdfLink ? 'pubs.openPdf' : 'pubs.openArticle'));
      const openBtn = isConfiguredUrl(pub.url)
        ? `<a href="${escapeHtml(pub.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${isPdfLink ? `${getSvgIcon('file')} ` : ''}${escapeHtml(openLabel)} ${getSvgIcon('external')}</a>`
        : '';

      const isSecondaryPdf = typeof pub.secondaryUrl === 'string' && /\.pdf($|\?)/i.test(pub.secondaryUrl.trim());
      const secondaryLabel = i18n.t(pub.secondaryOpenLabelKey || (isSecondaryPdf ? 'pubs.openPdf' : 'pubs.openReference'));
      const secondaryBtn = isConfiguredUrl(pub.secondaryUrl)
        ? `<a href="${escapeHtml(pub.secondaryUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">${isSecondaryPdf ? `${getSvgIcon('file')} ` : ''}${escapeHtml(secondaryLabel)} ${getSvgIcon('external')}</a>`
        : '';

      const bibId = `bib-${pub.id}`;

      return `
        <article id="pub-${escapeHtml(pub.id)}" class="pub-card${summaryText || affiliationText || noteText || pub.abnt ? '' : ' pub-card-compact'}">
          <div class="pub-meta">
            <span class="pub-badge ${badgeClass}">${escapeHtml(statusText)}</span>
            ${venueLine ? `<span class="pub-venue">${escapeHtml(venueLine)}</span>` : ''}
            ${dateText ? `<span class="pub-date">${escapeHtml(dateText)}</span>` : ''}
          </div>
          <h3 class="pub-title">${escapeHtml(titleText)}</h3>
          <p class="pub-authors">${escapeHtml(pub.authors)}</p>
          ${affiliationText ? `<p class="pub-affiliation">${escapeHtml(affiliationText)}</p>` : ''}
          ${summaryText ? `<p class="pub-summary">${escapeHtml(summaryText)}</p>` : ''}
          ${keywordsHtml}
          ${abntHtml}
          ${noteText ? `<p class="pub-note">${escapeHtml(noteText)}</p>` : ''}
          <div class="pub-footer">
            <div>${doiHtml}</div>
            <div class="pub-actions">
              ${openBtn}
              ${secondaryBtn}
              <button type="button" class="btn btn-secondary btn-sm" data-copy-bib="${escapeHtml(pub.id)}">
                ${getSvgIcon('copy')}
                <span>${escapeHtml(i18n.t('pubs.copyBib'))}</span>
              </button>
              <button type="button" class="btn btn-ghost btn-sm" data-toggle-bib="${escapeHtml(bibId)}" aria-expanded="false">
                <span>${escapeHtml(i18n.t('pubs.toggleBib'))}</span>
              </button>
            </div>
          </div>
          <pre id="${escapeHtml(bibId)}" class="bibtex-box" hidden>${escapeHtml(pub.bibtex)}</pre>
        </article>
      `;
    })
    .join('');

  list.querySelectorAll('[data-copy-abnt]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy-abnt');
      const pub = state.publications.find((p) => p.id === id);
      if (!pub || !pub.abnt) return;
      await copyText(pub.abnt);
      btn.classList.add('btn-copied');
      btn.innerHTML = `${getSvgIcon('check')} <span>${escapeHtml(i18n.t('pubs.copiedBib'))}</span>`;
      clearTimeout(btn._resetTimer);
      btn._resetTimer = setTimeout(() => {
        btn.classList.remove('btn-copied');
        btn.innerHTML = `${getSvgIcon('copy')} <span>${escapeHtml(i18n.t('pubs.copyAbnt'))}</span>`;
      }, 2000);
    });
  });

  list.querySelectorAll('[data-copy-bib]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy-bib');
      const pub = state.publications.find((p) => p.id === id);
      if (!pub || !pub.bibtex) return;
      await copyText(pub.bibtex);
      btn.classList.add('btn-copied');
      btn.innerHTML = `${getSvgIcon('check')} <span>${escapeHtml(i18n.t('pubs.copiedBib'))}</span>`;
      clearTimeout(btn._resetTimer);
      btn._resetTimer = setTimeout(() => {
        btn.classList.remove('btn-copied');
        btn.innerHTML = `${getSvgIcon('copy')} <span>${escapeHtml(i18n.t('pubs.copyBib'))}</span>`;
      }, 2000);
    });
  });

  list.querySelectorAll('[data-toggle-bib]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-toggle-bib');
      const box = document.getElementById(targetId);
      if (!box) return;
      const nowOpen = box.hidden;
      box.hidden = !nowOpen;
      btn.setAttribute('aria-expanded', String(nowOpen));
      btn.querySelector('span').textContent = nowOpen ? i18n.t('pubs.hideBib') : i18n.t('pubs.toggleBib');
    });
  });
}

function renderContactAndFooterLinks() {
  const grid = document.getElementById('contact-grid');
  const footerIcons = document.getElementById('footer-icons');
  if (!grid || !state.links) return;

  const visibleItems = (state.links.contactItems || []).filter((item) => {
    if (item.optional && !isConfiguredUrl(item.url)) return false;
    return true;
  });

  const gridItems = visibleItems.filter((item) => !item.hideInGrid);

  grid.innerHTML = gridItems
    .map((item) => {
      const label = i18n.t(item.labelKey);
      const ready = isConfiguredUrl(item.url);

      if (ready) {
        const extAttrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `
          <a class="contact-card" href="${escapeHtml(item.url)}"${extAttrs}>
            <div class="contact-card-main">
              <div class="contact-icon" aria-hidden="true">${getSvgIcon(item.icon)}</div>
              <div class="contact-text">
                <span class="contact-label">${escapeHtml(label)}</span>
                <span class="contact-value">${escapeHtml(item.value)}</span>
              </div>
            </div>
            <span class="contact-arrow" aria-hidden="true">↗</span>
          </a>
        `;
      }

      return `
        <div class="contact-card is-pending" aria-disabled="true">
          <div class="contact-card-main">
            <div class="contact-icon" aria-hidden="true">${getSvgIcon(item.icon)}</div>
            <div class="contact-text">
              <span class="contact-label">${escapeHtml(label)}</span>
              <span class="contact-value">${escapeHtml(item.value)}</span>
            </div>
          </div>
          <span class="contact-pill">${escapeHtml(i18n.t('contact.pendingLink'))}</span>
        </div>
      `;
    })
    .join('');

  if (footerIcons) {
    const activeFooterItems = visibleItems.filter((it) => isConfiguredUrl(it.url));
    footerIcons.innerHTML = activeFooterItems
      .map((it) => {
        const label = i18n.t(it.labelKey);
        const extAttrs = it.external ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `
          <a class="footer-icon-link" href="${escapeHtml(it.url)}"${extAttrs} title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">
            ${getSvgIcon(it.icon)}
          </a>
        `;
      })
      .join('');
  }
}

function setupEmailCopyButton() {
  const btn = document.getElementById('btn-copy-email');
  if (!btn || btn.dataset.bound) return;
  btn.dataset.bound = '1';
  btn.addEventListener('click', async () => {
    const email = state.links?.email || 'lars@ufpr.br';
    await copyText(email);
    btn.classList.add('btn-copied');
    const span = btn.querySelector('span');
    if (span) span.textContent = i18n.t('contact.copiedEmail');
    clearTimeout(btn._resetTimer);
    btn._resetTimer = setTimeout(() => {
      btn.classList.remove('btn-copied');
      if (span) span.textContent = i18n.t('contact.copyEmail');
    }, 2000);
  });
}

function formatVisitCount(value) {
  const digits = String(value ?? '').replace(/[^\d]/g, '');
  if (!digits) return null;
  const n = Number(digits);
  if (!Number.isFinite(n) || n < 0) return null;
  return n < 100000 ? String(n).padStart(5, '0') : n.toLocaleString('en-US');
}

async function initVisitorCounter() {
  const analytics = state.links?.analytics;
  const wrap = document.getElementById('visit-counter');
  const countEl = document.getElementById('visit-counter-value');
  if (!wrap || !countEl || !analytics || !analytics.enabled) return;

  wrap.hidden = false;

  const setFormatted = (val) => {
    const formatted = formatVisitCount(val);
    if (!formatted) return false;
    countEl.textContent = formatted;
    wrap.removeAttribute('title');
    return true;
  };

  // 1) Try GoatCounter if configured & active (privacy-friendly, zero cookies)
  const gcSite = String(analytics.goatcounterSite || '').trim();
  if (gcSite && !gcSite.startsWith('[')) {
    try {
      const resp = await fetch(`https://${gcSite}.goatcounter.com/counter/TOTAL.json`, { cache: 'no-cache' });
      const contentType = resp.headers.get('content-type') || '';
      if (resp.ok && contentType.includes('application/json')) {
        const data = await resp.json();
        // Inject GoatCounter tracker script once confirmed active
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://gc.zgo.at/count.js';
        script.setAttribute('data-goatcounter', `https://${gcSite}.goatcounter.com/count`);
        document.body.appendChild(script);
        if (setFormatted(data?.count)) return;
      }
    } catch {
      // Fall through to lightweight open counter fallback
    }
  }

  // 2) Zero-config public fallback counter (Abacus, session-deduplicated)
  const ns = String(analytics.fallbackNamespace || 'lars29-ufpr').trim();
  const key = String(analytics.fallbackKey || 'homepage').trim();
  const sessionFlag = `visit_counted_${ns}_${key}`;
  let alreadyCounted = false;
  try {
    alreadyCounted = sessionStorage.getItem(sessionFlag) === '1';
  } catch {}

  const isLocalPreview = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
  const endpoint = (alreadyCounted || isLocalPreview)
    ? `https://abacus.jasoncameron.dev/info/${encodeURIComponent(ns)}/${encodeURIComponent(key)}`
    : `https://abacus.jasoncameron.dev/hit/${encodeURIComponent(ns)}/${encodeURIComponent(key)}`;

  try {
    const resp = await fetch(endpoint, { cache: 'no-cache' });
    if (resp.ok) {
      const data = await resp.json();
      if (typeof data?.value === 'number' && data.value >= 0) {
        if (!alreadyCounted && !isLocalPreview) {
          try { sessionStorage.setItem(sessionFlag, '1'); } catch {}
        }
        if (setFormatted(data.value)) return;
      } else if (isLocalPreview) {
        // Counter hasn't had its first production hit yet
        countEl.textContent = '00001';
        return;
      }
    }
  } catch {
    // Silent fallback when blocked by adblocker or offline
  }

  // 3) Graceful discreet fallback when blocked/offline
  countEl.textContent = '—';
  wrap.title = i18n.t('footer.visitsUnavailable');
}

function setupNavigation() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const nav = document.getElementById('main-nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Highlight active section on scroll
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('#main-nav a[href^="#"]');
  if (typeof IntersectionObserver !== 'undefined' && sections.length && navLinks.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          navLinks.forEach((a) => {
            a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`);
          });
        }
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // Scroll reveal for sections
  const reveals = document.querySelectorAll('.reveal');
  if (typeof IntersectionObserver !== 'undefined' && reveals.length) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08 }
    );
    reveals.forEach((el) => revealObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }
}

function renderAllDynamic() {
  syncHeroLattesCta();
  renderSoftware();
  renderPubFilters();
  renderPublications();
  renderContactAndFooterLinks();
}

async function init() {
  initPhaseHero(document.getElementById('hero-phase-canvas'), document.getElementById('inicio'));
  setupNavigation();

  try {
    const [, linksResp, swResp, pubResp] = await Promise.all([
      i18n.init(),
      fetch('./data/links.json', { cache: 'no-cache' }),
      fetch('./data/software.json', { cache: 'no-cache' }),
      fetch('./data/publications.json', { cache: 'no-cache' })
    ]);

    if (linksResp.ok) state.links = await linksResp.json();
    if (swResp.ok) state.software = await swResp.json();
    if (pubResp.ok) {
      const pubData = await pubResp.json();
      state.publications = Array.isArray(pubData.publications) ? pubData.publications : [];
    }

    populateLangSelect();
    setupEmailCopyButton();
    renderAllDynamic();
    initVisitorCounter();
  } catch (err) {
    console.error('[Homepage init]', err);
  }
}

init();
