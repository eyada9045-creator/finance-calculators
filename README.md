# Finance Calculators

A static site with twelve finance calculators and twenty guides. No framework, no build step
needed to deploy, no server, no database, no accounts. Every calculation runs in
the browser.

Live address: https://finlycalc.pages.dev

## What is here

**Calculators** (each page: the calculator, an explanation, the formula written out, a worked
example, four FAQs, and links to related calculators)

1. Loan payment: `/loan-payment.html`
2. Mortgage payment, including tax and insurance: `/mortgage-payment.html`
3. Compound interest: `/compound-interest.html`
4. Savings goal: `/savings-goal.html`
5. Early loan payoff: `/early-loan-payoff.html`
6. Return on investment: `/roi.html`
7. Compound annual growth rate: `/cagr.html`
8. Discount: `/discount-calculator.html`
9. Sales tax and VAT: `/sales-tax-vat.html`
10. Loan comparison: `/loan-comparison.html`
11. Credit card payoff: `/credit-card-payoff.html`
12. Retirement projection: `/retirement-savings.html`

**Loan calculators by type**: five more pages that reuse the loan payment maths
under a query of their own, each with its own copy, defaults and worked example:
amortization schedule (`/amortization-schedule.html`, with the full month-by-month
table), car (`/car-loan-calculator.html`), boat (`/boat-loan-calculator.html`),
RV (`/rv-loan-calculator.html`) and motorcycle (`/motorcycle-loan-calculator.html`).
They are listed in `build/content-d.mjs` and borrow `loan-payment` through the
`calc:` key, so no maths is duplicated.

**Guides**: twenty articles of 800 to 1,200 words under `/articles/`, each linking to the
calculators it explains, and each linked from them.

**Static pages**: `/about.html`, `/contact.html`, `/privacy.html`, `/terms.html`, `/404.html`.

## URLs

Cloudflare serves an individual page at `/loan-payment` and redirects `/loan-payment.html` to it
(`html_handling: auto-trailing-slash`). Every internal link, canonical tag, `og:url` and sitemap
entry therefore uses the extensionless form, so nothing on the site takes a redirect. The files on
disk keep their `.html` names.

## The domain lives in one place

`build/domain.txt` holds the live address. It is the only source. To point the site at a real
domain, either run:

```sh
./set-domain.sh https://yourdomain.com
```

or edit `build/domain.txt` and run `node build/build.mjs`.

Either way the absolute URL is rewritten in exactly these files: every `.html` page (canonical
link, `og:url`, `og:image`, and the article structured data), `sitemap.xml`, `robots.txt` and
this README. Nothing else in the repository contains the address, and no other file needs to
change. After swapping, run `node tests/smoke.mjs` to confirm every canonical and sitemap entry
matches.

## Contact address

`qr.generator.contact@gmail.com` appears in `build/site.mjs` (`SITE.contactEmail`), on the
contact page, in the privacy policy and in the terms. It is the only email address on the site.

## Working on it

Content is generated from JavaScript modules so that the prose, the worked examples and the
tests all use the same numbers:

```
build/site.mjs        identity, home page, about, contact, privacy, terms
build/content-a.mjs   calculators 1 to 4
build/content-d.mjs   loan calculators by type (borrow loan-payment)
build/content-b.mjs   calculators 5 to 8
build/content-c.mjs   calculators 9 to 12
build/articles-a.mjs  guides 1 to 4
build/articles-b.mjs  guides 5 to 8
build/articles-c.mjs  guides 9 to 11
build/articles-d.mjs  guides 12 to 14
build/articles-e.mjs  guides 15 to 20
build/articles.mjs    guide index, word counts, cross-link checks
build/build.mjs       writes every HTML page, sitemap.xml and robots.txt
build/make-assets.py  regenerates the favicons and the social preview image
```

The generated HTML is committed, so the site can be served straight from the repository.

```sh
node build/build.mjs      # regenerate all pages from the modules
node tests/run-tests.mjs  # 97 unit tests for the twelve calculators
node tests/smoke.mjs      # structure, metadata, links, article length, no placeholders
```

To look at it locally, run `npm run dev`, which starts `wrangler dev` and serves `dist/` with the
same routing rules as production, so `/loan-payment` and `/articles/` both work the way they do
live. A plain static file server will not: the pages link to extensionless URLs, which Cloudflare
resolves to the matching `.html` file.

## Deploying

The site is a static-assets-only Cloudflare Worker. `wrangler.jsonc` points the Worker at `dist/`
and `npm run build` fills it, so nothing but the pages, their assets and the crawler files is ever
published:

```sh
npm run check      # 97 unit tests, rebuild, package into dist/, 5139 page checks
npx wrangler deploy
```

`dist/` holds 57 files: the 39 pages, `assets/`, `sitemap.xml`, `robots.txt` and the icons. Tests,
build scripts, `README.md` and the rest of the repository stay out of it.

On Cloudflare's Workers "From Git repository" flow the values are: project name
`calc`, build command `npm run check`, deploy command `npx wrangler deploy`,
preview command `npx wrangler versions upload`. 404s are served from `dist/404.html`
(`not_found_handling: 404-page`), and `/articles/` resolves to `articles/index.html`
(`html_handling: auto-trailing-slash`).

## The automated check

`npm run check` is the whole check, and it needs no browser and no dependencies beyond `wrangler`
for deploying:

```sh
node tests/run-tests.mjs   # 97 unit tests for the twelve calculators
node build/build.mjs       # regenerate every page from the modules
node scripts/package.mjs   # copy the deployable files into dist/
node tests/smoke.mjs       # 5139 page checks over all 39 pages
```

The smoke test covers metadata lengths, canonical and social tags, every internal link, one `h1`
per page, the formula, worked example, FAQ and related sections on each calculator, a label for
every input, article word counts, banned words, placeholders, trackers, and whether `sitemap.xml`
and `robots.txt` match the files that exist. Because it runs as the build command, a broken
calculator, a broken link or a bad article length stops the deploy instead of going live.

## Notes on the numbers

Every calculator states its assumptions on the page, including how the annual rate is converted
to a monthly rate and whether payments are assumed at the start or end of the period. Results
are estimates, not financial advice, and each page says so.

The only third-party script is Google Analytics 4 (`G-HRQT6H2NS0`, set in `build/site.mjs`), which
counts page views and sets its own cookies. Nothing you type into a calculator leaves the browser. There is no console
output in the shipped JavaScript. The privacy policy covers advertising cookies for the case
where Google AdSense is enabled.
