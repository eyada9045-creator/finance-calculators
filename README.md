# Finance Calculators

A static site of twelve finance calculators. Plain HTML, CSS and JavaScript: no
build step is needed to deploy it, no server, no API keys, no framework, no
analytics, no third-party requests.

## What is in here

    index.html                 home page, lists all twelve calculators
    loan-payment.html          each calculator page: the tool, what it answers,
    mortgage-payment.html      the formula, a worked example, FAQs and links
    compound-interest.html
    savings-goal.html
    early-loan-payoff.html
    roi.html
    cagr.html
    discount-calculator.html
    sales-tax-vat.html
    loan-comparison.html
    credit-card-payoff.html
    retirement-savings.html
    about.html  contact.html  privacy.html  terms.html  404.html
    sitemap.xml  robots.txt
    favicon.ico  favicon.svg  apple-touch-icon.png
    assets/
      styles.css             all styling, light and dark tokens
      core.js                the maths: pure functions, no DOM
      format.js              number, money and date formatting
      calcs-loans.js         calculator definitions, part 1
      calcs-investing.js     calculator definitions, part 2
      calcs-money.js         calculator definitions, part 3
      calculators.js         registry that combines the three
      app.js                 wires a page's form to its calculator
      fonts/inter-latin-var.woff2   self-hosted Inter (weights 400-600)
      og-image.png           social preview card
    tests/run-tests.mjs      unit tests, no dependencies
    build/                   generator and page copy (not needed at runtime)

## Before publishing

1. Replace the placeholder domain. Canonical URLs, Open Graph URLs, the
   sitemap and robots.txt all use `https://example.com`:

       grep -rl 'https://example.com' . | xargs sed -i 's|https://example.com|https://your-domain|g'

   Then regenerate nothing: the HTML files already contain the URLs, so the
   replacement above is all that is needed.

2. Replace the placeholder contact address `hello@example.com` in
   `contact.html` and in `build/site.mjs` (so a rebuild keeps it).

3. Deploy the folder as it is. It works on Cloudflare Pages, GitHub Pages,
   Netlify or any static host. `robots.txt` disallows `/build/` and `/tests/`;
   those two folders can be left out of the deployment entirely.

## Regenerating the HTML

The pages are generated so that the worked example on each page is computed by
the same code the browser runs:

    node build/build.mjs

The maths and the page copy live in `assets/` and `build/`; the HTML files are
output. Editing the HTML by hand works, but a rebuild will overwrite it.

## Tests

    node tests/run-tests.mjs

97 assertions: each calculator is checked against an independently worked
value (a published amortization figure, a hand calculation, or a month-by-month
simulation that does not use the formula under test), plus edge cases with zero
rates and zero terms, a rendering sweep for NaN and Infinity, and the colour
contrast of every text pair in both themes.

## Rate conventions

Stated on every page that uses them:

- Loans, mortgages, credit cards, savings and retirement: the annual rate is a
  nominal rate divided by 12 to get the monthly rate.
- Compound interest: the annual rate is nominal and compounds at the frequency
  the visitor selects; monthly deposits use the effective monthly rate that
  follows, `(1 + r/m)^(m/12) - 1`.
- Payments and contributions happen at the end of each month.

## Licence and content

The text is original. Nothing here is financial advice; every calculator page
says so, and the footer repeats it.
