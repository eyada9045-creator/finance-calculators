/* Depth layer, part 3: savings, investing and retirement.
   Same four additions, same rule about computed figures. */

import { fmtMoney, fmtNumber, fmtPct, monthsText } from '../assets/format.js';

export const depthInvesting = {
  'compound-interest': {
    reading: [
      (v, d) =>
        `The balance is ${fmtMoney(
          d.futureValue
        )}, and the two figures under it are the ones that matter. You put in ${fmtMoney(
          d.contributions
        )} of your own money; the other ${fmtMoney(
          d.interest
        )} is what compounding added, which is ${fmtPct(
          (d.interest / d.futureValue) * 100,
          1
        )} of the final balance.`,
      (v, d) =>
        `The effective annual rate is ${fmtPct(
          d.effectiveAnnual * 100,
          2
        )}, slightly above the quoted ${fmtPct(
          v.annualRate,
          2
        )} because interest is credited more than once a year. That gap is real and smaller than most people expect: frequency is the least influential of the three inputs, and time is the most influential.`,
      'Read the balance as a sum of two things, not one. Contributions are certain and linear; growth is neither. A projection where growth is most of the balance is a projection that depends on an assumption, so run it at a lower rate before planning around it.',
    ],
    ladder: {
      h: 'The same plan over different horizons',
      axis: 'Years',
      param: 'years',
      values: [1, 5, 10, 20, 30],
      label: (value) => `${value} ${value === 1 ? 'year' : 'years'}`,
      caption: 'Balance, contributions and growth on $10,000 plus $500 a month at 7%',
      columns: [
        { key: 'futureValue', label: 'Balance' },
        { key: 'contributions', label: 'You put in' },
        { key: 'interest', label: 'Growth' },
      ],
      note: 'Watch the ratio between the last two columns. At one year almost the whole balance is your money. By thirty years the growth is several times what you contributed. Nothing about the monthly amount changed between the rows, which is the clearest argument for starting early that arithmetic can make.',
    },
    examples: [
      {
        label: 'A lump sum with no monthly contributions',
        inputs: { initial: 25000, monthlyContribution: 0, annualRate: 6, years: 20, periodsPerYear: 12 },
        text: (v, d) =>
          `$25,000 left alone at 6% for twenty years becomes ${fmtMoney(
            d.futureValue
          )}, all of it growth beyond the original deposit. With no contributions the result depends entirely on the rate holding, which is the assumption to test at 4% and 8% before relying on it.`,
      },
      {
        label: 'A small monthly amount over forty years',
        inputs: { initial: 0, monthlyContribution: 150, annualRate: 6, years: 40, periodsPerYear: 12 },
        text: (v, d) =>
          `$150 a month, nothing to start with: ${fmtMoney(
            d.futureValue
          )} after forty years, of which ${fmtMoney(
            d.contributions
          )} is your money. The contributions are less than a fifth of the balance, and they are the only part that was certain.`,
      },
      {
        label: 'Annual compounding instead of monthly',
        inputs: { initial: 10000, monthlyContribution: 500, annualRate: 7, years: 10, periodsPerYear: 1 },
        text: (v, d) =>
          `The same plan with interest credited once a year gives ${fmtMoney(
            d.futureValue
          )}, against a higher figure with monthly compounding. The difference over ten years is a few hundred dollars on a balance of over $100,000, which is why the rate and the horizon deserve more attention than the frequency.`,
      },
    ],
    useCases: [
      {
        h: 'Projecting a savings plan',
        p: 'Enter what you have now, what you add each month, and a rate you can defend. The split between contributions and growth tells you how much of the result depends on the market and how much on you.',
      },
      {
        h: 'Comparing two savings accounts',
        p: 'The effective annual rate is the number to compare, not the quoted one, because accounts credit interest at different frequencies. Enter each account rate with its compounding frequency and compare the effective figure.',
      },
      {
        h: 'Checking a debt projection in reverse',
        p: 'The same formula runs against you on a balance you do not pay down. Enter a card balance as the starting amount with no contributions and the card rate to see what compounding does when it is working in the other direction.',
      },
    ],
  },

  'simple-interest-calculator': {
    reading: [
      (v, d) =>
        `Simple interest on these numbers is ${fmtMoney(
          d.interest
        )}, which is ${fmtMoney(
          d.yearlyInterest
        )} a year for ${fmtNumber(
          v.years
        )} years, and the total to repay or receive is ${fmtMoney(d.total)}.`,
      'The interest is the same amount every year because the calculation never looks at anything except the original principal. That is the definition, and it is why simple interest is easy to check by hand: principal times rate times years.',
      'Read the share of principal as the cost of the borrowing over the whole term: on these numbers the interest is a known percentage of what was borrowed, not a compounding figure. If a loan or an account quotes simple interest, that is the whole cost; if it compounds, the same quoted rate costs more.',
    ],
    ladder: {
      h: 'The same rate over different periods',
      axis: 'Term',
      param: 'years',
      values: [1, 2, 3, 5, 10, 20],
      label: (value) => `${value} ${value === 1 ? 'year' : 'years'}`,
      caption: 'Interest and total on $10,000 at 5% simple interest',
      columns: [
        { key: 'interest', label: 'Interest' },
        { key: 'total', label: 'Total' },
      ],
      note: 'The interest column is a straight line: the same amount is added every year. Compare it with the compound interest calculator on the same numbers and the gap between the two is the cost of compounding, which grows with the term and stays small at the start.',
    },
    examples: [
      {
        label: 'A $2,000 loan at 8% simple interest for 18 months',
        inputs: { principal: 2000, annualRate: 8, years: 1.5 },
        text: (v, d) =>
          `Interest of ${fmtMoney(d.interest)} on ${fmtMoney(
            v.principal
          )}, for a total of ${fmtMoney(
            d.total
          )}. Fractional terms work the same way: the rate is per year, so a year and a half earns one and a half years of interest.`,
      },
      {
        label: 'A $50,000 sum at 4% for 10 years',
        inputs: { principal: 50000, annualRate: 4, years: 10 },
        text: (v, d) =>
          `${fmtMoney(d.interest)} of interest over ten years, ${fmtMoney(
            d.total
          )} in total. Left to compound at the same rate the balance would be higher, which is the difference between an interest-bearing note and a compounding account.`,
      },
    ],
    useCases: [
      {
        h: 'Checking a simple-interest loan or note',
        p: 'Some family loans, car finance arrangements and promissory notes are written on simple interest. Enter the amount, rate and term to see the interest and the total, which is what the document will say.',
      },
      {
        h: 'Comparing a simple-interest offer with a compounding one',
        p: 'Run the same numbers here and in the compound interest calculator. The difference is what compounding adds, and it is the reason two offers quoting the same rate can cost different amounts.',
      },
      {
        h: 'Working out what a short-term arrangement costs',
        p: 'For a loan measured in months rather than years, simple interest is often how the cost is quoted. Enter a fractional term to see the interest for the period you actually need the money.',
      },
    ],
  },

  'savings-goal': {
    reading: [
      (v, d) =>
        `The result comes in two halves. At ${fmtMoney(
          v.monthlyContribution
        )} a month the goal takes ${fmtNumber(
          d.monthsToReach
        )} months, which is ${monthsText(
          d.monthsToReach
        )}, and the balance at that point is ${fmtMoney(d.projected)}.`,
      (v, d) =>
        `To hit the deadline of ${fmtNumber(d.goalMonths)} months you would need ${fmtMoney(
          d.requiredMonthly
        )} a month. The gap between that figure and the one you entered is the decision: raise the contribution, move the date, or lower the target.`,
      'The required monthly amount is the useful half of the result, because a deadline is usually fixed and a contribution is not. Read it as the price of the date, and if it is more than you can hold in a bad month, change the date rather than the plan.',
    ],
    ladder: {
      h: 'What different monthly amounts do to the same goal',
      axis: 'Each month',
      param: 'monthlyContribution',
      values: [150, 200, 300, 400, 500, 700],
      label: (value) => fmtMoney(value),
      caption: 'Time to reach $20,000 from $2,000 at 4%, by monthly contribution',
      columns: [
        { key: 'monthsToReach', label: 'Months needed', fmt: 'number' },
        { key: 'projected', label: 'Balance at the deadline' },
      ],
      note: 'The first column falls faster than the contribution rises, because each extra dollar is added earlier in the schedule and earns for longer. The second column is the balance at the deadline you set, so it shows what each contribution delivers by that date rather than what it eventually becomes.',
    },
    examples: [
      {
        label: 'A $3,000 holiday in 8 months, starting from nothing',
        inputs: { target: 3000, current: 0, annualRate: 4, monthlyContribution: 300, monthsGoal: 8 },
        text: (v, d) =>
          `A short goal is won by the contribution, not the rate. You need ${fmtMoney(
            d.requiredMonthly
          )} a month for eight months. The interest over that period is a few dollars, so plan on deposits alone and treat any interest as a bonus.`,
      },
      {
        label: 'A $40,000 house deposit in 5 years',
        inputs: { target: 40000, current: 8000, annualRate: 4, monthlyContribution: 500, monthsGoal: 60 },
        text: (v, d) =>
          `Five years needs ${fmtMoney(
            d.requiredMonthly
          )} a month from $8,000 at 4%. If inflation runs at 3% over those five years, the deposit you actually need is about $46,400, so inflate the target before entering it and the monthly figure will be the honest one.`,
      },
      {
        label: 'A goal with no interest at all',
        inputs: { target: 12000, current: 1000, annualRate: 0, monthlyContribution: 400, monthsGoal: 24 },
        text: (v, d) =>
          `With a zero rate the plan is deposits alone: ${fmtNumber(
            d.monthsToReach
          )} months at ${fmtMoney(
            v.monthlyContribution
          )}. Running the plan at zero is a useful test, because it shows whether the goal survives the rate assumption failing.`,
      },
    ],
    useCases: [
      {
        h: 'Turning a deadline into a monthly amount',
        p: 'Most savings goals start with a date, not an amount. Enter the target, the date and what you already have, and read the required monthly figure. If it is unaffordable, the date is the input to change.',
      },
      {
        h: 'Checking progress against a goal',
        p: 'Update the current balance once a month and run the same calculation. The months remaining is the number to track, and it moves faster than the balance does once the contributions are steady.',
      },
      {
        h: 'Splitting several goals',
        p: 'Run the calculator once per goal and add the monthly amounts. A deposit, a car and a holiday running at the same time are three required contributions, and the total is either affordable or it is not, which is better known before any of them is committed to.',
      },
    ],
  },

  'roi': {
    reading: [
      (v, d) =>
        `The profit is ${fmtMoney(d.profit)}, which is a total return of ${fmtPct(
          d.totalReturn,
          2
        )} on a cost of ${fmtMoney(v.cost)}. Those two figures describe the same outcome in different units.`,
      (v, d) =>
        `The annualized return is ${fmtPct(
          d.annualized,
          2
        )} a year. This is the number that makes investments comparable, because a 35% return over three years is not a 35% return per year: it is the equivalent of ${fmtPct(
          d.annualized,
          2
        )} compounded annually.`,
      'Read the annualized figure against the risk and the effort. A 10% annualized return on a passive index fund and the same figure on a rental property are not equivalent: the property involves work, capital that is hard to withdraw, and costs the ROI does not see, such as repairs and vacancy.',
    ],
    ladder: {
      h: 'The same profit over different holding periods',
      axis: 'Years held',
      param: 'years',
      values: [1, 2, 3, 5, 10],
      label: (value) => `${value} ${value === 1 ? 'year' : 'years'}`,
      caption: 'A $10,000 investment that ends at $13,500, by holding period',
      columns: [
        { key: 'profit', label: 'Profit' },
        { key: 'totalReturn', label: 'Total return', fmt: 'pct' },
        { key: 'annualized', label: 'Annualized', fmt: 'pct' },
      ],
      note: 'The first two columns never change, because the start and end values do not. The third column collapses as the holding period lengthens: the same $3,500 is a 35% total return whether it took one year or ten, and the annual rate it represents falls from 35% to about 3%. That is the difference between a good year and a good decade.',
    },
    examples: [
      {
        label: 'A short flip: $4,000 in, $4,800 out after 8 months',
        inputs: { cost: 4000, finalValue: 4800, years: 0.667 },
        text: (v, d) =>
          `A 20% total return in eight months annualizes to ${fmtPct(
            d.annualized,
            2
          )}. That number is arithmetically correct and practically useless, because the outcome is not repeatable and the annualizing assumes it is. Short holding periods exaggerate annualized figures.`,
      },
      {
        label: 'A rental property: $60,000 in, $95,000 out after 12 years',
        inputs: { cost: 60000, finalValue: 95000, years: 12 },
        text: (v, d) =>
          `A total return of ${fmtPct(d.totalReturn, 2)} over twelve years is ${fmtPct(
            d.annualized,
            2
          )} annualized on the capital alone. Rent received along the way is not in this figure, and neither are repairs, vacancy or the mortgage interest that financed the purchase. A property ROI is only meaningful once those are in it.`,
      },
      {
        label: 'A loss: $10,000 in, $7,500 out after 3 years',
        inputs: { cost: 10000, finalValue: 7500, years: 3 },
        text: (v, d) =>
          `A negative result is still a result: a total return of ${fmtPct(
            d.totalReturn,
            2
          )}, which annualizes to ${fmtPct(d.annualized, 2)}. The calculator does not refuse negative numbers, which matters because a projection that only handles gains is a projection that hides half the outcomes.`,
      },
    ],
    useCases: [
      {
        h: 'Comparing two investments of different lengths',
        p: 'Total return says which made more money; the annualized figure says which was more efficient with the capital and the time. Compare annualized figures when the holding periods differ, and totals when they do not.',
      },
      {
        h: 'Checking a business or a project return',
        p: 'Enter the money committed and the value recovered to see the return before any financing. That is the number to compare with the cost of borrowing, because a project earning less than the loan rate destroys value even when it is profitable.',
      },
      {
        h: 'Working out whether a sale was worth it',
        p: 'Include the costs of buying and selling in the cost figure, and any income received along the way as part of the final value. A return calculated on the headline price is the figure that flatters a sale.',
      },
    ],
  },

  'cagr': {
    reading: [
      (v, d) =>
        `The compound annual growth rate is ${fmtPct(
          d.cagr,
          2
        )} a year. That is the steady rate which would take ${fmtMoney(
          v.startValue
        )} to ${fmtMoney(
          v.endValue
        )} over ${fmtNumber(
          v.years
        )} years, so it is the rate that matches what happened to the money.`,
      (v, d) =>
        `The multiple is ${fmtNumber(
          d.multiple,
          2
        )} times the starting value, which is a total growth of ${fmtPct(
          d.totalGrowth,
          2
        )}. Total growth and CAGR describe the same outcome; only the CAGR is comparable across different holding periods.`,
      'Read the CAGR as a description of two endpoints, not as the return you experienced. It says nothing about the path: a fund that fell by half and then recovered can have the same CAGR as one that rose steadily, and the two are very different to hold.',
    ],
    ladder: {
      h: 'The same growth over different periods',
      axis: 'Years',
      param: 'years',
      values: [1, 2, 3, 5, 7, 10],
      label: (value) => `${value} ${value === 1 ? 'year' : 'years'}`,
      caption: 'A move from $10,000 to $19,000, by the number of years it took',
      columns: [
        { key: 'multiple', label: 'Multiple', fmt: 'decimal' },
        { key: 'totalGrowth', label: 'Total growth', fmt: 'pct' },
        { key: 'cagr', label: 'CAGR', fmt: 'pct' },
      ],
      note: 'The middle column is fixed at 90%, and the last column falls steeply as the period lengthens. A 90% gain is spectacular in one year, respectable in five, and close to a savings account over ten. Any quoted return should be read with its period attached.',
    },
    examples: [
      {
        label: 'A fund that fell and recovered',
        inputs: { startValue: 10000, endValue: 7500, years: 2 },
        text: (v, d) =>
          `A 50% fall followed by a 50% rise ends at $7,500, which is a CAGR of ${fmtPct(
            d.cagr,
            2
          )} a year even though the average of the two yearly returns is zero. This is the case that shows why the arithmetic average is the wrong number to quote.`,
      },
      {
        label: 'A ten-year investment that tripled',
        inputs: { startValue: 5000, endValue: 15000, years: 10 },
        text: (v, d) =>
          `Tripling in ten years is ${fmtNumber(d.multiple, 2)} times the money, a total growth of ${fmtPct(
            d.totalGrowth,
            2
          )}, and a CAGR of ${fmtPct(
            d.cagr,
            2
          )}. The rule of 72 agrees closely: 72 divided by 11.6 is about 6.2 years to double.`,
      },
      {
        label: 'A one-year move annualized',
        inputs: { startValue: 20000, endValue: 23600, years: 1 },
        text: (v, d) =>
          `In a single year the CAGR equals the total return, ${fmtPct(
            d.cagr,
            2
          )}. Annualizing a one-year figure adds nothing, and annualizing a one-month figure adds a misleading amount.`,
      },
    ],
    useCases: [
      {
        h: 'Comparing funds or portfolios held for different periods',
        p: 'A three-year total return and a seven-year total return cannot be compared directly. Convert both to a CAGR and the comparison becomes fair, provided fees and taxes are treated the same way on both sides.',
      },
      {
        h: 'Checking a quoted return',
        p: 'If a product advertises an average annual return, convert the start and end values to a CAGR and see whether the two agree. When they differ, the quoted figure is an arithmetic average and it overstates what the money did.',
      },
      {
        h: 'Setting a growth assumption',
        p: 'A CAGR from a long history is a reasonable starting point for a projection, provided it is a real return after fees and it covers a period long enough to include bad years. A CAGR measured over a bull market is not a forecast.',
      },
    ],
  },

  'retirement-savings': {
    reading: [
      (v, d) =>
        `The projected balance at ${fmtNumber(
          v.retirementAge
        )} is ${fmtMoney(
          d.projected
        )}. Of that, ${fmtMoney(
          d.contributions
        )} is money you paid in and ${fmtMoney(
          d.growth
        )} is growth, which is ${fmtPct((d.growth / d.projected) * 100, 1)} of the total.`,
      (v, d) =>
        `At a 4% withdrawal the balance supports roughly ${fmtMoney(
          (d.projected * 0.04) / 12
        )} a month before tax, in the money of the year you retire. In today's money that is a much smaller figure, which is why the projection is usually run with a return already reduced by inflation.`,
      'Read the growth share as the part of the plan that depends on an assumption. Contributions are certain; growth is not. Run the same projection two points lower and plan around that figure, so the plan does not fail the first time the market has a bad decade.',
    ],
    ladder: {
      h: 'What different monthly contributions produce',
      axis: 'Each month',
      param: 'monthlyContribution',
      values: [200, 300, 500, 750, 1000],
      label: (value) => fmtMoney(value),
      caption: 'Projected balance at 65 from age 30 with $25,000 already saved, at 7%',
      columns: [
        { key: 'projected', label: 'Projected balance' },
        { key: 'contributions', label: 'You put in' },
        { key: 'growth', label: 'Growth' },
      ],
      note: 'The contribution column moves in a straight line and the balance does not: each extra $100 a month adds far more than $100 times the number of months. That leverage is the argument for raising the contribution early, and it is also the reason a projection at a high rate looks implausible until the growth column is read.',
    },
    examples: [
      {
        label: 'Starting at 25 instead of 35',
        inputs: { currentAge: 25, retirementAge: 65, currentSavings: 5000, monthlyContribution: 300, annualReturn: 6 },
        text: (v, d) =>
          `Ten extra years at $300 a month produces ${fmtMoney(
            d.projected
          )}, against a much smaller figure for the same contribution from 35. The extra decade is worth more than the contributions made in it, because the earliest money compounds for longest.`,
      },
      {
        label: 'A cautious 4% return',
        inputs: { currentAge: 30, retirementAge: 65, currentSavings: 25000, monthlyContribution: 500, annualReturn: 4 },
        text: (v, d) =>
          `The same plan at 4% instead of 7% gives ${fmtMoney(
            d.projected
          )}. The difference between the two assumptions is the single largest source of uncertainty in any retirement projection, and it is not something the person saving can control.`,
      },
      {
        label: 'Retiring at 60 instead of 65',
        inputs: { currentAge: 30, retirementAge: 60, currentSavings: 25000, monthlyContribution: 500, annualReturn: 7 },
        text: (v, d) =>
          `Five years less of contributions and five years less of growth: ${fmtMoney(
            d.projected
          )}, against the figure at 65. Retiring early costs both the money not paid in and the compounding it would have earned, which is why the gap is larger than five years of contributions.`,
      },
    ],
    useCases: [
      {
        h: 'Checking whether the current contribution is enough',
        p: 'Enter your age, the age you want to stop working, what you have saved and what you add each month. If the projected balance does not support the income you expect, the contribution is the input to change, and the calculator shows how much difference each step makes.',
      },
      {
        h: 'Comparing a pension with a private account',
        p: 'A workplace pension with an employer match is a contribution the projection cannot model directly. Add the employer share to your monthly contribution to see the effect, then subtract the fees both options charge before comparing them.',
      },
      {
        h: 'Deciding when to start',
        p: 'Run the same contribution from two different starting ages. The difference is the price of waiting, and it is usually larger than the amount that would have been contributed in the gap.',
      },
    ],
  },
};
