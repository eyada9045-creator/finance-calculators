/* Reference tables: payment factors at every rate and term a borrower is
   likely to be quoted. Every cell is computed here by the same loan code the
   calculators run, so the tables cannot drift from the tools. */

import { CALCS } from '../assets/calculators.js';
import { fmtMoney } from '../assets/format.js';

const loan = CALCS['loan-payment'];

const payment = (principal, annualRate, years) =>
  loan.compute({ principal, annualRate, years });

const grid = ({ unit, rates, terms, key }) => {
  const rows = rates.map((rate) => {
    const cells = terms.map((years) => `<td>${fmtMoney(payment(unit, rate, years)[key])}</td>`);
    return [`<th scope="row">${rate.toFixed(2)}%</th>`, ...cells];
  });
  return { head: ['Rate', ...terms.map((years) => `${years} yr`)], rows };
};

const rateRange = (from, to, step) => {
  const out = [];
  for (let rate = from; rate <= to + 1e-9; rate += step) out.push(Math.round(rate * 100) / 100);
  return out;
};

export const REFERENCE_PAGES = [
  {
    slug: 'loan-payment-tables',
    h1: 'Loan payment tables: the monthly payment per $1,000 borrowed',
    title: 'Loan Payment Tables: Monthly Cost per $1,000',
    description:
      'Monthly payment and total interest per $1,000 borrowed, at every rate from 3% to 12% and every term from 1 to 7 years, computed by the loan calculator.',
    summary:
      'One grid for every ordinary installment loan: the payment per $1,000 at each rate and term, so a quote can be checked in a few seconds.',
    method: 'every figure computed by this site\u2019s loan payment code',
    updated: '25 December 2026',
    intro: [
      'A payment factor table answers the question a lender quote raises, without typing anything: what does $1,000 borrowed cost a month at this rate and this term? Multiply by the number of thousands and you have the payment on any loan of the same shape.',
      'The table covers rates from 3% to 12% in half-point steps and terms from one to seven years, which is the range that covers car loans, personal loans, home improvement loans and most secured borrowing that is not a mortgage. The mortgage version of the same table is on the <a href="/mortgage-payment-tables">mortgage payment tables</a> page.',
      'Two grids follow. The first is the monthly payment. The second is the total interest over the whole term, which is the number that decides whether a term is worth taking rather than whether the payment fits.',
    ],
    tables: [
      {
        h: 'Monthly payment per $1,000',
        caption: 'Monthly payment per $1,000 borrowed, by annual rate and term',
        ...grid({ unit: 1000, rates: rateRange(3, 12, 0.5), terms: [1, 2, 3, 4, 5, 6, 7], key: 'payment' }),
        note: 'Read the row for the rate you were quoted, then the column for the term. On a $25,000 loan, multiply the cell by 25. A 6.5% loan over five years shows a factor of $19.57, so the payment on $25,000 is $489.15.',
      },
      {
        h: 'Total interest per $1,000',
        caption: 'Total interest paid over the whole term, per $1,000 borrowed',
        ...grid({ unit: 1000, rates: rateRange(3, 12, 0.5), terms: [1, 2, 3, 4, 5, 6, 7], key: 'totalInterest' }),
        note: 'This is the price of the borrowing. Read it down a column to see what a rate costs, and across a row to see what a longer term adds. The figures grow faster across the row than they fall in the payment grid, which is the whole argument against stretching a loan to lower the payment.',
      },
    ],
    how: [
      {
        h: 'How to use a payment factor',
        p: [
          'Divide the amount you are borrowing by 1,000. That is the multiplier. Read the payment for your rate and term from the first table and multiply by it. A $12,000 loan at 8% over three years uses a factor of $31.34, so the payment is $376.04 a month.',
          'The same method works for the interest table: the factor there is the total interest per $1,000, so multiplying gives the interest over the whole term. It is worth doing both, because the payment tells you whether the loan fits and the interest tells you what it costs.',
        ],
      },
      {
        h: 'Why the factor method is exact',
        p: [
          'An installment loan at a fixed rate is linear in the amount borrowed: double the principal and every payment, every interest charge and every balance doubles with it. That is why a single table can cover every loan of a given rate and term, and why the factor method gives the same answer as the calculator to the cent.',
          'It stops being exact when something other than the principal changes: a fee added to the loan, a rate that resets, a first payment that is not a full month, or interest charged daily rather than monthly. For any of those, enter the real numbers in the <a href="/loan-payment">loan payment calculator</a>.',
        ],
      },
      {
        h: 'What the two grids say together',
        p: [
          'A payment factor of $19.57 at 6.5% over five years against $14.85 over seven years looks like a saving of $4.72 a month per $1,000. The interest grid shows the other side of the same trade: $173.97 of interest per $1,000 over five years against $247.35 over seven, so the longer term costs $73.38 more per $1,000. On a $25,000 loan that is $1,834.50, and the payment fell by $118 a month.',
          'That is the comparison a payment factor table makes easy and a monthly payment quote hides. Both grids are computed from the same formula, so the two figures are guaranteed to agree.',
        ],
      },
    ],
    calculators: ['loan-payment', 'loan-comparison', 'early-loan-payoff'],
  },

  {
    slug: 'mortgage-payment-tables',
    h1: 'Mortgage payment tables: the monthly payment per $100,000',
    title: 'Mortgage Payment Tables per $100,000 Borrowed',
    description:
      'Principal and interest per $100,000 borrowed at every rate from 4% to 9% and terms of 10, 15, 20, 25 and 30 years, computed by the mortgage calculator.',
    summary:
      'Principal and interest per $100,000 at the rates and terms mortgages are actually written on, in one grid, with the total interest beside it.',
    method: 'principal and interest only, computed by this site\u2019s mortgage code',
    updated: '25 December 2026',
    intro: [
      'Mortgage quotes are usually given as a rate, a term and a payment, and the payment is the figure people compare. A payment factor table makes the comparison possible without re-entering numbers for each lender, and it makes the cost of the term visible in the same place.',
      'The figures below are principal and interest only. Property tax, home insurance and any mortgage insurance are charged on top and depend on where the property is and how much was borrowed, so they are left out: enter them in the <a href="/mortgage-payment">mortgage payment calculator</a> to see the full monthly figure.',
      'Rates run from 4% to 9% in quarter-point steps, which is wide enough to cover the range a buyer is likely to be offered. Terms are the five that most mortgages are written on.',
    ],
    tables: [
      {
        h: 'Monthly principal and interest per $100,000',
        caption: 'Monthly principal and interest per $100,000 borrowed, by rate and term',
        ...grid({ unit: 100000, rates: rateRange(4, 9, 0.25), terms: [10, 15, 20, 25, 30], key: 'payment' }),
        note: 'For a $350,000 mortgage, multiply by 3.5. At 6.5% over 30 years the factor is $632.07, so the principal and interest is $2,212.24 a month. Read the 15-year and 30-year columns against each other to see what the shorter term costs each month and what the longer one costs in total.',
      },
      {
        h: 'Total interest per $100,000',
        caption: 'Total interest over the whole term, per $100,000 borrowed',
        ...grid({ unit: 100000, rates: rateRange(4, 9, 0.25), terms: [10, 15, 20, 25, 30], key: 'totalInterest' }),
        note: 'The interest on a 30-year mortgage at these rates is close to or above the amount borrowed, which is why the term matters more than the rate difference between two lenders. A quarter of a point on a 30-year loan moves the interest column by thousands per $100,000.',
      },
    ],
    how: [
      {
        h: 'Why the table is per $100,000',
        p: [
          'A mortgage is linear in the amount borrowed, so one grid covers every loan size. Divide the loan amount by 100,000 to get the multiplier and apply it to the cell. A $450,000 loan at 6% over 30 years uses a factor of $599.55, so the payment is $2,697.98.',
          'The multiplier is worth checking rather than estimating: 3.5 times a factor is not the same as the factor for 3.5 times the money when a deposit changes the loan amount, and the difference on a mortgage is tens of dollars a month.',
        ],
      },
      {
        h: 'What is not in these figures',
        p: [
          'Property tax and insurance are collected monthly by most lenders and are not in the grid. Neither is mortgage insurance, which applies when the deposit is small and is charged as a premium rather than a rate. Neither are closing costs, which are paid before the loan starts.',
          'A payment taken from this table is therefore the floor of the monthly cost, not the cost. The full figure, with tax and insurance, comes from the calculator once the property is known.',
        ],
      },
      {
        h: 'Reading a rate step in money',
        p: [
          'Each row is a quarter of a point apart. On a 30-year term the steps are small in payment and large in total, which is why buyers shop on payment and regret it later. On a 15-year term the same quarter point moves the payment more, because the balance is repaid over half as many months.',
          'If a lender offers a lower rate for a fee, the fee belongs in the comparison as well. The <a href="/loan-comparison">loan comparison calculator</a> does that, with the fees on both sides.',
        ],
      },
    ],
    calculators: ['mortgage-payment', 'amortization-schedule', 'loan-comparison'],
  },
];
