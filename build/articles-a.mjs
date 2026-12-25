/* Article content, part 1: interest, amortization, rates, comparing offers. */

export const articlesA = [
  {
    slug: 'simple-vs-compound-interest',
    title: 'Simple vs Compound Interest, in Real Numbers',
    description:
      'Simple against compound interest on a $10,000 balance, at three compounding frequencies, plus a card balance that compounds against you.',
    h1: 'Simple and compound interest, in real numbers',
    standfirst:
      'One of them charges interest on the amount you borrowed. The other charges interest on the interest. Over ten years, on the same rate, the gap is thousands of dollars.',
    date: '2026-12-10',
    sections: [
      {
        h: 'The one-line difference',
        p: [
          'Simple interest is calculated on the original amount, always. If you put $10,000 into an account paying 7% simple interest, you earn $700 every year for as long as the money stays there, because the calculation never looks at anything except the original $10,000.',
          'Compound interest is calculated on the balance, and the balance includes interest that has already been paid. The second year earns interest on the first year\u2019s interest. That is the whole difference, and it is the reason the two produce different answers on every time horizon longer than a year.',
        ],
      },
      {
        h: 'The same $10,000 at 7% for ten years',
        p: [
          'Simple interest: $700 a year for ten years, so $7,000 in interest and a final balance of $17,000.',
          'Compound interest, added once a year: $19,671.51. Compounded monthly: $20,096.61. Compounded daily: $20,136.18. The same starting balance, the same quoted rate, and a difference of $3,096.61 between the simple version and the monthly version.',
        ],
      },
      {
        h: 'Frequency matters, but less than you expect',
        p: [
          'Over a single year, the three compounding frequencies barely separate. $10,000 at 7% for one year gives $10,700 with annual compounding, $10,722.90 with monthly, and $10,725.01 with daily. The difference between annual and daily is $25.01, or a quarter of one percent of the balance.',
          'Over ten years the same frequency gap grows to $464.67, and over thirty years it becomes serious money. Frequency is not the lever most people think it is. Time and rate are. A 1% higher rate over twenty years beats daily compounding over monthly by a wide margin.',
        ],
      },
      {
        h: 'When compounding works against you',
        p: [
          'The same mechanism runs in reverse on debt. A card charging 19.9% adds interest to the balance every month, and the next month charges interest on that interest as well as on the original spending. The balance grows faster than the spending that caused it.',
          'A $2,500 balance at 19.9%, paid at $75 a month, takes 49 months to clear and costs $1,169.48 in interest, almost half the original balance again. Pay $150 and it clears in 20 months for $450.61. Doubling the payment more than halves the interest and cuts the time by more than half, which is compounding running in your favour for once.',
          'Fees compound the same way, and they are the part people forget to test. $10,000 left at 6% for thirty years becomes $60,225.75; the same money at 5% becomes $44,677.44. One percent a year, charged on a balance that is growing, is worth $15,548.31 at the end, which is more than a quarter of the final balance. A fee quoted as a small percentage is a small percentage of a number that is doing a lot of work.',
          'The card side of this arithmetic is worked through in the guide on why minimum payments keep you in debt, and the fee side in the guide on savings rate against rate of return. Both are the same formula running on a different balance.',
        ],
      },
      {
        h: 'Why the early years look slow',
        p: [
          'Compounding is close to linear at the start and close to exponential later. On a savings plan of $500 a month at 7%, the first year earns a little over $200 in interest, which feels like nothing next to the $6,000 you contributed. By year ten the balance is $106,639.02, of which $36,639.02 is interest, and the interest is growing faster than the contributions.',
          'That curve is why starting early beats saving harder later, and why a projection over 30 years looks implausible until you check the arithmetic. It also explains why stopping contributions for a few years in your twenties costs more than the money you skipped.',
        ],
      },
      {
        h: "The rule of 72, and what it is good for",
        p: [
          "Divide 72 by the annual rate and you get the number of years it takes to double your money, near enough for mental arithmetic. At 7% that is about 10.3 years. At 3% it is 24 years. At 22.9% card interest, it is a little over three years for a balance to double if you never pay it down.",
          "The rule is an approximation and it degrades as the rate rises, but it is accurate enough to catch a bad projection. If someone tells you a 4% return will double your money in twelve years, the rule says 18 years, and the rule is right. If a plan claims a 6% return triples your money in fifteen years, the rule says doubling takes 12 and tripling takes 19, so the plan is wrong.",
          "It is also useful in reverse, on debt. A card at 24% doubles an unpaid balance in three years. That is the same arithmetic as the savings case, which is the point worth carrying away: compounding does not take sides. It multiplies whatever balance you leave in place, whether that balance is money you own or money you owe.",
        ],
      },
      {
        h: 'Check the numbers yourself',
        p: [
          'The simple interest calculator runs the first half of this arithmetic on its own: an amount, a rate and a term, with nothing compounding. The compound interest calculator runs the second half with a starting balance, a monthly deposit and the compounding frequency you choose, and it splits the result into money you paid in and money the interest added.',
          'For the debt side, the credit card payoff calculator shows how long a balance lasts at a fixed payment, and what a higher payment saves. Both pages print the formula they use, so you can follow the working rather than taking the number on trust.',
        ],
      },
    ],
    calculators: ['compound-interest', 'simple-interest-calculator', 'credit-card-payoff', 'savings-goal'],
    related: ['why-minimum-payments-keep-you-in-debt', 'what-return-to-assume-retirement'],
  },

  {
    slug: 'how-loan-amortization-works',
    title: 'How Loan Amortization Works, Month by Month',
    description:
      'Why a fixed loan payment is mostly interest at first, how the split changes, and how to read an amortization schedule without being surprised by it.',
    h1: 'How loan amortization works, month by month',
    standfirst:
      'The payment stays the same for five years. What it buys changes every month, and the first payment buys far less principal than the last one.',
    date: '2026-12-10',
    sections: [
      {
        h: 'A fixed payment, a moving split',
        p: [
          'On an amortizing loan the payment is fixed, but it is made of two parts that move in opposite directions. Each month the lender charges interest on the balance that is still outstanding, takes that interest out of your payment, and applies whatever is left to the principal.',
          'Because the balance falls slowly at first, the interest charge is large at first, so little is left for principal. As the balance drops, the interest charge shrinks, more of the payment goes to principal, and the process speeds up. Nothing about your payment changes. The composition of it changes every month.',
        ],
      },
      {
        h: 'The first month, in numbers',
        p: [
          'Take a $20,000 loan at 6.5% over five years. The monthly payment is $391.32. In month one the interest is one twelfth of 6.5% applied to $20,000, which is $108.33. The remaining $282.99 reduces the balance to $19,717.01.',
          'By the last year the position has reversed. In month 55 the balance is small enough that the interest charge is a few dollars and almost the whole payment is principal. Over the five years you pay $23,479.38 in total, of which $3,479.38 is interest. Every month of the loan costs the same; the reason for the payment is different in month 60 than in month 1.',
        ],
      },
      {
        h: 'Where the formula comes from',
        p: [
          'The payment is the fixed amount whose present value equals the amount borrowed. Written out, it is P × r ÷ (1 − (1 + r)^−n), where r is the annual rate divided by twelve and n is the number of months.',
          'You do not need to solve that by hand. You do need to know what it assumes: payments at the end of each month, a rate that does not change, and no fees added to the balance. A lender that charges interest daily, or that adds an arrangement fee to the loan, will produce a slightly different schedule from the same quoted rate.',
        ],
      },
      {
        h: 'Why extra principal is worth more than it looks',
        p: [
          'An extra payment goes entirely to principal, and every dollar of principal removed stops earning interest for the rest of the loan. On the same $20,000 loan, adding $100 a month clears it in 47 months instead of 60 and saves $823.87 of interest. Adding $50 a month saves $468.43 and takes seven months off.',
          'The saving is larger than the extra money because you also stop making the payments you no longer need to make. That is why the early years of a loan are the best time to overpay, and why paying a lump sum in year four of a thirty-year mortgage changes the total far more than the same lump sum in year twenty-five.',
        ],
      },
      {
        h: 'Reading a schedule without being surprised',
        p: [
          'A schedule shows, for each period, the payment, the interest part, the principal part and the remaining balance. Read the interest column first. If the first year\u2019s interest is a large share of the total interest you will ever pay, you are looking at a long loan with a back-loaded principal repayment, which is normal for mortgages and unusual for car loans.',
          'The second thing to check is the balance after the term you actually expect to keep the loan. Most people do not hold a thirty-year mortgage for thirty years. The balance at year seven is the number that matters if you plan to sell or refinance, and it is usually higher than people expect.',
        ],
      },
      {
        h: 'What a schedule does not show',
        p: [
          'A schedule is the arithmetic of the loan as agreed, not always the arithmetic of the loan as charged. A lender that calculates interest daily rather than monthly produces a slightly different schedule from the same quoted rate, because the interest is applied to a balance that moves between payments.',
          'Fees are the larger difference. An arrangement fee added to the balance at the start sits there for the whole term and attracts interest like any other borrowing, so a $500 fee on a five-year loan costs more than $500 by the time the loan ends. The same fee paid upfront costs exactly its face value, which is why the fee has to be entered in the amount if it is being financed.',
          'Escrow is the third. On a mortgage, property tax and insurance are collected monthly and held until the bills fall due, so the payment on the statement is larger than the payment on the schedule, and the difference is not reducing the balance. A schedule that does not separate the two makes the loan look cheaper than it is, and an escrow revaluation makes the payment change without the loan changing at all.',
          'What happens to a schedule when the rate is variable is a separate question, worked through in the guide on fixed and variable rates.',
        ],
      },
      {
        h: 'See it for your own loan',
        p: [
          'The loan payment calculator shows the monthly payment, the total interest and the full year-by-year schedule for any amount, rate and term. The mortgage calculator does the same with property tax and insurance added to the monthly figure.',
          'If you are considering overpaying, the early payoff calculator compares the schedule with and without an extra amount and reports the months and interest saved.',
        ],
      },
    ],
    calculators: ['loan-payment', 'mortgage-payment', 'early-loan-payoff'],
    related: ['how-to-compare-two-loan-offers', 'fixed-and-variable-rates'],
  },

  {
    slug: 'fixed-and-variable-rates',
    title: 'Fixed vs Variable Interest Rates: What Changes',
    description:
      'What a fixed rate protects you from, what a variable rate exposes you to, and how much a rate change actually moves a monthly payment.',
    h1: 'Fixed and variable interest rates: what changes',
    standfirst:
      'A fixed rate is a price for certainty. A variable rate is a discount in exchange for carrying the risk yourself. The size of that risk is easy to measure and rarely measured.',
    date: '2026-12-10',
    sections: [
      {
        h: 'The two structures',
        p: [
          'With a fixed rate, the interest rate is set when you sign and does not change for the term of the loan. Your payment is fixed too, which means the lender carries the risk that rates rise and you give up the benefit if they fall.',
          'With a variable rate, the rate is a reference rate plus a margin. It is reviewed on a schedule, often every few months, and the payment moves with it. Some variable loans have a cap that limits how far the rate can rise, and a floor below which it will not fall. Those two numbers matter as much as the starting rate.',
        ],
      },
      {
        h: 'What a rate change costs on a mortgage',
        p: [
          'On a $300,000 mortgage over thirty years, the payment at 5% is $1,610.46. At 6.5% it is $1,896.20. At 8% it is $2,201.29. Each percentage point of rate adds roughly $140 to $190 a month on a loan this size, and total interest moves from $279,767 at 5% to $492,466 at 8%.',
          'That is the whole argument in one line: a variable rate that starts one point below a fixed rate saves about $150 a month, and a two-point rise costs about $300 a month. The saving is capped. The risk is not, unless the loan has a cap.',
        ],
      },
      {
        h: 'Why the variable rate is cheaper to start',
        p: [
          'A lender pricing a fixed rate has to fund a known cost for the whole term, so the rate includes a premium for the risk it is taking. A variable rate passes that risk to you, so it usually starts lower. The gap is not a discount for being a good customer. It is the price of the risk you just accepted.',
          'This is also why fixed rates tend to rise before central banks move and fall after: the market prices expectations, not the current overnight rate.',
        ],
      },
      {
        h: 'The questions that actually decide it',
        p: [
          'How much can the payment rise before it breaks your budget? Compute the payment at two or three points above the starting rate and see whether you could still pay it. If not, the variable rate is a bet on your own income as much as on the market.',
          'How long will you keep the loan? A variable rate usually wins over a short holding period, because there is less time for a bad reset to happen. Over fifteen or thirty years, the probability that a variable rate outperforms a fixed one falls, and the consequences of being wrong are larger.',
          'Is there a cap, and what does it cost? A capped variable rate is a third product, not a variant of the second. Read the cap, the reset frequency and the margin, not just the headline rate.',
        ],
      },
      {
        h: 'What a calculator can and cannot tell you',
        p: [
          'A payment calculator will price any rate you give it, including rates that have not happened yet. That is exactly how to test a variable loan: run the payment at the current rate, then at one and two points higher, and look at the difference in absolute money rather than percentages.',
          'What it cannot do is predict the path of rates. Nobody can, and any page that claims to is selling something. Treat the projection as a range of outcomes you can afford or cannot afford, not as a forecast.',
        ],
      },
      {
        h: "Working out the break-even",
        p: [
          "A variable rate that starts lower than a fixed rate is a bet that the average rate over your holding period stays below the fixed one. The break-even is easy to approximate: divide the rate advantage by the amount a reset could add per year, and you get the number of years the advantage has to last.",
          "Suppose a fixed offer is 6.5% and a variable offer starts at 5.5% on a $300,000 mortgage. The starting payment is about $1,703 against $1,896, a saving of roughly $193 a month, or $2,316 a year. If the variable rate resets upward by one point after two years and stays there, the payment rises to about $1,896, and the entire advantage has been consumed in twenty-four months.",
          "That is not an argument against variable rates. It is an argument for knowing the size of the cushion. If rates fall, the variable loan wins by more than the starting gap; if they rise two points and stay, it loses by more than the gap. Decide which of those outcomes you can survive before deciding which you expect.",
        ],
      },
      {
        h: 'Run the three numbers',
        p: [
          'The mortgage payment calculator takes a rate and a term and returns the payment with tax and insurance broken out. The loan payment calculator does the same for any other fixed-rate loan.',
          'To compare a fixed offer against a variable one on total cost, the loan comparison calculator puts two offers side by side with their fees and shows which is cheaper overall. Run the variable offer twice, once at its current rate and once at a rate two points higher.',
        ],
      },
    ],
    calculators: ['mortgage-payment', 'loan-payment', 'loan-comparison'],
    related: ['how-to-compare-two-loan-offers', 'what-a-mortgage-payment-is-made-of'],
  },

  {
    slug: 'how-to-compare-two-loan-offers',
    title: 'How to Compare Two Loan Offers Properly',
    description:
      'Monthly payment and interest rate both mislead on their own. Here is the comparison that decides which loan costs less, with fees included.',
    h1: 'How to compare two loan offers properly',
    standfirst:
      'Lenders compete on the numbers that look smallest. The only number that decides which loan is cheaper is the total you pay, fees included.',
    date: '2026-12-10',
    sections: [
      {
        h: 'Why the monthly payment misleads',
        p: [
          'A longer term always lowers the monthly payment, because the same balance is spread over more months. It also raises the total interest, because the balance stays outstanding for longer. A payment that is $60 lower for two extra years can easily add a thousand dollars of interest.',
          'Take $20,000 at 6.5% over five years: $391.32 a month and $3,479.38 of interest. Stretch it to seven years at the same rate and the payment falls to $296.99, but the interest rises to $4,947.05. The payment fell by a quarter and the cost rose by 42%.',
        ],
      },
      {
        h: 'Why the rate misleads on its own',
        p: [
          'A rate says nothing about fees. A loan at 9.9% with a $450 arrangement fee can cost more than a loan at 10.9% with no fee, even though the rate is a full point lower. On $12,000 over four years, the 10.9% loan costs $14,859.06 in total and the 9.9% loan with the fee costs $15,031.20. The cheaper-looking rate is $172.14 worse.',
          'The smaller the loan and the shorter the term, the more a fixed fee dominates, because the fee is a larger share of a smaller amount and there are fewer months for the rate advantage to recover it. On a large mortgage a tenth of a point outweighs most fees; on a $5,000 personal loan it rarely does.',
        ],
      },
      {
        h: 'The comparison that works',
        p: [
          'Convert both offers to total cost: every payment across the whole term, plus every fee paid to arrange the loan. Compare those two numbers. That is the only figure that accounts for rate, term and fees at once, and it is the figure a lender will not put on the advertisement.',
          'If you expect to repay early or sell the property before the term ends, compare the balance at the exit point instead, plus the fees. A loan with a low rate and a large upfront fee is a bad deal if you only hold it for two years, even though its total cost over the full term looks fine.',
        ],
      },
      {
        h: 'What to put in the fee figure',
        p: [
          'Everything you pay to get the money: origination, arrangement, valuation, documentation, broker commission, and any insurance the lender requires as a condition of the loan. Add them up and enter the total.',
          'Leave out costs you would pay with either lender, such as a mandatory buildings insurance policy on a mortgaged property. Those cancel in the comparison and only add noise.',
        ],
      },
      {
        h: 'What the offer document adds to the comparison',
        p: [
          'An APR folds the fees into one yearly rate, and the guide on APR against interest rate covers what it can and cannot tell you. What it cannot do is read the clauses, and two loans with the same total cost can still be very different purchases.',
          'Check four things on the document before the arithmetic decides anything. Whether there is a prepayment penalty, because it can erase the benefit of overpaying. Whether the rate is fixed or variable, and if variable, what the cap and the reset frequency are. Whether the fee list includes a broker commission or an insurance policy that is a condition of the loan. And whether the interest is calculated daily or monthly, which changes the cost of paying a few days late.',
          'Then check what happens when something goes wrong. A missed payment policy, a hardship process and a phone line that answers are not in any comparison table, and they matter most in the year you would rather not think about them. Ask what happens if you lose your job, and listen to the answer.',
        ],
      },
      {
        h: 'The same two loans, exited after two years',
        p: [
          'A comparison on the full term answers a question many borrowers never ask, because most loans are repaid early or the asset is sold. The honest comparison at an exit point is the money paid so far, plus the balance still owing, plus any fee that was paid at the start.',
          'Take $20,000 over seven years two ways: 6.5% with no fee, and 5.9% with a $400 arrangement fee. Over the full term the second loan is $85 cheaper. Leave both after twenty-four months and the position reverses: the first loan has taken $22,306.43 in payments and a settlement balance, the second $22,488.58 including the fee, so the cheaper-looking loan is $182.15 worse.',
          'The reason is that a fee is a fixed cost paid once, while a rate advantage accrues month by month. The shorter the time you hold the loan, the less of the advantage you collect and the more of the fee you carry. Any comparison where the fee and the rate pull in opposite directions needs the exit month in it, not just the final total.',
        ],
      },
      {
        h: 'Put both offers in one place',
        p: [
          'The loan comparison calculator takes two offers on the same amount, with their rates, terms and fees, and returns the monthly payment, total interest, fees and total cost for each, plus the difference between them.',
          'If the difference is small, the tiebreakers are worth thinking about: a fixed rate over a variable one, a lender that answers the phone, a prepayment penalty or the absence of one. The loan payment calculator will show the schedule for either offer if you want to see how the balance behaves.',
        ],
      },
    ],
    calculators: ['loan-comparison', 'loan-payment', 'early-loan-payoff'],
    related: ['how-loan-amortization-works', 'fixed-and-variable-rates'],
  },
];
