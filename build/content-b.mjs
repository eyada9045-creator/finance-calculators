/* Page content, part 2: early loan payoff, ROI, CAGR, discount. */

import { fmtMoney, fmtNumber, fmtPct, monthsText } from '../assets/format.js';

export const contentInvesting = {
  'simple-interest-calculator': {
    h1: 'Simple interest calculator',
    title: 'Simple Interest Calculator: Interest and Total',
    description:
      'Work out simple interest on a lump sum: the interest for the whole term, the total at the end, and the interest earned in a year.',
    summary: 'Interest on the original amount only, for any rate and term.',
    related: ['compound-interest', 'loan-payment', 'savings-goal'],
    answers: [
      'Simple interest is charged on the original amount for the whole term, and never on interest already earned. Put $10,000 at 5% for three years and you earn $500 a year and $1,500 in total, and the interest never earns interest of its own.',
      'This is the contrast case to compound interest, which is what most of this site is about. On the same money over the same term, compound interest returns more as soon as the term runs past the first period, because the interest joins the balance and starts earning too. Enter the same numbers in the compound interest calculator to see the gap in dollars.',
    ],
    formula: {
      block: ['I = P × r × t', 'Total = P + I'],
      variables: [
        ['I', 'the interest for the whole term'],
        ['P', 'the amount the interest is charged on'],
        ['r', 'the annual rate as a decimal: 5% is 0.05'],
        ['t', 'the term in years, which may be a fraction'],
      ],
      explain: [
        'Nothing is divided by twelve and nothing compounds: time is a plain multiplier, so half a year earns half the yearly interest and six months earns exactly six twelfths of it.',
        'The convention here: the rate is a nominal annual rate, the term is in years and can be a quarter at a time, and no fees are added to the amount.',
      ],
    },
    example: {
      inputs: { principal: 10000, annualRate: 5, years: 3 },
      text: (v, d) =>
        `$10,000 at 5% simple interest for 3 years earns ${fmtMoney(
          d.interest
        )}: ${fmtMoney(d.yearlyInterest)} a year for three years, with nothing added to the amount in between. The total at the end is ${fmtMoney(
          d.total
        )}. The same money compounded annually at 5% would end higher, because each year's interest would earn interest in the years after it.`,
    },
    faq: [
      {
        q: 'When is simple interest actually used?',
        a: 'Short-term and informal lending, some car finance quoted as simple interest, late-payment charges, and simple savings products. Mortgages and credit cards are not simple interest: they charge interest on a declining balance each month, which is a different calculation and the one the loan and credit card pages here model.',
      },
      {
        q: 'Why does my loan not work like this?',
        a: 'Because most installment loans charge interest on the balance that is left, not on the original amount. The payment stays the same, but the split between interest and principal changes every month. The loan payment calculator and the amortization schedule show that version, and the total interest is lower than simple interest on the original amount for the same rate and term.',
      },
      {
        q: 'Can I use this to check a rate I was quoted?',
        a: 'Yes, by rearranging the formula: r = I ÷ (P × t). Enter the amount, the term and the interest you were quoted, and compare the rate it implies with the rate on the paperwork. A mismatch usually means the quoted figure is an APR with fees folded in, not the interest rate itself.',
      },
      {
        q: 'Does simple interest always mean cheaper?',
        a: 'It means less interest than compounding at the same rate over the same term, which is good when you are paying and bad when you are saving. Fees, the term and the rate move the total by more than the choice between simple and compound usually does.',
      },
    ],
  },

  'early-loan-payoff': {
    h1: 'Loan payoff calculator',
    title: 'Loan Payoff Calculator: Extra Payments and Interest',
    description:
      'See how much time and interest an extra monthly payment saves on a loan. Compare the payoff date and total interest with and without the extra amount.',
    summary: 'Months and interest saved by adding a fixed amount to each payment.',
    related: ['loan-payment', 'mortgage-payment', 'credit-card-payoff'],
    answers: [
      'An extra payment works on the loan balance, not on next month\u2019s interest. Every dollar you add above the scheduled payment goes straight to principal, which lowers the balance that interest is charged on, which lowers the interest in every month after that. The effect compounds quietly and adds up.',
      'This calculator shows the result in the two units that matter: months off the loan and interest not paid. It assumes the extra amount is paid every month until the loan is cleared, and that the lender charges no prepayment penalty.',
    ],
    formula: {
      block: ['New payment = M + E', 'Recalculate the schedule at the new payment until the balance reaches zero'],
      variables: [
        ['M', 'the scheduled monthly payment from the loan formula'],
        ['E', 'the extra amount paid each month'],
      ],
      explain: [
        'There is no closed formula worth using here. The calculator runs the amortization twice: once at the scheduled payment and once at the scheduled payment plus the extra amount. Each month it charges interest on the balance, applies the payment, and reduces the balance by the rest.',
        'The months saved is the difference between the two payoff lengths, and the interest saved is the difference between the two interest totals. Because the extra payment shortens the loan, part of the saving comes from the payments you no longer make at all.',
      ],
    },
    example: {
      inputs: { principal: 20000, annualRate: 6.5, years: 5, extraMonthly: 100 },
      text: (v, d) =>
        `A $20,000 loan at 6.5% over 5 years has a scheduled payment of ${fmtMoney(
          d.basePayment
        )}. Add ${fmtMoney(v.extraMonthly)} a month and it clears in ${fmtNumber(
          d.monthsWithExtra
        )} months instead of ${fmtNumber(d.baseMonths)}, saving <strong>${fmtMoney(
          d.interestSaved
        )}</strong> in interest and ${monthsText(d.monthsSaved)} of payments.`,
    },
    faq: [
      {
        q: 'Should the extra go to principal or to next month\u2019s payment?',
        a: 'Principal. Paying ahead, where the lender just holds the money against a future payment, does not reduce the balance and saves nothing. Tell the lender the extra amount is a principal payment, and check that it is applied that way on the statement.',
      },
      {
        q: 'Are there prepayment penalties?',
        a: 'Sometimes, especially on fixed-rate mortgages in some countries. A penalty is usually a percentage of the balance or a set number of months of interest. Ask before you start, because a penalty can wipe out the saving shown here.',
      },
      {
        q: 'Is it better to pay extra or invest the money?',
        a: 'Paying extra earns a guaranteed return equal to the loan rate, tax-free and risk-free. Investing may earn more, with no guarantee. When the loan rate is high, the certain saving usually wins; when the rate is low, the comparison gets closer. This page gives you the saving; the decision also depends on your other savings.',
      },
      {
        q: 'Why do the first extra payments save the most?',
        a: 'Because the interest saved on a principal payment is charged every month until the original payoff date. A dollar paid early avoids interest for years; the same dollar paid near the end avoids almost none.',
      },
    ],
  },

  roi: {
    h1: 'ROI calculator',
    title: 'ROI Calculator: Total and Annualized Return',
    description:
      'Calculate return on investment from cost, final value and holding period, with both total return and annualized return so different investments compare fairly.',
    summary: 'Total return and annualized return from cost, final value and time held.',
    related: ['cagr', 'compound-interest', 'discount-calculator'],
    answers: [
      'Return on investment compares what you put in with what you got out. The total return is simple: profit divided by cost. The annualized return is the same idea adjusted for time, expressed as a yearly rate.',
      'The annualized figure is the one to use when comparing two investments held for different lengths of time. A 50% total return over ten years and a 50% total return over two years are the same total and very different performance.',
      'What counts as cost is where most calculations go wrong. It is everything needed to own the investment and to get out of it: the purchase price, commission, platform fees, and the tax on the way out if the figure you enter is after tax. A return measured on the purchase price alone is gross of the costs that decided the outcome.',
    ],
    formula: {
      block: [
        'Total return = (final value − cost) ÷ cost × 100',
        'Annualized return = ((final value ÷ cost)^(1 ÷ years) − 1) × 100',
      ],
      variables: [
        ['cost', 'everything paid to acquire and hold the investment, including fees'],
        ['final value', 'what it is worth now, or what it sold for'],
        ['years', 'the holding period, in years'],
      ],
      explain: [
        'The annualized return is the constant yearly rate that would turn the cost into the final value over the holding period if it compounded smoothly. It is the same calculation as CAGR, applied to a single purchase and a single sale.',
        'Both figures ignore tax and inflation, and both assume no money was added or withdrawn along the way. If you bought in installments or took dividends out, the result is an approximation of the return, not the internal rate of return.',
        'The annualized figure also assumes a single purchase and a single sale on the dates you enter. Money that moved in between makes the number less reliable the larger those flows were, so treat it as a description of the period rather than a verdict on the investment.',
      ],
    },
    example: {
      inputs: { cost: 10000, finalValue: 13500, years: 3 },
      text: (v, d) =>
        `An investment that cost ${fmtMoney(v.cost)} and is worth ${fmtMoney(
          v.finalValue
        )} after ${fmtNumber(v.years, 2)} years has a total return of ${fmtPct(
          d.totalReturn,
          1
        )} and an annualized return of <strong>${fmtPct(
          d.annualized,
          2
        )}</strong>. The profit is ${fmtMoney(d.profit)}.`,
    },
    faq: [
      {
        q: 'Why is the annualized return lower than the total return?',
        a: 'Because the total is spread over several years. A 35% total return over three years is about 10.5% a year compounded, not 11.7% a year (35 divided by 3). Dividing by the number of years overstates the yearly rate, which is why compounding has to be built into the calculation.',
      },
      {
        q: 'Should fees be in the cost?',
        a: 'Yes. Include commissions, platform fees, and any costs of buying or selling. A fee that looks small at the start compounds against you: 2% a year on a 7% return takes close to a third of the growth over twenty years.',
      },
      {
        q: 'What if the investment lost money?',
        a: 'Enter a final value below the cost. The total return comes out negative and the annualized return is negative too. A total loss, where the final value is zero, gives an annualized return of minus 100%.',
      },
      {
        q: 'Does this handle regular contributions?',
        a: 'No. It assumes one amount in and one amount out. For monthly deposits use the compound interest calculator, which models contributions and growth separately.',
      },
      {
        q: 'Is ROI the same as profit?',
        a: 'Profit is a dollar amount and ROI is a percentage. A $500 profit on a $10,000 investment is a 5% return, and the same $500 on a $1,000 investment is 50%. The dollar figure says what you made; the percentage says how hard the money worked.',
      },
    ],
  },

  cagr: {
    h1: 'CAGR calculator',
    title: 'CAGR Calculator: Compound Annual Growth Rate',
    description:
      'Calculate compound annual growth rate from a starting value, an ending value and the number of years. Shows total growth and the multiple gained.',
    summary: 'The steady yearly rate that turns a starting value into an ending value.',
    related: ['roi', 'compound-interest', 'retirement-savings'],
    answers: [
      'CAGR is the single yearly rate that would take a starting value to an ending value over a given number of years, assuming steady compounding. It smooths out the bumpy path in between and gives you one number to compare against other investments, other companies, or another period.',
      'It is a description, not a promise. Two investments with the same CAGR can have very different histories, and a CAGR hides every drawdown along the way.',
      'The figure is also only as good as its endpoints. A starting value taken at a peak and an ending value taken at a trough will produce a CAGR that describes the two dates rather than the investment, which is why the period belongs next to the number whenever it is quoted.',
    ],
    formula: {
      block: ['CAGR = (ending value ÷ starting value)^(1 ÷ years) − 1'],
      variables: [
        ['starting value', 'the value at the beginning of the period'],
        ['ending value', 'the value at the end of the period'],
        ['years', 'the length of the period in years; fractions are allowed'],
      ],
      explain: [
        'The ratio of ending to starting value is the total multiple. Taking the n-th root of that multiple, where n is the number of years, spreads it evenly across the period. Subtracting one turns the multiple into a growth rate.',
        'The convention: the period is measured in years and partial years are allowed, so 18 months is 1.5 years. The result is an annual rate compounded once a year.',
        'A CAGR of 12% over ten years does not mean 12% in any single year. It is the constant rate that would have produced the same ending value, and the real path can include years well above it and years below zero.',
      ],
    },
    example: {
      inputs: { startValue: 10000, endValue: 19000, years: 5 },
      text: (v, d) =>
        `A value that goes from ${fmtMoney(v.startValue)} to ${fmtMoney(
          v.endValue
        )} in ${fmtNumber(v.years, 2)} years has grown ${fmtPct(
          d.totalGrowth,
          1
        )} in total, which is a CAGR of <strong>${fmtPct(d.cagr, 2)}</strong>. The ending value is ${fmtNumber(
          d.multiple,
          2
        )} times the starting value.`,
    },
    faq: [
      {
        q: 'What is the difference between CAGR and average annual return?',
        a: 'An average of yearly returns ignores compounding and overstates the result when returns are volatile. If a fund falls 50% and then rises 50%, the average yearly return is zero while the money is down 25%. CAGR captures what actually happened to the balance.',
      },
      {
        q: 'Can CAGR be negative?',
        a: 'Yes. If the ending value is below the starting value, the CAGR is negative. That is the steady yearly rate of decline that would produce the same result.',
      },
      {
        q: 'Does CAGR include dividends?',
        a: 'Only if you include them in the ending value. For a total-return figure, reinvest dividends and use the resulting value. For a share price alone, the CAGR describes the price and nothing else.',
      },
      {
        q: 'Why does a short period give a strange CAGR?',
        a: 'Compounding annualizes small moves. A 10% gain in one month becomes an annual rate of over 200% when expressed as a CAGR, which is arithmetically correct and practically meaningless. Treat CAGR over periods shorter than a year with care.',
      },
      {
        q: 'What period should I use?',
        a: 'One that includes at least one decline, if the data allows it. Five to ten years is usual for an investment and three to five for a business. A window chosen to start at a low point and end at a high one flatters the figure, and readers assume the choice was deliberate.',
      },
    ],
  },

  'discount-calculator': {
    h1: 'Discount calculator',
    title: 'Discount Calculator: Percent Off and Final Price',
    description:
      'Work out a sale price from an original price and a discount percentage, and see exactly how much the discount saves.',
    summary: 'Sale price and money saved from an original price and a discount.',
    related: ['sales-tax-vat', 'roi', 'loan-payment'],
    answers: [
      'This calculator turns a percentage discount into the two numbers that matter in a shop: what you pay and what you save. Enter the original price and the discount, and it does the rest.',
      'It is also useful in reverse: check whether a "was" price in an advertisement is a real discount, or whether a 30% off deal on an inflated original price is worth the trip.',
      'A discount is a saving only if you were going to buy the item at the full price. Twenty percent off something you did not need means spending the other eighty percent, which is the part of the arithmetic shops would rather you did not run.',
      'Successive discounts are the other common trap. Offers of 20% and then 10% come to 28%, not 30%, because the second one is taken off the reduced price. The same logic makes a pack with 20% extra free a 16.7% discount rather than a 20% one.',
    ],
    formula: {
      block: ['Amount saved = price × discount ÷ 100', 'Sale price = price − amount saved'],
      variables: [
        ['price', 'the original, undiscounted price'],
        ['discount', 'the percentage taken off'],
      ],
      explain: [
        'A percentage discount is always taken off the original price. The amount saved is the price multiplied by the rate, and the sale price is what remains.',
        'Discounts applied one after another do not add. A 20% discount followed by a 10% discount is 28% off in total, because the second discount is calculated on the already reduced price, not on the original.',
        'The base matters more than the rate. A discount is a percentage of the original price, and a second discount is a percentage of the price after the first, so two rates cannot simply be added together.',
      ],
    },
    example: {
      inputs: { price: 120, discountPercent: 25 },
      text: (v, d) =>
        `A ${fmtMoney(v.price)} item at ${fmtPct(v.discountPercent, 0)} off costs <strong>${fmtMoney(
          d.finalPrice
        )}</strong>, and the discount is worth ${fmtMoney(d.saved)}.`,
    },
    faq: [
      {
        q: 'How do I combine two discounts?',
        a: 'Multiply the remaining fractions. With 20% off then 10% off, you pay 0.8 × 0.9 = 0.72 of the original price, which is 28% off. Adding the two rates together gives 30% and overstates the saving.',
      },
      {
        q: 'Does sales tax apply before or after the discount?',
        a: 'After, in most places. Tax is charged on the price you actually pay. Work out the discounted price first, then add tax with the sales tax calculator.',
      },
      {
        q: 'Is a 50% discount the same as buy one get one free?',
        a: 'On a single item at the same value, the money is the same. They differ when you would not have bought the second item at all: a discount saves cash, while a free second item gives you something you may not need.',
      },
      {
        q: 'What does "extra 20% off sale prices" mean?',
        a: 'That the 20% comes off the already reduced price, not the original. A $100 item already marked down 30% to $70 becomes $56, which is 44% off the original, not 50%.',
      },
      {
        q: 'How do I find the original price from a sale price?',
        a: 'Divide by the fraction you paid. If an item is 30% off and costs $70, you paid 70% of the original, so the original was 70 divided by 0.7, which is $100. Multiplying by the discount rate instead is the mistake that produces a wrong answer.',
      },
    ],
  },
};
