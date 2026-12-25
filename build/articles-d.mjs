/* Article content, part 4: inflation, prices and tax, emergency funds. */

export const articlesD = [
  {
    slug: 'inflation-and-your-numbers',
    title: 'How Inflation Affects Your Savings and Retirement',
    description:
      'What 3% inflation does to a retirement balance, a savings target and a fixed mortgage payment over twenty and forty years, with the arithmetic.',
    h1: 'How inflation affects your savings and retirement',
    standfirst:
      'Every calculator on this site produces a figure in future money. Inflation is the difference between that figure and what it will buy.',
    date: '2026-12-10',
    sections: [
      {
        h: 'What the rate does over time',
        p: [
          'At 3% a year, prices double roughly every 24 years. Precisely: a basket of goods costing $100 today costs $180.61 in twenty years and $209.38 in twenty-five. Over forty years, the horizon of a young person\u2019s retirement plan, the factor is 3.26.',
          'That is not a pessimistic assumption. It is close to the target most central banks aim for, and it has been the average in many economies for decades. A projection that ignores it is not wrong about the arithmetic; it is wrong about the meaning of the number.',
        ],
      },
      {
        h: 'The retirement balance in today\u2019s money',
        p: [
          'A 25-year-old saving $300 a month at 6% ends up with $597,447 at 65. Divide by 3.26 and the balance is worth about $183,000 in today\u2019s money. The number on the screen is real; the purchasing power is a third of it.',
          'The cleaner way to handle this is to project in real terms: subtract inflation from the return before you start. A 6% nominal return with 3% inflation is about 2.91% real, and running the calculator at 2.91% gives a balance already expressed in today\u2019s money. Either method works. Doing neither is how a plan becomes fiction.',
        ],
      },
      {
        h: 'Inflation helps fixed-rate debt',
        p: [
          'A mortgage payment fixed for thirty years does not rise with prices. If inflation runs at 3%, the real cost of that payment falls by about a quarter over ten years and by half over twenty-four. In the final years of a long fixed mortgage you are repaying with money that is worth much less than the money you borrowed.',
          'This is an argument for fixing the rate on long debt, and against assuming that a payment which feels large today will feel large in fifteen years. It is also an argument against overpaying a cheap fixed mortgage at the expense of everything else, though the arithmetic there depends on the rate.',
        ],
      },
      {
        h: 'Inflation and a savings target',
        p: [
          'A target written today is a target in today\u2019s prices. If you are saving for a house deposit over seven years and prices rise 3% a year, the deposit you need is 23% larger than the figure you wrote down. The gap is not a rounding error; it is the difference between reaching the goal and being short.',
          'The fix is to inflate the target at the start: multiply by 1.03 raised to the number of years. Then the monthly amount the calculator returns is the amount that actually gets you there.',
        ],
      },
      {
        h: 'What inflation does not touch',
        p: [
          'Cash loses purchasing power at the inflation rate minus whatever the account pays. An account paying 1% with inflation at 3% loses 2% a year in real terms, which is why "safe" cash is safe in nominal terms and not in real ones.',
          'Salaries usually track inflation over long periods, unevenly. A projection that assumes your contribution stays flat for forty years is therefore conservative on one axis and optimistic on another, and the two do not cancel in any predictable way.',
        ],
      },
      {
        h: "Real and nominal in three lines",
        p: [
          "Real return is nominal return adjusted for inflation, and the formula divides rather than subtracts: (1 + nominal) \u00f7 (1 + inflation) \u2212 1. A 6% nominal return with 3% inflation is 1.06 \u00f7 1.03 \u2212 1, which is 2.91%, not 3%.",
          "The gap between the two methods is small at low rates and widens as inflation rises. At 10% nominal and 8% inflation, subtracting gives 2% and dividing gives 1.85%. Neither difference is dramatic, but the division is the one that matches what a basket of goods does over the same period.",
          "It matters most for cash. An account paying 1% with inflation at 3% has a real return of minus 1.94%. Nothing looks wrong: the balance grows every month. The purchasing power falls, and that is the number that decides whether the money is keeping up.",
          "The same adjustment applies to a loan. A mortgage at 6.5% with inflation at 3% has a real cost of about 3.4%, which is the number to compare against an expected investment return if you are deciding whether to overpay or invest. Comparing the nominal 6.5% against a nominal 7% expected return ignores the fact that both are being eroded at the same rate.",
        ],
      },
      {
        h: 'Adjust a projection in one step',
        p: [
          'The retirement savings calculator takes an expected annual return. Enter the return after inflation, not the headline one, and every figure it produces is in today\u2019s money, which is the version you can reason about.',
          'The savings goal calculator takes a target. Raise the target by expected inflation before you enter it, and the monthly amount it returns will be the one that survives to the deadline. The compound interest calculator is useful for checking what a given real return does over a long horizon.',
        ],
      },
    ],
    calculators: ['retirement-savings', 'savings-goal', 'compound-interest'],
    related: ['what-return-to-assume-retirement', 'cagr-versus-average-return', 'discounts-and-sales-tax'],
  },

  {
    slug: 'discounts-and-sales-tax',
    title: 'Discount Before or After Tax: What You Actually Pay',
    description:
      'How stacked discounts work, why 20% then 10% is not 30%, how to take tax out of a total, and what a buy-one-get-one offer is really worth.',
    h1: 'Discount before or after tax: what you actually pay',
    standfirst:
      'Two percentages that look simple cause most of the confusion in retail pricing. One stacks multiplicatively, the other applies to a price you cannot see.',
    date: '2026-12-10',
    sections: [
      {
        h: 'A discount comes off the original price',
        p: [
          'A 25% discount on $120 takes $30 off and leaves $90. That much is easy. The trouble starts when a second discount is applied, because the second one is calculated on the reduced price, not on the original.',
          'A further 10% off $90 takes $9 off and leaves $81. The total discount is $39, or 32.5% of the original, not the 35% that adding 25 and 10 would suggest. The arithmetic is 0.75 times 0.90, which is 0.675, so you pay 67.5% of the original price.',
        ],
      },
      {
        h: 'Why the second discount is always smaller',
        p: [
          'Each discount is a percentage of the current price, which is the only price that exists at the moment it is applied. "Extra 20% off sale prices" means 20% off the already reduced figure, and the marketing is accurate even when the intuition is not.',
          'The practical rule: turn each discount into the fraction you still pay, then multiply. 20% off means you pay 0.8. 10% off means you pay 0.9. Pay 0.72, so the discount is 28%. Two 50% discounts are not free: they are 75% off, because you pay half of a half.',
          'The rule also explains why a discount and a matching price rise do not cancel. Losing 20% and then gaining 20% leaves you at 0.8 times 1.2, which is 0.96, or 4% down. Percentages of different bases never add.',
        ],
      },
      {
        h: 'Sales tax is charged on the discounted price',
        p: [
          'In most jurisdictions, tax applies to the price actually paid. Work out the discount first, then add the tax. A $120 item at 25% off is $90, and at 8.25% sales tax the total is $97.43, not the $108.25 you would get by taxing the original price.',
          'This ordering matters for budgeting, and it matters more for a business than for a shopper. The tax is smaller than the discount suggests because it is charged on a smaller base, and a till that applies the tax first overcharges the customer by the rate multiplied by the discount.',
        ],
      },
      {
        h: 'Extracting tax from a total is the step people get wrong',
        p: [
          'If a price already includes tax, the tax is not the rate multiplied by the total. The rate was charged on the pre-tax amount, which is smaller than the total. Multiplying the total by the rate overstates the tax every time.',
          'A total of $108.25 at 8.25% contains $8.25 of tax, not $8.93. The way to get there is to divide: $108.25 divided by 1.0825 is $100, and the difference is the tax. The same holds for VAT: a gross of $1,200 at 20% contains $200 of tax and $1,000 of goods.',
          'On one purchase the error is small, which is why it survives. In bookkeeping it is not small: a business that claims input tax by multiplying gross totals by the rate claims too much, and the correction arrives with interest.',
        ],
      },
      {
        h: 'Offers that are not percentages',
        p: [
          'Half the offers in a shop are not written as a percentage, and they have to be converted before they can be compared. Three for the price of two is 33.3% off, because you pay for two of three. Buy three, get one free is 25% off, because you pay for three of four. Twenty percent extra free is 16.7% off, because the extra is a share of the larger pack.',
          'A fixed amount off is the easiest to convert and the most often misread. $20 off an $80 item is 25% off; the same $20 off a $200 item is 10%. The dollar figure stays the same and the value halves, which is why the percentage is the fair comparison and the dollar amount is the one that gets advertised.',
          'Coupons stack on top of a discount, so the order matters again: 20% off then a $10 coupon is not the same as a $10 coupon then 20% off. Whether a coupon reduces the taxable amount depends on the jurisdiction and on whether the shop or the manufacturer is reimbursing it, so the safe reading is that tax is charged on the amount you actually hand over.',
        ],
      },
      {
        h: 'One $200 basket, three offers',
        p: [
          'The same basket, three ways: 20% off with a further 10% at the till, a straight 30% off, or $50 off. The stacked offer takes the price to $144, the 30% offer to $140, and the $50 coupon to $150. At 8.25% tax the totals are $155.88, $151.55 and $162.38.',
          'The straight 30% wins, and it wins for the reason the first section describes: the second discount in the stacked offer applies to a smaller base. The coupon is the worst of the three despite being the easiest to understand, because $50 is a quarter of $200 and the other two offers are worth more.',
          'None of this requires a calculator for a single purchase. It matters across a year of them, and it matters most in a business, where the same arithmetic appears on every invoice and every tax return.',
        ],
      },
      {
        h: 'Both directions, in one place',
        p: [
          'The discount calculator takes an original price and a discount percentage and returns the sale price and the amount saved, which is the first step in any stacking problem. Run it once per discount, feeding the reduced price into the next step.',
          'The sales tax and VAT calculator works in both directions: add tax to a net price, or extract tax from a gross total. It states the arithmetic on the page, so the divide-by-one-plus-rate step is visible rather than hidden.',
        ],
      },
    ],
    calculators: ['discount-calculator', 'percentage-calculator', 'sales-tax-vat'],
    related: ['unit-price-and-discounts', 'inflation-and-your-numbers'],
  },

  {
    slug: 'emergency-fund-basics',
    title: 'How Much Emergency Fund Do You Need?',
    description:
      'How to size an emergency fund, why it comes before investing or overpaying debt, and where to keep the money so it is available without losing value.',
    h1: 'How much emergency fund do you need?',
    standfirst:
      'The fund exists to stop a bad month turning into a bad year. Its size is a number you can calculate, and its location is a decision about access.',
    date: '2026-12-10',
    sections: [
      {
        h: 'What it is for',
        p: [
          'An emergency fund covers the expenses you cannot postpone: rent or mortgage, food, utilities, transport, insurance, minimum debt payments. It is not for holidays, and it is not an investment. Its job is to be there, in full, on the day you need it.',
          'The alternative to having one is borrowing at the worst possible moment. A $5,000 car repair put on a card at 22.9% and paid at $100 a month takes 164 months to clear and costs $11,307.83 in interest. The fund costs you the difference between a savings rate and an investment return. That is a cheap insurance premium.',
        ],
      },
      {
        h: 'How much',
        p: [
          'The usual range is three to six months of essential expenses. Three months suits a stable salary in a sector hiring steadily, or a two-income household where one income can carry the bills. Six months suits a single income, freelance work, a commission-based job, or an industry where a search takes time.',
          'Work from essentials, not from total spending. If rent, food, utilities and transport come to $1,800 a month, six months is $10,800, not six months of your whole paycheck. The number is usually smaller than people fear, which makes the goal easier to start.',
        ],
      },
      {
        h: 'Where to keep it',
        p: [
          'In an account you can reach within a day or two, with no penalty for withdrawal and no market risk. A savings account or a money market account fits. A fixed-term deposit usually does not, because the penalty for early access defeats the purpose.',
          'Keep it separate from your everyday account. Money in the current account gets spent, and a fund that is spent is not a fund. A separate account with a slightly worse rate is usually the better arrangement.',
        ],
      },
      {
        h: 'Building it without stalling everything else',
        p: [
          'A first milestone of one month of expenses is worth reaching quickly, because it covers most of the events that actually happen. After that, a fixed monthly amount towards the full target, treated as a bill rather than a leftover, is the way most people finish it.',
          'If you are also carrying high-interest debt, the split is a judgement. Paying the minimum on the card while building a small fund first is usually right, because the fund prevents the next emergency from going on the card. Above one month of expenses, the argument for directing everything at 22.9% debt gets stronger.',
        ],
      },
      {
        h: 'What to do with it afterwards',
        p: [
          'Leave it alone. Replenish it immediately after use, before resuming any other saving. Review the target when your expenses change, which happens after a move, a child, or a change in rent.',
          'Once it is full and stable, the money beyond it belongs somewhere else: pension contributions with a match, then long-term investments, then debt prepayment, in whatever order your rates make sensible.',
        ],
      },
      {
        h: "Where the fund sits in the order of operations",
        p: [
          "The order most planners converge on is: cover this month\u2019s bills, build one month of expenses, take any employer pension match, clear high-interest debt, finish three to six months of expenses, then invest for the long term.",
          "The order is not sacred and the steps overlap. Someone with a stable job and no dependants can move through the fund quickly and start investing earlier. Someone with variable income should hold more cash than the table suggests, because the fund is replacing income as well as absorbing shocks.",
          "What matters is that the fund is not skipped. Every other step assumes you will not need to borrow at the worst moment, and that assumption is the reason the fund exists. Once it is full, check it once a year against your actual expenses, and again after anything that moves them: a rent rise, a new child, a move.",
          "There is one exception worth naming. If you are carrying a card balance at 22.9% and have no savings at all, a small buffer of a few hundred dollars is usually worth building first, because it stops the next small emergency becoming new card debt. Above that, the rate on the debt should win until it is gone.",
          "A fund of one month of expenses, held in a separate account and left alone, covers the events that actually happen most often: a repair, a medical bill, a short gap between jobs. It does not need to be large to work. It needs to exist before the month it is needed.",
        ],
      },
      {
        h: 'Set the number, then the date',
        p: [
          'The savings goal calculator takes your target, your current balance and a monthly amount, and returns the date you get there, or the monthly amount needed for a deadline you choose.',
          'If the gap between what you can save and what you need feels impossible, run it at a zero interest rate first. The plan is then built on deposits alone, and any interest you earn is a bonus rather than an assumption you are relying on.',
        ],
      },
    ],
    calculators: ['savings-goal', 'credit-card-payoff', 'compound-interest'],
    related: ['pay-off-debt-or-save-first', 'how-much-to-save-each-month'],
  },
];
