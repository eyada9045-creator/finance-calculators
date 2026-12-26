/* Static site generator. Writes the finished HTML, sitemap and robots file.
   Run from the site root: node build/build.mjs
   The output is plain HTML; nothing here ships to the browser. */

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { CALCS } from '../assets/calculators.js';
import { fmtMoney, fmtMoneyWhole, fmtNumber, fmtPct, monthsText } from '../assets/format.js';
import { contentLoans } from './content-a.mjs';
import { contentInvesting } from './content-b.mjs';
import { contentBorrowing } from './content-c.mjs';
import { contentLanding } from './content-d.mjs';
import { ABOUT, CONTACT, EDITORIAL, HOME, NOT_FOUND, PRIVACY, SITE, TERMS } from './site.mjs';
import { ARTICLES, ARTICLES_BY_SLUG, articlesForCalculator, checkArticles, readingMinutes } from './articles.mjs';
import { CARD_META } from './cards.mjs';
import { QUESTIONS } from './questions.mjs';
import { DEPTH } from './depth.mjs';
import { ARTICLE_TABLES } from './article-tables.mjs';
import { CASE_STUDIES, CASE_STUDY_INTRO } from './case-studies.mjs';
import { REFERENCE_PAGES } from './reference.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BASE = { ...contentLoans, ...contentInvesting, ...contentBorrowing, ...contentLanding };
// The depth layer adds the sections that make a calculator page a worked
// reference rather than a form: how to read the result, a table of the same
// sum across the input people actually vary, more worked examples and the
// situations the tool is used in. Kept in its own file so the page copy and the
// deeper material can be reviewed separately.
const CONTENT = Object.fromEntries(
  Object.entries(BASE).map(([slug, page]) => [slug, { ...page, ...(DEPTH[slug] || {}) }])
);

/* Question pages, built once: the renderer and the link blocks both read the
   same computed figures. */
const QUESTION_PAGES = QUESTIONS.map((question) => ({ ...question, ...question.build() }));

const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const absolute = (path) => `${SITE.url}${path}`;

/* Structured data. Every page carries a @graph so the entities can reference
   each other by @id instead of repeating the publisher on every page. */
const ORG_ID = `${SITE.url}/#organization`;
const SITE_ID = `${SITE.url}/#website`;

/* Consent Mode v2 defaults, scoped to the regions whose law requires consent
   before storage: the EEA, the UK and Switzerland. Everywhere else no consent
   state is set, so analytics and ad personalisation work as they always have.
   wait_for_update gives a consent banner half a second to answer before the
   defaults are used. */
const CONSENT_REGIONS = JSON.stringify([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
  'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH',
]);

const ld = (graph) => JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/<\//g, '<\\/');

const organizationLd = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE.name,
  url: SITE.url,
  description: SITE.tagline,
  logo: {
    '@type': 'ImageObject',
    url: absolute('/apple-touch-icon.png'),
    width: 180,
    height: 180,
  },
};

const websiteLd = {
  '@type': 'WebSite',
  '@id': SITE_ID,
  name: SITE.name,
  url: SITE.url,
  inLanguage: 'en',
  publisher: { '@id': ORG_ID },
};

const webPageLd = (type, { name, description, path }) => ({
  '@type': type,
  name,
  description,
  url: absolute(path),
  inLanguage: 'en',
  isPartOf: { '@id': SITE_ID },
  publisher: { '@id': ORG_ID },
});

const breadcrumbLd = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absolute(item.path),
  })),
});

const ORDER = [
  'loan-payment',
  'mortgage-payment',
  'compound-interest',
  'simple-interest-calculator',
  'savings-goal',
  'early-loan-payoff',
  'roi',
  'cagr',
  'discount-calculator',
  'percentage-calculator',
  'sales-tax-vat',
  'loan-comparison',
  'credit-card-payoff',
  'retirement-savings',
];

/* Loan calculators that reuse the loan payment maths under a query of their
   own. They are real pages with their own copy, not a generated set: each one
   answers a different question about a different kind of borrowing. */
const LANDING = [
  'amortization-schedule',
  'car-loan-calculator',
  'boat-loan-calculator',
  'rv-loan-calculator',
  'motorcycle-loan-calculator',
];

const NAV_TOPICS = [
  { label: 'Mortgage', href: '/mortgage-payment', slug: 'mortgage-payment' },
  { label: 'Loans', href: '/loan-payment', slug: 'loan-payment' },
  { label: 'Savings', href: '/savings-goal', slug: 'savings-goal' },
  { label: 'Retirement', href: '/retirement-savings', slug: 'retirement-savings' },
  { label: 'Tax', href: '/sales-tax-vat', slug: 'sales-tax-vat' },
];

/* One responsive AdSense unit, reserved to a fixed height so it cannot push the
   page around when it fills. Used once per calculator page and once per guide. */
const adSlot = () =>
  SITE.adsense && SITE.adsense.slot
    ? `<aside class="ad-slot" aria-label="Advertisement" hidden>
  <span class="ad-slot-label">Advertisement</span>
  <ins class="adsbygoogle" style="display:block" data-ad-client="${SITE.adsense.client}" data-ad-slot="${SITE.adsense.slot}" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({});
(function () {
  var slot = document.currentScript.closest('.ad-slot');
  var unit = slot.querySelector('ins.adsbygoogle');
  function sync() {
    var filled = unit.getAttribute('data-ad-status') === 'filled';
    if (filled) { slot.removeAttribute('hidden'); slot.setAttribute('data-ad-status', 'filled'); }
    else { slot.setAttribute('hidden', ''); slot.removeAttribute('data-ad-status'); }
  }
  sync();
  new MutationObserver(sync).observe(unit, { attributes: true, attributeFilter: ['data-ad-status'] });
})();</script>
</aside>`
    : '';

/* ------------------------------------------------------------------ layout */

function layout({ title, description, path, body, active = '', jsonld = null, extraScript = '', ogType = 'website', articleMeta = '', noindex = false }) {
  const canonical = absolute(path);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${SITE.analytics && SITE.analytics.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${SITE.analytics.ga4}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('consent','default',{'ad_storage':'denied','ad_user_data':'denied','ad_personalization':'denied','analytics_storage':'denied','region':${CONSENT_REGIONS},'wait_for_update':500});gtag('config','${SITE.analytics.ga4}');</script>` : ''}
${SITE.adsense && SITE.adsense.client ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsense.client}" crossorigin="anonymous"></script>` : ''}
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${SITE.verification && SITE.verification.google ? `<meta name="google-site-verification" content="${esc(SITE.verification.google)}">` : ''}
${SITE.verification && SITE.verification.pinterest && path === '/' ? `<meta name="p:domain_verify" content="${esc(SITE.verification.pinterest)}">` : ''}
${noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">'}
<meta name="theme-color" content="#FAFAF8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0E0F0D" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="${ogType}">${articleMeta}
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${absolute('/assets/og-image.png')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:url" content="${canonical}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script>
/* Runs before the stylesheet so the chosen theme is applied before first paint. */
(function () {
  var stored = null;
  try { stored = localStorage.getItem('theme'); } catch (error) { stored = null; }
  var system = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = stored === 'dark' || stored === 'light' ? stored : system;
})();
</script>
<link rel="preload" href="/assets/fonts/inter-latin-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/styles.css">
<script type="module" src="/assets/theme.js"></script>
<script type="module" src="/assets/app.js"></script>
${extraScript}
${jsonld ? `<script type="application/ld+json">${jsonld}</script>` : ''}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span>${esc(SITE.name)}</a>
    <nav class="site-nav" aria-label="Calculators by topic">
${NAV_TOPICS.map((topic) => `      <a href="${topic.href}"${active === topic.slug ? ' aria-current="page"' : ''}>${topic.label}</a>`).join('\n')}
    </nav>
    <div class="header-actions">
      <button class="theme-toggle" type="button" data-theme-toggle aria-pressed="false" aria-label="Switch to dark theme">
        <svg class="theme-icon theme-icon--moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 7 7 0 1 0 20 14.5Z"/></svg>
        <svg class="theme-icon theme-icon--sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></svg>
      </button>
      <a class="nav-cta" href="/calculators">All calculators</a>
    </div>
  </div>
</header>
<main id="main">
  <div class="wrap">
${body}
  </div>
</main>
<footer class="site-footer">
  <div class="wrap">
    <p>&copy; ${SITE.year} ${esc(SITE.name)}. Estimates for planning, not financial advice.</p>
    <nav class="footer-links" aria-label="Footer">
      <a href="/articles/">Guides</a>
      <a href="/case-studies/">Case studies</a>
      <a href="/about.html">About</a>
      <a href="/editorial-policy.html">Editorial policy</a>
      <a href="/contact.html">Contact</a>
      <a href="/privacy.html">Privacy</a>
      <a href="/terms.html">Terms</a>
    </nav>
    <a class="footer-badge" href="https://www.foliostuff.com/directory/finance-calculators" target="_blank" rel="noopener"><img src="https://www.foliostuff.com/badge.svg" alt="Listed on FolioStuff" width="128" height="44" style="border:0" loading="lazy" onerror="this.parentElement.style.display='none'"></a>
  </div>
</footer>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ fields */

function renderField(field) {
  const id = field.id;
  const describedBy = [field.help ? `${id}-help` : null, `${id}-error`].filter(Boolean).join(' ');
  const help = field.help
    ? `\n    <p class="field-help" id="${id}-help">${field.help}</p>`
    : '';
  const error = `\n    <p class="field-error" id="${id}-error" aria-live="polite"></p>`;

  if (field.type === 'select') {
    const options = field.options
      .map(
        (option) =>
          `<option value="${esc(option.value)}"${option.value === field.default ? ' selected' : ''}>${esc(
            option.label
          )}</option>`
      )
      .join('');
    return `  <div class="field" data-field="${id}">
    <label for="${id}">${esc(field.label)}</label>
    <div class="input-shell">
      <select id="${id}" name="${id}" aria-describedby="${describedBy}">${options}</select>
    </div>${help}${error}
  </div>`;
  }

  const attrs = [
    'type="number"',
    'inputmode="decimal"',
    `id="${id}"`,
    `name="${id}"`,
    `value="${field.default}"`,
  ];
  if (field.min !== undefined) attrs.push(`min="${field.min}"`);
  if (field.max !== undefined) attrs.push(`max="${field.max}"`);
  if (field.step !== undefined) attrs.push(`step="${field.step}"`);
  attrs.push(`aria-describedby="${describedBy}"`);

  const prefix = field.prefix ? `<span class="affix" aria-hidden="true">${esc(field.prefix)}</span>` : '';
  const suffix = field.suffix ? `<span class="affix" aria-hidden="true">${esc(field.suffix)}</span>` : '';

  return `  <div class="field" data-field="${id}">
    <label for="${id}">${esc(field.label)}</label>
    <div class="input-shell">${prefix}<input ${attrs.join(' ')}>${suffix}</div>${help}${error}
  </div>`;
}

function formatValue(field, value) {
  if (field.type === 'select') {
    const option = field.options.find((item) => item.value === String(value));
    return option ? option.label : String(value);
  }
  if (field.prefix === '$') return fmtMoney(value);
  if (field.suffix === '%') return fmtPct(value, Number.isInteger(value) ? 0 : 2);
  if (field.suffix === 'years') return `${fmtNumber(value, Number.isInteger(value) ? 0 : 1)} years`;
  if (field.suffix === 'months') return `${fmtNumber(value)} months`;
  return fmtNumber(value);
}

const defaultValues = (fields) =>
  Object.fromEntries(fields.map((field) => [field.id, field.default]));

/* -------------------------------------------------------------- page parts */

const disclaimer = `<div class="disclaimer">
  <p><strong>Estimates, not advice.</strong> Results on this page are estimates for planning and are not financial advice. They use the assumptions stated above and ignore anything not entered, including fees, taxes and changes in rates. Check anything that matters against your own agreement or statement.</p>
</div>`;

function faqBlock(faq) {
  return `<div class="faq">
${faq
  .map((item) => `  <details>
    <summary>${item.q}</summary>
    <p>${item.a}</p>
  </details>`)
  .join('\n')}
</div>`;
}

function relatedBlock(slugs) {
  return `<section class="related" aria-labelledby="related-heading">
  <h2 id="related-heading">Related calculators</h2>
  <ul>
${slugs
  .map((slug) => `    <li><a href="/${slug}.html">${esc(CONTENT[slug].h1)}</a></li>`)
  .join('\n')}
  </ul>
</section>`;
}

/* The month-by-month table on the amortization page. Built from the same
   compute call the calculator uses, so the rows cannot drift from the total. */
function monthlyTable(calc, inputs) {
  const data = calc.compute(inputs);
  const rows = data.monthly || [];
  if (rows.length === 0) return '';
  const body = rows
    .map(
      (row) =>
        `<tr><td>${row.month}</td><td>${fmtMoney(row.payment)}</td><td>${fmtMoney(
          row.interest
        )}</td><td>${fmtMoney(row.principal)}</td><td>${fmtMoney(row.balance)}</td></tr>`
    )
    .join('');
  return `<h2>The schedule month by month</h2>
    <div class="table-scroll">
      <table>
        <caption>The schedule for the worked example above, payment by payment</caption>
        <thead><tr><th scope="col">Payment</th><th scope="col">Paid</th><th scope="col">Interest</th><th scope="col">Principal</th><th scope="col">Balance</th></tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    <p class="table-note">Interest is charged on the balance at the start of each month, and the final payment is adjusted so the balance reaches exactly zero. This table is the schedule for the worked example; the calculator above recomputes the payment and the totals for any numbers you enter.</p>`;
}

/* Original data: what the same loan costs at rates either side of the one on
   the page. Computed from this site's own maths at build time, so it cannot
   drift from the calculator above it. */
const SENSITIVITY_SLUGS = [
  'loan-payment',
  'mortgage-payment',
  'amortization-schedule',
  'car-loan-calculator',
  'boat-loan-calculator',
  'rv-loan-calculator',
  'motorcycle-loan-calculator',
];

function rateSensitivity(slug, calc, baseInputs) {
  const base = calc.compute(baseInputs);
  const baseRate = Number(baseInputs.annualRate);
  const rates = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]
    .map((delta) => Math.round((baseRate + delta) * 100) / 100)
    .filter((rate) => rate >= 0);
  const rows = rates.map((rate) => {
    const out = calc.compute({ ...baseInputs, annualRate: rate });
    const payment = out.payment;
    const interest = out.totalInterest;
    const diff = payment - base.payment;
    return `<tr><td>${rate.toFixed(2)}%${rate === baseRate ? ' (this page)' : ''}</td><td>${fmtMoney(
      payment
    )}</td><td>${fmtMoney(interest)}</td><td>${diff === 0 ? 'no change' : (diff > 0 ? '+' : '-') + fmtMoney(Math.abs(diff))}</td></tr>`;
  }).join('');
  return `<h2>What the same loan costs at other rates</h2>
    <div class="table-scroll">
      <table>
        <caption>Payment and total interest on the numbers above, at rates either side of ${baseRate.toFixed(2)}%</caption>
        <thead><tr><th scope="col">Rate</th><th scope="col">Monthly payment</th><th scope="col">Total interest</th><th scope="col">Change in payment</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p class="table-note">Every figure here is computed by this site's own calculator code when the page is built, using the loan amount and term shown above and only the rate changed. It is the table to read before fixing a rate: half a point is worth the figure in the last column every month for the whole term.</p>`;
}

/* How to read the result: the paragraph that turns a number into a decision.
   Page-specific, because the way a payment is misread is not the way a CAGR is. */
function readingBlock(reading, calc, inputs) {
  if (!reading || reading.length === 0) return '';
  const data = calc.compute(inputs);
  return `<h2>How to read the result</h2>
${reading
    .map((paragraph) => `    <p>${typeof paragraph === 'function' ? paragraph(inputs, data) : paragraph}</p>`)
    .join('\n')}`;
}

/* The same calculation across the input people actually vary, computed here by
   the calculator's own code. Every figure in the table is live at build time. */
const CELL = {
  money: (value) => fmtMoney(value),
  moneyWhole: (value) => fmtMoneyWhole(value),
  number: (value) => fmtNumber(value),
  pct: (value) => fmtPct(value, 2),
  decimal: (value) => fmtNumber(value, 2),
  months: (value) => monthsText(value),
};

function ladderTable(calc, spec) {
  if (!spec) return '';
  const read = (data, key) => key.split('.').reduce((value, part) => (value == null ? value : value[part]), data);
  const rows = spec.values
    .map((value) => {
      const data = calc.compute({ ...spec.base, [spec.param]: value });
      const cells = spec.columns
        .map((column) => `<td>${CELL[column.fmt || 'money'](read(data, column.key))}</td>`)
        .join('');
      return `<tr><th scope="row">${esc(spec.label(value))}</th>${cells}</tr>`;
    })
    .join('');
  return `<h2>${esc(spec.h)}</h2>
    <div class="table-scroll">
      <table>
        <caption>${esc(spec.caption)}</caption>
        <thead><tr><th scope="col">${esc(spec.axis)}</th>${spec.columns
    .map((column) => `<th scope="col">${esc(column.label)}</th>`)
    .join('')}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p class="table-note">${spec.note}</p>`;
}

/* Further worked examples: the same tool on a different set of numbers, with the
   inputs printed beside the answer so the example can be checked by hand. */
function examplesBlock(calc, examples) {
  if (!examples || examples.length === 0) return '';
  const blocks = examples
    .map((example) => {
      const data = calc.compute(example.inputs);
      const inputs = calc.fields
        .filter((field) => field.id in example.inputs)
        .map((field) => `        <dt>${esc(field.label)}</dt><dd>${formatValue(field, example.inputs[field.id])}</dd>`)
        .join('\n');
      return `    <div class="example">
      <h3>${esc(example.label)}</h3>
      <p>${example.text(example.inputs, data)}</p>
      <dl>
${inputs}
      </dl>
    </div>`;
    })
    .join('\n');
  return `<h2>More worked examples</h2>
${blocks}`;
}

/* The situations the tool is for, so a first-time visitor can recognise their
   own question instead of working out which box to type in. */
function useCasesBlock(useCases, calc, inputs) {
  if (!useCases || useCases.length === 0) return '';
  const data = calc.compute(inputs);
  return `<h2>When people use this calculator</h2>
${useCases
  .map(
    (useCase) => `    <h3>${esc(useCase.h)}</h3>
    <p>${typeof useCase.p === 'function' ? useCase.p(inputs, data) : useCase.p}</p>`
  )
  .join('\n')}`;
}

/* Tables inside guides and case studies: the numbers are computed by the same
   calculator code the site runs, so a table cannot drift from its calculator. */
function dataTable(spec) {
  const resolved = typeof spec === 'function' ? spec() : spec;
  const head = resolved.head.map((cell) => `<th scope="col">${esc(cell)}</th>`).join('');
  // A cell that is already a row header is emitted as written, so a table can
  // label its rows as well as its columns.
  const body = resolved.rows
    .map((row) => `<tr>${row.map((cell) => (/^<th\b/.test(cell) ? cell : `<td>${cell}</td>`)).join('')}</tr>`)
    .join('');
  return `<div class="table-scroll">
      <table>
        <caption>${esc(resolved.caption)}</caption>
        <thead><tr>${head}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    <p class="table-note">${resolved.note}</p>`;
}

function articleTable(spec) {
  const resolved = typeof spec === 'function' ? spec() : spec;
  return `    <h2>${esc(resolved.h)}</h2>
    ${dataTable(resolved)}`;
}

/* A second link list for pages that belong to a family: the loan page points
   down at the calculators that borrow its maths. */
function alsoSeeBlock(block) {
  return `<section class="related" aria-labelledby="also-heading">
  <h2 id="also-heading">${esc(block.title)}</h2>
  <ul>
${block.slugs
  .map((slug) => `    <li><a href="/${slug}.html">${esc(CONTENT[slug].h1)}</a></li>`)
  .join('\n')}
  </ul>
</section>`;
}

function calculatorPage(slug) {
  const content = CONTENT[slug];
  const calcSlug = content.calc || slug;
  const calc = CALCS[calcSlug];
  // A page may borrow another calculator and change only its starting values.
  const fields = content.defaults
    ? calc.fields.map((field) =>
        field.id in content.defaults ? { ...field, default: content.defaults[field.id] } : field
      )
    : calc.fields;
  const initial = calc.render(defaultValues(fields), calc.compute(defaultValues(fields)));
  const exampleData = calc.compute(content.example.inputs);
  const exampleNarrative = content.example.text(content.example.inputs, exampleData);

  const exampleInputs = calc.fields
    .map((field) => {
      const value = content.example.inputs[field.id];
      return `      <dt>${esc(field.label)}</dt><dd>${formatValue(field, value)}</dd>`;
    })
    .join('\n');

  const body = `<div class="page-head">
    <h1>${esc(content.h1)}</h1>
    <p class="lede">${esc(content.summary)}</p>
  </div>

  <div class="calc-layout">
    <section class="panel" aria-labelledby="inputs-heading">
      <h2 class="panel-title" id="inputs-heading">Your numbers</h2>
      <form data-calc="${calcSlug}" novalidate>
${fields.map(renderField).join('\n')}
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Calculate</button>
          <button type="reset" class="btn btn-secondary">Reset</button>
        </div>
      </form>
    </section>

    <section class="results" id="result" aria-live="polite" aria-atomic="true" aria-label="Result">
${initial}
    </section>
  </div>

  <section class="prose" aria-labelledby="answers-heading">
    <h2 id="answers-heading">What this calculator answers</h2>
${content.answers.map((paragraph) => `    <p>${paragraph}</p>`).join('\n')}

    <h2>The formula</h2>
    <div class="formula"><code>${content.formula.block.join('<br>')}</code></div>
    <ul>
${content.formula.variables.map(([symbol, meaning]) => `      <li><strong>${symbol}</strong>: ${meaning}</li>`).join('\n')}
    </ul>
${content.formula.explain.map((paragraph) => `    <p>${paragraph}</p>`).join('\n')}

${adSlot()}

    <h2>Worked example</h2>
    <div class="example">
      <p>${exampleNarrative}</p>
      <dl>
${exampleInputs}
      </dl>
    </div>

    ${content.monthly ? monthlyTable(calc, content.example.inputs) : ''}

    ${SENSITIVITY_SLUGS.includes(slug) ? rateSensitivity(slug, calc, defaultValues(fields)) : ''}

    ${readingBlock(content.reading, calc, content.example.inputs)}

    ${ladderTable(calc, content.ladder ? { ...content.ladder, base: content.ladder.base || defaultValues(fields) } : null)}

    ${examplesBlock(calc, content.examples)}

    ${useCasesBlock(content.useCases, calc, content.example.inputs)}

    <h2>Questions people ask</h2>
${faqBlock(content.faq)}
  </section>

${relatedBlock(content.related)}

${content.alsoSee ? alsoSeeBlock(content.alsoSee) : ''}

${furtherReading(calcSlug)}

${questionsBlock(slug)}

${disclaimer}`;

  const jsonld = ld([
    {
      '@type': 'WebApplication',
      name: content.h1.charAt(0).toUpperCase() + content.h1.slice(1),
      url: absolute(`/${slug}`),
      description: content.description,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Works in any modern browser. Results update as you type.',
      isPartOf: { '@id': SITE_ID },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: content.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: content.h1, path: `/${slug}` },
    ]),
  ]);

  return layout({
    title: content.title,
    description: content.description,
    path: `/${slug}.html`,
    body,
    active: 'calculators',
    jsonld,
  });
}

/* Links from a calculator down to the question pages that answer its own
   follow-up questions. */
function questionsBlock(slug) {
  const items = QUESTION_PAGES.filter((question) => question.parent === slug);
  if (items.length === 0) return '';
  return `<section class="related" aria-labelledby="questions-heading">
  <h2 id="questions-heading">Questions about this calculator</h2>
  <ul>
${items.map((question) => `    <li><a href="/${question.slug}.html">${esc(question.h1)}</a></li>`).join('\n')}
  </ul>
</section>`;
}

/* A question page: the direct answer in the first paragraph, the arithmetic
   behind it, the follow-up questions, and a way back to the calculator. */
function questionPage(question) {
  const parent = CONTENT[question.parent];
  // One ad unit mid-article, the same rule the guides use: never at the top,
  // never in the last section, so it cannot sit above the answer or beside the
  // close of the page. When the page has two or more sections the unit goes
  // before the last of them; otherwise it lands after the body, before the FAQ.
  const sectionParts = question.html.split(/(?=<h2)/);
  const withAd =
    sectionParts.length >= 3
      ? [...sectionParts.slice(0, -1), adSlot(), sectionParts[sectionParts.length - 1]].join('')
      : `${question.html}\n${adSlot()}`;
  const siblings = QUESTION_PAGES.filter(
    (other) => other.parent === question.parent && other.slug !== question.slug
  ).slice(0, 3);

  const body = `<div class="page-head">
    <p class="eyebrow">Question</p>
    <h1>${esc(question.h1)}</h1>
    <p class="lede">${question.lede}</p>
  </div>

  <article class="prose">
${withAd}

    <h2>Questions people ask</h2>
${faqBlock(question.faqs)}

    <section class="related" aria-labelledby="work-heading">
      <h2 id="work-heading">Work it out with your own numbers</h2>
      <ul>
        <li><a href="/${question.parent}.html">${esc(parent.h1)}</a></li>
${siblings.map((other) => `        <li><a href="/${other.slug}.html">${esc(other.h1)}</a></li>`).join('\n')}
      </ul>
    </section>
  </article>

${disclaimer}`;

  const jsonld = ld([
    webPageLd('WebPage', {
      name: question.title,
      description: question.description,
      path: `/${question.slug}`,
    }),
    {
      '@type': 'FAQPage',
      mainEntity: question.faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: parent.h1, path: `/${question.parent}` },
      { name: question.h1, path: `/${question.slug}` },
    ]),
  ]);

  return layout({
    title: question.title,
    description: question.description,
    path: `/${question.slug}.html`,
    body,
    active: 'questions',
    jsonld,
  });
}

/* --------------------------------------------------------- calculators index */

/* Grouped by what someone is trying to do, not by the order they were built.
   Every calculator on the site appears here exactly once, and each one carries
   its own question pages underneath it, so nothing is more than two clicks
   from this page. */
const CALCULATOR_GROUPS = [
  {
    h: 'Loans and mortgages',
    slugs: [
      'mortgage-payment',
      'loan-payment',
      'amortization-schedule',
      'car-loan-calculator',
      'boat-loan-calculator',
      'rv-loan-calculator',
      'motorcycle-loan-calculator',
      'early-loan-payoff',
      'loan-comparison',
      'credit-card-payoff',
    ],
  },
  {
    h: 'Savings and investing',
    slugs: ['compound-interest', 'simple-interest-calculator', 'savings-goal', 'roi', 'cagr', 'retirement-savings'],
  },
  {
    h: 'Everyday money',
    slugs: ['discount-calculator', 'percentage-calculator', 'sales-tax-vat'],
  },
];

function calculatorsIndexPage() {
  const sections = CALCULATOR_GROUPS.map((group) => {
    const items = group.slugs
      .map((slug) => {
        const questions = QUESTION_PAGES.filter((question) => question.parent === slug);
        const questionList = questions.length
          ? `\n        <ul class="inline-links">${questions
              .map((question) => `<li><a href="/${question.slug}">${esc(question.h1)}</a></li>`)
              .join('')}</ul>`
          : '';
        return `      <li class="calc-entry">
        <h3><a href="/${slug}">${esc(CONTENT[slug].h1)}</a></h3>
        <p>${esc(CONTENT[slug].summary)}</p>${questionList}
      </li>`;
      })
      .join('\n');
    return `  <section aria-labelledby="${group.h.toLowerCase().replace(/[^a-z]+/g, '-')}">
    <h2 id="${group.h.toLowerCase().replace(/[^a-z]+/g, '-')}">${esc(group.h)}</h2>
    <ul class="calc-index">
${items}
    </ul>
  </section>`;
  }).join('\n\n');

  const body = `<div class="page-head">
    <h1>Every calculator on the site</h1>
    <p class="lede">All ${ORDER.length + LANDING.length} calculators, grouped by what you are trying to work out. Each one runs in your browser, prints the formula it uses and works an example with real numbers.</p>
  </div>

${sections}

  <section class="related" aria-labelledby="guides-heading">
    <h2 id="guides-heading">Guides that explain the maths</h2>
    <p>${ARTICLES.length} guides cover the arithmetic behind these tools, from how an amortization schedule works to why a longer loan costs more than it looks.</p>
    <ul>
      <li><a href="/articles/">All ${ARTICLES.length} guides</a></li>
      <li><a href="/case-studies/">Case studies with every number shown</a></li>
    </ul>
  </section>

  <section class="related" aria-labelledby="tables-heading">
    <h2 id="tables-heading">Reference tables</h2>
    <p>Payments at every rate and term in one grid, so a figure can be read off rather than typed in.</p>
    <ul>
${REFERENCE_PAGES.map((page) => `      <li><a href="/${page.slug}">${esc(page.h1)}</a></li>`).join('\n')}
    </ul>
  </section>

${disclaimer}`;

  const allSlugs = CALCULATOR_GROUPS.flatMap((group) => group.slugs);
  const jsonld = ld([
    webPageLd('CollectionPage', {
      name: 'All Finance Calculators',
      description:
        'Every calculator on the site in one place, grouped by what you are working out, with the questions each one answers.',
      path: '/calculators',
    }),
    {
      '@type': 'ItemList',
      itemListElement: allSlugs.map((slug, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: CONTENT[slug].h1,
        url: absolute(`/${slug}`),
      })),
    },
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'All calculators', path: '/calculators' },
    ]),
  ]);

  return layout({
    title: `All ${ORDER.length + LANDING.length} Finance Calculators in One Place`,
    description:
      'Every calculator on the site, grouped by what you are working out: loans, mortgages, savings, investing, tax and discounts, with the questions each answers.',
    path: '/calculators',
    body,
    active: 'calculators',
    jsonld,
  });
}

/* -------------------------------------------------------------------- home */

const POPULAR = [
  'mortgage-payment',
  'loan-payment',
  'compound-interest',
  'retirement-savings',
  'early-loan-payoff',
  'savings-goal',
];

function homePage() {
  const popular = POPULAR.map(
    (slug) => `      <li class="popular-card">
        <h3><a href="/${slug}">${esc(CONTENT[slug].h1.replace(' calculator', ''))}</a></h3>
        <p>${esc(CONTENT[slug].summary)}</p>
      </li>`
  ).join('\n');

  const allLinks = ORDER.map(
    (slug) => `        <li><a href="/${slug}">${esc(CONTENT[slug].h1)}</a></li>`
  ).join('\n');

  const loanTypeLinks = LANDING.map(
    (slug) => `        <li><a href="/${slug}">${esc(CONTENT[slug].h1)}</a></li>`
  ).join('\n');

  const featuredGuides = ARTICLES.slice(0, 6)
    .map(
      (article) => `      <li class="guide-card">
        <span class="pill">Guide</span>
        <h3 class="guide-card-title"><a href="/articles/${article.slug}">${esc(article.title)}</a></h3>
        <p class="guide-card-desc">${esc(article.standfirst)}</p>
        <p class="guide-card-meta">${readingMinutes(article)} min read</p>
      </li>`
    )
    .join('\n');

  // The hero card is server-rendered with the same code the page runs, so the
  // numbers are right before any script loads.
  const hero = CALCS['loan-payment'].compute({ principal: 350000, annualRate: 6.5, years: 30 });

  const body = `<section class="hero" aria-labelledby="hero-heading">
    <div class="hero-copy">
      <p class="eyebrow">Free financial calculators</p>
      <h1 id="hero-heading">${esc(HOME.h1)}</h1>
      <p class="hero-lede">Mortgage, loan, savings and retirement calculators that show the full breakdown, not just one number. Every page prints the formula it uses and works an example with real numbers.</p>
      <div class="hero-actions">
        <a class="button-primary" href="/mortgage-payment">Try the mortgage calculator</a>
        <a class="button-secondary" href="#all-calculators">Browse all</a>
      </div>
    </div>

    <div class="hero-card">
      <h2 class="hero-card-title">Mortgage calculator</h2>
      <form class="hero-form" data-hero-calc novalidate>
        <div class="hero-field hero-field--full">
          <label for="hero-amount">Loan amount ($)</label>
          <div class="hero-input">
            <span class="hero-affix" aria-hidden="true">$</span>
            <input id="hero-amount" type="number" inputmode="decimal" min="1000" max="10000000" step="1000" value="350000">
          </div>
        </div>
        <div class="hero-field">
          <label for="hero-rate">Interest rate (%)</label>
          <div class="hero-input">
            <input id="hero-rate" type="number" inputmode="decimal" min="0" max="30" step="0.1" value="6.5">
            <span class="hero-affix" aria-hidden="true">%</span>
          </div>
        </div>
        <div class="hero-field">
          <label for="hero-years">Term (years)</label>
          <div class="hero-input">
            <input id="hero-years" type="number" inputmode="numeric" min="1" max="40" step="1" value="30">
            <span class="hero-affix" aria-hidden="true">years</span>
          </div>
        </div>
      </form>
      <div class="hero-result" aria-live="polite">
        <p class="hero-result-label">Estimated monthly payment</p>
        <p class="hero-result-value" id="hero-payment">${fmtMoney(hero.payment)}</p>
        <dl class="hero-result-rows">
          <div><dt>Total interest</dt><dd id="hero-interest">${fmtMoney(hero.totalInterest)}</dd></div>
          <div><dt>Total paid</dt><dd id="hero-total">${fmtMoney(hero.totalPaid)}</dd></div>
        </dl>
        <p class="hero-note" id="hero-note">Example values. Estimates only.</p>
      </div>
    </div>
  </section>

  <section class="popular" aria-labelledby="popular-heading">
    <div class="section-head">
      <h2 id="popular-heading">Popular calculators</h2>
    </div>
    <ul class="popular-grid">
${popular}
    </ul>
  </section>

  <section class="all-calculators" id="all-calculators" aria-labelledby="all-heading">
    <div class="section-head">
      <h2 id="all-heading">All calculators</h2>
      <a class="button-secondary" href="/calculators">All ${ORDER.length + LANDING.length} calculators</a>
    </div>
    <ul class="all-list">
${allLinks}
    </ul>
  </section>

  <section class="all-calculators" id="loans-by-type" aria-labelledby="by-type-heading">
    <div class="section-head">
      <h2 id="by-type-heading">Loans by type</h2>
    </div>
    <ul class="all-list">
${loanTypeLinks}
    </ul>
  </section>

  <section class="guides-section" aria-labelledby="guides-heading">
    <div class="section-head">
      <h2 id="guides-heading">Guides</h2>
      <a class="button-secondary" href="/articles/">All ${ARTICLES.length} guides</a>
    </div>
    <ul class="guide-cards">
${featuredGuides}
    </ul>
  </section>

${disclaimer}`;

  const jsonld = ld([
    websiteLd,
    organizationLd,
    webPageLd('WebPage', { name: HOME.title, description: HOME.description, path: '/' }),
  ]);

  return layout({
    title: HOME.title,
    description: HOME.description,
    path: '/',
    body,
    active: 'home',
    jsonld,
    extraScript: '<script type="module" src="/assets/hero.js"></script>',
  });
}

function staticPage(page, path, active) {
  const sections = page.sections
    .map(
      (section) => `    <h2>${section.h}</h2>
${section.p.map((paragraph) => `    <p>${paragraph}</p>`).join('\n')}`
    )
    .join('\n\n');

  const body = `<div class="page-head">
    <h1>${esc(page.h1)}</h1>
${page.updated ? `    <p class="lede">Last updated ${esc(page.updated)}.</p>` : ''}
  </div>

  <section class="prose">
${sections}
  </section>`;

  const jsonld = ld([
    webPageLd(page.ldType || 'WebPage', { name: page.title, description: page.description, path }),
    ...(page.ldType === 'AboutPage' ? [organizationLd] : []),
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: page.h1, path },
    ]),
  ]);

  return layout({ title: page.title, description: page.description, path, body, active, jsonld });
}

function notFoundPage() {
  const body = `<div class="not-found">
    <h1>${esc(NOT_FOUND.h1)}</h1>
    <p class="lede">${esc(NOT_FOUND.body)}</p>
    <p><a href="/">Go to the home page</a> or pick a calculator from the list there.</p>
  </div>`;

  return layout({
    title: NOT_FOUND.title,
    description: NOT_FOUND.description,
    path: '/404.html',
    body,
    noindex: true,
  });
}

function furtherReading(slug) {
  const articles = articlesForCalculator(slug);
  if (articles.length === 0) return '';
  return `<section class="related" aria-labelledby="reading-heading">
  <h2 id="reading-heading">Guides that go further</h2>
  <ul>
${articles.map((article) => `    <li><a href="/articles/${article.slug}.html">${esc(article.title)}</a></li>`).join('\n')}
  </ul>
</section>`;
}

/* Where a claim is not arithmetic, a guide points at a primary source rather
   than asking to be believed. Every address here was opened and checked before
   it was added, and each one is the publisher's own page. */
const S = {
  mortgages: {
    name: 'Consumer Financial Protection Bureau: Mortgages',
    url: 'https://www.consumerfinance.gov/consumer-tools/mortgages/',
  },
  cards: {
    name: 'Consumer Financial Protection Bureau: Credit cards',
    url: 'https://www.consumerfinance.gov/consumer-tools/credit-cards/',
  },
  apr: {
    name: 'Consumer Financial Protection Bureau: the difference between an interest rate and the APR',
    url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-the-difference-between-a-loan-interest-rate-and-the-apr-en-733/',
  },
  loanOptions: {
    name: 'Consumer Financial Protection Bureau: understand the different kinds of loans',
    url: 'https://www.consumerfinance.gov/owning-a-home/loan-options/',
  },
  emergency: {
    name: 'Consumer Financial Protection Bureau: an essential guide to building an emergency fund',
    url: 'https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/',
  },
  compound: {
    name: 'Investor.gov: compound interest calculator and explanation',
    url: 'https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator',
  },
  inflation: {
    name: 'Bank of England: inflation calculator',
    url: 'https://www.bankofengland.co.uk/monetary-policy/inflation/inflation-calculator',
  },
  vat: {
    name: 'GOV.UK: VAT rates',
    url: 'https://www.gov.uk/vat-rates',
  },
};

const ARTICLE_SOURCES = {
  'simple-vs-compound-interest': [S.compound],
  'how-loan-amortization-works': [S.mortgages, S.loanOptions],
  'fixed-and-variable-rates': [S.loanOptions],
  'how-to-compare-two-loan-offers': [S.apr],
  'what-a-mortgage-payment-is-made-of': [S.mortgages],
  'pay-off-debt-or-save-first': [S.cards],
  'why-minimum-payments-keep-you-in-debt': [S.cards],
  'apr-versus-interest-rate': [S.apr],
  'how-much-to-save-each-month': [S.emergency],
  'what-return-to-assume-retirement': [S.compound],
  'cagr-versus-average-return': [S.compound],
  'inflation-and-your-numbers': [S.inflation],
  'discounts-and-sales-tax': [S.vat],
  'emergency-fund-basics': [S.emergency],
  'what-a-longer-loan-term-costs': [S.loanOptions],
  'biweekly-payments-what-they-save': [S.mortgages],
  'one-percent-on-a-loan': [S.apr],
  'savings-rate-versus-return': [S.compound],
  'compounding-frequency-explained': [S.compound],
  'unit-price-and-discounts': [S.vat],
};

const sourcesBlock = (slug) => {
  const sources = ARTICLE_SOURCES[slug] || [];
  if (sources.length === 0) return '';
  return `    <section class="related" aria-labelledby="sources-heading">
      <h2 id="sources-heading">Sources</h2>
      <p>Where a claim in this guide is not arithmetic, it rests on the reference below. Every figure that is arithmetic is computed by this site's own calculator code.</p>
      <ul>
${sources.map((source) => `        <li><a href="${source.url}" rel="noopener">${esc(source.name)}</a></li>`).join('\n')}
      </ul>
    </section>

`;
};

const dateText = (iso) => {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

function articlePage(article) {
  const renderSection = (section) => `    <h2>${esc(section.h)}</h2>
${section.p.map((paragraph) => `    <p>${paragraph}</p>`).join('\n')}`;
  // The ad goes after the third section, and only when at least two sections
  // follow it, so it never lands next to the conclusion.
  const adAfter = article.sections.length >= 5 ? 3 : 2;
  const hasAd = article.sections.length > adAfter + 1;
  // A guide that makes a numeric claim carries the table behind it, computed by
  // the same calculator code the site runs, placed with the ad so it stays
  // mid-article and never closes the page.
  const tableSpec = ARTICLE_TABLES[article.slug];
  const sections = [
    ...article.sections.slice(0, adAfter).map(renderSection),
    ...(hasAd ? [adSlot()] : []),
    ...(tableSpec ? [articleTable(tableSpec)] : []),
    ...article.sections.slice(adAfter).map(renderSection),
  ]
    .filter(Boolean)
    .join('\n\n');

  const calculatorLinks = article.calculators
    .map((slug) => `      <li><a href="/${slug}.html">${esc(CONTENT[slug].h1)}</a></li>`)
    .join('\n');

  const calculatorPhrase = article.calculators
    .map((slug) => `<a href="/${slug}">${esc(CONTENT[slug].h1)}</a>`)
    .join(article.calculators.length === 3 ? ', ' : ' and ')
    .replace(/, ([^,]*)$/, ' and $1');

  const relatedLinks = article.related
    .map((slug) => `      <li><a href="/articles/${slug}.html">${esc(ARTICLES_BY_SLUG[slug].title)}</a></li>`)
    .join('\n');

  const body = `<div class="page-head">
    <p class="eyebrow">Guide</p>
    <h1>${esc(article.h1)}</h1>
    <p class="lede">${esc(article.standfirst)}</p>
    <p class="article-meta">Published ${dateText(article.date)} &middot; Updated ${dateText(SITE.updated)} &middot; ${readingMinutes(article)} min read</p>
    <p class="article-review">Every figure in this guide is computed by the calculators on this site, and was last checked on ${dateText(SITE.updated)}.</p>
  </div>

  <article class="prose">
    <div class="article-calculators">
      <p class="article-calculators-label">Calculators in this article</p>
      <ul class="inline-links">
${calculatorLinks}
      </ul>
    </div>

${sections}

    <p class="article-cta">Work your own numbers through ${calculatorPhrase}.</p>

${sourcesBlock(article.slug)}    <div class="related" aria-labelledby="more-heading">
      <h2 id="more-heading">More guides</h2>
      <ul>
${relatedLinks}
      </ul>
    </div>
  </article>

${disclaimer}`;

  const jsonld = ld([
    {
      '@type': 'Article',
      headline: article.h1,
      description: article.description,
      datePublished: article.date,
      dateModified: SITE.updated,
      inLanguage: 'en',
      image: absolute('/assets/og-image.png'),
      author: { '@id': ORG_ID },
      publisher: { '@id': ORG_ID },
      isPartOf: { '@id': SITE_ID },
      mainEntityOfPage: absolute(`/articles/${article.slug}`),
      about: article.calculators.map((slug) => ({
        '@type': 'WebApplication',
        name: CONTENT[slug].h1,
        url: absolute(`/${slug}`),
      })),
    },
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'Guides', path: '/articles/' },
      { name: article.h1, path: `/articles/${article.slug}` },
    ]),
  ]);

  return layout({
    title: article.title,
    description: article.description,
    path: `/articles/${article.slug}.html`,
    body,
    active: 'articles',
    jsonld,
    ogType: 'article',
    articleMeta: `
<meta property="article:published_time" content="${article.date}">
<meta property="article:modified_time" content="${SITE.updated}">`,
  });
}

function articlesIndexPage() {
  const items = ARTICLES.map((article) => {
    const tags = article.calculators
      .map((slug) => `<a href="/${slug}.html">${esc(CONTENT[slug].h1.replace(' calculator', ''))}</a>`)
      .join(', ');
    return `      <li class="article-card">
        <div class="calc-card-top">
          <span class="pill">Guide</span>
          <span class="article-read">${readingMinutes(article)} min read</span>
        </div>
        <h2><a href="/articles/${article.slug}">${esc(article.title)}</a></h2>
        <p>${esc(article.standfirst)}</p>
        <p class="article-meta">${dateText(article.date)} &middot; ${tags}</p>
        <a class="article-card-cta" href="/articles/${article.slug}">Read the guide</a>
      </li>`;
  }).join('\n');

  const body = `<div class="page-head">
    <h1>Guides</h1>
    <p class="lede">The questions behind the calculators, answered at length: how interest compounds, how a loan schedule works, what a rate change costs, and what a projection leaves out.</p>
  </div>

  <ul class="article-list">
${items}
  </ul>

  <section class="related" aria-labelledby="questions-index-heading">
    <h2 id="questions-index-heading">Questions people ask</h2>
    <ul>
${QUESTION_PAGES.map((question) => `      <li><a href="/${question.slug}.html">${esc(question.h1)}</a></li>`).join('\n')}
    </ul>
  </section>`;

  const jsonld = ld([
    webPageLd('CollectionPage', {
      name: 'Guides: The Maths Behind the Calculators',
      description:
        'Twenty guides on interest, loans, mortgages, credit cards, savings and retirement. Each one links to the calculators it explains.',
      path: '/articles/',
    }),
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'Guides', path: '/articles/' },
    ]),
  ]);

  return layout({
    title: 'Guides: The Maths Behind the Calculators',
    description:
      'Twenty guides on interest, loans, mortgages, credit cards, savings and retirement. Each one links to the calculators it explains.',
    path: '/articles/',
    body,
    active: 'articles',
    jsonld,
  });
}

/* --------------------------------------------------------- reference tables */

/* Payment tables: the same monthly payment at every rate and term a borrower
   is likely to be quoted, computed here so the figures are this site's own. */
function referencePage(page) {
  const intro = page.intro.map((paragraph) => `    <p>${paragraph}</p>`).join('\n');
  const tables = page.tables
    .map((table) => `  <section class="ref-table" aria-labelledby="${table.h.toLowerCase().replace(/[^a-z]+/g, '-')}">
    <h2 id="${table.h.toLowerCase().replace(/[^a-z]+/g, '-')}">${esc(table.h)}</h2>
    ${dataTable(table)}
  </section>`)
    .join('\n\n');
  const notes = page.how
    .map((section) => `    <h2>${esc(section.h)}</h2>\n${section.p.map((p) => `    <p>${p}</p>`).join('\n')}`)
    .join('\n\n');
  const links = page.calculators
    .map((slug) => `      <li><a href="/${slug}">${esc(CONTENT[slug].h1)}</a></li>`)
    .join('\n');

  const body = `<div class="page-head">
    <p class="eyebrow">Reference table</p>
    <h1>${esc(page.h1)}</h1>
    <p class="lede">${esc(page.summary)}</p>
    <p class="article-meta">Computed ${esc(page.updated)} &middot; ${esc(page.method)}</p>
  </div>

  <section class="prose">
${intro}
  </section>

${tables}

  <section class="prose">
${notes}
  </section>

  <section class="related" aria-labelledby="ref-calc-heading">
    <h2 id="ref-calc-heading">Work your own numbers</h2>
    <ul>
${links}
    </ul>
  </section>

${disclaimer}`;

  const jsonld = ld([
    webPageLd('WebPage', { name: page.h1, description: page.description, path: `/${page.slug}` }),
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'All calculators', path: '/calculators' },
      { name: page.h1, path: `/${page.slug}` },
    ]),
  ]);

  return layout({
    title: page.title,
    description: page.description,
    path: `/${page.slug}.html`,
    body,
    active: 'calculators',
    jsonld,
  });
}

/* ------------------------------------------------------------ case studies */

/* A case study is a worked situation, not a definition: a decision, the numbers
   behind it, and what the arithmetic says afterwards. */
function caseStudyPage(study) {
  const sections = study.sections
    .map(
      (section) => `    <h2>${esc(section.h)}</h2>
${section.p
        .map((paragraph) => `    <p>${typeof paragraph === 'function' ? paragraph() : paragraph}</p>`)
        .join('\n')}${section.table ? `\n    ${dataTable(section.table)}` : ''}`
    )
    .join('\n\n');

  const lessons = study.lessons
    .map((lesson) => `      <li>${lesson}</li>`)
    .join('\n');

  const calculators = study.calculators
    .map((slug) => `      <li><a href="/${slug}">${esc(CONTENT[slug].h1)}</a></li>`)
    .join('\n');

  const others = CASE_STUDIES.filter((other) => other.slug !== study.slug)
    .map((other) => `      <li><a href="/case-studies/${other.slug}">${esc(other.title)}</a></li>`)
    .join('\n');

  const body = `<div class="page-head">
    <p class="eyebrow">Case study</p>
    <h1>${esc(study.h1)}</h1>
    <p class="lede">${esc(study.standfirst)}</p>
    <p class="article-meta">A worked scenario, not a dated event &middot; every figure computed by the calculators on this site</p>
  </div>

  <article class="prose">
${sections}

    <h2>What the case shows</h2>
    <ul>
${lessons}
    </ul>

    <div class="related" aria-labelledby="case-calc-heading">
      <h2 id="case-calc-heading">Run the same numbers</h2>
      <ul>
${calculators}
      </ul>
    </div>

    <div class="related" aria-labelledby="case-more-heading">
      <h2 id="case-more-heading">Other case studies</h2>
      <ul>
${others}
      </ul>
    </div>
  </article>

${disclaimer}`;

  const jsonld = ld([
    {
      '@type': 'WebPage',
      name: study.h1,
      url: absolute(`/case-studies/${study.slug}`),
      description: study.description,
      inLanguage: 'en',
      image: absolute('/assets/og-image.png'),
      isPartOf: { '@id': SITE_ID },
      about: { '@id': ORG_ID },
    },
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'Case studies', path: '/case-studies/' },
      { name: study.h1, path: `/case-studies/${study.slug}` },
    ]),
  ]);

  return layout({
    title: study.title,
    description: study.description,
    path: `/case-studies/${study.slug}.html`,
    body,
    active: 'case-studies',
    jsonld,
    ogType: 'article',
    articleMeta: `
`,
  });
}

function caseStudiesIndexPage() {
  const items = CASE_STUDIES.map(
    (study) => `      <li class="article-card">
        <div class="calc-card-top">
          <span class="pill">Case study</span>
        </div>
        <h2><a href="/case-studies/${study.slug}">${esc(study.title)}</a></h2>
        <p>${esc(study.standfirst)}</p>
        <p class="article-meta">Worked scenario &middot; ${study.calculators
      .map((slug) => CONTENT[slug].h1.replace(' calculator', ''))
      .join(', ')}</p>
        <a class="article-card-cta" href="/case-studies/${study.slug}">Read the case study</a>
      </li>`
  ).join('\n');

  const body = `<div class="page-head">
    <p class="eyebrow">Case studies</p>
    <h1>Worked cases, with every number shown</h1>
    <p class="lede">${esc(CASE_STUDY_INTRO.summary)}</p>
  </div>

  <section class="prose">
${CASE_STUDY_INTRO.paragraphs.map((paragraph) => `    <p>${paragraph}</p>`).join('\n')}
  </section>

  <ul class="article-list">
${items}
  </ul>`;

  const jsonld = ld([
    webPageLd('CollectionPage', {
      name: 'Case studies: worked money decisions',
      description: CASE_STUDY_INTRO.description,
      path: '/case-studies/',
    }),
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'Case studies', path: '/case-studies/' },
    ]),
  ]);

  return layout({
    title: CASE_STUDY_INTRO.title,
    description: CASE_STUDY_INTRO.description,
    path: '/case-studies/',
    body,
    active: 'case-studies',
    jsonld,
  });
}

/* ------------------------------------------------------------------ output */

const files = [];

// Cloudflare serves an individual page at /name and redirects /name.html to it
// (html_handling: auto-trailing-slash). Every link, canonical and sitemap entry
// therefore uses the extensionless form, so no internal link takes a redirect.
function prettyUrls(text) {
  const domain = SITE.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text
    .replace(new RegExp(`${domain}/([^"'\\s<>#?]*?)\\.html`, 'g'), `${SITE.url}/$1`)
    .replace(/href="\/([^"#?]*?)\.html"/g, 'href="/$1"');
}

function write(name, contents) {
  const target = join(ROOT, name);
  mkdirSync(join(target, '..'), { recursive: true });
  writeFileSync(target, name.endsWith('.html') || name.endsWith('.xml') ? prettyUrls(contents) : contents);
  files.push(name);
}

write('index.html', homePage());
ORDER.forEach((slug) => write(`${slug}.html`, calculatorPage(slug)));
LANDING.forEach((slug) => write(`${slug}.html`, calculatorPage(slug)));
write('calculators.html', calculatorsIndexPage());
write('about.html', staticPage(ABOUT, '/about.html', 'about'));
write('editorial-policy.html', staticPage(EDITORIAL, '/editorial-policy.html', 'about'));
write('contact.html', staticPage(CONTACT, '/contact.html', 'contact'));
write('privacy.html', staticPage(PRIVACY, '/privacy.html', ''));
write('terms.html', staticPage(TERMS, '/terms.html', ''));
write('404.html', notFoundPage());
write('articles/index.html', articlesIndexPage());
ARTICLES.forEach((article) => write(`articles/${article.slug}.html`, articlePage(article)));
write('case-studies/index.html', caseStudiesIndexPage());
CASE_STUDIES.forEach((study) => write(`case-studies/${study.slug}.html`, caseStudyPage(study)));
REFERENCE_PAGES.forEach((page) => write(`${page.slug}.html`, referencePage(page)));
QUESTION_PAGES.forEach((question) => write(`${question.slug}.html`, questionPage(question)));

const urls = [
  '/',
  ...ORDER.map((slug) => `/${slug}.html`),
  ...LANDING.map((slug) => `/${slug}.html`),
  '/calculators.html',
  '/articles/',
  ...ARTICLES.map((article) => `/articles/${article.slug}.html`),
  '/case-studies/',
  ...CASE_STUDIES.map((study) => `/case-studies/${study.slug}.html`),
  ...REFERENCE_PAGES.map((page) => `/${page.slug}.html`),
  ...QUESTION_PAGES.map((question) => `/${question.slug}.html`),
  '/about.html',
  '/editorial-policy.html',
  '/contact.html',
  '/privacy.html',
  '/terms.html',
];
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (path) => `  <url>
    <loc>${absolute(path)}</loc>
  </url>`
  )
  .join('\n')}
</urlset>
`
);

write(
  'robots.txt',
  `User-agent: *
Allow: /
Disallow: /build/
Disallow: /tests/

Sitemap: ${absolute('/sitemap.xml')}
`
);

const articleProblems = checkArticles();
if (articleProblems.length > 0) {
  console.error('Article problems:');
  articleProblems.forEach((problem) => console.error(`  - ${problem}`));
  process.exitCode = 1;
} else {
  console.log(`Articles: ${ARTICLES.length}, all ${'800-1200'} words, all linked both ways.`);
  ARTICLES.forEach((article) => console.log(`  ${article.slug}: ${article.title.length} char title`));
}

console.log(`Wrote ${files.length} files:`);
files.forEach((name) => console.log(`  ${name}`));
