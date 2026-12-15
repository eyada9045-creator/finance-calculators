/* Page content, part 4: loan calculators that reuse the loan payment maths
   under a different name and a different search intent. Same fields, same
   tested function, different defaults and different copy. */

import { fmtMoney, fmtNumber, monthsText } from '../assets/format.js';

const LOAN_FORMULA = {
  block: ['M = P × r / (1 − (1 + r)^−n)', 'Total interest = (M × n) − P'],
  variables: [
    ['M', 'the monthly payment'],
    ['P', 'the amount borrowed (the principal)'],
    ['r', 'the monthly interest rate: the annual rate divided by 12'],
    ['n', 'the number of payments: the term in years multiplied by 12'],
  ],
};

export const contentLanding = {
  'amortization-schedule': {
    calc: 'loan-payment',
    monthly: true,
    h1: 'Amortization schedule calculator',
    title: 'Amortization Schedule Calculator: Payment by Month',
    description:
      'See an amortization schedule month by month: interest, principal and the balance left, plus the payment and total interest for any loan.',
    summary:
      'The full payment schedule month by month: interest, principal and the balance left after every payment.',
    defaults: { principal: 200000, annualRate: 6.5, years: 15 },
    answers: [
      'An amortization schedule is the list of every payment on a fixed-rate loan, showing how much of each payment is interest, how much reduces the balance, and what is left to repay. Interest is charged on the balance at the start of each month, and the balance is at its largest at the start, so the first payments are almost all interest and the last ones are almost all principal.',
      'The table on this page is the complete schedule for the worked example, printed month by month. The calculator above recomputes the payment, the total interest and the total repaid for any amount, rate and term, using the same formula the schedule is built from.',
    ],
    formula: {
      ...LOAN_FORMULA,
      block: [
        'M = P × r / (1 − (1 + r)^−n)',
        'Balance after k payments = P × (1 + r)^k − M × ((1 + r)^k − 1) / r',
      ],
      explain: [
        'Each row of the schedule is that balance formula evaluated once. Interest for the month is the balance at the start of it multiplied by r; whatever is left of the payment reduces the principal.',
        'The convention here: payments at the end of each month, a nominal annual rate divided by 12, and nothing else added to the loan. The final payment is adjusted by a few cents so the balance lands exactly on zero.',
      ],
    },
    example: {
      inputs: { principal: 200000, annualRate: 6.5, years: 15 },
      text: (v, d) =>
        `A $200,000 loan at 6.5% over 15 years costs ${fmtMoney(
          d.payment
        )} a month. Over ${monthsText(d.months)} you repay ${fmtMoney(
          d.totalPaid
        )}, of which ${fmtMoney(d.totalInterest)} is interest. The first payment carries ${fmtMoney(
          v.principal * d.monthlyRate
        )} of interest, which leaves ${fmtMoney(
          d.payment - v.principal * d.monthlyRate
        )} to reduce the balance. That is why the early rows of the schedule move the balance so slowly.`,
    },
    faq: [
      {
        q: 'Why is almost all of my early payment interest?',
        a: 'Because interest is charged on the balance, and the balance is at its highest in the first month. On $200,000 at 6.5% the first payment is $1,083.33 of interest and the rest is principal. Nothing is front-loaded as a fee: it is the arithmetic of charging interest on a balance that starts large and shrinks slowly.',
      },
      {
        q: 'Does the schedule change if I pay extra?',
        a: 'Yes. This schedule assumes the fixed payment and nothing more. Extra money paid against the principal shortens the loan and cuts the interest, and the schedule is rebuilt over the shorter term. The early payoff calculator shows the months and interest saved by adding a fixed amount each month.',
      },
      {
        q: 'Why does my lender schedule differ by a few cents?',
        a: 'Rounding. Lenders round the payment to the cent, and some round the monthly interest before subtracting it, so a schedule built from the unrounded payment drifts by cents across the term. A payment date that is not exactly one month after the last one moves the numbers slightly too.',
      },
      {
        q: 'What is a fully amortizing loan?',
        a: 'A loan where the fixed payments clear the balance exactly by the last scheduled payment, with nothing left over as a balloon. Every loan this page models is fully amortizing. Interest-only loans and loans with a balloon payment are not, and their schedules look very different.',
      },
    ],
    related: ['loan-payment', 'mortgage-payment', 'early-loan-payoff'],
  },

  'car-loan-calculator': {
    calc: 'loan-payment',
    h1: 'Car loan calculator',
    title: 'Car Loan Calculator: Monthly Payment and Total Interest',
    description:
      'Work out the monthly payment on a car loan, the total interest and the total cost, and see what a longer term adds to the bill.',
    summary: 'Monthly payment, total interest and total cost on a fixed-rate car loan.',
    defaults: { principal: 25000, annualRate: 7.5, years: 5 },
    answers: [
      'A car loan is a fixed-rate installment loan, so the payment comes from the same annuity formula a mortgage uses, spread over a much shorter term. What is different about a car is the amount you finance: the price, minus any down payment, minus the trade-in value, plus sales tax and dealer fees where those are financed rather than paid up front.',
      'Enter the amount you actually borrow, not the sticker price. A $25,000 car with $3,000 down and a $4,000 trade-in is an $18,000 loan before tax and fees. Financing more than the car is worth is how people end up owing more than the vehicle is worth, and on a loan this short there is little time for the balance to catch up.',
    ],
    formula: {
      ...LOAN_FORMULA,
      explain: [
        'The convention here: equal monthly payments at the end of each month, a nominal annual rate divided by 12, and nothing added to the loan.',
        'Car loans are usually advertised with an APR rather than a nominal rate, and the APR folds fees into the rate. Entering an APR gives a payment slightly above the one the lender quotes, because the fees it includes are not part of the balance in this model.',
      ],
    },
    example: {
      inputs: { principal: 25000, annualRate: 7.5, years: 5 },
      text: (v, d) =>
        `A $25,000 car loan at 7.5% over 5 years costs ${fmtMoney(
          d.payment
        )} a month. You repay ${fmtMoney(d.totalPaid)} in total, of which ${fmtMoney(
          d.totalInterest
        )} is interest, or ${fmtNumber(
          (d.totalInterest / v.principal) * 100,
          1
        )}% of the amount borrowed. Change the term to 7 years in the calculator and the payment falls while the total interest rises: that trade is the whole decision.`,
    },
    faq: [
      {
        q: 'Should I put money down on a car?',
        a: 'A down payment reduces the amount borrowed, so it reduces the payment and the interest with it. It also keeps the loan below the value of the car, which matters because a new car loses value fastest in its first two years. If the loan is larger than the car is worth, selling it does not clear the debt.',
      },
      {
        q: 'Is a longer car loan cheaper?',
        a: 'Cheaper per month, more expensive overall. The payment falls because it is spread over more months, and the total interest rises because the balance stays outstanding longer. Compare the total paid line across two terms rather than the monthly figure.',
      },
      {
        q: 'Does this include sales tax and dealer fees?',
        a: 'No. The calculator models principal and interest only. If tax and fees are financed, add them to the amount you enter; if you pay them up front, leave them out. Documentation fees, GAP insurance and extended warranties sit outside the model as well.',
      },
      {
        q: 'What if I trade in my old car?',
        a: 'Treat the trade-in value like a down payment and subtract it from the price before you enter the loan amount. If the dealer also pays off a loan on the old car, only the equity counts: the trade-in value minus whatever is still owed on it.',
      },
    ],
    related: ['loan-payment', 'loan-comparison', 'early-loan-payoff'],
  },

  'boat-loan-calculator': {
    calc: 'loan-payment',
    h1: 'Boat loan calculator',
    title: 'Boat Loan Calculator: Monthly Payment and Interest',
    description:
      'Estimate the monthly payment on a boat loan, the interest over the term, and what a longer term does to the total cost.',
    summary: 'Monthly payment, total interest and total cost on a fixed-rate boat loan.',
    defaults: { principal: 40000, annualRate: 8.5, years: 10 },
    answers: [
      'A boat loan is a secured installment loan: the boat is the collateral, and the payment comes from the same annuity formula as any other fixed-rate loan. The amount you borrow is the purchase price minus your down payment, plus sales tax and registration where those are financed rather than paid separately.',
      'Term length is the number that moves a boat loan most, because boats lose value steadily while the balance falls slowly at first. A term that runs well past the point where the boat is worth less than the balance leaves you owing more than the boat would sell for, which is a hard position to leave.',
    ],
    formula: {
      ...LOAN_FORMULA,
      explain: [
        'The convention here: equal monthly payments at the end of each month, a nominal annual rate divided by 12, and no fees added to the balance.',
        'A lender quotes an APR that includes fees, so a payment calculated from the APR comes out slightly higher than one calculated from the nominal rate. If the only number you have is the APR, treat the result here as a cautious estimate.',
      ],
    },
    example: {
      inputs: { principal: 40000, annualRate: 8.5, years: 10 },
      text: (v, d) =>
        `A $40,000 boat loan at 8.5% over 10 years costs ${fmtMoney(
          d.payment
        )} a month. Over ${monthsText(d.months)} you repay ${fmtMoney(
          d.totalPaid
        )}, of which ${fmtMoney(d.totalInterest)} is interest, or ${fmtNumber(
          (d.totalInterest / v.principal) * 100,
          1
        )}% of the amount borrowed on top of it.`,
    },
    faq: [
      {
        q: 'How long can a boat loan run?',
        a: 'It depends on the lender and the boat: longer terms are usual on larger and newer boats, shorter ones on small boats and older hulls. The calculator accepts any term from 1 to 50 years, so you can price a short term against a long one on the same balance.',
      },
      {
        q: 'Is a down payment required?',
        a: 'Often, and this calculator does not model one. Subtract your down payment from the price before you enter the amount, or leave the full price in to see what financing all of it would cost.',
      },
      {
        q: 'What does a longer term do to the total cost?',
        a: 'It lowers the payment and raises the interest. Change the term in the calculator above and watch the two numbers move in opposite directions. The monthly figure is the one that gets quoted; the total interest is the one that decides whether the term is worth it.',
      },
      {
        q: 'Does this include insurance, mooring or maintenance?',
        a: 'No. The calculator covers principal and interest only. Insurance, mooring, storage and maintenance are running costs that never appear in a loan payment, and for many owners they add up to more than the loan itself.',
      },
    ],
    related: ['loan-payment', 'rv-loan-calculator', 'loan-comparison'],
  },

  'rv-loan-calculator': {
    calc: 'loan-payment',
    h1: 'RV loan calculator',
    title: 'RV Loan Calculator: Monthly Payment on a Motorhome',
    description:
      'Work out the monthly payment on an RV or motorhome loan, the total interest and the total cost over the whole term.',
    summary: 'Monthly payment, total interest and total cost on a fixed-rate RV loan.',
    defaults: { principal: 90000, annualRate: 8.5, years: 15 },
    answers: [
      'An RV loan is a secured installment loan, and the payment uses the same formula as a car loan or a mortgage. What makes it different is the size of the balance and the length of the term: an RV can cost as much as a house and be financed over a decade or more, so the interest over the life of the loan is a large number rather than a rounding error.',
      'Enter what you borrow, not the sticker price. Down payment, trade-in of an old RV, sales tax and dealer preparation all sit outside this model: subtract whatever you pay up front, and add whatever ends up financed.',
    ],
    formula: {
      ...LOAN_FORMULA,
      explain: [
        'The convention here: equal monthly payments at the end of each month, a nominal annual rate divided by 12, and nothing else added to the loan.',
        'RV lenders usually quote an APR that includes fees, so a payment from the APR is slightly higher than one from the nominal rate. The difference is a guide to what the fees cost, not a mistake in either number.',
      ],
    },
    example: {
      inputs: { principal: 90000, annualRate: 8.5, years: 15 },
      text: (v, d) =>
        `A $90,000 RV loan at 8.5% over 15 years costs ${fmtMoney(
          d.payment
        )} a month. Over ${monthsText(d.months)} you repay ${fmtMoney(
          d.totalPaid
        )}, of which ${fmtMoney(d.totalInterest)} is interest. That is ${fmtNumber(
          (d.totalInterest / v.principal) * 100,
          1
        )}% of the amount borrowed, and it is the number a monthly payment hides.`,
    },
    faq: [
      {
        q: 'How long can an RV loan be?',
        a: 'Longer than a car loan and shorter than most mortgages. Because the balance is large, a long term is common and the payment looks comfortable; the calculator accepts any term up to 50 years so you can see what that length costs in interest.',
      },
      {
        q: 'Is a used RV financed the same way?',
        a: 'The arithmetic is the same. In practice the term is usually shorter and the rate usually higher, because an older vehicle is harder to value and loses value faster. Enter the term and rate you are offered and the calculator gives the payment for that pair.',
      },
      {
        q: 'Should I compare the payment or the total?',
        a: 'The total. A longer term always wins on payment, which is why it is the number that gets quoted. The total paid line is the honest comparison between two offers on the same RV.',
      },
      {
        q: 'Does this include storage, insurance or fuel?',
        a: 'No. Those are running costs outside the loan. They matter for whether the RV is affordable, but they are not part of the payment and this calculator does not model them.',
      },
    ],
    related: ['boat-loan-calculator', 'loan-payment', 'loan-comparison'],
  },

  'motorcycle-loan-calculator': {
    calc: 'loan-payment',
    h1: 'Motorcycle loan calculator',
    title: 'Motorcycle Loan Calculator: Monthly Payment',
    description:
      'Estimate the monthly payment on a motorcycle loan, plus the total interest and the total cost over a short term.',
    summary: 'Monthly payment, total interest and total cost on a fixed-rate motorcycle loan.',
    defaults: { principal: 12000, annualRate: 8, years: 4 },
    answers: [
      'A motorcycle loan is a small, short installment loan, and the payment comes from the same formula as any other fixed-rate loan. The balances are smaller than a car loan, so the interest in dollars is smaller too, but the rate still decides how much of the payment is interest rather than principal.',
      'Enter the amount you borrow after any down payment. Dealer fees, sales tax, registration, insurance and gear are outside the model, and on a purchase this size they are a meaningful share of what you actually spend.',
    ],
    formula: {
      ...LOAN_FORMULA,
      explain: [
        'The convention here: equal monthly payments at the end of each month, a nominal annual rate divided by 12, and nothing else added to the loan.',
        'Short loans are quoted with an APR that includes fees, and on a small balance those fees move the APR further than they would on a mortgage. A payment calculated from the APR is the cautious version of the two.',
      ],
    },
    example: {
      inputs: { principal: 12000, annualRate: 8, years: 4 },
      text: (v, d) =>
        `A $12,000 motorcycle loan at 8% over 4 years costs ${fmtMoney(
          d.payment
        )} a month. Over ${monthsText(d.months)} you repay ${fmtMoney(
          d.totalPaid
        )}, of which ${fmtMoney(d.totalInterest)} is interest, or ${fmtNumber(
          (d.totalInterest / v.principal) * 100,
          1
        )}% of the amount borrowed.`,
    },
    faq: [
      {
        q: 'What term should I pick for a motorcycle loan?',
        a: 'Short enough that the loan is repaid before the bike is worth much less than the balance. Two to five years covers most of the range; the calculator accepts any term, so price a shorter one against a longer one and compare the total paid.',
      },
      {
        q: 'Is a motorcycle loan different from a car loan?',
        a: 'The arithmetic is identical. What differs is the size of the balance, the shorter term and how quickly the vehicle loses value, which is why the interest in dollars is smaller and the risk of owing more than the bike is worth arrives sooner.',
      },
      {
        q: 'Does this include insurance or gear?',
        a: 'No. The calculator covers principal and interest only. Insurance, a helmet and riding gear are real costs of buying a bike, but they are not part of the loan and do not appear in the payment.',
      },
      {
        q: 'What happens if I pay it off early?',
        a: 'You pay less interest, because interest is charged on the balance and the balance disappears sooner. This page does not model early payoff; the early payoff calculator shows the months and interest saved by adding a fixed extra amount each month.',
      },
    ],
    related: ['loan-payment', 'car-loan-calculator', 'early-loan-payoff'],
  },
};
