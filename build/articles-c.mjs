/* Article content, part 3: savings plans, retirement assumptions, CAGR. */

export const articlesC = [
  {
    slug: 'how-much-to-save-each-month',
    title: 'Plan a Savings Goal Month by Month',
    description:
      'How to turn a deadline into a monthly amount, what interest really does for a short goal, and why the last stretch of a goal feels slow.',
    h1: 'How to plan a savings goal month by month',
    standfirst:
      'A goal has three variables: the amount, the deadline and the monthly contribution. Fix two and the third is arithmetic. Most people fix the wrong two.',
    date: '2026-12-10',
    sections: [
      {
        h: 'Start from the deadline, not the amount',
        p: [
          'Saving $400 a month towards $20,000 sounds like a four-year plan, and it is not: at 4% interest it takes 42 months, or three and a half years, because the balance earns while you add to it. The interest is not a rounding error over that horizon, but it is not the main engine either. The deposits are.',
          'The useful direction is the other way round. Decide when you need the money, then work out what the deadline demands. $20,000 in 24 months from $2,000 at 4% needs $714.98 a month. The same target in 42 months needs $400. The deadline is the decision; the monthly amount is the consequence.',
        ],
      },
      {
        h: 'What interest actually does for a short goal',
        p: [
          'On a three-year goal the rate is a minor character. Saving $10,000 at $250 a month takes 40 months with no interest at all, and 38 months at 4%. Two months of your life, for an account paying four percent.',
          'The rate becomes significant when the horizon is long. Putting $200 a month into an account at 5% for twenty years produces $95,769.94, of which $53,000 is your money and $42,769.94 is growth. Over three years the growth would have been a few hundred dollars. Over twenty it is most of the balance.',
        ],
      },
      {
        h: 'Why the last part of a goal feels slow',
        p: [
          'A savings goal is a straight line of deposits plus a curve of interest. Early on the deposits dominate and progress feels mechanical. Later the interest dominates, but only if the horizon is long enough for it to matter, which is rarely true for a holiday or a deposit on a flat.',
          'The practical consequence is that short goals are won by the contribution and long goals are won by time. If a goal is eighteen months away, raising the monthly amount is the only lever that works. If it is eighteen years away, starting now matters more than the amount.',
        ],
      },
      {
        h: 'The two numbers worth checking',
        p: [
          'First, the required monthly amount for your deadline. If it is more than you can sustain, the deadline is wrong and no amount of optimism fixes it. Better to move the date than to plan a contribution you will miss in month three.',
          'Second, the projected balance at the deadline at the amount you can actually afford. The gap between that and the target is the real decision: lower the target, extend the date, or find the difference. A gap written down as a number is easier to act on than a vague sense of being behind.',
        ],
      },
      {
        h: 'What to leave out, and what to add',
        p: [
          'Leave out investment returns you have not earned yet. A savings account rate is a fact; an expected market return is an assumption. For a goal with a fixed date, the assumption can fail at the worst moment, which is why money needed within a few years usually belongs somewhere that does not fall.',
          'Add inflation if the goal is priced in the future. A deposit target set today will be more expensive when you get there. At 3% a year, prices rise by 34% over ten years and by 81% over twenty, so a target written in today\u2019s money is short by that much.',
        ],
      },
      {
        h: "Several goals at once",
        p: [
          "Most people are not saving for one thing. A deposit, a car, a holiday and a wedding can be running at the same time, and one combined balance makes it impossible to tell whether any of them is on track. A sinking fund fixes that: a named account, or a named line in a spreadsheet, with its own target and its own monthly amount.",
          "The monthly amounts come from the same calculation, run once per goal. A $20,000 target in 30 months at 4% needs $635.00 a month. A $3,000 holiday in 8 months needs $365.14. A $12,000 car in 24 months needs $481.85. Together they are $1,481.99 a month, which is either affordable or it is not, and now you know before you commit to any of them.",
          "The point of separating the goals is priority. When money is short, one gets funded and the others wait, and the order is a decision you make once rather than every month. The order that usually works is anything with a deadline and a penalty first, then the emergency fund, then the rest.",
          "One account per goal is the simplest version and the one most people abandon first, because five accounts are five things to check. A single savings account with a written allocation is enough, as long as the allocation is updated when a deposit lands. The tracking matters more than the structure.",
        ],
      },
      {
        h: 'Work out your own number',
        p: [
          'The savings goal calculator takes a target, your current balance, a rate and a monthly contribution, and returns the time to reach it plus the date. It also returns the monthly amount needed for a deadline you set, so both directions are on the same screen.',
          'If the money is going to sit for a long time, the compound interest calculator shows what the contributions and the growth each contribute over a longer horizon. That is the version of the same arithmetic that matters for retirement.',
        ],
      },
    ],
    calculators: ['savings-goal', 'compound-interest', 'retirement-savings'],
    related: ['what-return-to-assume-retirement', 'simple-vs-compound-interest', 'emergency-fund-basics'],
  },

  {
    slug: 'what-return-to-assume-retirement',
    title: 'What Return Should You Assume for Retirement?',
    description:
      'A retirement projection is only as good as its return assumption. Here is what a realistic range does to the final balance, and how to read it.',
    h1: 'What return should you assume for retirement?',
    standfirst:
      'The difference between assuming 4% and 7% over forty years is not a rounding error. It is a different retirement.',
    date: '2026-12-10',
    sections: [
      {
        h: 'The assumption does most of the work',
        p: [
          'Saving $300 a month from age 25 to 65 at 6% produces $597,447.22. The same $300 a month at 4% produces $354,588.40. Same contributions, same forty years, a difference of $242,858.86, all of it from one number on the form.',
          'That is why retirement projections should be run as a range rather than a single figure. A projection is not a prediction. It is a statement of what would happen if one specific assumption held for four decades, which no market has ever done.',
        ],
      },
      {
        h: 'What the long-run numbers look like',
        p: [
          'For a diversified portfolio held for decades, planners commonly use 5% to 7% a year before inflation, after fees, for a mix weighted towards shares. A cautious plan uses the lower end. A plan that needs the higher end to work is a plan with no margin.',
          'For a savings account or a bond-heavy portfolio, 3% to 4% before inflation is a more honest range. Using an equity return for a cash account is the most common way a personal projection becomes fiction.',
        ],
      },
      {
        h: 'Fees come out of the same number',
        p: [
          'A fund fee of 1% a year does not remove 1% of the final balance. It removes 1% of the balance every year for forty years, which compounds against you exactly as returns compound for you. On the 6% projection above, a 1% fee turns 6% into 5% and the final balance from $597,447 into about $442,000.',
          'This is why the assumption should be stated after fees. A projection built on a gross return and a separate fee line usually understates the fee, because the two are rarely multiplied out over the full period.',
        ],
      },
      {
        h: 'Starting age matters more than the return',
        p: [
          'The same $300 a month produces $597,447 from age 25, $301,354 from age 35, and $138,612 from age 45. Ten years of delay at the start removes about half the final balance, because the earliest contributions are the ones that compound the longest.',
          'This is the single most useful thing a projection can tell a young person: the amount matters less than the start date. Doubling the contribution from 25 gets you further than starting at 35 with the same money, but starting at 25 with half the contribution comes within a few thousand dollars of starting at 35 with all of it.',
        ],
      },
      {
        h: 'From balance to income',
        p: [
          'A projected balance is not an income. A common starting point is a 4% annual withdrawal, adjusted for inflation, which on $597,447 is about $23,898 a year. That rule of thumb comes from historical simulations over thirty-year retirements and is not a guarantee; it is a planning default.',
          'Two adjustments make it more useful. First, subtract inflation: at 3% a year, $23,898 in forty years buys what about $7,300 buys today. Second, add state or employer pensions, which reduce how much the portfolio has to carry.',
        ],
      },
      {
        h: "Sequence risk, briefly",
        p: [
          "A projection assumes the return arrives evenly. It does not, and the order of the returns matters most in the years just before and after retirement, when you are withdrawing rather than contributing. Two portfolios with identical average returns can produce different retirements if one has a bad decade at the start of the drawdown.",
          "The arithmetic is unforgiving because withdrawals sell units at whatever price exists that month. A 30% fall in the first year of retirement locks in the loss on every unit sold to fund that year, and the portfolio has to earn more later just to return to the same path. Retiring into a strong market and then meeting a bad one is a better position than the reverse, with the same average.",
          "The mitigations are dull and effective: hold two or three years of spending in cash or short bonds so you are not selling shares in a downturn, plan to spend less in the first years if the market is poor, and treat a 4% withdrawal as a starting point rather than a rule. What a balance supports depends on the path, not only on the total.",
          "The projection on this site cannot show any of that, because it returns one number from one average. It is still worth running, because the contribution and the start date are the two things you control, and the projection makes their size visible. The path is the part you manage afterwards, with a cash buffer and a spending plan rather than a spreadsheet.",
        ],
      },
      {
        h: 'Run the range, not the point',
        p: [
          'The retirement savings calculator takes your age, retirement age, current savings, monthly contribution and expected return, and splits the result into what you contributed and what the returns added.',
          'Run it three times at 4%, 6% and 7%, and plan around the middle one. If the plan only works at 7%, the contribution needs to rise or the retirement age does, and it is better to discover that at 30 than at 60.',
        ],
      },
    ],
    calculators: ['retirement-savings', 'compound-interest', 'savings-goal'],
    related: ['cagr-versus-average-return', 'how-much-to-save-each-month'],
  },

  {
    slug: 'cagr-versus-average-return',
    title: 'CAGR vs Average Annual Return: Why the Average Lies',
    description:
      'Average annual return and compound annual growth rate are not the same number, and the gap is largest when returns are volatile. Here is the arithmetic.',
    h1: 'CAGR and average annual return: why the average lies',
    standfirst:
      'A fund that falls 50% and then rises 50% has an average annual return of zero and a balance that is down 25%. Only one of those numbers describes your money.',
    date: '2026-12-10',
    sections: [
      {
        h: 'The example that settles it',
        p: [
          'Start with $10,000. Year one it falls 50%, leaving $5,000. Year two it rises 50%, leaving $7,500. The average of the two yearly returns is zero, because minus 50 plus 50 divided by two is zero.',
          'The balance is down 25%. Nobody who owned that fund experienced a zero return. The average is arithmetically correct and practically useless, because returns compound multiplicatively and averaging them additively ignores that.',
        ],
      },
      {
        h: 'What CAGR does instead',
        p: [
          'CAGR asks a different question: what steady yearly rate would take the starting value to the ending value over the period? It takes the ratio of the two values, raises it to the power of one over the number of years, and subtracts one.',
          'In the example, $7,500 divided by $10,000 is 0.75, and the square root of 0.75 is 0.866, so the CAGR is minus 13.4% a year. That is the rate that would produce the same outcome if it had been applied evenly, and it matches what happened to the money.',
        ],
      },
      {
        h: 'Where the gap is largest',
        p: [
          'The more volatile the returns, the wider the gap between the average and the CAGR. A portfolio with steady 7% years has an average of 7% and a CAGR of 7%. A portfolio that swings between plus 30% and minus 10% has an average that overstates what the money did.',
          'This is sometimes called volatility drag, and it is why two funds with the same average return can produce different balances. The one with the smoother path keeps more of its gains, because a fall of 30% requires a rise of 43% just to get back to where it started.',
        ],
      },
      {
        h: 'Reading a published return',
        p: [
          'When a fund advertises a five-year return, check which number it is. An annualized or compound figure is the one that corresponds to what happened to the money. An arithmetic average of yearly returns is always higher when returns are volatile, which is why it appears in marketing more often than in reporting.',
          'Total return over the period is also worth checking, because it is unambiguous: $10,000 becoming $19,000 is a 90% total return over five years, which is a CAGR of 13.70%. Both statements are true and only one of them lets you compare against a different period.',
        ],
      },
      {
        h: 'When CAGR misleads too',
        p: [
          'CAGR assumes a single deposit and a single ending value. If you added money along the way, or took some out, the CAGR describes the start and end points rather than your actual experience. For a portfolio with contributions, the money-weighted return is the honest measure, and it is usually lower.',
          'CAGR also hides the path. Two investments with the same CAGR can have very different drawdowns, and a drawdown matters if you need to sell during it. A 10% CAGR that included a 45% fall is a different experience from a 10% CAGR that did not.',
          'Finally, annualizing a short period exaggerates. A 10% gain in one month annualizes to over 200%, which is arithmetically correct and useless as a guide to anything.',
        ],
      },
      {
        h: "Comparing a fund with a savings account",
        p: [
          "A fund CAGR and a savings rate are a fair comparison only when both are put on the same basis. The savings rate is usually quoted before tax; the fund return is usually quoted after fees and before tax. Two numbers on different bases produce a confident and wrong conclusion.",
          "A fund with a 7% CAGR over five years and a 1% annual fee has delivered about 6% to the holder, before tax. A savings account paying 4% before tax, with interest taxed at 20%, delivers 3.2%. The gap is real, and it is smaller than 7 against 4 suggests.",
          "Then add risk. The 3.2% is close to certain; the 6% is the average of a path that may have included a 30% fall. A fair comparison sets the certain number against the risky one and asks what the extra return is buying. That is a judgement, not a calculation, and it is the one the spreadsheet cannot make.",
          "One more adjustment is worth making before you compare anything: the period. A five-year CAGR and a five-year savings rate cover the same years, but a ten-year fund figure set against a current savings rate compares a decade that has happened with a rate that may not last. Match the periods first, then the tax and fees, then decide.",
        ],
      },
      {
        h: 'Calculate both numbers',
        p: [
          'The CAGR calculator takes a starting value, an ending value and a number of years and returns the compound annual rate, the total growth and the multiple. The ROI calculator adds the cost of the investment and returns both the total return and the annualized return.',
          'For a portfolio with monthly contributions, the compound interest calculator is the better model, because it separates the money you put in from the growth on top of it.',
        ],
      },
    ],
    calculators: ['cagr', 'roi', 'compound-interest'],
    related: ['what-return-to-assume-retirement', 'inflation-and-your-numbers'],
  },
];
