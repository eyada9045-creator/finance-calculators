/* Article content, part 5: loan terms, biweekly payments, rate gaps,
   savings rate, compounding frequency and unit price. */

import { earlyPayoff } from '../assets/core.js';
import { fmtMoney, fmtNumber } from '../assets/format.js';

/* The biweekly figures on the page come from the same maths the calculator
   uses: one twelfth of the payment added to every monthly payment. */
const BIWEEKLY = earlyPayoff({ principal: 250000, annualRate: 6.5, years: 30, extraMonthly: 1580.17 / 12 });
const BIWEEKLY_CAR = earlyPayoff({ principal: 20000, annualRate: 6.5, years: 5, extraMonthly: 391.32 / 12 });

export const articlesE = [
  {
    slug: 'what-a-longer-loan-term-costs',
    title: 'What a Longer Loan Term Really Costs',
    description:
      'How a longer term changes a loan payment and total interest, with the arithmetic for a car loan and a mortgage, and when the longer term is the right call.',
    h1: 'What a longer loan term really costs',
    standfirst:
      'Stretching a loan lowers the payment and raises the price. One of those two numbers is quoted to you and the other is not.',
    date: '2026-12-12',
    sections: [
      {
        h: 'The payment is the visible half',
        p: [
          'Every lender quotes the monthly payment first, because that is the number that decides whether a loan fits a budget. The term is the dial that sets it. Add years and the payment falls, which is why the longer option always looks friendlier on the page you are shown.',
          'What the page does not put beside it is the total. A loan is a price for money over time, so more time means a higher price. The gap between two terms is arithmetic, and it is worth doing before a signature rather than after.',
        ],
      },
      {
        h: 'The same loan at three terms',
        p: [
          'Take $20,000 at 6.5%. Over three years the payment is $612.98 a month and the interest is $2,067.28. Over five years the payment drops to $391.32 and the interest rises to $3,479.38. Over seven years the payment is $296.99 and the interest is $4,947.05.',
          'Going from three years to five cuts the payment by 36% and raises the interest by 68%. From five years to seven it cuts the payment by a further 24% and raises the interest by 42%. The payment falls in a straight line. The interest climbs faster than that.',
        ],
      },
      {
        h: 'Why the interest climbs faster',
        p: [
          'Each payment is split between interest and principal. Interest is charged on the balance, so a bigger balance means a bigger interest slice and a smaller part that actually reduces what you owe. A longer term keeps the balance high for longer, which is exactly the period when most of each payment is interest.',
          'That is also why the final payments are almost all principal: the balance is small by then, so the interest charge is small. Stretching the term adds payments in the middle, in the years when the balance is still large enough to generate a serious charge every month.',
        ],
      },
      {
        h: 'The mortgage version, where the numbers are bigger',
        p: [
          'On a $250,000 mortgage at 6.5%, a 15-year term costs $2,177.77 a month and $141,998.31 in interest. A 30-year term costs $1,580.17 a month and $318,861.22 in interest.',
          'The payment is 27% lower and the interest is 125% higher, more than double. Over the life of the loan the difference is $176,862.91. That is the price of the smaller payment, and it is not spread evenly: most of it is paid in the second half of the loan.',
        ],
      },
      {
        h: 'What the smaller payment is buying',
        p: [
          'The gap between the two mortgage payments is $597.60 a month. Paid into an account at 4% for fifteen years, that difference grows to about $147,064, which is less than the $176,862.91 of interest the shorter term saves. At 6% it reaches about $173,793, which is roughly a wash, and at 6% there is risk attached that a fixed mortgage payment does not have.',
          'So on the pure arithmetic, the shorter term wins for anyone who would otherwise leave the difference in a savings account. It loses only if the difference is invested at a return above the mortgage rate after tax, and that outcome is not guaranteed when the comparison is made.',
        ],
      },
      {
        h: 'When the longer term is the right answer',
        p: [
          'A longer term is not automatically a mistake. Three situations justify it. The payment has to fit a budget that will not stretch, and a payment you cannot make is worse than interest you do not like. The difference is genuinely invested rather than spent. Or the borrower wants a low committed payment and intends to overpay when a year goes well.',
          'The 30-year mortgage with voluntary overpayments is the usual compromise, and it only works if the overpayments happen. A lower payment that gets absorbed into ordinary spending is not flexibility. It is a longer loan at a higher price.',
        ],
      },
      {
        h: 'How to decide in one calculation',
        p: [
          'Use the loan payment calculator to get the payment and the total interest at each term you are considering. Subtract the two payments, and ask what that difference would honestly earn if it went somewhere else. If the honest answer is nothing, take the shorter term.',
          'The loan comparison calculator puts two offers side by side, fees included. Comparing loans on the monthly payment alone is the mistake this page exists to prevent, and it is the one lenders are most comfortable with you making.',
        ],
      },
      {
        h: 'The one number to keep',
        p: [
          'Before signing, write down the payment, the term and the total interest for each option side by side. The first two are printed on the offer. The third is the one that decides which loan is cheaper, and it is the one you will not be handed.',
          'If two options come to the same total, take the one with the lower payment, because at that point the flexibility costs nothing. If they do not, the difference is the price of the shorter term, and it is worth knowing what you are buying with it.',
        ],
      },
    ],
    calculators: ['loan-payment', 'loan-comparison', 'mortgage-payment'],
    related: ['biweekly-payments-what-they-save', 'one-percent-on-a-loan', 'how-to-compare-two-loan-offers'],
  },

  {
    slug: 'biweekly-payments-what-they-save',
    title: 'Should You Switch to Biweekly Payments?',
    description:
      'Whether a biweekly mortgage plan is worth setting up: what the saving really comes from, what it costs to arrange, and the free way to get the same result.',
    h1: 'Should you switch to biweekly mortgage payments?',
    standfirst:
      'The saving is real. It comes from the extra payment, not from the calendar, and that matters because the extra payment is free.',
    date: '2026-12-12',
    sections: [
      {
        h: 'What a biweekly payment actually is',
        p: [
          'Instead of one payment a month, you pay half of it every two weeks. There are 52 weeks in a year, so that is 26 half payments, which is 13 full monthly payments rather than 12.',
          'The frequency is not the trick. The extra payment is. Once a year you make one more payment than the schedule asks for, and every dollar of it goes to principal, where it stops generating interest for the rest of the term.',
        ],
      },
      {
        h: 'The same thing without the paperwork',
        p: [
          'Because the mechanism is the extra payment, the same result comes from paying one twelfth extra each month, or from making a single additional payment once a year with a tax refund. The arithmetic is identical, and no lender needs to be involved.',
          'The only thing the biweekly schedule adds is that the extra payment happens automatically, spread across the year in small pieces. That is a real benefit for anyone who would not otherwise make it, and it is the entire reason the product exists.',
        ],
      },
      {
        h: 'On a $250,000 mortgage',
        p: [
          `At 6.5% over 30 years the monthly payment is $1,580.17 and the total interest is $318,861.22. Paying the biweekly equivalent, which is the same payment plus one twelfth of it each month, clears the loan in ${fmtNumber(BIWEEKLY.monthsWithExtra)} months, which is ${Math.floor(BIWEEKLY.monthsWithExtra / 12)} years and ${BIWEEKLY.monthsWithExtra % 12} months.`,
          `The interest in that case is ${fmtMoney(BIWEEKLY.interestWithExtra)}, a saving of ${fmtMoney(BIWEEKLY.interestSaved)}, and the loan ends ${Math.floor(BIWEEKLY.monthsSaved / 12)} years and ${BIWEEKLY.monthsSaved % 12} months early. Those are the numbers the advertisements are quoting, and they are correct.`,
        ],
      },
      {
        h: 'On a car loan, the saving is small',
        p: [
          `The same method on a $20,000 car loan at 6.5% over five years: the payment is $391.32 and the interest is $3,479.38. With the extra twelfth each month the loan ends in ${fmtNumber(BIWEEKLY_CAR.monthsWithExtra)} months and the interest falls to ${fmtMoney(BIWEEKLY_CAR.interestWithExtra)}.`,
          `That is a saving of ${fmtMoney(BIWEEKLY_CAR.interestSaved)} and ${BIWEEKLY_CAR.monthsSaved} months. Real, but modest, because the balance is small and the term is short. A biweekly plan is a mortgage tool, not a car loan tool.`,
        ],
      },
      {
        h: 'What the paid version costs against the free one',
        p: [
          `A lender or a third-party service may charge a setup fee, a per-payment charge, or both, to run a biweekly schedule. Compare that fee with the ${fmtMoney(BIWEEKLY.interestSaved)} of interest it is meant to save: on this mortgage a $400 setup fee still leaves the plan worth doing, while a $75 charge every year for 30 years would cost more than the interest it saves.`,
          'The free version is one twelfth of the payment added to each monthly payment, which needs no plan, no fee and no lender permission beyond what the mortgage already allows. If the only thing the paid plan adds is that the payment happens without you thinking about it, a standing order to your own account does the same job at no cost.',
        ],
      },
      {
        h: 'Why the mortgage saving is so much bigger',
        p: [
          'Two things scale together: the balance and the time. On a 30-year loan the balance stays in the hundreds of thousands for a decade, and every extra dollar of principal removes interest for the remaining twenty-odd years.',
          'On a five-year loan the balance is gone in sixty months regardless, so an extra payment can only save interest over a short window. The method is the same. The multiplier is the term.',
        ],
      },
      {
        h: 'What lenders charge for it',
        p: [
          'Some lenders set up biweekly plans for free, some charge a setup fee, and some charge a fee on every payment. A plan that costs $5 per payment takes $130 a year out of a saving that might be a few thousand, and a plan with a $400 setup fee eats the first months of progress.',
          'Ask what the plan costs before signing up, and compare it against the free version: pay monthly, add one twelfth to each payment, and check that the lender applies the extra to principal rather than to next month.',
        ],
      },
      {
        h: 'What it does not do',
        p: [
          'It does not change the interest rate. If the rate on the loan is well above what is available elsewhere, a refinance moves the number far more than any payment schedule. It does not remove the need for an emergency fund either, since the money going to the extra payment is money that is no longer liquid.',
          'Run the early loan payoff calculator with the extra amount set to one twelfth of the payment, and it will print the months saved and the interest saved for your own loan. If the answer is smaller than the effort, you know before you start.',
        ],
      },
      {
        h: 'The order of operations at the lender',
        p: [
          'Check that the extra money is applied to principal and not held as a credit toward next month. Some servicers park extra amounts until the next due date, which delays the interest saving by up to a month each time and quietly removes part of the benefit.',
          'A written instruction to apply all extra amounts to principal, sent once at setup, is enough with most lenders. Where a servicer cannot do it, the same result comes from raising the scheduled payment through the servicer\u2019s own form instead of sending separate amounts.',
          'On a mortgage with an escrow account, confirm the extra payment is not absorbed into the escrow balance. That mix-up is common, and it shows up as a monthly payment that rises for tax and insurance reasons while the loan itself barely moves. A statement with a separate principal curtailment line is the confirmation that the instruction was understood, and it is worth checking the first statement after setup rather than the twelfth.',
        ],
      },
    ],
    calculators: ['early-loan-payoff', 'mortgage-payment', 'loan-payment'],
    related: ['what-a-longer-loan-term-costs', 'one-percent-on-a-loan', 'how-loan-amortization-works'],
  },

  {
    slug: 'one-percent-on-a-loan',
    title: '1% Difference in Interest Rate: What It Costs',
    description:
      'Half a point on a mortgage, a car loan and a credit card, priced in dollars. Why the same rate difference costs so much more on a large, long balance.',
    h1: 'A one percent difference in interest rate: what it costs',
    standfirst:
      'Half a point sounds like nothing until it is multiplied by a large balance and thirty years.',
    date: '2026-12-12',
    sections: [
      {
        h: 'A rate is a price per year',
        p: [
          'An interest rate is not a fee you pay once. It is a price charged on the outstanding balance every period, which means the total cost depends on three things: the rate, the balance it is charged on, and how long the balance stays there.',
          'That is why the same rate difference is trivial on one loan and enormous on another. The rate is the smallest of the three inputs and the easiest to compare, which is why lenders quote it and shoppers focus on it.',
        ],
      },
      {
        h: 'The mortgage gap',
        p: [
          'On $250,000 over 30 years, 6.0% gives a payment of $1,498.88 and total interest of $289,595.47. At 6.5% the payment is $1,580.17 and the interest is $318,861.22. At 7.0% the payment is $1,663.26 and the interest is $348,772.25.',
          'Each half point costs about $81 a month and about $29,000 over the term. A full point, from 6.0% to 7.0%, costs $164.38 a month and $59,176.78 in total. That is the number to hold in mind when a lender offers a rate that is close to another lender\u2019s rate.',
        ],
      },
      {
        h: 'The car loan gap',
        p: [
          'On $20,000 over five years, 6.5% gives a payment of $391.32 and interest of $3,479.38. At 7.5% the payment is $400.76 and the interest is $4,045.54.',
          'One full point costs $9.44 a month and $566.16 in total. It matters, but it is a different order of magnitude from the mortgage, and it explains why people shop hard for a mortgage and shrug at a car loan rate.',
        ],
      },
      {
        h: 'The credit card gap',
        p: [
          'Cards are a different case again, because the balance is not paid down on a schedule. On $5,000 repaid at $150 a month, a 22% card takes about 52 months and costs about $2,798 in interest. At 26% the same payment takes about 60 months and costs about $3,964.',
          'Four points, on a balance a tenth the size of the mortgage, costs $1,166 and eight extra months. The rate is high enough that the balance barely moves in the early months, so the term stretches and the interest compounds against the borrower.',
        ],
      },
      {
        h: 'What buys a better rate',
        p: [
          'For a mortgage: a larger deposit, a shorter term, a property the lender values easily, and a clean credit history. For a car loan: a newer vehicle, a shorter term, and a deposit. For a card: history, utilisation and the willingness to move the balance to a cheaper product.',
          'Shopping is the cheapest of all of them. A half point on a $250,000 mortgage is $29,000, and the work involved is a few phone calls and a few applications. No other hour of effort in personal finance pays that well.',
        ],
      },
      {
        h: 'Paying points to buy the rate down',
        p: [
          'A lender may offer a lower rate in exchange for an upfront fee, usually expressed as a percentage of the loan. One point on a $250,000 mortgage is $2,500, and it might cut the rate from 6.5% to 6.25%.',
          'That cut lowers the payment by $40.88 a month, which is $490.52 a year, so the fee takes about 5.1 years to earn back. Keep the loan longer than that and the points pay. Sell or refinance sooner and they do not.',
        ],
      },
      {
        h: 'The comparison to run',
        p: [
          'Use the loan comparison calculator to put both offers in the same units. A rate on its own is not comparable when fees differ, and an APR is not comparable across products with different terms.',
          'The number that settles it is the total paid: every payment plus every fee. Two loans that look similar on the rate can differ by thousands on that figure, and the difference always has a cause you can name once you see it.',
        ],
      },
      {
        h: 'Fixed and variable, and the price of certainty',
        p: [
          'A fixed rate is a price for certainty. A variable rate is usually a discount in exchange for carrying the risk yourself. The size of the discount is printed on the offer; the size of the risk is not, which is why the fixed option often looks expensive right up until rates move.',
          'The comparison that settles it is not the starting rate but the total paid under a few plausible paths. If a variable loan one point below the fixed rate would still be cheaper after two increases, the discount is doing real work. If the gap closes after one, the fixed rate is the better purchase.',
          'Either way, the gap between the two rates is priced in dollars by the loan payment calculator, and the decision belongs to whoever has to live with the payment if it rises. On a fixed loan the payment in year fifteen is the same as the payment in year one. On a variable one it is not, and that difference is invisible in the starting rate.',
        ],
      },
    ],
    calculators: ['loan-payment', 'loan-comparison', 'credit-card-payoff'],
    related: ['what-a-longer-loan-term-costs', 'biweekly-payments-what-they-save', 'apr-versus-interest-rate'],
  },

  {
    slug: 'savings-rate-versus-return',
    title: 'Savings Rate vs Rate of Return: Which Matters More?',
    description:
      'What happens to a retirement balance when you add fifty dollars a month compared with adding a full point of return, over thirty years and over forty.',
    h1: 'Savings rate versus rate of return: which matters more?',
    standfirst:
      'Two dials control a retirement balance. One is certain and the other is not, and the certain one usually moves the number more.',
    date: '2026-12-12',
    sections: [
      {
        h: 'Two dials',
        p: [
          'A retirement projection has two inputs that a person controls: how much goes in each month, and what the money earns. Everything else, such as how long you live or what inflation does, is outside your hands.',
          'The two dials are not equally easy to turn. A contribution is a decision you make once and then repeat. A return is an outcome you hope for and cannot order. That difference decides which one deserves attention first.',
        ],
      },
      {
        h: 'The same thirty years at three contributions',
        p: [
          'At 6% a year, $200 a month for thirty years grows to about $200,903. At $250 a month the balance is about $251,129. At $300 a month it is about $301,355.',
          'The contributions themselves are $72,000, $90,000 and $108,000. Everything above those figures is growth. Each extra $50 a month adds about $50,226 to the final balance, because the money is invested for most of the thirty years.',
        ],
      },
      {
        h: 'One more point of return',
        p: [
          'Now leave the contribution at $200 and raise the return from 6% to 7%. The balance becomes about $243,994.',
          'That is less than the $251,129 produced by $250 a month at 6%. Fifty dollars a month more beats a full extra point of return over thirty years, and the fifty dollars is a decision while the extra point is a hope.',
        ],
      },
      {
        h: 'Why the contribution wins early',
        p: [
          'The return acts on the balance, and early on the balance is small. A point of return on a $10,000 balance is $100 a year. Fifty dollars a month is $600 a year, added whether the market cooperates or not.',
          'The contribution also compounds, because it is invested as soon as it arrives. A dollar contributed in year one has thirty years to grow, while a dollar contributed in year twenty-nine has one. Raising the contribution early is worth far more than raising it late, which is the one place where time is on your side.',
        ],
      },
      {
        h: 'Where the return wins',
        p: [
          'The answer flips with a longer horizon. Over forty years, $200 a month at 6% grows to about $398,298. At 7% it grows to about $524,962. The same one point is worth $126,664 there, against $43,091 over thirty years.',
          'That is not an argument for chasing return. It is a reminder that the comparison depends on the horizon, and that a long horizon is exactly when a low-cost, diversified return is worth arranging properly rather than gambling on.',
        ],
      },
      {
        h: 'Fees are a negative return',
        p: [
          'A two point annual fee turns a 6% return into roughly 4%. Over thirty years, $200 a month at 4% grows to about $138,810, against $200,903 at 6%. The fee costs $62,093, which is more than the fifty dollars a month adds over the same period.',
          'Fees are also the one input that is knowable in advance. You cannot control the market return, but you can usually find out what a fund charges before you buy it, and that number is a permanent subtraction from whatever the market does.',
        ],
      },
      {
        h: 'What to do with the next fifty dollars',
        p: [
          'Raise the automatic contribution first, because it is certain and because it is the only dial that cannot go down without your permission. Then check fees, since they are a known cost subtracted from an unknown return. Only then worry about the return itself.',
          'Use the retirement savings calculator to see the balance at your own numbers, and the savings goal calculator when the target is a fixed amount rather than an age. Enter the return after inflation if you want the figure in today\u2019s money, which is the version you can actually reason about. Change one input at a time and the effect of each one is visible.',
        ],
      },
      {
        h: 'The contribution you can actually keep',
        p: [
          'A contribution rate that needs perfect months is not a plan. The number to raise is the one you can pay in a bad month, because a contribution that gets paused twice a year is worth less than a smaller one that never stops.',
          'Automating the transfer removes the monthly decision, which is the main reason contributions get missed. It also makes the rate easier to raise later, in small steps, without rearranging anything else.',
          'The balance is not the point either. A larger balance buys a larger income, and the income is what the plan is for. A common rule of thumb is to draw about 4% of the balance a year, adjusted for inflation, so $250,000 produces roughly $10,000 a year before tax. It is a rough guide rather than a guarantee, and it is the figure to hold against the spending you actually expect. A plan that only works at 6% has a known failure mode, and it is worth testing the lower figure first.',
        ],
      },
    ],
    calculators: ['savings-goal', 'retirement-savings', 'compound-interest'],
    related: ['compounding-frequency-explained', 'unit-price-and-discounts', 'how-much-to-save-each-month'],
  },

  {
    slug: 'compounding-frequency-explained',
    title: 'Compounding Frequency: Daily vs Monthly vs Annual',
    description:
      'Yearly, monthly and daily compounding on the same nominal rate, priced over ten years, plus what APR and APY really mean and which one to compare.',
    h1: 'Compounding frequency: daily, monthly or annual',
    standfirst:
      'The difference between yearly and daily compounding on the same rate is real, and smaller than almost anyone expects.',
    date: '2026-12-12',
    sections: [
      {
        h: 'The nominal rate is not the rate you get',
        p: [
          'A quoted rate is a promise about how interest is calculated, not a prediction of what an account will pay over a year. If interest is credited and added to the balance more than once a year, the later credits are charged on the earlier ones, and the year ends higher than the rate suggests.',
          'That extra is compounding, and its size depends on how often the credit happens. The frequency is the dial, and the difference between the settings is smaller than the marketing around them implies.',
        ],
      },
      {
        h: '$10,000 at 5% for ten years',
        p: [
          'Compounded once a year, $10,000 at 5% becomes $16,288.95 after ten years. Twice a year it is $16,386.16. Four times a year, $16,436.19. Monthly, $16,470.09. Daily, $16,486.65.',
          'The total spread from yearly to daily is $197.70 on a $10,000 balance over a decade. The absolute ceiling, compounding continuously, is $16,487.21, which is 56 cents above daily. Beyond daily there is almost nothing left to collect.',
        ],
      },
      {
        h: 'APR and APY',
        p: [
          'The annual percentage rate is the nominal rate. The annual percentage yield is what the account actually pays over a year once compounding is included. A 5% rate compounded monthly has an APY of 5.1162%. Compounded daily, the APY is 5.1267%.',
          'The gap looks trivial and is trivial on a savings account. It is not trivial on a credit card, where the balance can be in the thousands and the rate is five times higher. The principle is the same; only the scale changes.',
        ],
      },
      {
        h: 'Where frequency matters',
        p: [
          'Credit cards often use a daily balance method, which is why the interest on a card can exceed one twelfth of the APR for a month in which the balance moved. Loans quoted at a nominal annual rate behave the same way as savings, in the borrower\u2019s favour only if the frequency is low.',
          'When comparing two products, compare APY with APY and APR with APR. A loan quoted at 12% compounded monthly costs more than one quoted at 12% compounded annually, even though both say 12%.',
        ],
      },
      {
        h: 'Where it barely matters',
        p: [
          'On a savings account, the difference between monthly and daily compounding on a 5% rate is about one hundredth of a percentage point of APY. On $10,000 that is about a dollar a year.',
          'Marketing departments know this and advertise daily compounding anyway, because it sounds like more. It is more, and it is not the reason to choose an account. The rate, the fees and the access to your money matter far more.',
        ],
      },
      {
        h: 'What actually moves the number',
        p: [
          'Three things dominate compounding frequency: the rate, the time, and whether you keep adding money. Over thirty years, $200 a month at 6% grows to about $200,903, while the same contributions at 7% reach about $243,994.',
          'That one point of return is worth $43,091 over thirty years. Changing the compounding frequency on the same rate is worth a few hundred dollars at most. The order of importance is not close, and it is worth keeping in mind when a product leads with its compounding schedule.',
        ],
      },
      {
        h: 'The convention used here',
        p: [
          'Every calculator on this site compounds monthly, divides the annual rate by twelve, and assumes payments at the end of each month. That is the convention used by most consumer loans and most savings products in the United States.',
          'Where a product differs, the page says so. If a bank compounds daily and credits monthly, the difference over a year is small enough that the monthly convention gives a figure within a few dollars, and the page states the assumption rather than hiding it.',
        ],
      },
      {
        h: 'A worked comparison of two accounts',
        p: [
          'Two accounts both advertise 4%. The first compounds yearly and the second monthly. On $5,000 held for five years, the first pays $1,083.26 of interest and the second $1,104.98, a difference of about $22.',
          'The gap is real and small, and it is smaller than the difference in fees between two funds or the difference in rate between two accounts. Compare APY to see it, then look at the rate, because the rate is where the money is.',
          'Frequency matters most when a product quotes a nominal rate and hides the compounding. A loan at 12% compounded monthly is an effective 12.68% a year, so a borrower comparing it with a 12% annual loan on the headline is comparing two different prices.',
          'The same multiplication explains why a card balance charged daily can grow faster than a monthly calculation suggests when the balance changes during the month, which is the case for anyone who spends and repays within the same cycle. A card that charges interest on the average daily balance is the clearest example of a frequency decision that costs money in a way the headline rate does not describe.',
        ],
      },
    ],
    calculators: ['compound-interest', 'savings-goal', 'cagr'],
    related: ['savings-rate-versus-return', 'unit-price-and-discounts', 'simple-vs-compound-interest'],
  },

  {
    slug: 'unit-price-and-discounts',
    title: 'Unit Price vs Discount: Which Saves You More?',
    description:
      'How to compare packs by price per gram or per litre, what a percentage on a label is worth, and why 20% extra free is less than 20% off.',
    h1: 'Unit price against the discount on the label',
    standfirst:
      'A percentage on the label says what the shop did. The price per gram says what you pay, and the two disagree more often than not.',
    date: '2026-12-12',
    sections: [
      {
        h: 'Two packs, one question',
        p: [
          'A 500 gram pack at $12 and a 375 gram pack at $9 sit on the same shelf. The larger one costs more, which is expected, and the smaller one looks like the value option because the number on the label is smaller.',
          'Divide both by weight and the picture changes. $12 for 500 grams is $2.40 per 100 grams. $9 for 375 grams is also $2.40 per 100 grams. They are the same price per gram, and the only decision left is how much you will actually use.',
        ],
      },
      {
        h: 'The comparison that does find a difference',
        p: [
          'A third pack, 150 grams for $4.50, works out at $3.00 per 100 grams. That is 25% more per gram than the other two, and no label on the shelf says so.',
          'This is the whole method: divide the price by the size, and compare the results in the same unit. Per 100 grams, per litre, per wash, per sheet. Any unit works as long as both sides of the comparison use it, and the smaller the unit the easier the numbers are to compare.',
        ],
      },
      {
        h: 'Percentages that look bigger than they are',
        p: [
          'Twenty percent extra free is not twenty percent off. You pay for 100 units and receive 120, so the price per unit falls to 100 divided by 120, which is 0.8333. That is a discount of 16.7%, not 20%.',
          'The same asymmetry runs the other way when a pack shrinks. A 20% cut in the contents at the same price is a 25% price increase per unit, because you are now paying the same money for 80% of the product. The percentage on the pack and the percentage on your cost are never the same number unless nothing changes.',
        ],
      },
      {
        h: 'Shrinkflation: the pack changes, the price does not',
        p: [
          'The quiet version of a price rise is a smaller pack at the same price. A 500 gram pack becoming 450 grams is an 11.1% rise per gram, and it arrives without a new price tag, often with a new design on the front. A litre becoming 900 millilitres is the same 11.1%.',
          'The arithmetic is the reciprocal of the reduction: divide the old size by the new size and subtract one. 500 divided by 450 is 1.111, so the cost per gram rises by 11.1%. A 25% cut in size is a 33.3% rise in cost, which is why the reductions are usually smaller than that.',
          'Unit pricing is the only figure that catches it, because it is the only figure on the shelf that is expressed per amount rather than per pack. Where the shelf label does not print one, one division on a phone gives it, and the items bought most often are the ones worth dividing.',
        ],
      },
      {
        h: 'Offers that are the same offer',
        p: [
          'Three for the price of two is 33.3% off, since you pay for two and take three. Buy three, get one free is 25% off, since you pay for three and take four. Those two offers sound similar, and the first is a third bigger than the second: 33.3% against 25%.',
          'Multiply out the fractions before comparing them: paying for two of three is 0.667 of the price, and paying for three of four is 0.75. The first is the better offer, and it is usually the one described in the smaller print.',
          'The comparison only holds if you would have bought three. An offer that adds two extra units to a purchase you did not plan costs the price of two, which is more than spending nothing, and the saving on the label is a saving against a purchase you were not going to make.',
        ],
      },
      {
        h: 'When a discount costs money',
        p: [
          'A discount only saves money if you would have bought the item at the higher price. The same test applies to bulk buying: a larger pack at a lower unit price is a saving only if the extra is used before it spoils, and food waste is a real cost that never appears on a receipt.',
          'The unit price answers which pack is cheaper. It does not answer whether to buy either, and it does not price the storage, the freezer space or the attention needed to use the extra before it turns.',
        ],
      },
      {
        h: 'A three second check',
        p: [
          'Divide the price by the size, and compare per 100 grams or per litre. If two packs come out equal, buy the size you will finish. If one is clearly cheaper per unit, buy that one only if the extra quantity gets used.',
          'The discount calculator does the arithmetic for a single offer, and the sales tax calculator handles the tax that follows it. The order of discounts and tax is worked through in the guide on discounts and sales tax, because it is a different mistake from the one this page is about.',
        ],
      },
      {
        h: 'Price per unit in the shop and online',
        p: [
          'Shops in many countries are required to print a unit price on the shelf label, usually in small type beside the price. Online shops often print one too, though not always, and the unit can change between products, from per 100 grams to per kilogram, which makes a direct comparison harder than it looks.',
          'The same comparison works for anything sold in packs: paper by the sheet, coffee by the gram, fuel by the litre, data by the gigabyte. The units differ and the method does not.',
          'One caution: a unit price compares what is in the pack, not what is useful in it. Two packs of the same weight can differ in how much is edible or left in the container, and the cheaper unit price is then the worse buy. Reading the label for what the pack contains, and not only for how much it weighs, is the second half of the check.',
        ],
      },
    ],
    calculators: ['discount-calculator', 'sales-tax-vat', 'percentage-calculator'],
    related: ['discounts-and-sales-tax', 'savings-rate-versus-return'],
  },
];
