/* Case studies: worked decisions rather than definitions. Every figure in every
   table comes from the same calculator code the site runs, and every assumption
   that is not arithmetic (a resale value, a fee, a balance transfer rate) is
   labelled as an assumption in the text next to it. */

import { CALCS } from '../assets/calculators.js';
import { fmtMoney, fmtNumber, fmtPct, monthsText } from '../assets/format.js';

const loan = CALCS['loan-payment'];
const card = CALCS['credit-card-payoff'];
const retirement = CALCS['retirement-savings'];
const payoff = CALCS['early-loan-payoff'];

const pay = (principal, annualRate, years) => loan.compute({ principal, annualRate, years });
const balanceAt = (data, month) => (data.monthly[month - 1] ? data.monthly[month - 1].balance : 0);

/* The year-by-year view of a card payoff: interest charged and balance left at
   the end of each year, at the card's own monthly rate. */
function cardYears(balance, apr, payment, years) {
  const rate = apr / 1200;
  let left = balance;
  const rows = [];
  for (let year = 1; year <= years; year += 1) {
    let interest = 0;
    for (let month = 1; month <= 12 && left > 0; month += 1) {
      const charged = left * rate;
      interest += charged;
      left = left + charged - payment;
      if (left < 0) left = 0;
    }
    rows.push({ year, interest, left });
    if (left === 0) break;
  }
  return rows;
}

export const CASE_STUDY_INTRO = {
  title: 'Case studies: worked money decisions',
  description:
    'Real money decisions worked out in full: the car loan term, the card balance and the retirement start date, with every figure computed and shown.',
  summary:
    'Three ordinary decisions, each worked through with the numbers on the table: what was chosen, what it cost, and what the arithmetic says about the alternative.',
  paragraphs: [
    'A calculator gives you a number. A case study gives you the decision that number belongs to, which is usually harder. These three cases take a situation that comes up constantly, work it through with the same calculators the rest of the site uses, and show what the alternative would have cost.',
    'The situations are illustrative and the names are not real, but the arithmetic is not: every payment, balance and interest figure below is computed by the site\u2019s own code when the page is built. Where a case depends on something that is not arithmetic, such as what a car is worth after two years or what a balance transfer charges, the assumption is stated beside the number it produces.',
    'Each case ends with what the arithmetic actually decided, which is not always the same as what the people in it chose.',
  ],
};

export const CASE_STUDIES = [
  {
    slug: 'car-loan-48-or-72-months',
    title: 'Case Study: 48 or 72 Months on One Car Loan',
    description:
      'One $25,000 car loan at two terms: the payment each buyer made, the interest each paid, and the balance left when the car was sold.',
    h1: 'Two buyers, one car: the 48-month loan and the 72-month loan',
    standfirst:
      'The longer loan saves $160 a month and costs $2,792 more. The figure that settles which is better is the balance still owing when the car is sold.',
    date: '2026-12-25',
    calculators: ['car-loan-calculator', 'early-loan-payoff', 'loan-comparison'],
    sections: [
      {
        h: 'The situation',
        p: [
          'Two people buy the same car in the same week, at $28,000. Each puts down $3,000, so each finances $25,000. The dealer offers the same two options to both: 6.9% over 48 months, or 7.9% over 72 months. The longer term carries a higher rate, which is usual, because the lender is exposed for longer on an asset that is losing value.',
          'One buyer takes the four-year loan. The other takes the six-year loan, because the payment is $160 a month lower and the difference is the difference between comfortable and tight. Both are reasonable decisions at the moment they are made. The question this case answers is what each one cost.',
        ],
      },
      {
        h: 'The two loans, side by side',
        p: [
          'The payment, the interest and the total are all computed from the same formula, with only the rate and the term changed. The last two columns are the balance still owing at the end of year two and year three.',
        ],
        table: () => {
          const short = pay(25000, 6.9, 4);
          const long = pay(25000, 7.9, 6);
          return {
            caption: 'A $25,000 car loan at 6.9% over 48 months and at 7.9% over 72 months',
            head: ['Loan', 'Monthly payment', 'Total interest', 'Total repaid', 'Owed after 2 years', 'Owed after 3 years'],
            rows: [
              [
                '<th scope="row">48 months at 6.9%</th>',
                fmtMoney(short.payment),
                fmtMoney(short.totalInterest),
                fmtMoney(short.totalPaid),
                fmtMoney(balanceAt(short, 24)),
                fmtMoney(balanceAt(short, 36)),
              ],
              [
                '<th scope="row">72 months at 7.9%</th>',
                fmtMoney(long.payment),
                fmtMoney(long.totalInterest),
                fmtMoney(long.totalPaid),
                fmtMoney(balanceAt(long, 24)),
                fmtMoney(balanceAt(long, 36)),
              ],
            ],
            note: 'Two things are happening at once: the longer loan charges a higher rate and keeps the balance outstanding for two more years. The payment is 27% lower and the interest is 76% higher, which is the trade in one line.',
          };
        },
      },
      {
        h: 'What the payment difference hides',
        p: [
          () => {
            const short = pay(25000, 6.9, 4);
            const long = pay(25000, 7.9, 6);
            const gap = short.payment - long.payment;
            return `The monthly saving is ${fmtMoney(gap)}, and it is real money in a tight month. Over the whole term it is worth ${fmtMoney(
              gap * 72
            )} of payments that were never made, against ${fmtMoney(
              long.totalInterest - short.totalInterest
            )} of extra interest. The buyer who took the longer loan paid ${fmtMoney(
              long.totalPaid - short.totalPaid
            )} more in total for the same car.`;
          },
          'That comparison is the one a payment quote never shows, and it is the reason a term is worth arguing about even when the rate looks close. A payment is a monthly fact; a total is the price of the purchase.',
        ],
      },
      {
        h: 'The balance when the car is sold',
        p: [
          'Cars are sold before loans end. Assume the car is worth 55% of its purchase price after two years and 45% after three, which is a plausible path for a new car and is an assumption rather than a calculation. The balance owing, by contrast, is arithmetic.',
        ],
        table: () => {
          const short = pay(25000, 6.9, 4);
          const long = pay(25000, 7.9, 6);
          const value2 = 28000 * 0.55;
          const value3 = 28000 * 0.45;
          const row = (label, data, value, month) => {
            const owed = balanceAt(data, month);
            const equity = value - owed;
            return [
              `<th scope="row">${label}</th>`,
              fmtMoney(owed),
              fmtMoney(value),
              `${equity >= 0 ? '' : '-'}${fmtMoney(Math.abs(equity))}`,
            ];
          };
          return {
            caption: 'Balance owing against an assumed resale value of 55% after two years and 45% after three',
            head: ['Loan', 'Balance owing', 'Car worth', equityWord()],
            rows: [
              row('48 months, after 2 years', short, value2, 24),
              row('72 months, after 2 years', long, value2, 24),
              row('48 months, after 3 years', short, value3, 36),
              row('72 months, after 3 years', long, value3, 36),
            ],
            note: 'A minus sign means the car is worth less than the loan, so selling it leaves money owing. The six-year loan is under water at both points on this assumption; the four-year loan is not. That gap is the practical cost of the lower payment.',
          };
        },
      },
      {
        h: 'The plan that was meant to fix it',
        p: [
          () => {
            const long = pay(25000, 7.9, 6);
            const short = pay(25000, 6.9, 4);
            const over = payoff.compute({
              principal: 25000,
              annualRate: 7.9,
              years: 6,
              extraMonthly: Math.round((short.payment - long.payment) * 100) / 100,
            });
            return `The buyer with the longer loan intended to overpay by the difference, which is the usual plan. Run that through the early payoff calculator: adding ${fmtMoney(
              short.payment - long.payment
            )} a month clears the loan in ${over.monthsWithExtra} months instead of 72, and cuts the interest to ${fmtMoney(
              over.interestWithExtra
            )}. That is a real improvement of ${fmtMoney(
              over.interestSaved
            )} against the loan as written.`;
          },
          () => {
            const short = pay(25000, 6.9, 4);
            const long = pay(25000, 7.9, 6);
            const over = payoff.compute({
              principal: 25000,
              annualRate: 7.9,
              years: 6,
              extraMonthly: Math.round((short.payment - long.payment) * 100) / 100,
            });
            return `It still costs ${fmtMoney(
              over.interestWithExtra - short.totalInterest
            )} more than the four-year loan, because the rate is higher for the whole term. The overpayment recovers most of the difference, not all of it, and it only works if the payments actually happen every month for four years. In this case they stopped after fourteen months, which is what usually happens when the money is not committed in advance.`;
          },
        ],
      },
      {
        h: 'What the arithmetic decided',
        p: [
          'The four-year loan was the cheaper purchase and the harder monthly commitment. The six-year loan was the more expensive purchase and the easier commitment, and the plan that would have closed the gap depended on a discipline that did not survive an ordinary year.',
          'The honest version of the six-year loan is the one where the extra amount is paid automatically on the same day as the loan payment, so it is not a decision each month. Without that, the lower payment is not flexibility, it is a longer loan at a higher price.',
        ],
      },
    ],
    lessons: [
      'The monthly payment is the price of entry, and the total repaid is the price of the car. Compare the second one before signing.',
      'A longer term usually comes with a higher rate as well as more months, so the interest rises for two reasons at once.',
      'The balance owing at the year you expect to sell is the number that decides whether the loan is safe, not the balance at the end of the term.',
      'Overpaying recovers part of the gap between two terms, never all of it, and only if the extra payment is automatic.',
    ],
  },

  {
    slug: 'five-thousand-dollar-card-balance',
    title: 'Case Study: One $5,000 Card Balance, Four Plans',
    description:
      'A $5,000 balance at 22.9% paid four ways: the minimum, a fixed $150, a fixed $300, and a balance transfer. Months, interest and total cost for each.',
    h1: 'One $5,000 card balance, four ways to pay it',
    standfirst:
      'The same debt takes between ten months and fourteen years depending on the payment. The rate never changes in any of these plans.',
    date: '2026-12-25',
    calculators: ['credit-card-payoff', 'early-loan-payoff', 'savings-goal'],
    sections: [
      {
        h: 'The situation',
        p: [
          'A balance of $5,000 builds up over one bad quarter: a move, a car repair and a few months of carrying groceries. The card charges 22.9% APR. The statement asks for a minimum payment of about $100, and the household can find $150 without much difficulty, or $300 with a tight month elsewhere.',
          'This is the most common debt situation there is, and the arithmetic of it is completely predictable. What follows is the same balance under four plans, all computed with the card payoff calculator.',
        ],
      },
      {
        h: 'Four plans on the same balance',
        p: [
          'Each row is a fixed payment every month until the balance reaches zero. A fixed payment is used deliberately: the minimum on a card falls as the balance falls, which is why it stretches the payoff out.',
        ],
        table: () => {
          const plans = [100, 150, 300, 600];
          return {
            caption: 'A $5,000 balance at 22.9% APR, paid at a fixed amount each month',
            head: ['Monthly payment', 'Months to clear', 'Total interest', 'Total paid'],
            rows: plans.map((amount) => {
              const data = card.compute({
                balance: 5000,
                apr: 22.9,
                payment: amount,
                higherPayment: amount * 2,
              });
              return [
                `<th scope="row">${fmtMoney(amount)}</th>`,
                `${fmtNumber(data.months)} (${monthsText(data.months)})`,
                fmtMoney(data.interest),
                fmtMoney(data.totalPaid),
              ];
            }),
            note: 'The first row is roughly the minimum payment, and it takes more than thirteen years. The last row is six times that payment and clears the debt in under a year. Nothing about the rate changed between the rows.',
          };
        },
      },
      {
        h: 'Where the interest goes, year by year',
        p: [
          'The total interest is an abstraction until it is spread over time. This is the $150 plan, year by year: what the card charged, and what was left owing at the end of each year.',
        ],
        table: () => {
          const rows = cardYears(5000, 22.9, 150, 6).map((year) => [
            `<th scope="row">Year ${year.year}</th>`,
            fmtMoney(year.interest),
            fmtMoney(year.left),
          ]);
          return {
            caption: 'The $150 plan: interest charged each year and the balance left at the end of it',
            head: ['Year', 'Interest charged', 'Balance left'],
            rows,
            note: 'More than half the interest is charged in the first two years, when the balance is still large. That is why a plan that starts slowly and speeds up later costs far more than one that pays the same amount from the first month.',
          };
        },
      },
      {
        h: 'The balance transfer option',
        p: [
          () => {
            const fee = 5000 * 0.03;
            const transfer = card.compute({
              balance: 5000 + fee,
              apr: 0,
              payment: 300,
              higherPayment: 600,
            });
            const onCard = card.compute({
              balance: 5000,
              apr: 22.9,
              payment: 300,
              higherPayment: 600,
            });
            return `A 0% balance transfer for eighteen months, with a 3% fee, is the fourth plan. The fee is ${fmtMoney(
              fee
            )}, which is charged once and is not interest. Paying $300 a month clears the transferred balance in ${fmtNumber(
              transfer.months
            )} months, inside the promotional window, so the whole cost is the fee of ${fmtMoney(
              fee
            )} against ${fmtMoney(
              onCard.interest
            )} of interest on the card over ${fmtNumber(onCard.months)} months. The saving is ${fmtMoney(
              onCard.interest - fee
            )}.`;
          },
          () => {
            const fee = 5000 * 0.03;
            const remaining = 5000 + fee - 150 * 18;
            const after = card.compute({
              balance: remaining,
              apr: 22.9,
              payment: 150,
              higherPayment: 300,
            });
            return `The transfer only works if the balance clears before the promotional rate ends. At $150 a month it does not: eighteen months of payments leave ${fmtMoney(
              remaining
            )} still owing, which then starts charging 22.9%. That takes a further ${fmtNumber(
              after.months
            )} months and ${fmtMoney(
              after.interest
            )} of interest, for a total cost of ${fmtMoney(
              fee + after.interest
            )} over ${fmtNumber(18 + after.months)} months. The transfer is still cheaper than the card at $150 a month, because the fee is small against the interest it avoids, but it is no longer the clean win it looked like at $300 a month.`;
          },
        ],
      },
      {
        h: 'What the household actually did',
        p: [
          () => {
            const onCard = card.compute({
              balance: 5000,
              apr: 22.9,
              payment: 150,
              higherPayment: 300,
            });
            return `They paid $150 for four months, then moved to $300 after a pay rise, which is close to the $300 plan from the start. The arithmetic difference between a plan that changes halfway and one that does not is smaller than the difference between $150 and $300 throughout, which is the useful lesson: the payment level matters more than the timing of the decision. The $300 plan costs ${fmtMoney(
              onCard.higherInterest
            )} in interest and takes ${fmtNumber(onCard.higherMonths)} months; the $150 plan costs ${fmtMoney(
              onCard.interest
            )} and takes ${fmtNumber(onCard.months)}.`;
          },
          'The transfer was not used in the end, because the card issuer offered one with a 4% fee and a fifteen-month window, which changes the arithmetic in the wrong direction. Fees and windows vary enough that the offer has to be run on its own numbers before it is accepted.',
        ],
      },
    ],
    lessons: [
      'A card minimum is designed to keep the account current, not to clear the balance, so it falls exactly as the debt becomes easier to clear.',
      'The payment level decides the date. On this balance, six times the minimum cleared it in ten months instead of fourteen years.',
      'Interest is front-loaded: most of it is charged in the first years, when the balance is largest.',
      'A 0% transfer helps only if the balance clears inside the window. If it does not, the fee is paid on a balance that then charges the card rate anyway.',
    ],
  },

  {
    slug: 'retirement-saving-from-25-or-35',
    title: 'Case Study: Retirement Saving From 25 or From 35',
    description:
      'The same $300 a month started at 25 and at 35: the balances at 65, the contributions behind them, and what the later start would need to catch up.',
    h1: 'Two savers, ten years apart',
    standfirst:
      'The same monthly amount, the same return, and a gap of nearly $300,000 at retirement. The catch-up payment is the number worth knowing.',
    date: '2026-12-25',
    calculators: ['retirement-savings', 'compound-interest', 'savings-goal'],
    sections: [
      {
        h: 'The situation',
        p: [
          'Two people earn the same salary and decide to save $300 a month for retirement at a 6% annual return. One starts at 25, the other at 35, after a decade of rent rises and student debt. Both stop at 65. Neither has any savings at the start.',
          'The only difference between them is ten years, and those ten years are worth more than any contribution either of them will make later.',
        ],
      },
      {
        h: 'The two balances',
        p: [
          'The projection uses one rate for the whole period, which no market has ever delivered, and it is included because it makes the comparison possible rather than because it is a forecast. Run it at 4% and the gap shrinks; run it at 7% and it grows.',
        ],
        table: () => {
          const early = retirement.compute({
            currentAge: 25,
            retirementAge: 65,
            currentSavings: 0,
            monthlyContribution: 300,
            annualReturn: 6,
          });
          const late = retirement.compute({
            currentAge: 35,
            retirementAge: 65,
            currentSavings: 0,
            monthlyContribution: 300,
            annualReturn: 6,
          });
          return {
            caption: '$300 a month at 6% from age 25 and from age 35, both to 65',
            head: ['Started at', 'Paid in', 'Balance at 65', 'Of which growth', '4% a month at 65'],
            rows: [
              [
                '<th scope="row">25</th>',
                fmtMoney(early.contributions),
                fmtMoney(early.projected),
                fmtMoney(early.growth),
                fmtMoney((early.projected * 0.04) / 12),
              ],
              [
                '<th scope="row">35</th>',
                fmtMoney(late.contributions),
                fmtMoney(late.projected),
                fmtMoney(late.growth),
                fmtMoney((late.projected * 0.04) / 12),
              ],
            ],
            note: 'The first saver paid in more, because there were ten more years of payments. The fourth column is the part that did the work: growth is a much larger share of the earlier balance. The last column is a rough monthly income at a 4% withdrawal, before tax.',
          };
        },
      },
      {
        h: 'What the ten years cost',
        p: [
          () => {
            const early = retirement.compute({
              currentAge: 25,
              retirementAge: 65,
              currentSavings: 0,
              monthlyContribution: 300,
              annualReturn: 6,
            });
            const late = retirement.compute({
              currentAge: 35,
              retirementAge: 65,
              currentSavings: 0,
              monthlyContribution: 300,
              annualReturn: 6,
            });
            return `The earlier saver paid in ${fmtMoney(
              early.contributions - late.contributions
            )} more and ended with ${fmtMoney(
              early.projected - late.projected
            )} more. Every extra dollar of contribution produced about ${(
              (early.projected - late.projected) /
              (early.contributions - late.contributions)
            ).toFixed(1)} dollars of balance, because the extra contributions were made at the start, when they had the longest to compound.`;
          },
          'This is the arithmetic behind the advice to start early, and it is worth seeing plainly: the ten years are not worth ten years of contributions. They are worth the compounding on everything that follows, which is why the gap is so much larger than the payments involved.',
        ],
      },
      {
        h: 'What the later start would need',
        p: [
          () => {
            const target = retirement.compute({
              currentAge: 25,
              retirementAge: 65,
              currentSavings: 0,
              monthlyContribution: 300,
              annualReturn: 6,
            }).projected;
            let low = 0;
            let high = 5000;
            for (let step = 0; step < 80; step += 1) {
              const mid = (low + high) / 2;
              const value = retirement.compute({
                currentAge: 35,
                retirementAge: 65,
                currentSavings: 0,
                monthlyContribution: mid,
                annualReturn: 6,
              }).projected;
              if (value < target) low = mid;
              else high = mid;
            }
            const required = Math.ceil(high);
            const check = retirement.compute({
              currentAge: 35,
              retirementAge: 65,
              currentSavings: 0,
              monthlyContribution: required,
              annualReturn: 6,
            });
            return `To finish with the same balance, the saver who starts at 35 needs ${fmtMoney(
              required
            )} a month, roughly double. That projection reaches ${fmtMoney(
              check.projected
            )}, and it requires the larger amount for thirty years without a pause. This is the figure a catch-up plan has to be built on, and it is the reason a late start usually means either a larger contribution or a later retirement, not a different fund.`;
          },
        ],
      },
      {
        h: 'What the case does not say',
        p: [
          'It does not say that starting at 35 is pointless. A saver who starts at 35 with $595 a month ends in the same place, and a saver who starts at 35 with $300 still has a balance that a saver with nothing does not. The case is about the size of the penalty for waiting, not about whether to start.',
          'It also does not say the 6% return is a promise. At 4% both balances fall and the gap between them narrows, and at 7% both rise and the gap widens. The direction of the comparison holds at every rate, which is what makes it worth acting on even though the absolute figures are uncertain.',
        ],
      },
    ],
    lessons: [
      'Ten years of delay on the same contribution removed about half the final balance in this projection.',
      'The gap is not the missed contributions: it is the compounding on everything that came after them.',
      'A later start needs roughly double the monthly amount to finish in the same place, for the whole period.',
      'The comparison holds at any plausible rate, which is why it is worth acting on even though the absolute balance is not knowable.',
    ],
  },
];

function equityWord() {
  return 'Equity';
}
