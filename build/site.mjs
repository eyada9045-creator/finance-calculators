/* Site-level copy: identity, home page, and the four static pages. */

export const SITE = {
  name: 'Finance Calculators',
  url: 'https://example.com',
  tagline:
    'Twelve calculators for loans, savings, investing and everyday prices. Each page shows the formula, a worked example and a result that updates as you type.',
  contactEmail: 'hello@example.com',
  year: 2026,
};

export const HOME = {
  title: 'Finance Calculators: Loans, Savings and Investing',
  description:
    'Twelve free finance calculators for loans, mortgages, savings, investing, tax and discounts. Each one shows the formula, a worked example and a live result.',
  h1: 'Finance calculators you can check yourself',
  lede: 'Twelve calculators for loans, mortgages, savings, investing and everyday prices. Every page shows the formula it uses, a worked example with real numbers, and answers to the questions people actually ask. No accounts, no trackers, nothing leaves your browser.',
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
  title: 'About This Site',
  description:
    'What this site is, how the calculators work, how the numbers are checked, and what it deliberately does not do.',
  h1: 'About this site',
  sections: [
    {
      h: 'What this is',
      p: [
        'A set of twelve finance calculators covering borrowing, saving, investing and everyday prices. Each one does a single job, shows the formula it uses, and prints a worked example so the result can be checked rather than believed.',
        'The site exists because most calculator pages hide their arithmetic behind a number and an advertisement. A formula on the page is the difference between a tool and a black box.',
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
      h: 'Corrections',
      p: [
        'If a number looks wrong, the useful thing to send is the inputs, the result you expected, and how you worked it out. Corrections are welcome and get fixed at the source, in the shared maths file, so the calculator and its test change together.',
      ],
    },
  ],
};

export const CONTACT = {
  title: 'Contact',
  description:
    'How to reach the person who runs this site, including how to report a wrong result or a broken page.',
  h1: 'Contact',
  sections: [
    {
      h: 'Email',
      p: [
        'Write to <strong>hello@example.com</strong>. This address is a placeholder that must be replaced with a working inbox before the site is published.',
      ],
    },
    {
      h: 'Reporting a wrong number',
      p: [
        'Send the calculator name, the exact inputs you entered, the result the page gave you, and the result you expected with the working. With those four things a mistake can be reproduced and fixed quickly.',
      ],
    },
    {
      h: 'What is not handled here',
      p: [
        'No advice on whether to take a particular loan, buy a particular investment, or how to handle a debt problem. Those questions depend on facts about your situation that a calculator cannot see, and in many countries a licensed adviser is the right person to ask.',
      ],
    },
  ],
};

export const PRIVACY = {
  title: 'Privacy Policy',
  description:
    'What this site does and does not collect: no analytics, no cookies, no third-party requests, and every calculation runs in your browser.',
  h1: 'Privacy policy',
  updated: '10 December 2026',
  sections: [
    {
      h: 'The short version',
      p: [
        'This site does not collect personal information. There are no accounts, no cookies set by the site, no analytics, and no advertising or tracking scripts. Everything you type into a calculator stays in your browser and is gone when you close the tab.',
      ],
    },
    {
      h: 'Calculations',
      p: [
        'All arithmetic runs locally in your browser using JavaScript files served from this domain. No input you type is transmitted anywhere, and no result is stored. There is no server-side component to send it to.',
      ],
    },
    {
      h: 'Cookies and local storage',
      p: [
        'The site sets no cookies and writes nothing to local storage or session storage. If that changes, this page will say what is stored and why before the change goes live.',
      ],
    },
    {
      h: 'Third parties',
      p: [
        'The site loads no fonts, scripts, images or styles from other domains. The typeface is served from this domain, so visiting a page here does not tell any third party that you did.',
      ],
    },
    {
      h: 'Server logs',
      p: [
        'The hosting provider may keep standard access logs, including IP addresses and requested pages, as most web hosts do. Those logs are used for security and reliability, not to build a profile of visitors, and they are outside this site\u2019s control.',
      ],
    },
    {
      h: 'Email',
      p: [
        'If you send an email to the address on the contact page, the message and your address are kept only as long as needed to answer it. Nothing from an email is added to a mailing list.',
      ],
    },
    {
      h: 'Children',
      p: [
        'The site is a general-purpose reference tool and is not directed at children. It collects no information from anyone, so it collects none from children either.',
      ],
    },
    {
      h: 'Changes',
      p: [
        'If this policy changes, the date at the top of the page changes with it. Material changes will be described here rather than made quietly.',
      ],
    },
  ],
};

export const TERMS = {
  title: 'Terms of Use',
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
