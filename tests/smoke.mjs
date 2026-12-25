// Smoke test: runs on every push. No dependencies, no browser.
// Checks structure, metadata, links, visible text and article quality for every page.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { ARTICLES, wordCount } from '../build/articles.mjs';
import { QUESTIONS } from '../build/questions.mjs';

const root = resolve(new URL('..', import.meta.url).pathname);
const failures = [];
let checks = 0;

function fail(where, message) {
  failures.push(`${where}: ${message}`);
}
function ok(condition, where, message) {
  checks += 1;
  if (!condition) fail(where, message);
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules' || name === 'dist' || name === '.wrangler') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const allFiles = walk(root);
const htmlFiles = allFiles.filter((f) => f.endsWith('.html')).map((f) => f.slice(root.length + 1)).sort();
const text = (file) => readFileSync(join(root, file), 'utf8');

// The domain is allowed to be a placeholder until the site is published.
const DOMAIN = readFileSync(join(root, 'build/domain.txt'), 'utf8').trim();

const CALCULATOR_PAGES = [
  'loan-payment', 'mortgage-payment', 'compound-interest', 'simple-interest-calculator', 'savings-goal',
  'early-loan-payoff', 'roi',
  'cagr', 'discount-calculator', 'percentage-calculator', 'sales-tax-vat', 'loan-comparison', 'credit-card-payoff', 'retirement-savings',
  'amortization-schedule', 'car-loan-calculator', 'boat-loan-calculator', 'rv-loan-calculator',
  'motorcycle-loan-calculator',
];

const banned = ['unlock', 'supercharge', 'revolutionise', 'revolutionize', 'seamless', 'effortless',
  'powerful', 'cutting-edge', 'game-changing', 'comprehensive', 'robust', "in today's world"];

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveInternal(href, fromFile) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean) return null;
  if (/^(https?:|mailto:|tel:|data:)/.test(clean)) return null;
  const base = clean.startsWith('/')
    ? join(root, clean)
    : resolve(dirname(join(root, fromFile)), clean);
  if (existsSync(base)) return true;
  if (existsSync(join(base, 'index.html'))) return true;
  // extensionless URLs: /loan-payment is served from loan-payment.html
  if (!/\.[a-z0-9]+$/i.test(clean) && existsSync(`${base}.html`)) return true;
  return base;
}

ok(htmlFiles.length >= 33, 'site', `expected at least 33 html pages, found ${htmlFiles.length}`);

for (const file of htmlFiles) {
  const html = text(file);
  const visible = stripTags(html);

  ok(/^<!doctype html>/i.test(html.trim()), file, 'missing doctype');
  ok(/<html lang="en"/.test(html), file, 'html lang is not en');
  ok((html.match(/<h1[\s>]/g) || []).length === 1, file, 'expected exactly one h1');

  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
  ok(title.length > 0 && title.length <= 60, file, `title length ${title.length} (must be 1-60)`);

  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  ok(desc.length >= 50 && desc.length <= 160, file, `meta description length ${desc.length} (must be 50-160)`);

  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || '';
  const expectedPath = file === 'index.html'
    ? '/'
    : file.endsWith('index.html')
      ? `/${dirname(file)}/`
      : `/${file.replace(/\.html$/, '')}`;
  ok(canonical === DOMAIN + expectedPath, file, `canonical ${canonical} should be ${DOMAIN + expectedPath}`);

  for (const prop of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']) {
    ok(html.includes(`property="${prop}"`), file, `missing ${prop}`);
  }
  ok(/<meta name="twitter:card"/.test(html), file, 'missing twitter:card');
  ok(/<link rel="icon"/.test(html), file, 'missing favicon link');
  ok(/<meta name="viewport"/.test(html), file, 'missing viewport');
  ok(/<meta name="theme-color"/.test(html), file, 'missing theme-color');

  for (const bad of ['NaN', 'Infinity', 'undefined', '[object Object]', 'hello@', 'Lorem ipsum', 'TODO', 'PLACEHOLDER', 'n/a']) {
    ok(!visible.includes(bad), file, `visible text contains "${bad}"`);
  }
  ok(!visible.includes('\u2014'), file, 'visible text contains an emdash');
  ok(!visible.includes('!'), file, 'visible text contains an exclamation mark');

  const lower = visible.toLowerCase();
  for (const word of banned) {
    ok(!lower.includes(word), file, `banned word "${word}" in visible text`);
  }

  ok(!/href="#"/.test(html), file, 'dead href="#"');

  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(https?:|mailto:|tel:|data:|#)/.test(target)) continue;
    ok(resolveInternal(target, file) === true, file, `broken internal link ${target}`);
  }
}

// Calculator pages: one calculator each, labelled inputs, estimate disclaimer.
for (const slug of CALCULATOR_PAGES) {
  const file = `${slug}.html`;
  ok(htmlFiles.includes(file), 'site', `missing calculator page ${file}`);
  if (!htmlFiles.includes(file)) continue;
  const html = text(file);
  ok(/<form[^>]+data-calc="[a-z-]+"/.test(html), file, 'no calculator form');
  ok(/<h2>The formula<\/h2>/.test(html), file, 'missing formula section');
  ok(/<h2>Worked example<\/h2>/.test(html), file, 'missing worked example section');
  ok(/<h2>Questions people ask<\/h2>/.test(html), file, 'missing FAQ section');
  ok((html.match(/<details/g) || []).length >= 4, file, 'fewer than 4 FAQs');
  ok(/aria-labelledby="related-heading"/.test(html), file, 'missing related calculators list');
  ok(/aria-labelledby="reading-heading"/.test(html), file, 'missing guides section');
  const labels = (html.match(/<label for="/g) || []).length;
  const inputs = (html.match(/<input /g) || []).length;
  ok(labels >= inputs, file, `${inputs} inputs but only ${labels} labels`);
  const words = stripTags(html).toLowerCase();
  ok(words.includes('estimate'), file, 'missing estimate disclaimer');
  ok(words.includes('not financial advice'), file, 'missing not-financial-advice line');
}

// Home page: lists every calculator and every guide.
const home = text('index.html');
for (const slug of CALCULATOR_PAGES) {
  ok(home.includes(`href="/${slug}"`), 'index.html', `does not link to /${slug}`);
}
ok(home.includes('href="/articles/"'), 'index.html', 'does not link to the guides index');
const featured = ARTICLES.filter((article) => home.includes(`href="/articles/${article.slug}"`)).length;
ok(featured >= 6, 'index.html', `links only ${featured} guides`);
const guidesIndex = text('articles/index.html');
for (const article of ARTICLES) {
  ok(guidesIndex.includes(`href="/articles/${article.slug}"`), 'articles/index.html', `does not link to ${article.slug}`);
}

// Articles: length, links, and that each one links at least two calculators.
for (const article of ARTICLES) {
  const file = `articles/${article.slug}.html`;
  ok(htmlFiles.includes(file), 'site', `missing article page ${file}`);
  if (!htmlFiles.includes(file)) continue;
  const words = wordCount(article);
  ok(words >= 800 && words <= 1200, file, `${words} words (must be 800-1200)`);
  const html = text(file);
  const calcLinks = new Set([...html.matchAll(/href="\/([a-z-]+)"/g)].map((m) => m[1]));
  const linked = CALCULATOR_PAGES.filter((slug) => calcLinks.has(slug));
  ok(linked.length >= 2, file, `links only ${linked.length} calculators`);
  const articleLinks = [...html.matchAll(/href="\/articles\/([a-z-]+)"/g)].map((m) => m[1]);
  ok(articleLinks.length >= 2, file, 'links fewer than 2 other guides');
  ok(/application\/ld\+json/.test(html), file, 'missing article structured data');
  ok(!visibleHas(html, 'placeholder'), file, 'contains the word placeholder');
}

function visibleHas(html, word) {
  return stripTags(html).toLowerCase().includes(word);
}

// Search hygiene: one title and one description per page, and no two pages
// chasing the same query. Images carry alt text, headings do not skip levels.
const titleSeen = new Map();
const descSeen = new Map();
for (const file of htmlFiles) {
  const html = text(file);
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  if (title) {
    ok(!titleSeen.has(title), file, `duplicate title with ${titleSeen.get(title)}: "${title}"`);
    titleSeen.set(title, file);
  }
  if (desc) {
    ok(!descSeen.has(desc), file, `duplicate meta description with ${descSeen.get(desc)}`);
    descSeen.set(desc, file);
  }
  for (const tag of html.match(/<img\b[^>]*>/g) || []) {
    ok(/\balt="/.test(tag), file, 'image without alt text');
  }
  const levels = [...html.slice(html.indexOf('<body')).matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  let previous = 0;
  let skipped = false;
  for (const level of levels) {
    if (previous && level > previous + 1) skipped = true;
    previous = level;
  }
  ok(!skipped, file, 'heading levels skip a step');
}

// No personal name anywhere on the site: not in text, meta tags, structured
// data or the footer. The site speaks as the site.
for (const file of htmlFiles) {
  const html = text(file);
  for (const name of ['Eyad', 'Abdallah']) {
    ok(!html.includes(name), file, `carries a personal name (${name})`);
  }
}

// Consolidation: a merged page must be gone and its old address must redirect
// to a page that exists, so no link or bookmark lands on a 404.
const redirects = existsSync(join(root, '_redirects')) ? text('_redirects') : '';
for (const line of redirects.split('\n')) {
  const [from, to, code] = line.trim().split(/\s+/);
  if (!from || !to) continue;
  ok(code === '301', '_redirects', `${from} is not a permanent redirect`);
  ok(!htmlFiles.includes(`${from.replace(/^\//, '')}.html`), '_redirects', `${from} still exists as a page`);
  const target = to.replace(/^\//, '');
  ok(existsSync(join(root, `${target}.html`)), '_redirects', `${from} redirects to a missing page ${to}`);
}
ok(text('scripts/package.mjs').includes("'_redirects'"), 'scripts/package.mjs', '_redirects is not copied into dist');

// The calculators index: one page that lists every tool.
ok(htmlFiles.includes('calculators.html'), 'site', 'no calculators index page');
if (htmlFiles.includes('calculators.html')) {
  const index = text('calculators.html');
  for (const slug of CALCULATOR_PAGES) {
    ok(index.includes(`href="/${slug}"`), 'calculators.html', `does not link to /${slug}`);
  }
  ok(/aria-labelledby/.test(index), 'calculators.html', 'index sections are not labelled');
  const listed = CALCULATOR_PAGES.filter((slug) => index.includes(`href="/${slug}"`)).length;
  ok(index.includes(`All ${CALCULATOR_PAGES.length} Finance Calculators`), 'calculators.html', `title does not state ${CALCULATOR_PAGES.length} calculators`);
  ok(listed === CALCULATOR_PAGES.length, 'calculators.html', `lists ${listed} of ${CALCULATOR_PAGES.length} calculators`);
}

// Question pages: present, and linked from the calculator they belong to and
// from the guides index, so no question page is an orphan.
for (const question of QUESTIONS) {
  const file = `${question.slug}.html`;
  ok(htmlFiles.includes(file), 'site', `missing question page ${file}`);
  if (!htmlFiles.includes(file)) continue;
  ok(text(`${question.parent}.html`).includes(`href="/${question.slug}"`), `${question.parent}.html`, `does not link to /${question.slug}`);
  ok(text('articles/index.html').includes(`href="/${question.slug}"`), 'articles/index.html', `does not link to /${question.slug}`);
  ok(text(file).includes(`href="/${question.parent}"`), file, 'does not link back to its calculator');
}

// IndexNow: the key file sits at the site root, holds the key, and is copied
// into the deployable output.
const indexNowKey = readdirSync(root).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
ok(Boolean(indexNowKey), 'site', 'no IndexNow key file at the root');
if (indexNowKey) {
  ok(text(indexNowKey).trim() === indexNowKey.replace(/\.txt$/, ''), indexNowKey, 'key file does not contain the key');
  ok(/\[0-9a-f\]\{32\}/.test(text('scripts/package.mjs')), 'scripts/package.mjs', 'key file is not copied into dist');
  ok(existsSync(join(root, 'dist', indexNowKey)), 'dist', 'IndexNow key file missing from dist');
}

// sitemap.xml lists every page and nothing that does not exist.
const sitemap = text('sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const listed = new Set(locs);
const pages = htmlFiles.filter((f) => f !== '404.html');
for (const file of pages) {
  const url = DOMAIN + (file === 'index.html'
    ? '/'
    : file.endsWith('index.html')
      ? `/${dirname(file)}/`
      : `/${file.replace(/\.html$/, '')}`);
  ok(listed.has(url), 'sitemap.xml', `missing ${url}`);
}
for (const loc of locs) {
  const path = loc.slice(DOMAIN.length) || '/';
  let target = path.slice(1);
  if (path === '/') target = 'index.html';
  else if (path.endsWith('/')) target = path.slice(1) + 'index.html';
  else if (!/\.[a-z0-9]+$/i.test(target)) target += '.html';
  ok(existsSync(join(root, target)), 'sitemap.xml', `lists ${loc} but no such file`);
}
ok(!listed.has(DOMAIN + '/404.html'), 'sitemap.xml', '404 page should not be in the sitemap');

// robots.txt points at the sitemap.
const robots = text('robots.txt');
ok(/Sitemap: https?:\/\//.test(robots), 'robots.txt', 'no Sitemap line');

// No console.log in shipped JavaScript, no trackers.
for (const asset of allFiles.filter((f) => f.endsWith('.js') && !f.includes('/build/') && !f.includes('/tests/'))) {
  const rel = asset.slice(root.length + 1);
  const js = text(rel);
  ok(!/console\.(log|debug|info)/.test(js), rel, 'contains console output');
  ok(!/gtag|googletagmanager|google-analytics|fbq|hotjar|plausible|umami/.test(js), rel, 'contains a tracker');
}

// 404 page and required legal pages.
for (const file of ['404.html', 'about.html', 'contact.html', 'privacy.html', 'terms.html']) {
  ok(htmlFiles.includes(file), 'site', `missing ${file}`);
}
ok(text('contact.html').includes('qr.generator.contact@gmail.com'), 'contact.html', 'contact address missing');

// Ad unit placement: one responsive unit per calculator page and per guide,
// never on any other page, never duplicated, and never above the tool.
const AD_SLOT = '6131827212';
for (const file of htmlFiles) {
  const html = text(file);
  const ads = (html.match(new RegExp(`data-ad-slot="${AD_SLOT}"`, 'g')) || []).length;
  const pushes = (html.match(/\(adsbygoogle = window\.adsbygoogle \|\| \[\]\)\.push/g) || []).length;
  const loader = (html.match(/<script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/g) || []).length;
  const isCalc = CALCULATOR_PAGES.includes(file.replace(/\.html$/, ''));
  const isArticle = file.startsWith('articles/') && file !== 'articles/index.html';
  const isQuestion = QUESTIONS.some((question) => `${question.slug}.html` === file);
  const kind = isCalc ? 'calculator' : isArticle ? 'article' : isQuestion ? 'question' : 'other';
  if (kind === 'calculator' || kind === 'article' || kind === 'question') {
    ok(ads === 1, file, `${ads} ad units, expected 1`);
    ok(pushes === 1, file, `${pushes} ad pushes, expected 1`);
    if (kind === 'calculator') {
      const formulaAt = html.indexOf('<h2>The formula</h2>');
      const adAt = html.indexOf(`data-ad-slot="${AD_SLOT}"`);
      const exampleAt = html.indexOf('<h2>Worked example</h2>');
      ok(formulaAt > -1 && adAt > formulaAt && adAt < exampleAt, file, 'ad is not between the formula and the worked example');
    } else if (kind === 'article') {
      const adAt = html.indexOf(`data-ad-slot="${AD_SLOT}"`);
      const before = (html.slice(0, adAt).match(/<h2/g) || []).length;
      const after = (html.slice(adAt).match(/<h2/g) || []).length;
      ok(before >= 2, file, `ad appears after only ${before} sections`);
      ok(after >= 2, file, `ad is ${after} sections from the end`);
    } else {
      // Question pages: one unit, never above the fold and never in the last
      // section, so it sits mid-article the way the guides do.
      const adAt = html.indexOf(`data-ad-slot="${AD_SLOT}"`);
      const before = (html.slice(0, adAt).match(/<h2/g) || []).length;
      const after = (html.slice(adAt).match(/<h2/g) || []).length;
      ok(before >= 1, file, `ad appears before any section (${before})`);
      ok(after >= 1, file, `ad is in the last section (${after} headings follow)`);
    }
  } else {
    ok(ads === 0, file, `ad unit on a page that should not carry one (${kind})`);
  }
  ok(loader === 1, file, `${loader} AdSense loader scripts, expected exactly 1`);
}

// Theme toggle: a real button on every page, and the theme applied before paint.
for (const file of htmlFiles) {
  const html = text(file);
  const button = (html.match(/<button[^>]*data-theme-toggle[^>]*>/) || [''])[0];
  ok(button.length > 0, file, 'no theme toggle button');
  ok(/type="button"/.test(button), file, 'theme toggle is not type="button"');
  ok(/aria-label="[^"]+"/.test(button), file, 'theme toggle has no aria-label');
  ok(/aria-pressed="(true|false)"/.test(button), file, 'theme toggle has no aria-pressed state');
  const bootstrap = html.indexOf("localStorage.getItem('theme')");
  const stylesheet = html.indexOf('/assets/styles.css');
  ok(bootstrap > -1 && stylesheet > -1 && bootstrap < stylesheet, file, 'theme is not applied before the stylesheet loads');
  ok(html.includes('/assets/theme.js'), file, 'theme script is missing');
}

// Google Analytics 4: the one approved tag, on every page, and nothing else.
const GA4 = 'G-HRQT6H2NS0';
for (const file of htmlFiles) {
  const html = text(file);
  ok(html.includes(`https://www.googletagmanager.com/gtag/js?id=${GA4}`), file, 'missing the GA4 tag');
  ok(html.includes(`gtag('config','${GA4}')`), file, 'GA4 tag does not configure the measurement ID');
  for (const other of ['googletagmanager.com/gtm.js', 'connect.facebook.net', 'static.hotjar.com', 'plausible.io', 'umami.is']) {
    ok(!html.includes(other), file, `loads an unapproved tracker: ${other}`);
  }
}

// Google AdSense: the approved client script on every page, ads.txt at the root.
const ADSENSE_CLIENT = 'ca-pub-7977763391059806';
const ADSENSE_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
for (const file of htmlFiles) {
  const html = text(file);
  ok(html.includes(`src="${ADSENSE_SRC}"`), file, 'missing the AdSense script');
  ok(html.includes('crossorigin="anonymous"'), file, 'AdSense script has no crossorigin attribute');
  for (const other of ['media.net', 'taboola.com', 'outbrain.com', 'ezoic', 'propellerads']) {
    ok(!html.includes(other), file, `loads an unapproved ad network: ${other}`);
  }
}

const ADS_TXT = 'google.com, pub-7977763391059806, DIRECT, f08c47fec0942fa0';
const adsTxt = text('ads.txt').trim();
ok(adsTxt === ADS_TXT, 'ads.txt', `expected exactly "${ADS_TXT}", found "${adsTxt}"`);
ok(text('scripts/package.mjs').includes("'ads.txt'"), 'scripts/package.mjs', 'ads.txt is not copied into dist');
if (existsSync(join(root, 'dist/ads.txt'))) {
  ok(text('dist/ads.txt').trim() === ADS_TXT, 'dist/ads.txt', 'built ads.txt does not match the source');
}

// The privacy policy has to disclose AdSense and link Google's own pages.
const privacy = text('privacy.html');
for (const required of [
  'Google AdSense',
  'policies.google.com/technologies/partner-sites',
  'google.com/settings/ads',
  'aboutads.info',
]) {
  ok(privacy.includes(required), 'privacy.html', `missing "${required}"`);
}

// Search Console verification tag: present on every page, exact token.
const VERIFICATION = 'Ngt52U1uq7Ob7id_no13tJJAy6NHIY1na_IG79wvY_4';
for (const file of htmlFiles) {
  ok(text(file).includes(`<meta name="google-site-verification" content="${VERIFICATION}">`), file, 'missing Search Console verification tag');
}

// Structured data: every page carries one @graph that parses and has the right
// types for its page kind, plus a breadcrumb trail.
const QUESTION_SLUGS = QUESTIONS.map((question) => question.slug);
const pageKind = (file) => {
  if (file === 'index.html') return 'home';
  if (file === 'articles/index.html') return 'guidesIndex';
  if (file.startsWith('articles/')) return 'article';
  if (CALCULATOR_PAGES.includes(file.replace(/\.html$/, ''))) return 'calculator';
  if (QUESTION_SLUGS.includes(file.replace(/\.html$/, ''))) return 'question';
  return 'static';
};
const expectedTypes = {
  home: ['WebSite', 'Organization', 'WebPage'],
  guidesIndex: ['CollectionPage', 'BreadcrumbList'],
  article: ['Article', 'BreadcrumbList'],
  calculator: ['WebApplication', 'FAQPage', 'BreadcrumbList'],
  question: ['WebPage', 'FAQPage', 'BreadcrumbList'],
  static: ['BreadcrumbList'],
};
for (const file of htmlFiles) {
  if (file === '404.html') continue;
  const html = text(file);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  ok(blocks.length === 1, file, `${blocks.length} structured data blocks, expected 1`);
  if (blocks.length !== 1) continue;
  let data = null;
  try {
    data = JSON.parse(blocks[0][1]);
  } catch {
    ok(false, file, 'structured data is not valid JSON');
    continue;
  }
  ok(data['@context'] === 'https://schema.org', file, 'structured data has no schema.org context');
  const graph = data['@graph'] || [];
  const types = graph.map((node) => node['@type']);
  for (const type of expectedTypes[pageKind(file)]) {
    ok(types.includes(type), file, `structured data is missing ${type}`);
  }
  ok(!JSON.stringify(data).includes('"undefined"'), file, 'structured data contains undefined');
  const crumbs = graph.find((node) => node['@type'] === 'BreadcrumbList');
  if (pageKind(file) !== 'home') {
    ok(Boolean(crumbs), file, 'no BreadcrumbList');
    if (crumbs) {
      const items = crumbs.itemListElement || [];
      ok(items.length >= 2, file, `breadcrumb has ${items.length} items`);
      ok(items.every((item, i) => item.position === i + 1 && item.name && item.item), file, 'breadcrumb items are incomplete');
      ok(items.every((item) => item.item.startsWith(DOMAIN)), file, 'breadcrumb points outside the site');
    }
  }
}

// Required fields for the schema types the site uses.
const required = {
  WebApplication: ['name', 'url', 'applicationCategory', 'offers'],
  FAQPage: ['mainEntity'],
  Article: ['headline', 'image', 'datePublished', 'dateModified', 'author', 'publisher', 'mainEntityOfPage'],
  BreadcrumbList: ['itemListElement'],
  WebSite: ['name', 'url'],
  Organization: ['name', 'url', 'logo'],
  WebPage: ['name', 'url'],
  CollectionPage: ['name', 'url'],
  AboutPage: ['name', 'url'],
  ContactPage: ['name', 'url'],
};
for (const file of htmlFiles) {
  if (file === '404.html') continue;
  const html = text(file);
  const block = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!block) continue;
  const graph = JSON.parse(block[1])['@graph'] || [];
  for (const node of graph) {
    const fields = required[node['@type']];
    if (!fields) continue;
    for (const field of fields) {
      ok(node[field] !== undefined && node[field] !== '' && node[field] !== null, file, `${node['@type']} is missing ${field}`);
    }
  }
  const faq = graph.find((node) => node['@type'] === 'FAQPage');
  if (faq) {
    ok(faq.mainEntity.length >= 3, file, `FAQPage has ${faq.mainEntity.length} questions`);
    ok(faq.mainEntity.every((q) => q.name && q.acceptedAnswer && q.acceptedAnswer.text), file, 'FAQPage entry is incomplete');
  }
  const app = graph.find((node) => node['@type'] === 'WebApplication');
  if (app) {
    ok(app.offers && app.offers.price === '0', file, 'WebApplication is not marked free');
    ok(app.url.startsWith(DOMAIN), file, 'WebApplication url is off-site');
  }
}

// Guides carry their provenance: an author, a published and updated date, a
// review line, and at least one external source for the claims that are not
// arithmetic.
for (const article of ARTICLES) {
  const html = text(`articles/${article.slug}.html`);
  ok(!/\bBy Eyad\b/.test(html), `articles/${article.slug}.html`, 'still carries a personal byline');
  ok(!/'"@type":"Person"'/.test(html.replace(/\s+/g, '')), `articles/${article.slug}.html`, 'structured data still names a person');
  ok(/Published .* &middot; Updated /.test(html), `articles/${article.slug}.html`, 'no published and updated dates');
  ok(/class="article-review"/.test(html), `articles/${article.slug}.html`, 'no review line');
  const sources = html.match(/aria-labelledby="sources-heading"[\s\S]*?<\/section>/);
  ok(Boolean(sources), `articles/${article.slug}.html`, 'no sources section');
  if (sources) {
    const links = [...sources[0].matchAll(/href="(https:\/\/[^"]+)"/g)].map((m) => m[1]);
    ok(links.length >= 1, `articles/${article.slug}.html`, 'sources section has no link');
    ok(links.every((url) => /^https:\/\//.test(url)), `articles/${article.slug}.html`, 'a source link is not https');
  }
  ok(/dateModified/.test(html), `articles/${article.slug}.html`, 'no dateModified in structured data');
}

// Every guide links to its calculators inside the body, not only in the header panel.
for (const article of ARTICLES) {
  const html = text(`articles/${article.slug}.html`);
  const bodyLinks = (html.match(/<p class="article-cta">[\s\S]*?<\/p>/) || [''])[0];
  ok(bodyLinks.includes('href="/'), `articles/${article.slug}.html`, 'no in-body calculator link');
}

// Anchor text: internal links describe where they go.
for (const file of htmlFiles) {
  const html = text(file);
  for (const match of html.matchAll(/<a\s[^>]*href="\/(?:[a-z0-9-]+|articles\/[a-z0-9-]+)"[^>]*>([^<]{0,40})<\/a>/g)) {
    const label = match[1].trim().toLowerCase();
    ok(!['click here', 'read more', 'learn more', 'here', 'more'].includes(label), file, `weak anchor text "${label}"`);
  }
}

// Palette contrast: WCAG AA needs 4.5:1 for text and 3:1 for graphics.
const css = text('assets/styles.css');
// Ad slot sizing: the space is reserved when a unit fills, and the slot takes no
// space at all while AdSense reports it unfilled, so pages show no blank gap.
ok(/\.ad-slot \.adsbygoogle\s*\{[^}]*min-height:\s*280px/.test(css), 'assets/styles.css', 'ad slot no longer reserves 280px for the creative');
ok(/\.ad-slot:has\(ins\.adsbygoogle\[data-ad-status='unfilled'\]\)\s*\{\s*display:\s*none/.test(css), 'assets/styles.css', 'ad slot is not collapsed while unfilled');
function tokenBlockAt(pattern) {
  const match = css.match(new RegExp(pattern + '\\s*\\{([^}]*)\\}'));
  if (!match) return null;
  const map = {};
  for (const token of match[1].matchAll(/--([a-z-]+):\s*(#[0-9a-f]{3,8})/gi)) map[token[1]] = token[2];
  return map;
}
const rgb = (hexValue) => hexValue.replace('#', '').match(/../g).map((x) => parseInt(x, 16));
const relLum = (hexValue) => {
  const [r, g, b] = rgb(hexValue).map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const l1 = relLum(a);
  const l2 = relLum(b);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
};
const mixHex = (fg, bg, pct) =>
  '#' + rgb(fg).map((v, i) => Math.round(v * pct + rgb(bg)[i] * (1 - pct)).toString(16).padStart(2, '0')).join('');

const lightTokens = tokenBlockAt(':root');
const darkSystem = tokenBlockAt(":root:not\\(\\[data-theme='light'\\]\\)");
const darkExplicit = tokenBlockAt(":root\\[data-theme='dark'\\]");
ok(Boolean(lightTokens), 'palette', 'no light token block');
ok(Boolean(darkSystem), 'palette', 'no dark token block for the system preference');
ok(Boolean(darkExplicit), 'palette', 'no dark token block for the toggle');
for (const key of new Set([...Object.keys(darkSystem || {}), ...Object.keys(darkExplicit || {})])) {
  ok((darkSystem || {})[key] === (darkExplicit || {})[key], 'palette', `dark token --${key} differs between the system block and the toggle block`);
}

const palettes = [
  ['light', lightTokens],
  ['dark', darkExplicit],
];
for (const [scheme, t] of palettes) {
  const pill = mixHex(t.text, t.surface, 0.05);
  const tile = mixHex(t.accent, t.surface, 0.08);
  const pairs = [
    ['text on surface', t.text, t.surface, 4.5],
    ['muted on surface', t.muted, t.surface, 4.5],
    ['muted on page background', t.muted, t.bg, 4.5],
    ['accent link on surface', t.accent, t.surface, 4.5],
    ['button label on accent', t['on-accent'], t.accent, 4.5],
    ['pill label', t.muted, pill, 4.5],
    ['icon on its tile', t.accent, tile, 3],
    ['eyebrow on page background', t.accent, t.bg, 4.5],
    ['header pill label', t['nav-cta-fg'], t['nav-cta-bg'], 4.5],
    ['hero result on surface', t.accent, t.surface, 4.5],
  ];
  for (const [label, fg, bg, min] of pairs) {
    const value = contrast(fg, bg);
    ok(value >= min, `palette (${scheme})`, `${label} is ${value.toFixed(2)}:1, needs ${min}:1`);
  }
}

if (failures.length) {
  console.error(`\n${checks} checks, ${failures.length} failed:\n`);
  for (const f of failures) console.error('  ' + f);
  process.exit(1);
}
console.log(`\nSmoke test: ${checks} checks passed across ${htmlFiles.length} pages.`);
