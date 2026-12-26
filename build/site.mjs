/* Site-level copy: identity, home page, and the four static pages. */

import { readFileSync } from 'node:fs';

// The live address lives in build/domain.txt and nowhere else in the source.
const DOMAIN = readFileSync(new URL('./domain.txt', import.meta.url), 'utf8').trim().replace(/\/$/, '');

export const SITE = {
  name: 'Finance Calculators',
  url: DOMAIN,
  tagline:
    'Loan, mortgage, savings and investing calculators, each one showing its formula, a worked example and a result that updates as you type.',
  contactEmail: 'qr.generator.contact@gmail.com',
  authorName: 'Finance Calculators',
  authorBio:
    'A finance calculator site built and maintained by the person who writes its calculators, its guides and the tests that check every number against a second calculation.',
  year: 2026,
  updated: '2026-12-25',
  // Search Console verification token. One place to change if it is ever reissued.
  verification: {
    google: 'Ngt52U1uq7Ob7id_no13tJJAy6NHIY1na_IG79wvY_4',
    pinterest: 'aaa4b4bc990c75e47ad98fc6aba19a4a',
  },
  // Google Analytics 4. Empty string turns the tag off everywhere.
  analytics: {
    ga4: 'G-HRQT6H2NS0',
  },
  // Google AdSense. Empty string removes the script from every page.
  adsense: {
    client: 'ca-pub-7977763391059806',
    // One responsive unit, used once per calculator page and once per guide.
    slot: '6131827212',
  },
};

export const HOME = {
  title: 'Free Finance Calculators: Loans, Savings, Investing',
  description:
    'Free finance calculators for loans, mortgages, savings, investing, sales tax and discounts. Each one prints the formula and works an example.',
  h1: 'Free finance calculators that show the formula.',
  lede: 'Loan, mortgage, savings and investing calculators for everyday decisions. Every page shows the formula it uses, a worked example with real numbers, and answers to the questions people actually ask. No accounts, and nothing you type into a calculator leaves your browser.',
  how: [
    'Each calculator runs in your browser and uses the standard formula for the job: the annuity formula for loan payments, the future value of an annuity for savings, the compound growth formula for returns. The formula is printed on the page, so you can check the arithmetic by hand rather than taking a number on trust.',
    'The worked example on each page is generated from the same code that runs the calculator, using the default inputs. Where a convention matters, such as whether the annual rate is divided by 12 or compounded, the page states which one it uses and why.',
  ],
  limits: [
    'These are planning estimates, not financial advice, and not an offer of credit. Real loans carry fees, insurance and payment timing that vary by lender. Real investments do not deliver a steady return. Tax rules differ by country and change over time.',
    'Every result is rounded to the cent for display. The arithmetic behind it is not rounded, so a schedule summed by hand may differ from the headline by a few cents.',
  ],
};

export const ABOUT = {
  ldType: 'AboutPage',
  title: 'About This Site',
  description:
    'What this site is, how the calculators work, how the numbers are checked, and what it deliberately does not do.',
  h1: 'About this site',
  sections: [
    {
      h: 'What this is',
      p: [
        'A set of finance calculators covering borrowing, saving, investing and everyday prices. Each one does a single job, shows the formula it uses, and prints a worked example so the result can be checked rather than believed.',
        'The site exists because most calculator pages hide their arithmetic behind a number and an advertisement. A formula on the page is the difference between a tool and a black box.',
      ],
    },
    {
      h: 'Who runs this site',
      p: [
        'One person builds and maintains this site: the calculators, the guides, and the tests that check every number against a second calculation. The site is published under its own name rather than a personal byline, and the email on the contact page reaches that person directly.',
        'That person is not a licensed financial adviser and the site sells no financial products. It exists to make the arithmetic visible, which is why every page prints its formula and works an example with real numbers instead of asking you to trust a result.',
      ],
    },
    {
      h: 'How the numbers are produced',
      p: [
        'Every calculation runs in your browser in plain JavaScript. Nothing is sent to a server, nothing is stored, and there is no account to create. The maths lives in one file that the pages and the test suite both use, so the numbers on the page and the numbers under test cannot drift apart.',
        'Each calculator is tested against independently worked examples: values solved by a different method, or taken from a published amortization schedule, and compared to the cent. Where a result depends on a convention, the page says which convention applies.',
      ],
    },
    {
      h: 'What it does not do',
      p: [
        'It does not give financial advice, recommend a product, or decide anything for you. It does not account for tax, inflation or fees unless a field asks for them. It does not model variable rates, interest-only periods, or early repayment penalties.',
        'Those omissions are deliberate. A calculator that quietly assumes something you did not ask for is worse than one that tells you what it left out.',
      ],
    },
    {
      h: 'How the site is paid for',
      p: [
        'The calculators are free and there is nothing to buy. The site is run by one person and is meant to be paid for by advertising once Google approves it. No ads are showing yet. When they do, they stay clearly separate from the results: no advertiser can influence a formula, a default value or a result, because the arithmetic is fixed in code and tested against independent calculations.',
        'There is no affiliate link in any calculator, and no product recommendation anywhere on the site. That is a deliberate choice: a calculator that earns a commission from one of its answers is a calculator you have to check twice.',
      ],
    },
    {
      h: 'Corrections',
      p: [
        'If a number looks wrong, the useful thing to send is the inputs, the result you expected, and how you worked it out. Corrections are welcome and get fixed at the source, in the shared maths file, so the calculator and its test change together.',
      ],
    },
  ],
};

export const EDITORIAL = {
  ldType: 'WebPage',
  title: 'Editorial Policy: How These Numbers Are Made',
  description:
    'Who writes this site, how every figure is produced and checked, which sources the guides rest on, how often pages are reviewed, and how to report an error.',
  h1: 'Editorial policy',
  updated: '25 December 2026',
  sections: [
    {
      h: 'Who writes this site',
      p: [
        'One person writes and maintains this site: the calculators, the guides and the tests behind them. It is published under the site name rather than an individual byline, and the contact address reaches the person responsible for the page you are reading.',
        'There is no sponsored content, no paid placement and no guest posts. Nothing on the site is written by an advertiser or on behalf of one, and no advertiser has ever seen a page before it was published.',
      ],
    },
    {
      h: 'How every figure is produced',
      p: [
        'No number on this site is typed by hand. Each calculator runs one function in a single JavaScript file, and the worked example on the page, the tables and the answers in the guides are produced by calling that same function at the moment the page is built. If the arithmetic changes, every page that quotes it changes with it.',
        'That is also why the pages print their formula. The formula on the page is the formula in the code, so a reader can check the arithmetic rather than trusting a result.',
      ],
    },
    {
      h: 'How the numbers are checked',
      p: [
        'Every build runs three independent checks. The first recomputes the calculator maths a second way, by a month-by-month simulation rather than the closed-form formula, and compares the two across thousands of combinations of amount, rate and term. A single disagreement fails the deploy.',
        'The second is a set of unit tests over the calculation functions, including the edge cases: zero rates, zero terms, a payment smaller than the interest, and inputs that have no valid answer at all.',
        'The third walks every generated page and checks its structure, its metadata, its links and its visible text, including that no page prints a broken value or a stray placeholder. Every one of those checks has to pass before a page can be published.',
      ],
    },
    {
      h: 'Where the non-arithmetic claims come from',
      p: [
        'Where a guide makes a claim that is not arithmetic, such as how a lender treats a payment or what a regulator requires, it rests on a published source and links to it at the foot of the page. The sources used are the Consumer Financial Protection Bureau for mortgages, loans, cards and emergency funds, Investor.gov for compounding, the Bank of England for inflation and GOV.UK for VAT.',
        'Every source link is opened and checked when it is added. If a source moves or is withdrawn, the guide is corrected rather than left pointing at a dead reference.',
      ],
    },
    {
      h: 'How often pages are reviewed',
      p: [
        'Every guide carries its publication date, the date it was last updated, and a line saying when its figures were last checked against the calculators. A change to the arithmetic, a corrected source or a rewritten section moves that date.',
        'The calculators themselves are re-verified on every deploy, which happens whenever anything on the site changes. A calculator page cannot drift from its tests, because the deploy fails if it does.',
      ],
    },
    {
      h: 'What this site is not',
      p: [
        'It is not financial advice, and it is not a licensed adviser. It does not recommend a product, a lender or an investment. It does arithmetic on the numbers you give it, states the convention it used, and shows the working.',
        'It also cannot see your circumstances: your income stability, your other debts, your tax position or your country. Those belong in the decision, and the pages say where they matter.',
      ],
    },
    {
      h: 'Reporting an error',
      p: [
        'If a number is wrong, send the calculator name, the exact inputs, the result the page gave and the result you expected with your working, to the address on the contact page. Arithmetic errors are treated as urgent and fixed ahead of anything else.',
        'Corrections are made to the page itself, not in a footnote, and the updated date changes so the correction is visible.',
      ],
    },
  ],
};

export const CONTACT = {
  ldType: 'ContactPage',
  title: 'Contact Finance Calculators',
  description:
    'How to reach the person who runs this site, how to report a wrong result, and what this site cannot help with.',
  h1: 'Contact',
  sections: [
    {
      h: 'Email',
      p: [
        'Write to <a href="mailto:qr.generator.contact@gmail.com">qr.generator.contact@gmail.com</a>. Every message is read by the people who build and maintain the site, usually within a few days.',
        'The address is also the one to use for questions about how a calculator works, corrections to a guide, and permission requests for reusing content.',
      ],
    },
    {
      h: 'Reporting a wrong number',
      p: [
        'Send four things: the name of the calculator, the exact inputs you entered, the result the page gave you, and the result you expected with the working. With those four, a mistake can be reproduced and fixed quickly.',
        'Arithmetic errors are treated as urgent, because a wrong number on a finance page is worse than a missing feature. If a result is wrong, say so plainly and it will be corrected at the source.',
      ],
    },
    {
      h: 'What this site cannot help with',
      p: [
        'No advice on whether to take a particular loan, buy a particular investment, or how to handle a debt problem. Those questions depend on facts about your situation that a calculator cannot see, and in many countries a licensed adviser is the right person to ask.',
        'No account support, because there are no accounts. Nothing you enter into a calculator is sent anywhere, so there is nothing stored that could be recovered or deleted.',
      ],
    },
    {
      h: 'Accessibility and broken pages',
      p: [
        'If a page does not work on your device, or a form cannot be completed with a keyboard or a screen reader, that is a bug worth reporting. Include the browser, the device and what happened, and it will be fixed.',
      ],
    },
  ],
};

export const PRIVACY = {
  ldType: 'WebPage',
  title: 'Privacy Policy: Data, Cookies and Ads',
  description:
    'What this site collects: your calculations stay in your browser, Google Analytics counts page views, and Google AdSense serves the ads you see.',
  h1: 'Privacy policy',
  updated: '19 December 2026',
  sections: [
    {
      h: 'The short version',
      p: [
        'This site does not ask you to create an account, and everything you type into a calculator stays in your browser: no input and no result is ever sent anywhere. There is no sign-up form and no profile of you on this site.',
        'Two things do leave your browser. Google Analytics 4 records which pages are viewed, and Google AdSense serves advertising and sets cookies for it. Where the law requires consent, both wait for your answer on the consent banner before storing anything. Both are described below, with the links to control them.',
      ],
    },
    {
      h: 'Calculations',
      p: [
        'All arithmetic runs locally in your browser using JavaScript files served from this domain. No input you type is transmitted anywhere, and no result is stored. There is no server-side component to send it to, and no database behind the calculators.',
      ],
    },
    {
      h: 'Analytics',
      p: [
        'This site uses Google Analytics 4 to count page views and to see which pages are read, which country a visit comes from, which browser and device were used, and which site referred the visit. The measurement ID is G-HRQT6H2NS0.',
        'Google Analytics sets first-party cookies named _ga and _ga_<container id> to recognise a returning browser. The data is processed by Google on its own systems, and this site never receives your name, your email address or anything you typed into a calculator.',
        'If you would rather not be measured, install the <a href="https://tools.google.com/dlpage/gaoptout" rel="nofollow noopener">Google Analytics opt-out browser add-on</a>, or block cookies for this site in your browser settings. Every calculator works either way.',
      ],
    },
    {
      h: 'Cookies and local storage',
      p: [
        'The site itself sets no cookies. It writes one thing to your browser local storage: the light or dark theme you pick with the toggle in the header, stored under the key theme, so the next page you open stays in the same theme. Nothing you type into a calculator is stored, sent or remembered between visits, and clearing site data in your browser removes the theme choice. The only first-party cookies come from Google Analytics, described above.',
        'Google AdSense sets cookies on your device to serve and measure ads. Those cookies are controlled by Google, not by this site, and you can manage them through the links in the advertising section.',
      ],
    },
    {
      h: 'Advertising',
      p: [
        'This site is set up to show advertising served by Google AdSense. While the site is awaiting approval no ads are displayed. Once they are, third-party vendors, including Google, use cookies to serve ads based on your prior visits to this and other websites.',
        'Google’s use of advertising cookies enables it and its partners to serve ads based on your visits to this site and other sites on the internet. You can opt out of personalised advertising by visiting <a href="https://www.google.com/settings/ads" rel="nofollow noopener">Google Ads Settings</a>, and you can opt out of some third-party vendors’ use of cookies for personalised advertising at <a href="https://www.aboutads.info/choices/" rel="nofollow noopener">aboutads.info</a>.',
        'You can read how Google uses information from sites that use its services at <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow noopener">policies.google.com/technologies/partner-sites</a>.',
        'Consent: a consent banner appears for visitors in regions that require one, such as the European Economic Area, the United Kingdom and Switzerland. It is Google\'s own consent management platform, it asks whether you allow advertising and analytics storage and the purposes behind them, and nothing is stored for those purposes until you answer. In those regions ad and analytics storage is denied by default, so declining costs you nothing: the calculators work either way, because the arithmetic runs locally and depends on nothing external. You can change your mind at any time from the link on the banner, and you can refuse or clear cookies in your browser settings or through the Google Ads Settings link above.',
      ],
    },
    {
      h: 'Third parties',
      p: [
        'The site loads two third-party scripts: Google Analytics from googletagmanager.com and Google AdSense from pagead2.googlesyndication.com. Everything else, including the typeface, is served from this domain. The site is hosted on Cloudflare Pages, which processes standard request data such as your IP address and browser user agent to deliver pages and to defend against abuse; that data is handled under Cloudflare\'s own privacy terms and is not available to this site as a record of who you are.',
      ],
    },
    {
      h: 'Server logs',
      p: [
        'The hosting provider may keep standard access logs, including IP addresses and requested pages, as most web hosts do. Those logs are used for security and reliability, not to build a profile of visitors, and they are outside this site’s control.',
      ],
    },
    {
      h: 'Email',
      p: [
        'If you send an email to the address on the contact page, the message and your address are kept only as long as needed to answer it. Nothing from an email is added to a mailing list, and the address is not shared.',
      ],
    },
    {
      h: 'Children',
      p: [
        'The site is a general-purpose reference tool and is not directed at children. It collects no information from anyone, so it collects none from children either.',
      ],
    },
    {
      h: 'Your choices',
      p: [
        'This site holds no personal data of its own, so there is no account or profile here to access, correct or delete. For analytics and advertising cookies, use the opt-out links above or your browser settings. Blocking cookies does not affect any calculator.',
      ],
    },
    {
      h: 'Changes',
      p: [
        'If this policy changes, the date at the top of the page changes with it. Material changes, such as enabling advertising, will be described here rather than made quietly.',
      ],
    },
  ],
};

export const TERMS = {
  ldType: 'WebPage',
  title: 'Terms of Use and Disclaimer',
  description:
    'The terms for using this site: estimates only, no financial advice, no warranty, and limits on liability.',
  h1: 'Terms of use',
  updated: '10 December 2026',
  sections: [
    {
      h: 'Estimates, not advice',
      p: [
        'The calculators produce estimates for planning. They are not financial, investment, tax or legal advice, and using the site does not create any professional relationship. Decisions about borrowing, saving or investing are yours, and a qualified adviser who knows your circumstances is a better guide than a web page.',
      ],
    },
    {
      h: 'Accuracy',
      p: [
        'The formulas are standard and the arithmetic is tested, but results depend on the inputs you provide and on assumptions stated on each page. Lenders, tax authorities and markets apply rules the site does not model. Verify anything that matters against the source that owns it: your lender\u2019s agreement, your tax authority, your account statement.',
      ],
    },
    {
      h: 'No warranty',
      p: [
        'The site is provided as it is, without warranty of any kind. There is no guarantee that it will be available, uninterrupted, or free of errors.',
      ],
    },
    {
      h: 'Limits on liability',
      p: [
        'To the extent the law allows, the site and the person who runs it are not liable for any loss arising from use of the site or reliance on a result it produced.',
      ],
    },
    {
      h: 'Acceptable use',
      p: [
        'You may use the site for personal or business planning and link to any page. You may not present the calculators as your own product, copy the site wholesale, or use it in a way that breaks the law.',
      ],
    },
    {
      h: 'Changes',
      p: [
        'Calculators, pages and these terms may change. The date at the top of the page shows when the terms last changed.',
      ],
    },
  ],
};

export const NOT_FOUND = {
  title: 'Page Not Found',
  description: 'The page you asked for does not exist. Links to every calculator are on the home page.',
  h1: 'That page does not exist',
  body: 'The address may be mistyped, or the page may have moved. Every calculator is listed on the home page.',
};
