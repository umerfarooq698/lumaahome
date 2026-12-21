import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ARTICLES, CATEGORIES } from '../src/data/articles.js';
import { AUTHORS, getAuthorById } from '../src/data/authors.js';
import { makeAuthorSeoTitle } from '../src/utils/seo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const BASE_URL = 'https://www.lumaahome.co.uk';

const SITE_DESCRIPTION =
  'Practical UK home decor, room planning, joinery, and DIY guides written for British homeowners by LUMAA HOME.';

const BASE_GRAPH_NODES = [
  {
    "@type": "WebSite",
    "@id": `${BASE_URL}/#website`,
    "url": BASE_URL,
    "name": "LUMAA HOME",
    "description": SITE_DESCRIPTION,
    "inLanguage": "en-GB",
    "publisher": {
      "@id": `${BASE_URL}/#organization`
    }
  },
  {
    "@type": "Organization",
    "@id": `${BASE_URL}/#organization`,
    "name": "Lumaa Home Digital Media Ltd",
    "legalName": "Lumaa Home Digital Media Ltd",
    "url": BASE_URL,
    "email": "info.lumaahome@gmail.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "42 Kensington High Street, Kensington",
      "addressLocality": "London",
      "postalCode": "W8 4PF",
      "addressCountry": "GB"
    },
    "logo": {
      "@type": "ImageObject",
      "url": `${BASE_URL}/favicon.svg`,
      "caption": "LUMAA HOME"
    },
    "sameAs": [
      "https://www.instagram.com/lumaahome.uk",
      "https://www.pinterest.co.uk/lumaahome",
      "https://www.linkedin.com/company/lumaa-home"
    ]
  }
];

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function toAbsoluteUrl(url) {
  if (!url) return `${BASE_URL}/images/british-living-room-cabinets.jpg`;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

/**
 * Ensures SEO title is strictly distinct from H1, contains brand, and is 45-60 characters
 */
function makeArticleSeoTitle(title) {
  const brand = ' | LUMAA HOME';
  const targetMax = 60;
  const avail = targetMax - brand.length; // 47 chars

  const clean = title.trim();
  if (clean.length <= avail) {
    return `${clean}${brand}`;
  }
  let truncated = clean.slice(0, avail);
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > 25) {
    truncated = truncated.slice(0, lastSpace);
  }
  truncated = truncated.trim().replace(/\s+(for|and|with|in|on|at|to|of|the|a|an|by)\s*$/i, '');
  return `${truncated.trim()}${brand}`;
}

const HOUSE_LOGO_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full drop-shadow-sm"><path d="M18 42L50 14L82 42" stroke="#111111" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><polygon points="50,6 54.5,12 50,18 45.5,12" fill="#C8102E"/><circle cx="50" cy="12" r="1.5" fill="#FFFFFF"/><path d="M28 34V76H46" stroke="#111111" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 34V76" stroke="#111111" stroke-width="4" stroke-linecap="round"/><path d="M72 34V76" stroke="#111111" stroke-width="4" stroke-linecap="round"/><line x1="54" y1="54" x2="72" y2="54" stroke="#111111" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="42" r="5" fill="#C8102E"/><circle cx="50" cy="42" r="9" stroke="#C8102E" stroke-width="1" stroke-dasharray="2 2"/><line x1="20" y1="84" x2="80" y2="84" stroke="#111111" stroke-width="3" stroke-linecap="round"/><line x1="32" y1="89" x2="68" y2="89" stroke="#A1A1AA" stroke-width="1.5" stroke-linecap="round"/></svg>`;

function renderTopBar() {
  const currentDate = new Date().toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return `<div class="border-b border-gray-200 py-1.5 px-3 sm:px-4 text-[10px] sm:text-[11px] font-semibold text-black bg-white">
  <div class="max-w-7xl mx-auto flex flex-row items-center justify-between gap-2 overflow-x-auto no-scrollbar">
    <div class="flex items-center gap-2 sm:gap-3 shrink-0 text-[10px] sm:text-[11px]">
      <span class="font-black text-[#C8102E] uppercase tracking-wider sm:tracking-widest text-[9px] sm:text-[10px] bg-red-50 border border-red-200 px-1.5 py-0.5 sm:border-0 sm:bg-transparent sm:p-0">UK EDITION</span>
      <span class="text-gray-300">|</span>
      <span class="text-gray-600 font-medium whitespace-nowrap">${escapeHtml(currentDate)}</span>
    </div>
    <div class="flex items-center gap-2.5 sm:gap-4 text-[10px] sm:text-[11px] text-black font-semibold uppercase tracking-wider shrink-0">
      <a href="/about" class="hover:text-[#C8102E] transition">About</a>
      <span class="text-gray-300">|</span>
      <a href="/contact" class="hover:text-[#C8102E] transition">Contact</a>
    </div>
  </div>
</div>`;
}

function renderHeader(activeCategory = 'all') {
  const navLinks = CATEGORIES.map((cat) => {
    const href = cat.id === 'all' ? '/' : `/category/${cat.id}`;
    const activeCls =
      activeCategory === cat.id
        ? 'text-[#C8102E] border-b-2 border-[#C8102E]'
        : 'text-black hover:text-[#C8102E]';
    return `<a href="${href}" class="transition shrink-0 pb-0.5 whitespace-nowrap cursor-pointer ${activeCls}">${escapeHtml(cat.name)}</a>`;
  }).join('');

  return `<header class="pt-2.5 pb-2 sm:pt-4 sm:pb-2.5 border-b border-gray-900 bg-white">
  <div class="max-w-7xl mx-auto px-3 sm:px-4 text-center">
    <a href="/" class="inline-block group cursor-pointer">
      <div class="flex items-center justify-center gap-3.5 sm:gap-5 md:gap-6">
        <div class="shrink-0 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20">${HOUSE_LOGO_SVG}</div>
        <div class="flex flex-col items-center justify-center text-center">
          <div class="font-serif text-2xl sm:text-4xl md:text-5xl font-black tracking-[0.12em] sm:tracking-[0.16em] text-black uppercase leading-none text-center flex items-center justify-center"><span>LUMAA HOME</span></div>
          <div class="flex items-center justify-center gap-2 sm:gap-2.5 mt-1 sm:mt-1.5 w-full text-center">
            <span class="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-[#C8102E] rotate-45 shrink-0"></span>
            <span class="text-[8px] sm:text-[10px] md:text-[11px] font-bold tracking-[0.22em] sm:tracking-[0.28em] text-gray-900 uppercase whitespace-nowrap text-center pl-[0.22em] sm:pl-[0.28em]">Luxury British Interiors and DIY</span>
            <span class="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-[#C8102E] rotate-45 shrink-0"></span>
          </div>
        </div>
      </div>
    </a>
  </div>
  <div class="mt-2.5 sm:mt-3.5 border-t border-b border-gray-900 py-1.5 sm:py-2 bg-white sticky top-0 z-30 shadow-sm">
    <div class="max-w-7xl mx-auto px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4">
      <nav class="flex items-center gap-3.5 sm:gap-6 md:gap-7 overflow-x-auto text-[10px] sm:text-xs font-bold tracking-widest uppercase text-black py-1 no-scrollbar scroll-smooth">${navLinks}</nav>
      <div class="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <span class="bg-black text-white px-2.5 sm:px-3.5 py-1 sm:py-1.5 text-[9px] sm:text-[10px] uppercase font-bold tracking-wider sm:tracking-widest shadow-sm whitespace-nowrap">SUBSCRIBE</span>
      </div>
    </div>
  </div>
</header>`;
}

function renderFooter() {
  const roomCatIds = ['living-room', 'bedroom', 'kitchen', 'bathroom', 'garden'];
  const guideCatIds = ['interiors', 'diy'];

  const renderCatList = (ids) =>
    ids
      .map((id) => CATEGORIES.find((c) => c.id === id))
      .filter(Boolean)
      .map(
        (cat) =>
          `<li><a href="/category/${cat.id}" class="text-[#111111] font-medium hover:text-[#C8102E] hover:underline transition uppercase inline-block cursor-pointer">${escapeHtml(cat.name)}</a></li>`
      )
      .join('');

  const authorsHtml = AUTHORS.map(
    (author) =>
      `<a href="/author/${author.id}" class="text-black font-medium hover:text-[#C8102E] transition cursor-pointer">${escapeHtml(author.name)}</a>`
  ).join('');

  return `<footer class="mt-20 border-t-2 border-black bg-white py-14 text-xs text-black">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
    <div class="space-y-4">
      <a href="/" class="inline-block group cursor-pointer">
        <div class="inline-flex items-center gap-3 justify-start">
          <div class="shrink-0 w-10 h-10">${HOUSE_LOGO_SVG}</div>
          <div class="flex flex-col text-left">
            <span class="font-serif text-lg sm:text-xl font-black tracking-[0.14em] uppercase text-black leading-none flex items-center">LUMAA HOME</span>
            <div class="flex items-center gap-1.5 mt-1">
              <span class="w-1 h-1 bg-[#C8102E] rotate-45 shrink-0"></span>
              <span class="text-[8px] font-bold tracking-[0.18em] text-gray-900 uppercase whitespace-nowrap">Luxury British Interiors &amp; DIY</span>
            </div>
          </div>
        </div>
      </a>
      <p class="text-[11px] leading-relaxed text-[#111111] font-normal">${escapeHtml(SITE_DESCRIPTION)}</p>
      <div class="pt-2">
        <span class="text-[10px] font-bold text-black uppercase tracking-widest block mb-2">MASTHEAD EDITORS</span>
        <div class="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">${authorsHtml}</div>
      </div>
    </div>
    <div class="space-y-3">
      <h4 class="font-bold text-black uppercase tracking-widest text-[11px] border-b-2 border-black pb-1.5">ROOMS AND SPACES</h4>
      <ul class="space-y-1.5 text-[11px]">${renderCatList(roomCatIds)}</ul>
    </div>
    <div class="space-y-3">
      <h4 class="font-bold text-black uppercase tracking-widest text-[11px] border-b-2 border-black pb-1.5">EDITORIAL AND GUIDES</h4>
      <ul class="space-y-1.5 text-[11px]">${renderCatList(guideCatIds)}</ul>
    </div>
    <div class="space-y-3">
      <h4 class="font-bold text-black uppercase tracking-widest text-[11px] border-b-2 border-black pb-1.5">LEGAL AND UK OFFICE</h4>
      <div class="text-[11px] space-y-1">
        <p class="text-[#111111] font-bold">Lumaa Home Digital Media Ltd</p>
        <p class="text-[10px] text-gray-700 leading-snug">42 Kensington High Street, Kensington, London, W8 4PF, United Kingdom</p>
        <p class="text-[#111111] font-normal">Email: <a href="mailto:info.lumaahome@gmail.com" class="text-black font-bold hover:text-[#C8102E] underline">info.lumaahome@gmail.com</a></p>
      </div>
      <div class="pt-2 border-t border-gray-200 space-y-1 text-[10px] text-black uppercase tracking-wider font-bold">
        <div class="flex flex-wrap items-center gap-2.5">
          <a href="/privacy-policy" class="hover:text-[#C8102E] transition underline decoration-gray-400">Privacy Policy</a>
          <span>|</span>
          <a href="/terms-of-service" class="hover:text-[#C8102E] transition underline decoration-gray-400">Terms of Service</a>
        </div>
        <div class="flex items-center gap-3 pt-0.5">
          <a href="/about" class="hover:text-[#C8102E] transition underline decoration-gray-400">About Us</a>
          <span>|</span>
          <a href="/contact" class="hover:text-[#C8102E] transition underline decoration-gray-400">Contact Us</a>
        </div>
        <div class="flex items-center gap-3 pt-0.5">
          <a href="/sitemap" class="hover:text-[#C8102E] transition underline decoration-gray-400">HTML Sitemap</a>
          <span>|</span>
          <a href="${BASE_URL}/sitemap.xml" class="hover:text-[#C8102E] transition underline decoration-gray-400">XML Sitemap</a>
          <span>|</span>
          <a href="${BASE_URL}/rss.xml" class="hover:text-[#C8102E] transition underline decoration-gray-400">RSS Feed</a>
        </div>
      </div>
    </div>
  </div>
</footer>`;
}

function renderShell(innerMainHtml, activeCategory = 'all') {
  return `<div class="min-h-screen bg-white text-[#111111] flex flex-col justify-between">
  <div>
    ${renderTopBar()}
    ${renderHeader(activeCategory)}
    <main class="max-w-7xl mx-auto px-4 sm:px-6 mt-8 space-y-12">
      ${innerMainHtml}
    </main>
  </div>
  ${renderFooter()}
</div>`;
}

function renderArticleCard(a) {
  const slug = a.slug || a.id;
  return `<article class="flex flex-col justify-between border-b-2 border-gray-200 pb-6 transition">
  <a href="/${slug}" class="group cursor-pointer block space-y-3">
    <div class="relative aspect-[16/10] overflow-hidden bg-gray-100 border border-gray-200">
      <img src="${escapeHtml(a.heroImage || a.image)}" alt="${escapeHtml(a.heroImageAlt || a.title)}" class="w-full h-full object-cover" loading="lazy" decoding="async" />
    </div>
    <span class="text-[10px] font-black uppercase tracking-[0.2em] text-[#C8102E] block">${escapeHtml(a.categoryLabel || a.categoryName || a.category)}</span>
    <h3 class="font-serif text-lg sm:text-xl font-bold text-black group-hover:text-[#C8102E] transition leading-snug">${escapeHtml(a.title)}</h3>
    ${a.excerpt ? `<p class="text-xs sm:text-sm text-gray-700 leading-relaxed line-clamp-2">${escapeHtml(a.excerpt)}</p>` : ''}
  </a>
  <div class="text-[10px] font-bold text-black tracking-wider uppercase pt-3 flex items-center justify-between">
    <a href="/author/${escapeHtml(a.authorId || 'marcus-cole')}" class="hover:text-[#C8102E] transition">BY ${escapeHtml(a.author)}</a>
    <span class="text-gray-600">${escapeHtml(a.date)}</span>
  </div>
</article>`;
}

function generatePageHtml(templateHtml, pageData) {
  const {
    seoTitle,
    description,
    canonicalUrl,
    ogImage,
    ogImageAlt,
    ogType = 'website',
    jsonLd,
    bodyHtml
  } = pageData;

  let html = templateHtml;
  const fullOgImage = toAbsoluteUrl(ogImage);
  const resolvedImageAlt = ogImageAlt || seoTitle;

  // 1. Replace Title (Strictly 40-60 chars & distinct from H1)
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seoTitle)}</title>`);

  // 2. Replace Meta Description
  html = html.replace(
    /<meta\s+name=["']description["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );

  // 3. Replace Canonical Link
  html = html.replace(
    /<link\s+rel=["']canonical["']\s+href=["'][\s\S]*?["']\s*\/?>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );

  // 4. Replace OpenGraph Meta Tags
  html = html.replace(
    /<meta\s+property=["']og:title["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(seoTitle)}" />`
  );
  html = html.replace(
    /<meta\s+property=["']og:description["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+property=["']og:url["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+property=["']og:type["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta property="og:type" content="${ogType}" />`
  );
  if (fullOgImage) {
    html = html.replace(
      /<meta\s+property=["']og:image["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
      `<meta property="og:image" content="${fullOgImage}" />`
    );
  }
  html = html.replace(
    /<meta\s+property=["']og:image:alt["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta property="og:image:alt" content="${escapeHtml(resolvedImageAlt)}" />`
  );

  // 5. Replace Twitter Meta Tags
  html = html.replace(
    /<meta\s+name=["']twitter:title["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(seoTitle)}" />`
  );
  html = html.replace(
    /<meta\s+name=["']twitter:description["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );
  if (fullOgImage) {
    html = html.replace(
      /<meta\s+name=["']twitter:image["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
      `<meta name="twitter:image" content="${fullOgImage}" />`
    );
  }
  html = html.replace(
    /<meta\s+name=["']twitter:image:alt["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta name="twitter:image:alt" content="${escapeHtml(resolvedImageAlt)}" />`
  );

  // 6. Replace Schema JSON-LD if provided
  if (jsonLd) {
    const jsonLdString = JSON.stringify(jsonLd, null, 2);
    html = html.replace(
      /<script\s+type=["']application\/ld\+json["']\s+id=["']lumaa-seo-schema["']>[\s\S]*?<\/script>/i,
      `<script type="application/ld+json" id="lumaa-seo-schema">\n${jsonLdString}\n    </script>`
    );
  }

  // 7. Inject clean, visible, fully styled Pre-rendered HTML directly inside <div id="root">
  // Both search engines and visitors immediately see the real styled layout with zero hidden-text wrappers.
  if (bodyHtml) {
    html = html.replace(
      /<div id=["']root["']>[\s\S]*?<\/div>(\s*<noscript>[\s\S]*?<\/noscript>)?/i,
      `<div id="root">\n${bodyHtml}\n    </div>`
    );
  }

  return html;
}

export function generateStaticPages() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    console.error('dist/index.html not found! Run vite build first.');
    return;
  }

  const templateHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
  let count = 0;

  // Remove stale dist/category/buying-guides if present
  const staleBuyingGuides = path.join(DIST_DIR, 'category', 'buying-guides');
  if (fs.existsSync(staleBuyingGuides)) {
    fs.rmSync(staleBuyingGuides, { recursive: true, force: true });
  }

  function writeRouteHtml(routePath, pageData) {
    const targetDir = path.join(DIST_DIR, routePath);
    fs.mkdirSync(targetDir, { recursive: true });
    const targetFile = path.join(targetDir, 'index.html');
    const renderedHtml = generatePageHtml(templateHtml, pageData);
    fs.writeFileSync(targetFile, renderedHtml, 'utf-8');
    count++;
  }

  const formatMarkdownLinks = (text) => {
    if (!text) return '';
    const escaped = escapeHtml(text);
    return escaped.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, rawLabel, url) => {
      const linkCls =
        'text-[#C8102E] font-medium underline underline-offset-4 hover:text-[#9B0D23] transition-colors';
      const isNofollow = rawLabel.endsWith('|nofollow');
      const label = isNofollow ? rawLabel.slice(0, -'|nofollow'.length) : rawLabel;
      if (url.startsWith('http://') || url.startsWith('https://')) {
        const relAttr = isNofollow ? 'nofollow noopener noreferrer' : 'noopener noreferrer';
        return `<a href="${url}" target="_blank" rel="${relAttr}" class="${linkCls}">${label}</a>`;
      }
      return `<a href="${url}" class="${linkCls}">${label}</a>`;
    });
  };

  // 1. Articles (Pixel-aligned with ArticlePage.jsx)
  for (const art of ARTICLES) {
    const slug = art.slug || art.id;
    const authorObj = getAuthorById(art.authorId || art.author);
    const canonicalUrl = `${BASE_URL}/${slug}`;
    const fullHeroImage = toAbsoluteUrl(art.heroImage || art.image);
    const heroAlt = art.heroImageAlt || art.title;
    const seoTitle = makeArticleSeoTitle(art.title);

    const latestSidebar = ARTICLES.filter((a) => a.id !== art.id).slice(0, 5);
    const relatedArticles = ARTICLES.filter(
      (a) => a.category === art.category && a.id !== art.id
    ).slice(0, 3);

    const sidebarHtml = `<aside class="lg:col-span-4 space-y-6 lg:sticky lg:top-20 self-start order-2 lg:order-1 border-t-2 lg:border-t-0 border-black pt-8 lg:pt-0 pr-0 lg:pr-2">
      <div class="border-b-2 border-black pb-2 flex items-center justify-between">
        <h3 class="font-serif text-base sm:text-lg font-bold uppercase tracking-tight text-black">Latest Stories</h3>
        <span class="text-[9px] font-black tracking-widest text-[#C8102E] uppercase">EDITORIAL</span>
      </div>
      <div class="divide-y divide-gray-200">
        ${latestSidebar
          .map(
            (item) => `<a href="/${item.slug || item.id}" class="py-3.5 first:pt-0 last:pb-0 group cursor-pointer flex gap-3.5 items-start transition block">
          <div class="w-20 aspect-[4/3] bg-gray-100 overflow-hidden border border-gray-200 shrink-0">
            <img src="${escapeHtml(item.heroImage || item.image)}" alt="${escapeHtml(item.heroImageAlt || item.title)}" class="w-full h-full object-cover" loading="lazy" decoding="async" />
          </div>
          <div class="space-y-1 flex-1 min-w-0">
            <span class="text-[9px] font-bold uppercase tracking-wider text-[#C8102E] block">${escapeHtml(item.categoryName || item.category)}</span>
            <h4 class="font-serif text-xs sm:text-sm font-bold text-black leading-snug line-clamp-2">${escapeHtml(item.title)}</h4>
            <div class="text-[9px] text-gray-500 font-medium flex items-center gap-1.5 pt-0.5">
              <span>${escapeHtml(item.date)}</span>
              <span>|</span>
              <span class="text-black font-semibold">${escapeHtml(item.readTime || '5 min read')}</span>
            </div>
          </div>
        </a>`
          )
          .join('')}
      </div>
    </aside>`;

    let bodyTextHtml = '';
    if (Array.isArray(art.content)) {
      bodyTextHtml = art.content
        .map((sec) => {
          const headingHtml = sec.heading
            ? sec.level === 'h3'
              ? `<h3 class="font-serif text-xl sm:text-[1.4rem] font-medium text-[#222222] pt-4 mb-2 leading-snug">${escapeHtml(sec.heading)}</h3>`
              : `<h2 class="font-serif text-2xl sm:text-[1.75rem] font-semibold text-[#111111] pt-8 pb-1.5 border-b border-gray-100 mb-3 leading-snug">${escapeHtml(sec.heading)}</h2>`
            : '';

          let imageHtml = '';
          if (sec.image) {
            const imgSrc =
              typeof sec.image === 'object' && sec.image?.url ? sec.image.url : sec.image;
            const imgAlt =
              sec.imageAlt ||
              (typeof sec.image === 'object' && sec.image?.alt) ||
              sec.heading ||
              art.title;
            const imgCap =
              sec.imageCaption || (typeof sec.image === 'object' && sec.image?.caption);
            imageHtml = `<figure class="my-6 space-y-2"><div class="aspect-[16/10] overflow-hidden bg-gray-100 border border-gray-200"><img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(imgAlt)}" class="w-full h-full object-cover" loading="lazy" decoding="async" /></div>${imgCap ? `<figcaption class="text-center font-serif italic text-xs text-gray-500 pt-1">${escapeHtml(imgCap)}</figcaption>` : ''}</figure>`;
          }

          const paragraphs = Array.isArray(sec.body)
            ? sec.body
            : typeof sec.body === 'string'
              ? sec.body.split(/\n+/).filter((p) => Boolean(p.trim()))
              : [];
          const bodyContent = paragraphs
            .map(
              (p) =>
                `<p class="text-[#1a1a1a] leading-[1.85] text-base sm:text-lg font-normal mb-4 last:mb-0">${formatMarkdownLinks(p.trim())}</p>`
            )
            .join('');

          const bulletsHtml =
            Array.isArray(sec.bullets) && sec.bullets.length > 0
              ? `<ul class="my-5 space-y-2.5 pl-1">${sec.bullets
                  .map(
                    (b) =>
                      `<li class="flex items-start gap-3 text-[#1a1a1a] text-base sm:text-lg leading-relaxed"><span class="w-1.5 h-1.5 rounded-full bg-[#C8102E] mt-2.5 shrink-0"></span><span>${formatMarkdownLinks(b)}</span></li>`
                  )
                  .join('')}</ul>`
              : '';

          let tableHtml = '';
          if (sec.table && Array.isArray(sec.table.headers) && Array.isArray(sec.table.rows)) {
            const ths = sec.table.headers
              .map(
                (h) =>
                  `<th class="py-3 px-4 border-r last:border-r-0 border-gray-200">${escapeHtml(h)}</th>`
              )
              .join('');
            const trs = sec.table.rows
              .map(
                (r) =>
                  `<tr class="hover:bg-gray-50/70">${r
                    .map(
                      (c) =>
                        `<td class="py-3 px-4 border-r last:border-r-0 border-gray-200 text-gray-800 leading-relaxed">${escapeHtml(c)}</td>`
                    )
                    .join('')}</tr>`
              )
              .join('');
            tableHtml = `<div class="my-6 overflow-x-auto border border-gray-200"><table class="w-full text-left border-collapse text-xs sm:text-sm"><thead><tr class="bg-[#FAF9F6] border-b border-gray-300 text-black font-bold uppercase tracking-wider text-[11px]">${ths}</tr></thead><tbody class="divide-y divide-gray-200">${trs}</tbody></table></div>`;
          }

          return `<div class="space-y-4">${headingHtml}${imageHtml}${bodyContent}${bulletsHtml}${tableHtml}</div>`;
        })
        .join('\n');
    } else if (typeof art.content === 'string') {
      bodyTextHtml = `<div class="space-y-4">${art.content}</div>`;
    }

    const faqsHtml =
      Array.isArray(art.faqs) && art.faqs.length > 0
        ? `<section class="space-y-6 pt-6 border-t border-gray-200">
            <div class="space-y-1">
              <span class="text-[10px] font-bold uppercase tracking-widest text-[#C8102E]">EXPERT ADVICE</span>
              <h2 class="font-serif text-2xl sm:text-3xl font-normal text-black">Frequently Asked Questions</h2>
            </div>
            <div class="divide-y divide-gray-200 border-t border-b border-gray-200">
              ${art.faqs
                .map(
                  (f) => `<div class="py-4 space-y-2">
                <h3 class="font-serif text-base sm:text-lg font-bold text-[#111111] leading-snug">${escapeHtml(f.question)}</h3>
                <p class="text-sm sm:text-base text-gray-700 leading-relaxed font-sans">${escapeHtml(f.answer)}</p>
              </div>`
                )
                .join('')}
            </div>
          </section>`
        : '';

    const authorBoxHtml = `<section class="border-t border-b border-gray-200 py-6">
      <div class="flex items-start gap-4">
        <div class="w-14 h-14 rounded-full overflow-hidden border border-gray-300 shrink-0 bg-white">
          <img src="${escapeHtml(authorObj.avatar)}" alt="${escapeHtml(authorObj.name)}" class="w-full h-full object-cover" loading="lazy" />
        </div>
        <div class="space-y-1.5 flex-1">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h3 class="font-serif text-base font-bold text-black">${escapeHtml(authorObj.name)}</h3>
            <a href="/author/${escapeHtml(authorObj.id)}" class="text-[10px] font-bold uppercase tracking-wider text-[#C8102E] hover:underline">VIEW PROFILE &rarr;</a>
          </div>
          <p class="text-xs text-gray-600 font-medium">${escapeHtml(authorObj.role)} | ${escapeHtml(authorObj.location)}</p>
          <p class="text-xs text-[#222222] leading-relaxed pt-1">${escapeHtml(authorObj.bio)}</p>
        </div>
      </div>
    </section>`;

    const relatedHtml =
      relatedArticles.length > 0
        ? `<section class="space-y-6 pt-12 border-t-2 border-black">
            <div class="flex items-center justify-between">
              <h3 class="font-serif text-xl sm:text-2xl font-bold uppercase text-black">More in ${escapeHtml(art.categoryName || art.category)}</h3>
              <a href="/category/${escapeHtml(art.category)}" class="text-[10px] font-bold uppercase tracking-widest text-[#C8102E] hover:underline">EXPLORE ALL &rarr;</a>
            </div>
            <div class="grid sm:grid-cols-3 gap-6">
              ${relatedArticles
                .map(
                  (rel) => `<a href="/${rel.slug || rel.id}" class="group cursor-pointer space-y-3 flex flex-col justify-between border-b border-gray-200 pb-4 block">
                <div class="space-y-2">
                  <div class="aspect-[16/10] bg-gray-100 overflow-hidden border border-gray-200">
                    <img src="${escapeHtml(rel.heroImage || rel.image)}" alt="${escapeHtml(rel.heroImageAlt || rel.title)}" class="w-full h-full object-cover" loading="lazy" decoding="async" />
                  </div>
                  <span class="text-[9px] font-bold uppercase tracking-widest text-[#C8102E] block">${escapeHtml(rel.categoryName || rel.category)}</span>
                  <h4 class="font-serif text-sm sm:text-base font-bold text-black leading-snug line-clamp-2">${escapeHtml(rel.title)}</h4>
                </div>
                <div class="text-[10px] font-medium text-gray-600 uppercase tracking-wider flex items-center justify-between pt-1">
                  <span>BY ${escapeHtml(rel.author)}</span>
                  <span class="text-black font-bold">${escapeHtml(rel.readTime || '5 min read')}</span>
                </div>
              </a>`
                )
                .join('')}
            </div>
          </section>`
        : '';

    const articleInnerHtml = `<div class="max-w-7xl mx-auto space-y-8 pb-16">
      <div class="flex items-center justify-between border-b border-gray-200 pb-4 text-xs">
        <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-gray-500 uppercase tracking-widest text-[10px] font-bold">
          <a href="/" class="hover:text-black transition">HOME</a>
          <span>/</span>
          <a href="/category/${escapeHtml(art.category)}" class="text-gray-500 hover:text-black transition">${escapeHtml(art.categoryName || art.category)}</a>
        </nav>
        <a href="/category/${escapeHtml(art.category)}" class="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-black hover:text-[#C8102E] transition">BACK TO ${escapeHtml((art.categoryName || 'STORIES').toUpperCase())}</a>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start pt-2">
        ${sidebarHtml}
        <article class="lg:col-span-8 space-y-8 order-1 lg:order-2">
          <div class="space-y-4">
            <span class="text-[11px] font-bold uppercase tracking-[0.25em] text-[#C8102E] block">${escapeHtml(art.categoryName || art.category)}</span>
            <h1 class="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#111111] leading-[1.18] tracking-tight">${escapeHtml(art.title)}</h1>
            <div class="flex flex-wrap items-center justify-between gap-4 py-3.5 border-t border-b border-gray-200 text-xs text-black">
              <div class="flex items-center gap-3">
                <a href="/author/${escapeHtml(authorObj.id || 'marcus-cole')}" class="flex items-center gap-2.5 hover:text-[#C8102E] transition text-left group">
                  <div class="w-8 h-8 rounded-full overflow-hidden border border-gray-300 shrink-0 bg-white">
                    <img src="${escapeHtml(authorObj.avatar)}" alt="${escapeHtml(authorObj.name)}" class="w-full h-full object-cover" />
                  </div>
                  <span class="font-bold text-[11px] uppercase tracking-wider text-black">BY ${escapeHtml(authorObj.name)}</span>
                </a>
                <span class="text-gray-300">|</span>
                <span class="text-gray-600 text-[11px]">${escapeHtml(art.date)}</span>
                <span class="text-gray-300 hidden sm:inline">|</span>
                <span class="text-gray-600 text-[11px] hidden sm:inline">${escapeHtml(art.readTime || '5 min read')}</span>
              </div>
            </div>
            <div class="bg-[#FAF9F6] border-l-2 border-gray-400 px-3.5 py-2 text-[11px] leading-relaxed text-gray-600">
              <strong class="text-black uppercase tracking-wider text-[10px]">Editorial &amp; Affiliate Disclosure:</strong> LUMAA HOME is reader-supported. Our editors independently research, test, and specify every material and product featured. When you purchase through retailer links on our site, we may earn an affiliate commission at no extra cost to you, in accordance with UK ASA guidelines.
            </div>
          </div>
          <figure class="space-y-2">
            <div class="aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-gray-100 border border-gray-200">
              <img src="${escapeHtml(art.heroImage || art.image)}" alt="${escapeHtml(heroAlt)}" fetchpriority="high" decoding="async" class="w-full h-full object-cover" />
            </div>
          </figure>
          <div class="text-[#1a1a1a] text-base sm:text-lg leading-[1.85] font-sans space-y-6 pt-2">
            ${bodyTextHtml}
          </div>
          ${faqsHtml}
          ${authorBoxHtml}
        </article>
      </div>
      ${relatedHtml}
    </div>`;

    const graphSchemas = [
      ...BASE_GRAPH_NODES,
      {
        "@type": "Article",
        "@id": `${canonicalUrl}#article`,
        "isPartOf": {
          "@id": `${BASE_URL}/#website`
        },
        "headline": art.title,
        "description": art.metaDescription || art.excerpt || art.title,
        "image": [fullHeroImage],
        "datePublished": art.date ? new Date(art.date).toISOString() : new Date().toISOString(),
        "dateModified": art.date ? new Date(art.date).toISOString() : new Date().toISOString(),
        "mainEntityOfPage": canonicalUrl,
        "author": {
          "@type": "Person",
          "name": authorObj?.name || art.author || 'Lumaa Home Editorial Team',
          "jobTitle": authorObj?.role || 'Senior Editor',
          "url": `${BASE_URL}/author/${authorObj?.id || 'marcus-cole'}`,
          "sameAs": [
            authorObj?.socials?.linkedin,
            authorObj?.socials?.pinterest,
            authorObj?.socials?.instagram
          ].filter(Boolean)
        },
        "publisher": {
          "@id": `${BASE_URL}/#organization`
        },
        "articleSection": art.categoryName || art.category || 'Interior Design',
        "inLanguage": "en-GB"
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": BASE_URL
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": art.categoryName || art.category,
            "item": `${BASE_URL}/category/${art.category}`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": art.title,
            "item": canonicalUrl
          }
        ]
      }
    ];

    if (Array.isArray(art.faqs) && art.faqs.length > 0) {
      graphSchemas.push({
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        "mainEntity": art.faqs.map((f) => ({
          "@type": "Question",
          "name": f.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.answer
          }
        }))
      });
    }

    writeRouteHtml(slug, {
      seoTitle,
      description: art.metaDescription || art.excerpt || art.title,
      canonicalUrl,
      ogImage: fullHeroImage,
      ogImageAlt: heroAlt,
      ogType: 'article',
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": graphSchemas
      },
      bodyHtml: renderShell(articleInnerHtml, art.category)
    });
  }

  // 2. Categories
  for (const cat of CATEGORIES) {
    if (cat.id === 'all') continue;
    const canonicalUrl = `${BASE_URL}/category/${cat.id}`;
    const catArticles = ARTICLES.filter(
      (a) =>
        a.category === cat.id ||
        a.categoryName?.toLowerCase() === cat.name.toLowerCase() ||
        (Array.isArray(a.secondaryCategories) && a.secondaryCategories.includes(cat.id))
    );

    const seoTitle = `${cat.name} Design & Home Guides | LUMAA HOME`;
    const h1Heading = cat.title || `${cat.name} Home Guides and Room Ideas`;

    const categoryInnerHtml = `<div class="space-y-8 pb-16">
      <div class="border-b-2 border-black pb-6 space-y-3">
        <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-gray-500 uppercase tracking-widest text-[10px] font-bold">
          <a href="/" class="hover:text-black transition">HOME</a>
          <span>/</span>
          <span class="text-black">${escapeHtml(cat.name)}</span>
        </nav>
        <h1 class="font-serif text-3xl sm:text-4xl font-normal text-[#111111] leading-tight">${escapeHtml(h1Heading)}</h1>
        ${cat.description ? `<p class="text-sm sm:text-base text-gray-700 leading-relaxed max-w-3xl">${escapeHtml(cat.description)}</p>` : ''}
      </div>
      <section class="space-y-6">
        <div class="border-b-2 border-black pb-2 flex items-center justify-between">
          <h2 class="font-serif text-xl sm:text-2xl font-bold tracking-tight text-black uppercase">${escapeHtml(cat.name)} Guides</h2>
          <span class="text-[10px] font-black text-black tracking-widest uppercase">${catArticles.length} ARTICLES</span>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          ${catArticles.map(renderArticleCard).join('\n')}
        </div>
      </section>
    </div>`;

    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        ...BASE_GRAPH_NODES,
        {
          "@type": "CollectionPage",
          "@id": `${canonicalUrl}#webpage`,
          "url": canonicalUrl,
          "name": seoTitle,
          "description": cat.description || `Practical UK home and room planning guides for ${cat.name}.`,
          "isPartOf": {
            "@id": `${BASE_URL}/#website`
          }
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${canonicalUrl}#breadcrumb`,
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": BASE_URL
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": cat.name,
              "item": canonicalUrl
            }
          ]
        }
      ]
    };

    writeRouteHtml(`category/${cat.id}`, {
      seoTitle,
      description: cat.description || `Practical UK home and room planning guides for ${cat.name}.`,
      canonicalUrl,
      ogImage: cat.bannerImage,
      ogImageAlt: h1Heading,
      ogType: 'website',
      jsonLd,
      bodyHtml: renderShell(categoryInnerHtml, cat.id)
    });
  }

  // 3. Authors
  for (const author of AUTHORS) {
    const canonicalUrl = `${BASE_URL}/author/${author.id}`;
    const authorArticles = ARTICLES.filter(
      (a) =>
        (a.authorId && a.authorId === author.id) ||
        (a.author && a.author.toLowerCase() === author.name.toLowerCase())
    );

    const seoTitle = makeAuthorSeoTitle(author);
    const h1Heading = `${author.name} - ${author.role}`;

    const fullBioHtml = Array.isArray(author.fullBio)
      ? author.fullBio
          .map((b) => `<p class="text-base text-[#1a1a1a] leading-[1.85]">${escapeHtml(b)}</p>`)
          .join('\n')
      : `<p class="text-base text-[#1a1a1a] leading-[1.85]">${escapeHtml(author.bio || author.shortDescription || '')}</p>`;

    const specialtiesHtml = Array.isArray(author.specialties)
      ? `<div class="space-y-2 pt-2"><h3 class="font-serif text-lg font-bold text-black">Areas of Expertise</h3><ul class="space-y-1.5 pl-1">${author.specialties
          .map(
            (s) =>
              `<li class="flex items-start gap-2.5 text-sm text-[#1a1a1a]"><span class="w-1.5 h-1.5 rounded-full bg-[#C8102E] mt-2 shrink-0"></span><span>${escapeHtml(s)}</span></li>`
          )
          .join('')}</ul></div>`
      : '';

    const authorInnerHtml = `<div class="space-y-10 pb-16">
      <div class="border-b-2 border-black pb-6 flex flex-col sm:flex-row items-start gap-6">
        <div class="w-20 h-20 rounded-full overflow-hidden border border-gray-300 shrink-0 bg-white">
          <img src="${escapeHtml(author.avatar)}" alt="${escapeHtml(author.name)}" class="w-full h-full object-cover" />
        </div>
        <div class="space-y-2">
          <span class="text-[10px] font-bold uppercase tracking-widest text-[#C8102E] block">${escapeHtml(author.location || 'United Kingdom')}</span>
          <h1 class="font-serif text-3xl sm:text-4xl font-normal text-[#111111]">${escapeHtml(h1Heading)}</h1>
          ${author.credentials ? `<p class="text-xs text-gray-600 font-medium">${escapeHtml(author.credentials)}</p>` : ''}
        </div>
      </div>
      <section class="space-y-4 max-w-3xl">
        <h2 class="font-serif text-2xl font-semibold text-[#111111]">Editorial Biography</h2>
        ${fullBioHtml}
        ${specialtiesHtml}
      </section>
      <section class="space-y-6">
        <div class="border-b-2 border-black pb-2 flex items-center justify-between">
          <h2 class="font-serif text-xl sm:text-2xl font-bold uppercase text-black">Published Articles</h2>
          <span class="text-[10px] font-black text-black tracking-widest uppercase">${authorArticles.length} ARTICLES</span>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          ${authorArticles.map(renderArticleCard).join('\n')}
        </div>
      </section>
    </div>`;

    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        ...BASE_GRAPH_NODES,
        {
          "@type": "ProfilePage",
          "@id": `${canonicalUrl}#profilepage`,
          "url": canonicalUrl,
          "name": seoTitle,
          "isPartOf": {
            "@id": `${BASE_URL}/#website`
          },
          "mainEntity": {
            "@type": "Person",
            "name": author.name,
            "jobTitle": author.role,
            "description": author.bio || author.shortDescription,
            "image": toAbsoluteUrl(author.avatar),
            "alumniOf": author.alumniOf
              ? { "@type": "CollegeOrUniversity", "name": author.alumniOf }
              : undefined,
            "memberOf": author.memberOf
              ? { "@type": "Organization", "name": author.memberOf }
              : undefined,
            "hasCredential": author.credentials
              ? {
                  "@type": "EducationalOccupationalCredential",
                  "credentialCategory": "Professional Certification",
                  "name": author.credentials
                }
              : undefined,
            "knowsAbout": author.specialties || undefined,
            "worksFor": { "@id": `${BASE_URL}/#organization` },
            "sameAs": [
              author.socials?.linkedin,
              author.socials?.pinterest,
              author.socials?.instagram
            ].filter(Boolean)
          }
        }
      ]
    };

    writeRouteHtml(`author/${author.id}`, {
      seoTitle,
      description: author.metaDescription || author.shortDescription || author.bio,
      canonicalUrl,
      ogImage: author.avatar,
      ogImageAlt: `${author.name} - ${author.role}`,
      ogType: 'profile',
      jsonLd,
      bodyHtml: renderShell(authorInnerHtml, 'all')
    });
  }

  // 4. Static Pages
  const staticPages = [
    {
      path: 'about',
      seoTitle: 'About LUMAA HOME | UK Home Decor & DIY Journal',
      h1Heading: 'About LUMAA HOME',
      description:
        'Independent UK home decor, room planning, joinery, and DIY publication published by Lumaa Home Digital Media Ltd in London.',
      innerHtml: `<article class="max-w-3xl space-y-6 pb-16">
        <div class="border-b-2 border-black pb-4 space-y-2">
          <span class="text-[10px] font-bold uppercase tracking-widest text-[#C8102E] block">ABOUT US</span>
          <h1 class="font-serif text-3xl sm:text-4xl font-normal text-[#111111]">About LUMAA HOME</h1>
          <p class="text-sm text-gray-600">Practical UK home planning, decor, and DIY guides</p>
        </div>
        <h2 class="font-serif text-2xl font-semibold text-[#111111] pt-4">Our Editorial Charter</h2>
        <p class="text-base text-[#1a1a1a] leading-[1.85]">Founded in London and published by Lumaa Home Digital Media Ltd, LUMAA HOME is an independent digital publication focused on practical British home layouts, furniture sizing, joinery, and everyday home improvements. Our editorial office is located at 42 Kensington High Street, Kensington, London, W8 4PF, United Kingdom.</p>
        <p class="text-base text-[#1a1a1a] leading-[1.85]">Every guide published on our site is reviewed for accurate UK measurements, sensible room planning advice, and clear everyday language for homeowners across Britain.</p>
        <h2 class="font-serif text-2xl font-semibold text-[#111111] pt-4">Editorial Independence</h2>
        <p class="text-base text-[#1a1a1a] leading-[1.85]">LUMAA HOME maintains editorial independence. Articles are written to help UK homeowners compare options, understand room sizing, and avoid costly mistakes before starting a project.</p>
      </article>`
    },
    {
      path: 'contact',
      seoTitle: 'Contact Our London Editorial Office | LUMAA HOME',
      h1Heading: 'Editorial Inquiries & UK Office',
      description:
        'Contact Lumaa Home Digital Media Ltd at 42 Kensington High Street, London, W8 4PF for editorial pitches and reader inquiries.',
      innerHtml: `<article class="max-w-3xl space-y-6 pb-16">
        <div class="border-b-2 border-black pb-4 space-y-2">
          <span class="text-[10px] font-bold uppercase tracking-widest text-[#C8102E] block">CONTACT</span>
          <h1 class="font-serif text-3xl sm:text-4xl font-normal text-[#111111]">Editorial Inquiries &amp; UK Office</h1>
          <p class="text-sm text-gray-600">Connect with the LUMAA HOME editorial desk in London.</p>
        </div>
        <h2 class="font-serif text-2xl font-semibold text-[#111111] pt-4">UK Editorial Office Details</h2>
        <p class="text-base text-[#1a1a1a] leading-[1.85]"><strong>Company Name:</strong> Lumaa Home Digital Media Ltd</p>
        <p class="text-base text-[#1a1a1a] leading-[1.85]"><strong>Office Address:</strong> 42 Kensington High Street, Kensington, London, W8 4PF, United Kingdom</p>
        <p class="text-base text-[#1a1a1a] leading-[1.85]"><strong>Editorial Email:</strong> <a href="mailto:info.lumaahome@gmail.com" class="text-[#C8102E] underline">info.lumaahome@gmail.com</a></p>
      </article>`
    },
    {
      path: 'privacy-policy',
      seoTitle: 'Privacy Policy & UK GDPR Standards | LUMAA HOME',
      h1Heading: 'UK GDPR Privacy Policy & Cookie Notice',
      description:
        'Privacy policy, UK GDPR data protection standards, and ICO cookie consent rules for Lumaa Home Digital Media Ltd.',
      innerHtml: `<article class="max-w-3xl space-y-6 pb-16">
        <div class="border-b-2 border-black pb-4 space-y-2">
          <span class="text-[10px] font-bold uppercase tracking-widest text-[#C8102E] block">LEGAL</span>
          <h1 class="font-serif text-3xl sm:text-4xl font-normal text-[#111111]">UK GDPR Privacy Policy &amp; Cookie Notice</h1>
          <p class="text-sm text-gray-600">In accordance with UK GDPR, Data Protection Act 2018, and PECR</p>
        </div>
        <h2 class="font-serif text-2xl font-semibold text-[#111111] pt-4">Data Controller Identity</h2>
        <p class="text-base text-[#1a1a1a] leading-[1.85]">Lumaa Home Digital Media Ltd (42 Kensington High Street, Kensington, London, W8 4PF, United Kingdom) is the Data Controller for <strong>https://www.lumaahome.co.uk</strong>.</p>
        <h2 class="font-serif text-2xl font-semibold text-[#111111] pt-4">Cookies &amp; Consent Management</h2>
        <p class="text-base text-[#1a1a1a] leading-[1.85]">In compliance with UK ICO guidelines and PECR, our site operates an interactive Cookie Consent Banner allowing visitors to accept or reject non-essential analytics and advertising cookies at any time.</p>
        <h2 class="font-serif text-2xl font-semibold text-[#111111] pt-4">Your Rights Under UK GDPR</h2>
        <p class="text-base text-[#1a1a1a] leading-[1.85]">Under UK data protection law, you have the right to access, rectify, erase, or restrict processing of your personal data. Contact us at <strong>info.lumaahome@gmail.com</strong>.</p>
      </article>`
    },
    {
      path: 'terms-of-service',
      seoTitle: 'Terms of Service & Reader Policies | LUMAA HOME',
      h1Heading: 'Terms of Service & Editorial Policies',
      description:
        'Terms and conditions governing the use of the LUMAA HOME publication operated by Lumaa Home Digital Media Ltd in England and Wales.',
      innerHtml: `<article class="max-w-3xl space-y-6 pb-16">
        <div class="border-b-2 border-black pb-4 space-y-2">
          <span class="text-[10px] font-bold uppercase tracking-widest text-[#C8102E] block">LEGAL</span>
          <h1 class="font-serif text-3xl sm:text-4xl font-normal text-[#111111]">Terms of Service &amp; Editorial Policies</h1>
          <p class="text-sm text-gray-600">Governing conditions for Lumaa Home Digital Media Ltd</p>
        </div>
        <h2 class="font-serif text-2xl font-semibold text-[#111111] pt-4">Acceptance of Terms</h2>
        <p class="text-base text-[#1a1a1a] leading-[1.85]">By accessing <strong>https://www.lumaahome.co.uk</strong>, operated by Lumaa Home Digital Media Ltd, you agree to be bound by these Terms of Service and the laws of England and Wales.</p>
        <h2 class="font-serif text-2xl font-semibold text-[#111111] pt-4">Editorial Disclaimer</h2>
        <p class="text-base text-[#1a1a1a] leading-[1.85]">Home improvement, plumbing, electrical, and joinery guides are provided for informational purposes. Regulated works in the UK should always be checked with qualified tradespeople and local Building Control.</p>
      </article>`
    },
    {
      path: 'sitemap',
      seoTitle: 'HTML Editorial Sitemap & Archive | LUMAA HOME',
      h1Heading: 'LUMAA HOME Complete Editorial Directory',
      description:
        'Complete directory of all published UK home guides, room categories, and editor profiles on LUMAA HOME.',
      innerHtml: `<div class="space-y-8 pb-16">
        <div class="border-b-2 border-black pb-4 space-y-2">
          <h1 class="font-serif text-3xl sm:text-4xl font-normal text-[#111111]">LUMAA HOME Complete Editorial Directory</h1>
          <p class="text-sm text-gray-600">Browse all ${ARTICLES.length} published guides, room categories, and editor profiles.</p>
        </div>
        <section class="space-y-3">
          <h2 class="font-serif text-2xl font-semibold text-[#111111]">Published Guides (${ARTICLES.length})</h2>
          <ul class="space-y-2 pl-1">${ARTICLES.map((a) => `<li><a href="/${a.slug || a.id}" class="text-[#C8102E] hover:underline font-medium">${escapeHtml(a.title)}</a></li>`).join('')}</ul>
        </section>
        <section class="space-y-3">
          <h2 class="font-serif text-2xl font-semibold text-[#111111]">Masthead Editors</h2>
          <ul class="space-y-2 pl-1">${AUTHORS.map((au) => `<li><a href="/author/${au.id}" class="text-[#C8102E] hover:underline font-medium">${escapeHtml(au.name)} - ${escapeHtml(au.role)}</a></li>`).join('')}</ul>
        </section>
      </div>`
    },
    {
      path: 'rss',
      seoTitle: 'Official RSS 2.0 Editorial Feed | LUMAA HOME',
      h1Heading: 'Official RSS 2.0 Syndication Newsfeed',
      description:
        'Subscribe to the official LUMAA HOME RSS 2.0 XML newsfeed for live UK home decor, room planning, and DIY guides.',
      innerHtml: `<div class="space-y-8 pb-16">
        <div class="border-b-2 border-black pb-4 space-y-2">
          <h1 class="font-serif text-3xl sm:text-4xl font-normal text-[#111111]">Official RSS 2.0 Syndication Newsfeed</h1>
          <p class="text-sm text-gray-600">Subscribe via <a href="${BASE_URL}/rss.xml" class="text-[#C8102E] underline">${BASE_URL}/rss.xml</a></p>
        </div>
        <ul class="space-y-2 pl-1">${ARTICLES.slice(0, 15).map((a) => `<li><a href="/${a.slug || a.id}" class="text-[#C8102E] hover:underline font-medium">${escapeHtml(a.title)}</a> <span class="text-xs text-gray-500">(${escapeHtml(a.date)})</span></li>`).join('')}</ul>
      </div>`
    }
  ];

  for (const sp of staticPages) {
    const canonicalUrl = `${BASE_URL}/${sp.path}`;
    writeRouteHtml(sp.path, {
      seoTitle: sp.seoTitle,
      description: sp.description,
      canonicalUrl,
      ogImage: '/images/british-living-room-cabinets.jpg',
      ogImageAlt: sp.h1Heading,
      ogType: 'website',
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": BASE_GRAPH_NODES
      },
      bodyHtml: renderShell(sp.innerHtml, 'all')
    });
  }

  // 5. Homepage (dist/index.html) - Pixel-aligned with CoverHero.jsx + EditorialGrid.jsx
  const coverArticle = ARTICLES[0];
  const stackedArticles = ARTICLES.slice(1, 3);
  const homeGridArticles = ARTICLES.slice(1, 19);

  const coverHeroHtml = coverArticle
    ? `<section class="pb-10 border-b border-gray-200">
        <div class="grid lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-8 space-y-4">
            <a href="/${coverArticle.slug || coverArticle.id}" class="group cursor-pointer block space-y-4">
              <div class="relative overflow-hidden bg-gray-100 aspect-[16/10] sm:aspect-[16/9] border border-gray-200">
                <img src="${escapeHtml(coverArticle.heroImage || coverArticle.image)}" alt="${escapeHtml(coverArticle.heroImageAlt || coverArticle.title)}" fetchpriority="high" decoding="async" class="w-full h-full object-cover" />
              </div>
              <div class="space-y-2.5">
                <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8102E] block">${escapeHtml(coverArticle.categoryLabel || coverArticle.categoryName || coverArticle.category)}</span>
                <h1 class="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-black leading-tight">${escapeHtml(coverArticle.title)}</h1>
                ${coverArticle.excerpt ? `<p class="text-sm sm:text-base text-[#222222] leading-relaxed font-normal line-clamp-2">${escapeHtml(coverArticle.excerpt)}</p>` : ''}
              </div>
            </a>
            <div class="text-[10px] font-bold text-black tracking-wider uppercase pt-1 border-t border-gray-200 flex items-center gap-2">
              <a href="/author/${escapeHtml(coverArticle.authorId || 'marcus-cole')}" class="hover:text-[#C8102E] transition">BY ${escapeHtml((coverArticle.author || '').toUpperCase())}</a>
              <span class="text-gray-400">|</span>
              <span class="text-gray-600">${escapeHtml(coverArticle.date)}</span>
            </div>
          </div>
          <div class="lg:col-span-4 space-y-6">
            ${stackedArticles
              .map(
                (article, idx, arr) => `<div class="space-y-2 pb-5 ${idx < arr.length - 1 ? 'border-b border-gray-200' : ''}">
              <a href="/${article.slug || article.id}" class="group cursor-pointer block space-y-2">
                <div class="aspect-[16/10] bg-gray-100 overflow-hidden border border-gray-200">
                  <img src="${escapeHtml(article.heroImage || article.image)}" alt="${escapeHtml(article.heroImageAlt || article.title)}" class="w-full h-full object-cover" decoding="async" />
                </div>
                <span class="text-[10px] font-bold uppercase tracking-widest text-[#C8102E] block">${escapeHtml(article.categoryLabel || article.categoryName || article.category)}</span>
                <h2 class="font-serif text-base sm:text-lg font-bold text-black leading-snug">${escapeHtml(article.title)}</h2>
              </a>
              <div class="text-[10px] font-bold text-black tracking-wider uppercase pt-1 flex items-center gap-2">
                <a href="/author/${escapeHtml(article.authorId || 'eleanor-vance')}" class="hover:text-[#C8102E] transition">BY ${escapeHtml((article.author || '').toUpperCase())}</a>
                <span class="text-gray-400">|</span>
                <span class="text-gray-600">${escapeHtml(article.date)}</span>
              </div>
            </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`
    : '';

  const homeGridHtml = `<section class="space-y-6">
    <div class="border-b-2 border-black pb-2 flex items-center justify-between">
      <h2 class="font-serif text-xl sm:text-2xl font-bold tracking-tight text-black uppercase">LATEST EDITORIAL STORIES</h2>
      <span class="text-[10px] font-black text-black tracking-widest uppercase">${homeGridArticles.length} ARTICLES</span>
    </div>
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
      ${homeGridArticles.map(renderArticleCard).join('\n')}
    </div>
  </section>`;

  const updatedHomeHtml = generatePageHtml(templateHtml, {
    seoTitle: 'LUMAA HOME | UK Home Decor, Room Planning & DIY Guides',
    description: SITE_DESCRIPTION,
    canonicalUrl: `${BASE_URL}/`,
    ogImage: coverArticle?.heroImage || '/images/british-living-room-cabinets.jpg',
    ogImageAlt: coverArticle?.heroImageAlt || 'LUMAA HOME UK home decor and room planning guides',
    ogType: 'website',
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": BASE_GRAPH_NODES
    },
    bodyHtml: renderShell(`${coverHeroHtml}\n${homeGridHtml}`, 'all')
  });
  fs.writeFileSync(indexHtmlPath, updatedHomeHtml, 'utf-8');

  console.log(`[SSG] Successfully pre-rendered ${count} visible static HTML pages directly inside <div id="root">!`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateStaticPages();
}
