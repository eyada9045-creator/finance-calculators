/* Page content, part 3: sales tax, loan comparison, credit card payoff,
   retirement projection. */

import { fmtMoney, fmtNumber, fmtPct, monthsText } from '../assets/format.js';

export const contentBorrowing = {
  'percentage-calculator': {
    h1: 'Percentage calculator',
    title: 'Percentage Calculator: Percent Of and Percent Change',
    description:
      'Work out a percentage of a number, one number as a percentage of another, or the percentage change between two values, with the arithmetic shown.',
    summary: 'Percent of a number, one number as a share of another, and percentage change.',
    related: ['discount-calculator', 'sales-tax-vat', 'roi'],
    answers: [
      'Three questions get called the same thing. What is 20% of 50 has one answer. 50 is what percent of 200 has another. And what is the percentage change from 50 to 65 is 30 percent. This calculator answers all three from the same two boxes, and the mode you pick decides which sum runs.',
      'The first mode is the one people need most often: a percentage of an amount. It is the sum behind a discount, a tax rate, a tip and a deposit, which is why the same arithmetic turns up in four different places on this site.',
      'The second mode compares a part to a whole. It answers questions like what share of a budget a category takes, or what percentage of a target has been saved. The part is divided by the whole, and the result is multiplied by 100.',
      'The third mode measures change between two values, and it is where most mistakes happen. The change is always divided by the starting value, so a rise from 50 to 65 is 30% and a fall from 65 back to 50 is 23.1%. Same numbers, different base, different answer.',
    ],
    formula: {
      block: [
        'Percent of a number: value = number × percent ÷ 100',
        'Part as a share: share = part ÷ whole × 100',
        'Percentage change: change = (end − start) ÷ start × 100',
      ],
      variables: [
        ['percent', 'the rate, written with a % sign'],
        ['number', 'the amount the rate is taken from'],
        ['start', 'the value before the change'],
        ['end', 'the value after it'],
      ],
      explain: [
        'A percentage is a fraction with 100 underneath. Twenty percent means twenty hundredths, so a percentage of a number is that number multiplied by the rate and divided by 100.',
        'The base decides the answer. In the change formula the base is the starting value, which is why an increase and the decrease that undoes it are never the same percentage: the return journey is measured against a larger number.',
        'A percentage of a number and a percentage change are different sums that look alike. A 20% rise followed by a 20% fall does not return to where it started, because the fall is measured on the raised value.',
      ],
    },
    example: {
      inputs: { mode: 'of', a: 20, b: 50 },
      text: (v, d) =>
        `Twenty percent of fifty is <strong>${fmtNumber(d.result, 2)}</strong>, because 50 × 20 ÷ 100 is 10. The same two numbers in the share mode give 40%, since 20 is 40% of 50.`,
    },
    faq: [
      {
        q: 'What is 20% of 50?',
        a: 'Ten. Multiply 50 by 20 and divide by 100. The remainder after taking 20% away is 40, which is 80% of 50.',
      },
      {
        q: 'Why is a 20% rise then a 20% fall not back to the start?',
        a: 'Because the two percentages are measured against different numbers. A 20% rise on 100 gives 120, and 20% of 120 is 24, so the fall leaves 96. The return to 100 needs a rise of 4.17%.',
      },
      {
        q: 'How do I work out a percentage in my head?',
        a: 'Ten percent is the decimal point moved one place. Twenty percent is that doubled, five percent is that halved, and one percent is that divided by ten. Most common rates are built from those three.',
      },
      {
        q: 'Is percentage change the same as percentage difference?',
        a: 'No. Percentage change compares an old value to a new one and divides by the old. Percentage difference compares two values with no direction and divides by their average, which gives a different number for the same pair.',
      },
      {
        q: 'What does a percentage of a percentage mean?',
        a: 'A percentage taken from a result that is already a percentage. Twenty percent off a price that is already reduced by 30% is 20% of the reduced price, not 20% of the original, which is why successive discounts do not add.',
      },
    ],
  },

  'sales-tax-vat': {
    h1: 'Sales tax and VAT calculator',
    title: 'Sales Tax Calculator: Add or Remove Tax From a Price',
    description:
      'Add sales tax or VAT to a net price, or extract the tax from a gross total. Works for state sales tax, county rates and national VAT.',
    summary: 'Add tax to a net price or pull the tax back out of a gross total.',
    related: ['discount-calculator', 'loan-payment', 'roi'],
    answers: [
      'Taxes on a price run in two directions. If you know the price before tax, you add the rate to reach the total. If you only know the total, you have to work backwards to find the price and the tax inside it.',
      'The second direction is where most people go wrong. Multiplying a gross total by the rate overstates the tax, because the tax was charged on the smaller, pre-tax amount. This calculator does the division properly.',
      'The direction matters in bookkeeping as much as in shopping. A business that records tax as a percentage of the gross total overstates its tax and understates its sales, and the error repeats on every invoice it issues.',
    ],
    formula: {
      block: [
        'Adding tax: total = net × (1 + rate)',
        'Extracting tax: net = total ÷ (1 + rate)',
        'Tax = total − net',
      ],
      variables: [
        ['net', 'the price before tax'],
        ['total', 'the price after tax'],
        ['rate', 'the tax rate as a decimal, so 8.25% becomes 0.0825'],
      ],
      explain: [
        'Adding tax is multiplication: the net price plus the rate applied to it. Extracting tax is the inverse operation, so it divides instead of multiplying. Both operations use the same rate; only the direction changes.',
        'The convention: a single combined rate. Where a sale is taxed by more than one authority, add the rates together first, because each is charged on the same net price. A 6% state rate plus a 2.25% county rate is 8.25% in total.',
        'Where a price already includes tax, the rate applies to the smaller amount inside it. That is why the tax on a gross total is always less than the rate multiplied by the total, and why the division is not optional.',
      ],
    },
    example: {
      inputs: { amount: 100, ratePercent: 8.25, mode: 'add' },
      text: (v, d) =>
        `A ${fmtMoney(v.amount)} item with ${fmtPct(v.ratePercent, 2)} tax comes to <strong>${fmtMoney(
          d.gross
        )}</strong>, of which ${fmtMoney(d.tax)} is tax. Working backwards, that same ${fmtMoney(
          d.gross
        )} total contains ${fmtMoney(d.tax)} of tax and ${fmtMoney(d.net)} of goods, not ${fmtMoney(
          d.gross * (v.ratePercent / 100)
        )} of tax.`,
    },
    faq: [
      {
        q: 'Why is the tax not simply the rate times the total?',
        a: 'Because the rate applies to the pre-tax price, and the total is bigger than that. Taking 8.25% of $108.25 gives $8.93, but the real tax is $8.25. The difference is small on a single purchase and adds up in accounting.',
      },
      {
        q: 'Is VAT calculated the same way?',
        a: 'Yes for this purpose. VAT is included in the displayed price in most countries, so extracting it is the common task. The arithmetic is identical: divide the gross by one plus the rate.',
      },
      {
        q: 'Which rate do I enter where several taxes apply?',
        a: 'The combined rate, added together. If a city, county and state each charge a percentage of the same sale, the sum is the effective rate. Check the rate for the delivery address, not the shop, when buying online.',
      },
      {
        q: 'Are all goods taxed at the same rate?',
        a: 'No. Many places charge reduced rates or nothing at all on food, medicine, or children\u2019s clothing, and some charge extra on specific items such as hotel rooms or fuel. Use the rate that applies to what you are buying.',
      },
      {
        q: 'How do I add two tax rates?',
        a: 'Add the rates, then apply the total once. A 6% state rate and a 2.25% local rate on the same sale come to 8.25%. Applying the second rate to the running total instead gives 8.385% and overstates the tax.',
      },
    ],
  },

  'loan-comparison': {
    h1: 'Loan comparison calculator',
    title: 'Loan Comparison Calculator: Compare Two Offers',
    description:
      'Compare two loan offers side by side on monthly payment, total interest, fees and total cost, and see which one is cheaper overall.',
    summary: 'Two offers side by side: payment, interest, fees and total cost.',
    related: ['loan-payment', 'mortgage-payment', 'early-loan-payoff', 'credit-card-payoff'],
    answers: [
      'Lenders compete on the numbers that look best in an advertisement: the monthly payment, or the rate. Neither tells you which loan costs less. A longer term lowers the payment and raises the total; a low rate with high fees can lose to a higher rate with none.',
      'This calculator puts two offers on the same loan amount and compares them on total cost: every payment plus the fees paid up front. That is the number that decides which offer is cheaper.',
    ],
    formula: {
      block: ['Payment = P × r / (1 − (1 + r)^−n)', 'Total cost = (payment × n) + fees'],
      variables: [
        ['P', 'the amount borrowed, identical for both offers'],
        ['r', 'the annual rate divided by 12, for each offer'],
        ['n', 'the term in months, for each offer'],
        ['fees', 'anything paid to arrange the loan'],
      ],
      explain: [
        'Each offer is run through the same payment formula, then multiplied out over its own term. Adding the fees gives a total cost that can be compared directly, even when the two loans have different lengths.',
        'The comparison ignores the time value of money: a fee paid today is not discounted against payments made in later years. When fees are small relative to the loan this makes no practical difference. When they are large, the offer with higher fees is slightly worse than the raw total suggests.',
      ],
    },
    example: {
      inputs: {
        principal: 25000,
        rateA: 7.5,
        yearsA: 5,
        feesA: 0,
        rateB: 6.9,
        yearsB: 5,
        feesB: 500,
      },
      text: (v, d) =>
        `On ${fmtMoney(v.principal)}, offer A at ${fmtPct(v.rateA, 2)} over ${fmtNumber(
          v.yearsA
        )} years costs ${fmtMoney(d.a.totalCost)} in total. Offer B at ${fmtPct(
          v.rateB,
          2
        )} with ${fmtMoney(v.feesB)} of fees costs ${fmtMoney(
          d.b.totalCost
        )}. Offer ${d.a.totalCost <= d.b.totalCost ? 'A' : 'B'} is cheaper by <strong>${fmtMoney(
          d.difference
        )}</strong>.`,
    },
    faq: [
      {
        q: 'Should I compare APRs instead?',
        a: 'An APR is a useful shortcut because it folds fees into a single yearly rate, and regulators require it for exactly that reason. It still assumes you keep the loan for the full term. If you expect to repay early, compare the fees separately, because a low-rate loan with a large fee can cost more when it is paid off quickly.',
      },
      {
        q: 'Why does the cheaper monthly payment cost more?',
        a: 'Because it usually comes with a longer term. Stretching a loan keeps the balance outstanding for more months, and interest is charged on the balance every month. A payment that is $60 lower for two extra years can easily add a thousand dollars of interest.',
      },
      {
        q: 'How do I handle a variable rate?',
        a: 'Enter the current rate as a starting point and treat the result as the best case, because a variable rate can rise. If the comparison is close, the fixed offer is worth more than the numbers alone show.',
      },
      {
        q: 'What counts as a fee?',
        a: 'Anything you pay to get the loan: origination, arrangement, valuation, documentation, broker commission. Add them together. Costs you would pay with either lender, such as mandatory insurance, can be left out because they cancel in the comparison.',
      },
    ],
  },

  'credit-card-payoff': {
    h1: 'Credit card payoff calculator',
    title: 'Credit Card Payoff Calculator: Months and Interest',
    description:
      'See how long a card balance takes to clear at a fixed monthly payment, what the interest costs, and why the minimum keeps you in debt.',
    summary: 'Months to clear a card balance, the interest cost, and what paying more saves.',
    related: ['loan-payment', 'early-loan-payoff', 'savings-goal'],
    answers: [
      'Card debt is the most expensive common debt, and the minimum payment is designed to keep it that way. This calculator shows how long a balance lasts at a fixed payment, how much interest it collects on the way, and what a larger payment would save.',
      'It assumes you stop adding new purchases, which is the assumption that matters most. A card that is still being used will outrun almost any payment plan.',
    ],
    formula: {
      block: [
        'Months = −ln(1 − (B × i ÷ P)) ÷ ln(1 + i)',
        'Total interest = (P × months) − B',
      ],
      variables: [
        ['B', 'the card balance'],
        ['i', 'the monthly rate: the APR divided by 12'],
        ['P', 'the fixed monthly payment'],
      ],
      explain: [
        'Each month the card charges interest on the balance, then your payment reduces it. The formula above is the closed form of that loop. The calculator runs the loop month by month instead, which handles the final partial payment and matches what a statement shows.',
        'The convention: the APR is divided by 12 to get the monthly rate, interest is charged before the payment is applied, and no new spending is added. A payment that does not exceed the monthly interest leaves the balance frozen or rising, and the calculator says so instead of returning a number.',
      ],
    },
    example: {
      inputs: { balance: 5000, apr: 22.9, payment: 150, higherPayment: 250 },
      text: (v, d) =>
        `A ${fmtMoney(v.balance)} balance at ${fmtPct(v.apr, 2)} APR with ${fmtMoney(
          v.payment
        )} a month takes <strong>${monthsText(d.months)}</strong> and costs ${fmtMoney(
          d.interest
        )} in interest. Paying ${fmtMoney(v.higherPayment)} instead clears it in ${monthsText(
          d.higherMonths
        )} and saves ${fmtMoney(d.interestSaved)}.`,
    },
    faq: [
      {
        q: 'Why do minimum payments take so long?',
        a: 'Because the minimum is often a small percentage of the balance, close to the monthly interest. On a $5,000 balance at 22.9%, the interest alone is about $95 a month. A minimum payment near that leaves almost nothing for principal, so the balance barely moves.',
      },
      {
        q: 'Does the order of payments matter?',
        a: 'If you have several cards, pay the highest rate first while keeping the others current. That minimizes total interest. The alternative, paying the smallest balance first, costs more but clears cards faster, which some people find easier to sustain.',
      },
      {
        q: 'What about a 0% introductory rate?',
        a: 'Enter the rate that applies once the introductory period ends, because that is when most of the balance will be repaid. A 0% offer helps only if you clear the balance before the rate rises.',
      },
      {
        q: 'Is a balance transfer worth it?',
        a: 'Often, if the transfer fee is low and you can clear the balance before the promotional rate ends. A typical 3% fee on $5,000 is $150, which is less than a few months of interest at 22.9%. The risk is that the balance is still there when the higher rate returns.',
      },
    ],
  },

  'retirement-savings': {
    h1: 'Retirement savings calculator',
    title: 'Retirement Savings Calculator: Projected Balance',
    description:
      'Project a retirement balance from your age, savings, monthly contributions and expected return. See contributions against growth from returns.',
    summary: 'Projected retirement balance from age, savings, contributions and return.',
    related: ['compound-interest', 'savings-goal', 'cagr'],
    answers: [
      'This is a compound interest projection with a retirement shape: you save for a fixed number of years, contributions stop at retirement, and the balance at that point is what you have to draw on.',
      'It splits the final balance into the money you paid in and the money the market added. On a long horizon the second part is usually larger, which is the argument for starting early and the reason a late start is expensive.',
    ],
    formula: {
      block: [
        'n = (retirement age − current age) × 12',
        'FV = S × (1 + i)^n + C × ((1 + i)^n − 1) ÷ i',
      ],
      variables: [
        ['S', 'current retirement savings'],
        ['C', 'monthly contribution'],
        ['i', 'the expected annual return divided by 12'],
        ['n', 'months until retirement'],
      ],
      explain: [
        'The first term compounds what you already have. The second compounds the stream of monthly contributions, using the future value of an annuity. Together they give the balance at retirement.',
        'The convention: the expected return is a nominal annual rate divided by 12, contributions go in at the end of each month, and the return is assumed to arrive evenly. Real returns do not: a run of poor years early in retirement is much harder to recover from than the same average spread evenly.',
      ],
    },
    example: {
      inputs: {
        currentAge: 30,
        retirementAge: 65,
        currentSavings: 25000,
        monthlyContribution: 500,
        annualReturn: 7,
      },
      text: (v, d) =>
        `Saving ${fmtMoney(v.monthlyContribution)} a month from age ${fmtNumber(
          v.currentAge
        )} to ${fmtNumber(v.retirementAge)}, starting with ${fmtMoney(
          v.currentSavings
        )} and earning ${fmtPct(v.annualReturn, 1)} a year, gives a projected balance of <strong>${fmtMoney(
          d.projected
        )}</strong>. You contribute ${fmtMoney(d.contributions)} of that; the other ${fmtMoney(
          d.growth
        )} comes from returns.`,
    },
    faq: [
      {
        q: 'What return should I assume?',
        a: 'A long-run average for a diversified portfolio, after fees, and then a lower number than you expect. Many planners use 5% to 7% for a mostly-share portfolio before inflation. Over 30 years the difference between 5% and 7% is enormous, so it is worth testing both.',
      },
      {
        q: 'Should the result be adjusted for inflation?',
        a: 'Yes, before you use it to plan spending. A balance in future dollars buys less than the same number today. At 3% inflation, prices roughly double in 24 years, so a projection 35 years out is worth about half in today\u2019s money.',
      },
      {
        q: 'How do I include an employer match?',
        a: 'Add it to your monthly contribution. If your employer adds 50% of what you put in, a $400 contribution becomes $600. The match is usually the best return available to you, so it belongs in the model.',
      },
      {
        q: 'Does this tell me how much I can spend in retirement?',
        a: 'Not directly. It gives the balance at the moment you stop saving. How long it lasts depends on your spending, your investment mix after retirement, inflation, and how long you live. A common starting point is withdrawing 4% a year, adjusted for inflation.',
      },
    ],
  },
};
