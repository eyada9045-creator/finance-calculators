/* Page content, part 1: loan payment, mortgage, compound interest, savings goal.
   Numbers in the worked examples are filled in by build.mjs from the same code
   the browser runs, so the text can never drift from the calculator. */

import { fmtMoney, fmtNumber, fmtPct, monthsText } from '../assets/format.js';

export const contentLoans = {
  'loan-payment': {
    h1: 'Loan payment calculator',
    title: 'Loan Payment Calculator: Monthly Payment and Interest',
    description:
      'Work out the monthly payment on a fixed-rate loan, plus total interest and total repaid. Enter the amount, rate and term to see the full amortization.',
    summary: 'Monthly payment, total interest and total repaid on a fixed-rate loan.',
    related: ['mortgage-payment', 'early-loan-payoff', 'loan-comparison'],
    alsoSee: {
      title: 'Loans by type',
      slugs: [
        'amortization-schedule',
        'car-loan-calculator',
        'boat-loan-calculator',
        'rv-loan-calculator',
        'motorcycle-loan-calculator',
      ],
    },
    answers: [
      'This calculator answers one question in three parts: what you pay each month, what the loan costs in interest over its life, and what you hand over in total. Lenders advertise a rate, and a rate on its own says very little about cost. A five-year loan at 6.5% and a seven-year loan at 5.8% can look close on paper and differ by several hundred dollars in interest.',
      'It applies to any fixed-rate loan repaid in equal monthly installments: car loans, personal loans, student loans, a loan from a family member with a written rate. If you are buying a home and want property tax and insurance folded into the monthly figure, use the mortgage calculator instead.',
    ],
    formula: {
      block: ['M = P × r / (1 − (1 + r)^−n)', 'Total interest = (M × n) − P'],
      variables: [
        ['M', 'the monthly payment'],
        ['P', 'the amount borrowed (the principal)'],
        ['r', 'the monthly interest rate: the annual rate divided by 12'],
        ['n', 'the number of payments: the term in years multiplied by 12'],
      ],
      explain: [
        'The payment is the fixed amount that makes the present value of every future payment equal the amount borrowed. That is the standard annuity formula, and it is the same one lenders use for fixed-rate installment loans.',
        'The convention here: payments are made at the end of each month, the rate is a nominal annual rate divided by 12, and nothing else is added to the loan. Interest is charged on the balance at the start of each month, which is why the early payments are mostly interest and the later ones mostly principal.',
      ],
    },
    example: {
      inputs: { principal: 20000, annualRate: 6.5, years: 5 },
      text: (v, d) =>
        `A $20,000 loan at 6.5% over 5 years has a monthly payment of <strong>${fmtMoney(
          d.payment
        )}</strong>. Over ${fmtNumber(d.months)} payments you repay ${fmtMoney(
          d.totalPaid
        )}, of which ${fmtMoney(d.totalInterest)} is interest. That is ${fmtPct(
          (d.totalInterest / v.principal) * 100,
          1
        )} of the amount borrowed, paid on top of it.`,
    },
    faq: [
      {
        q: 'Does a longer term lower the monthly payment?',
        a: 'Yes, and it raises the total interest. Stretching the same $20,000 at 6.5% from 5 years to 7 years drops the payment by roughly $20 a month and adds around $700 of interest over the life of the loan. The payment falls because each one carries less principal; the interest grows because the balance sits there for longer.',
      },
      {
        q: 'Should I enter the interest rate or the APR?',
        a: 'Enter the interest rate charged on the balance, not the APR. An APR folds fees into the rate, so a payment calculated from an APR comes out slightly higher than the one your lender quotes. If the only number you have is an APR, the payment here will be a cautious estimate rather than an exact match.',
      },
      {
        q: 'Why is my lender quoting a slightly different payment?',
        a: 'Small differences come from rounding, from a payment date that is not exactly one month after the loan starts, and from anything else bundled into the payment, such as insurance or a fee. The formula here is the standard one; a difference of a dollar or two is normal.',
      },
      {
        q: 'What happens if I pay extra?',
        a: 'Extra money paid against principal shortens the loan and cuts the interest. This page does not model it: use the early payoff calculator to see the months and interest saved by adding a fixed amount each month.',
      },
    ],
  },

  'mortgage-payment': {
    h1: 'Mortgage payment calculator',
    title: 'Mortgage Payment Calculator: Principal, Interest, Tax',
    description:
      'Estimate a monthly mortgage payment with principal, interest, property tax and home insurance broken out. See total interest over the term.',
    summary: 'Principal and interest, plus property tax and insurance, broken out monthly.',
    related: ['loan-payment', 'early-loan-payoff', 'loan-comparison', 'savings-goal'],
    answers: [
      'A mortgage payment is usually four things added together: principal, interest, property tax and home insurance. This calculator shows the whole figure and then breaks it apart, so you can see how much of the payment actually reduces what you owe.',
      'It handles the loan itself and the two costs most often paid through an escrow account. It does not include mortgage insurance, homeowners association dues, or maintenance, all of which belong in a household budget but are not part of the loan.',
    ],
    formula: {
      block: [
        'P&I = P × r / (1 − (1 + r)^−n)',
        'Monthly total = P&I + (annual tax ÷ 12) + (annual insurance ÷ 12)',
      ],
      variables: [
        ['P&I', 'principal and interest, the part that services the loan'],
        ['P', 'the amount borrowed, after the down payment'],
        ['r', 'the annual rate divided by 12'],
        ['n', 'the term in months'],
      ],
      explain: [
        'Principal and interest use the same annuity formula as any fixed-rate loan. Tax and insurance are simple divisions: the yearly bill split into twelve equal parts.',
        'Tax and insurance are not part of the loan balance. They do not earn interest and paying them early does not reduce the principal. If your lender collects them in escrow, the monthly figure is an estimate that is adjusted when the actual bills arrive.',
      ],
    },
    example: {
      inputs: { principal: 300000, annualRate: 6.5, years: 30, annualTax: 3600, annualInsurance: 1200 },
      text: (v, d) =>
        `A $300,000 mortgage at 6.5% over 30 years costs ${fmtMoney(
          d.monthlyPrincipalAndInterest
        )} a month in principal and interest. Add $300 of property tax and $100 of insurance and the monthly total is <strong>${fmtMoney(
          d.monthlyTotal
        )}</strong>. Over the full term you pay ${fmtMoney(d.totalInterest)} in interest, more than the amount borrowed.`,
    },
    faq: [
      {
        q: 'Is a 15-year mortgage worth the higher payment?',
        a: 'It depends on what the lower rate buys you against the higher payment. A 15-year loan usually carries a lower rate and always has half as many payments, so total interest falls sharply. The cost is a payment roughly 40% higher than the 30-year version of the same loan. Run both terms here and compare the total interest line.',
      },
      {
        q: 'What is an escrow account?',
        a: 'An escrow account is where a lender holds the portion of your payment that covers tax and insurance, then pays those bills when they come due. It smooths two large annual bills into twelve monthly amounts. The money is still yours; it is not a fee.',
      },
      {
        q: 'Why does the calculator ignore mortgage insurance and HOA dues?',
        a: 'Because neither is part of the loan and both vary by lender and location. Mortgage insurance is typically required with a small down payment and drops off once you have enough equity. Association dues depend on the property. Add them to the monthly total yourself if they apply to you.',
      },
      {
        q: 'Does a bigger down payment change the payment?',
        a: 'Yes, by reducing the amount borrowed. Enter the loan amount after the down payment, not the purchase price. A 20% down payment on a $375,000 house means a $300,000 loan, which is the figure this page expects.',
      },
    ],
  },

  'compound-interest': {
    h1: 'Compound interest calculator',
    title: 'Compound Interest Calculator: Daily or Monthly',
    description:
      'See how a starting balance and monthly deposits grow with compound interest, from daily to annual compounding, and split contributions from interest.',
    summary: 'Growth of a lump sum plus monthly deposits, at any compounding frequency.',
    related: ['savings-goal', 'cagr', 'retirement-savings'],
    answers: [
      'Compounding means interest earns interest. The balance grows, the next interest payment is calculated on the larger balance, and the gap between what you put in and what you end up with widens every period. This calculator shows that gap: the contributions you made and the interest earned on top of them.',
      'It handles a starting balance plus a fixed monthly deposit, at the compounding frequency you choose. That covers a savings account, a certificate of deposit, or a simple model of an investment account with a steady return.',
    ],
    formula: {
      block: [
        'i = (1 + rate ÷ m)^(m ÷ 12) − 1',
        'FV = P × (1 + i)^n + C × ((1 + i)^n − 1) ÷ i',
      ],
      variables: [
        ['FV', 'the balance at the end'],
        ['P', 'the starting amount'],
        ['C', 'the monthly contribution'],
        ['rate', 'the nominal annual rate, as a decimal'],
        ['m', 'compounding periods per year: 12 monthly, 4 quarterly, 1 annually, 365 daily'],
        ['i', 'the effective monthly rate'],
        ['n', 'the number of months'],
      ],
      explain: [
        'The first term grows the starting balance. The second term is the future value of a series of equal monthly deposits, the same annuity formula used for loan payments, running in the other direction.',
        'The convention: the annual rate is nominal and compounds m times a year, so a 7% rate compounded monthly is 0.5833% a month. Deposits go in at the end of each month, which is why the last deposit earns no interest in the final month. When i is zero the second term divides by zero, so the calculator falls back to adding the deposits directly.',
      ],
    },
    example: {
      inputs: { initial: 10000, monthlyContribution: 500, annualRate: 7, years: 10, periodsPerYear: 12 },
      text: (v, d) =>
        `Start with $10,000 and add $500 a month at 7% compounded monthly for 10 years. You contribute ${fmtMoney(
          d.contributions
        )} in total and end with <strong>${fmtMoney(
          d.futureValue
        )}</strong>. The remaining ${fmtMoney(
          d.interest
        )} is interest earned on the balance, and it keeps earning interest itself in every later year.`,
    },
    faq: [
      {
        q: 'How much difference does the compounding frequency make?',
        a: 'Less than most people expect. On $10,000 at 7% for one year, annual compounding gives $10,700, monthly gives $10,722.90, and daily gives $10,725.01. Frequency matters more over long periods, but the rate and the length of time dominate.',
      },
      {
        q: 'Should I use the interest rate or the annual return?',
        a: 'For a savings account or a CD, use the rate the bank quotes. For an investment, use a long-run average return and treat the result as a rough projection, because real returns arrive unevenly: a bad first decade is not repaired by a good one in the same way arithmetic suggests.',
      },
      {
        q: 'Does this account for tax on the interest?',
        a: 'No. Interest is usually taxed as it is paid, which slows compounding. To approximate the effect, enter the rate after tax: a 5% rate taxed at 20% behaves close to 4%.',
      },
      {
        q: 'Why does my bank show a different balance?',
        a: 'Banks often quote an annual percentage yield, which already includes compounding, and some credit interest daily but pay it monthly. If you enter an APY as the rate and also choose monthly compounding, you will double-count the compounding effect.',
      },
    ],
  },

  'savings-goal': {
    h1: 'Savings goal calculator',
    title: 'Savings Goal Calculator: How Much to Save Monthly',
    description:
      'Find out how long a savings goal takes at your current monthly deposit, and how much you need to save each month to hit a deadline.',
    summary: 'How long a target takes, and the monthly amount needed to hit a deadline.',
    related: ['compound-interest', 'retirement-savings', 'cagr'],
    answers: [
      'A savings goal has two moving parts: how much you set aside each month and how long you are willing to wait. Fix one and the other follows. This calculator answers both directions at once, using your current balance and the interest the money earns.',
      'Enter what you are saving for, what you have already, the rate your account pays, and the monthly amount you can manage. It tells you when you get there. It also tells you the monthly amount that would hit a deadline you choose, so you can see the gap between the two.',
    ],
    formula: {
      block: [
        'n = ln((T × r + C) ÷ (S × r + C)) ÷ ln(1 + r)',
        'C = (T − S × (1 + r)^n) × r ÷ ((1 + r)^n − 1)',
      ],
      variables: [
        ['T', 'the target amount'],
        ['S', 'the amount already saved'],
        ['C', 'the monthly contribution'],
        ['r', 'the annual rate divided by 12'],
        ['n', 'the number of months'],
      ],
      explain: [
        'The first line solves the future-value formula for time: it asks how many months of contributions and growth are needed to turn the current balance into the target. The answer is rounded up, because a goal is reached on a month boundary, not halfway through one.',
        'The second line solves the same formula for the contribution instead, given a deadline. When the existing balance already grows past the target on its own, the required contribution is zero rather than a negative number. At a zero rate both lines reduce to simple division.',
      ],
    },
    example: {
      inputs: { target: 20000, current: 2000, annualRate: 4, monthlyContribution: 400, monthsGoal: 24 },
      text: (v, d) =>
        `You want ${fmtMoney(v.target)} and have ${fmtMoney(
          v.current
        )} earning 4%. At ${fmtMoney(v.monthlyContribution)} a month you get there in <strong>${monthsText(
          d.monthsToReach
        )}</strong>. To arrive in ${fmtNumber(d.goalMonths)} months instead you would need ${fmtMoney(
          d.requiredMonthly
        )} a month.`,
    },
    faq: [
      {
        q: 'What interest rate should I use?',
        a: 'The rate your savings actually pay, after any fees. For a standard savings account that is often a low single-digit rate. If you are unsure, enter 0: the plan will then be based on deposits alone, which is the conservative version of the same plan.',
      },
      {
        q: 'Does inflation matter for a savings goal?',
        a: 'For a goal priced in today\u2019s money, such as a deposit on a house, yes. Prices rise while you save, so the target you write down today buys less later. A simple fix is to raise the target by your expected inflation over the saving period.',
      },
      {
        q: 'What if the monthly amount I can save is far below the required one?',
        a: 'Then either the deadline or the target has to move. The gap line shows exactly how far short you land at the deadline, which is the number worth acting on: extend the deadline, lower the target, or find the extra monthly amount.',
      },
      {
        q: 'Why does the calculator round the time up to a whole month?',
        a: 'Because savings arrive monthly. If the arithmetic says 17.4 months, the target is reached on the eighteenth deposit, not during the seventeenth month.',
      },
    ],
  },
};
