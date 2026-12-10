/* Calculator registry, part 1: borrowing (loan, mortgage, early payoff,
   loan comparison, credit card). Each entry declares its fields, the math, and
   the result markup. Shared helpers live in format.js. */

import {
  creditCardPayoff,
  earlyPayoff,
  loanComparison,
  loanPayment,
  mortgagePayment,
} from './core.js';
import {
  addMonths,
  fmtMoney,
  fmtMoneyWhole,
  fmtNumber,
  fmtPct,
  hero,
  monthsText,
  note,
  rows,
  warning,
} from './format.js';

const RATE = (id, label, def, help) => ({
  id,
  label,
  prefix: '',
  suffix: '%',
  default: def,
  min: 0,
  max: 100,
  step: 0.01,
  example: '6.5',
  maxMessage: 'Enter a rate of 100% or less.',
  help,
});

const TERM = (id, label, def) => ({
  id,
  label,
  prefix: '',
  suffix: 'years',
  default: def,
  min: 1,
  max: 50,
  step: 1,
  example: '5',
  minMessage: 'Enter a term of at least 1 year.',
  maxMessage: 'Enter a term of 50 years or less.',
  help: 'Whole years. The calculator converts this to monthly payments.',
});

const MONEY = (id, label, def, extra = {}) => ({
  id,
  label,
  prefix: '$',
  suffix: '',
  default: def,
  min: 0,
  max: 100000000,
  step: 100,
  example: '20000',
  maxMessage: 'Enter an amount of $100,000,000 or less.',
  ...extra,
});

function scheduleTable(schedule) {
  if (!schedule || schedule.length === 0) return '';
  const body = schedule
    .map(
      (year) =>
        `<tr><td>${year.year}</td><td>${fmtMoney(year.payment)}</td><td>${fmtMoney(
          year.interest
        )}</td><td>${fmtMoney(year.principal)}</td><td>${fmtMoney(year.balance)}</td></tr>`
    )
    .join('');
  return `<details class="schedule">
  <summary>Year-by-year amortization</summary>
  <div class="table-scroll">
    <table>
      <caption class="visually-hidden">Payment schedule by year</caption>
      <thead><tr><th scope="col">Year</th><th scope="col">Paid</th><th scope="col">Interest</th><th scope="col">Principal</th><th scope="col">Balance</th></tr></thead>
      <tbody>${body}</tbody>
    </table>
  </div>
  <p class="table-note">Interest is charged on the balance at the start of each month. The final payment is adjusted so the balance reaches exactly zero.</p>
</details>`;
}

export const loanCalculators = {
  'loan-payment': {
    fields: [
      MONEY('principal', 'Loan amount', 20000, {
        min: 1,
        minMessage: 'Enter a loan amount of at least $1.',
        help: 'The amount you borrow, before any interest.',
      }),
      RATE('annualRate', 'Annual interest rate', 6.5, 'The nominal annual rate your lender quotes.'),
      TERM('years', 'Loan term', 5),
    ],
    compute: (v) => loanPayment(v),
    render: (v, d) =>
      hero('Monthly payment', fmtMoney(d.payment), `${fmtNumber(d.months)} equal monthly payments`) +
      rows([
        ['Total interest', fmtMoney(d.totalInterest)],
        ['Total paid', fmtMoney(d.totalPaid)],
        ['Loan amount', fmtMoney(v.principal)],
        ['Interest as a share of the loan', fmtPct((d.totalInterest / v.principal) * 100, 1)],
      ]) +
      scheduleTable(d.schedule),
  },

  'mortgage-payment': {
    fields: [
      MONEY('principal', 'Loan amount', 300000, {
        min: 1,
        minMessage: 'Enter a loan amount of at least $1.',
        help: 'The amount borrowed, after your down payment.',
      }),
      RATE('annualRate', 'Annual interest rate', 6.5, 'The nominal annual rate on the mortgage.'),
      TERM('years', 'Loan term', 30),
      MONEY('annualTax', 'Property tax per year', 3600, {
        step: 100,
        help: 'Optional. Enter 0 if you pay tax separately or rent.',
      }),
      MONEY('annualInsurance', 'Home insurance per year', 1200, {
        step: 100,
        help: 'Optional. Enter 0 if insurance is not escrowed with the loan.',
      }),
    ],
    compute: (v) => mortgagePayment(v),
    render: (v, d) => {
      const parts = rows([
        ['Principal and interest', fmtMoney(d.monthlyPrincipalAndInterest)],
        ['Property tax', fmtMoney(d.monthlyTax)],
        ['Home insurance', fmtMoney(d.monthlyInsurance)],
        ['Loan amount', fmtMoney(v.principal)],
        ['Total interest over the term', fmtMoney(d.totalInterest)],
        ['Total paid over the term', fmtMoney(d.totalPaid + v.annualTax * v.years + v.annualInsurance * v.years)],
      ]);
      const extra =
        d.monthlyTax + d.monthlyInsurance > 0
          ? note(
              'Tax and insurance are divided by 12 and added to the principal and interest payment. They are not part of the loan balance and do not earn or pay interest.'
            )
          : note('No tax or insurance entered, so the monthly total equals principal and interest.');
      return (
        hero('Total monthly payment', fmtMoney(d.monthlyTotal), `${fmtNumber(d.months)} payments`) +
        parts +
        extra
      );
    },
  },

  'early-loan-payoff': {
    fields: [
      MONEY('principal', 'Loan amount', 20000, {
        min: 1,
        minMessage: 'Enter a loan amount of at least $1.',
        help: 'The remaining balance on the loan today.',
      }),
      RATE('annualRate', 'Annual interest rate', 6.5, 'The nominal annual rate on the loan.'),
      TERM('years', 'Remaining term', 5),
      MONEY('extraMonthly', 'Extra payment each month', 100, {
        step: 25,
        help: 'The amount added to every scheduled payment.',
      }),
    ],
    compute: (v) => earlyPayoff(v),
    render: (v, d) =>
      hero(
        'Interest saved',
        fmtMoney(d.interestSaved),
        d.monthsSaved > 0 ? `${monthsText(d.monthsSaved)} off the loan` : 'No change from the extra payment'
      ) +
      rows([
        ['Months to payoff', `${fmtNumber(d.monthsWithExtra)} instead of ${fmtNumber(d.baseMonths)}`],
        ['New payoff date', addMonths(new Date(), d.monthsWithExtra)],
        ['Payment with the extra amount', fmtMoney(d.paymentWithExtra)],
        ['Interest with extra payments', fmtMoney(d.interestWithExtra)],
        ['Interest without extra payments', fmtMoney(d.baseInterest)],
        ['Total paid with extra payments', fmtMoney(d.totalPaidWithExtra)],
      ]) +
      note(
        'The extra amount goes straight to principal, so it also reduces the interest charged in every later month. No prepayment penalty is assumed.'
      ),
  },

  'loan-comparison': {
    fields: [
      MONEY('principal', 'Loan amount', 25000, {
        min: 1,
        minMessage: 'Enter a loan amount of at least $1.',
        help: 'Both offers are compared on the same amount.',
      }),
      RATE('rateA', 'Offer A: interest rate', 7.5),
      TERM('yearsA', 'Offer A: term', 5),
      MONEY('feesA', 'Offer A: fees', 0, { step: 25, help: 'Origination or closing fees paid up front.' }),
      RATE('rateB', 'Offer B: interest rate', 6.9),
      TERM('yearsB', 'Offer B: term', 5),
      MONEY('feesB', 'Offer B: fees', 500, { step: 25, help: 'Origination or closing fees paid up front.' }),
    ],
    compute: (v) =>
      loanComparison({
        principal: v.principal,
        a: { annualRate: v.rateA, years: v.yearsA, fees: v.feesA },
        b: { annualRate: v.rateB, years: v.yearsB, fees: v.feesB },
      }),
    render: (v, d) => {
      const cheaper = d.a.totalCost <= d.b.totalCost ? 'A' : 'B';
      const table = `<div class="table-scroll compare-table">
  <table>
    <caption class="visually-hidden">Offer A and offer B compared</caption>
    <thead><tr><th scope="col">Cost</th><th scope="col">Offer A</th><th scope="col">Offer B</th></tr></thead>
    <tbody>
      <tr><th scope="row">Monthly payment</th><td>${fmtMoney(d.a.monthlyPayment)}</td><td>${fmtMoney(d.b.monthlyPayment)}</td></tr>
      <tr><th scope="row">Payments</th><td>${fmtNumber(d.a.months)}</td><td>${fmtNumber(d.b.months)}</td></tr>
      <tr><th scope="row">Total interest</th><td>${fmtMoney(d.a.totalInterest)}</td><td>${fmtMoney(d.b.totalInterest)}</td></tr>
      <tr><th scope="row">Fees</th><td>${fmtMoney(d.a.fees)}</td><td>${fmtMoney(d.b.fees)}</td></tr>
      <tr><th scope="row">Total cost</th><td>${fmtMoney(d.a.totalCost)}</td><td>${fmtMoney(d.b.totalCost)}</td></tr>
    </tbody>
  </table>
</div>`;
      return (
        hero(
          `Offer ${cheaper} costs less overall`,
          fmtMoney(d.difference),
          'Difference in total cost, including fees'
        ) +
        table +
        note(
          'Total cost is every payment plus the fees. A lower monthly payment can still cost more overall when the term is longer.'
        )
      );
    },
  },

  'credit-card-payoff': {
    fields: [
      MONEY('balance', 'Card balance', 5000, {
        min: 1,
        minMessage: 'Enter a balance of at least $1.',
        help: 'The current balance you want to clear.',
      }),
      RATE('apr', 'Annual percentage rate (APR)', 22.9, 'The APR on the card, as a percentage.'),
      MONEY('payment', 'Fixed monthly payment', 150, {
        min: 1,
        minMessage: 'Enter a payment of at least $1.',
        help: 'The amount you will pay every month until the balance is zero.',
      }),
      MONEY('higherPayment', 'Higher monthly payment to compare', 250, {
        min: 1,
        minMessage: 'Enter a payment of at least $1.',
        help: 'Used to show what paying more each month saves.',
      }),
    ],
    compute: (v) => creditCardPayoff(v),
    validate: (v) => {
      const errors = {};
      const monthlyInterest = (v.balance * (v.apr / 100)) / 12;
      if (v.payment <= monthlyInterest) {
        errors.payment = `A payment of ${fmtMoney(
          v.payment
        )} does not cover the ${fmtMoney(monthlyInterest)} of interest added each month, so the balance would never fall.`;
      }
      if (v.higherPayment <= v.payment) {
        errors.higherPayment = 'Enter a payment higher than the fixed monthly payment.';
      }
      return errors;
    },
    render: (v, d) =>
      hero('Months to clear the balance', monthsText(d.months), `Paying ${fmtMoney(v.payment)} a month`) +
      rows([
        ['Total interest', fmtMoney(d.interest)],
        ['Total paid', fmtMoney(d.totalPaid)],
        ['Debt-free in', addMonths(new Date(), d.months)],
        [`At ${fmtMoney(v.higherPayment)} a month`, monthsText(d.higherMonths)],
        ['Interest saved by paying more', fmtMoney(d.interestSaved)],
        ['Months saved by paying more', monthsText(d.monthsSaved)],
      ]) +
      note(
        'Interest is charged monthly at one twelfth of the APR on the balance, and no new purchases are added. A card that adds new spending will take longer.'
      ),
  },
};
