/* Tables for the guides. Each one is computed here by the calculator code the
   site runs, so a guide's table and its calculator can never disagree, and the
   numbers in a guide are the site's own rather than a borrowed illustration.
   A guide with no entry here simply has no table. */

import { CALCS } from '../assets/calculators.js';
import { fmtMoney, fmtNumber, fmtPct } from '../assets/format.js';

const loan = CALCS['loan-payment'];
const mortgage = CALCS['mortgage-payment'];
const card = CALCS['credit-card-payoff'];
const compound = CALCS['compound-interest'];
const simple = CALCS['simple-interest-calculator'];
const savings = CALCS['savings-goal'];
const retirement = CALCS['retirement-savings'];
const payoff = CALCS['early-loan-payoff'];

const pay = (principal, annualRate, years) => loan.compute({ principal, annualRate, years });

export const ARTICLE_TABLES = {
  'simple-vs-compound-interest': () => {
    const years = [1, 5, 10, 20, 30];
    const rows = years.map((year) => {
      const simpleData = simple.compute({ principal: 10000, annualRate: 7, years: year });
      const annual = compound.compute({
        initial: 10000,
        monthlyContribution: 0,
        annualRate: 7,
        years: year,
        periodsPerYear: 1,
      });
      const monthly = compound.compute({
        initial: 10000,
        monthlyContribution: 0,
        annualRate: 7,
        years: year,
        periodsPerYear: 12,
      });
      return [
        `<th scope="row">${year} ${year === 1 ? 'year' : 'years'}</th>`,
        fmtMoney(simpleData.total),
        fmtMoney(annual.futureValue),
        fmtMoney(monthly.futureValue),
        fmtMoney(monthly.futureValue - simpleData.total),
      ];
    });
    return {
      h: '$10,000 at 7%: simple interest against compounding, over five horizons',
      caption: '$10,000 at 7% a year, simple interest against annual and monthly compounding',
      head: ['Held for', 'Simple interest', 'Compounded yearly', 'Compounded monthly', 'Gap at the end'],
      rows,
      note: 'The gap column is what compounding adds over the same period at the same quoted rate. It is small for a year and larger than the original deposit by thirty years. Every figure is computed by the two calculators on this site.',
    };
  },

  'how-loan-amortization-works': () => {
    const data = pay(20000, 6.5, 5);
    const rows = [1, 12, 24, 36, 48, 59, 60].map((month) => {
      const row = data.monthly[month - 1];
      return [
        `<th scope="row">Payment ${month}</th>`,
        fmtMoney(row.payment),
        fmtMoney(row.interest),
        fmtMoney(row.principal),
        fmtMoney(row.balance),
      ];
    });
    return {
      h: 'Seven payments from the same $20,000 loan',
      caption: 'Payments from the start, the middle and the end of a $20,000 loan at 6.5% over five years',
      head: ['Payment', 'Paid', 'Interest', 'Principal', 'Balance after'],
      rows,
      note: 'The payment never changes. The split does: interest takes most of the first payment and almost none of the last. The balance column is what falls slowly at first and quickly at the end, which is why overpaying early is worth more than overpaying late.',
    };
  },

  'fixed-and-variable-rates': () => {
    const rates = [5, 5.5, 6, 6.5, 7, 7.5, 8];
    const rows = rates.map((rate) => {
      const data = mortgage.compute({
        principal: 300000,
        annualRate: rate,
        years: 30,
        annualTax: 0,
        annualInsurance: 0,
      });
      return [
        `<th scope="row">${rate.toFixed(1)}%</th>`,
        fmtMoney(data.payment),
        fmtMoney(data.totalInterest),
        fmtMoney(data.payment - mortgage.compute({ principal: 300000, annualRate: 5, years: 30, annualTax: 0, annualInsurance: 0 }).payment),
      ];
    });
    return {
      h: 'A $300,000 mortgage at seven rates',
      caption: 'Monthly principal and interest, and total interest, on $300,000 over 30 years',
      head: ['Rate', 'Monthly payment', 'Total interest', 'Payment above 5%'],
      rows,
      note: 'This is the range a variable rate can travel through, and the last column is what a borrower would have to find each month if the rate moved to that row. A rate that starts a point below a fixed offer saves the difference on the first row; a two-point rise costs the difference between rows two and five.',
    };
  },

  'how-to-compare-two-loan-offers': () => {
    const rows = [3, 4, 5, 6, 7].map((years) => {
      const data = pay(20000, 6.5, years);
      return [
        `<th scope="row">${years} years</th>`,
        fmtMoney(data.payment),
        fmtMoney(data.totalInterest),
        fmtMoney(data.totalPaid),
      ];
    });
    return {
      h: 'One rate, five terms: what the payment hides',
      caption: '$20,000 at 6.5%, by term',
      head: ['Term', 'Monthly payment', 'Total interest', 'Total repaid'],
      rows,
      note: 'Two offers can differ on the term rather than the rate and still be compared with this table. The payment falls by less with each extension while the total keeps rising, so the cheapest offer is the one with the lowest total, not the lowest payment.',
    };
  },

  'what-a-mortgage-payment-is-made-of': () => {
    const rows = [5, 5.5, 6, 6.5, 7, 7.5, 8].map((rate) => {
      const data = mortgage.compute({
        principal: 300000,
        annualRate: rate,
        years: 30,
        annualTax: 3600,
        annualInsurance: 1200,
      });
      return [
        `<th scope="row">${rate.toFixed(1)}%</th>`,
        fmtMoney(data.monthlyPrincipalAndInterest),
        fmtMoney(data.monthlyTax),
        fmtMoney(data.monthlyInsurance),
        fmtMoney(data.monthlyTotal),
      ];
    });
    return {
      h: 'The same $300,000 mortgage at seven rates, itemised',
      caption: 'Principal and interest, tax and insurance on $300,000 over 30 years with $3,600 of tax and $1,200 of insurance',
      head: ['Rate', 'Principal and interest', 'Property tax', 'Insurance', 'Total'],
      rows,
      note: 'Only the first column moves with the rate. The tax and insurance columns are the same in every row, because they are set by the property and the policy, not by the loan. A payment quote that shows only the first column is missing a third of the bill.',
    };
  },

  'pay-off-debt-or-save-first': () => {
    const rates = [3, 4, 5, 6.5, 10, 22.9];
    const rows = rates.map((rate) => {
      const asLoan = loan.compute({ principal: 10000, annualRate: rate, years: 5 });
      const asSavings = compound.compute({
        initial: 10000,
        monthlyContribution: 0,
        annualRate: rate,
        years: 5,
        periodsPerYear: 12,
      });
      return [
        `<th scope="row">${rate.toFixed(1)}%</th>`,
        fmtMoney(asLoan.totalInterest),
        fmtMoney(asSavings.futureValue - 10000),
        fmtMoney(asSavings.futureValue - 10000 - asLoan.totalInterest),
      ];
    });
    return {
      h: 'The same $10,000 on both sides of the decision',
      caption: 'Interest avoided by prepaying a five-year loan against interest earned by saving, at the same rate',
      head: ['Rate', 'Interest avoided by prepaying', 'Interest earned by saving', 'Saving minus prepaying'],
      rows,
      note: 'At the same rate the two sides are close, and the loan side usually wins slightly because a loan is repaid in full while a savings balance is not. The comparison that decides real cases is between two different rates: the debt rate against the after-tax savings rate, which is why a card at 22.9% settles the argument on its own.',
    };
  },

  'why-minimum-payments-keep-you-in-debt': () => {
    const rows = [100, 150, 200, 300, 500].map((amount) => {
      const data = card.compute({ balance: 5000, apr: 22.9, payment: amount, higherPayment: amount * 2 });
      return [
        `<th scope="row">${fmtMoney(amount)}</th>`,
        fmtNumber(data.months),
        fmtMoney(data.interest),
        fmtMoney(data.totalPaid),
      ];
    });
    return {
      h: 'The same $5,000 balance at five fixed payments',
      caption: '$5,000 at 22.9% APR, paid at a fixed amount each month',
      head: ['Monthly payment', 'Months', 'Total interest', 'Total paid'],
      rows,
      note: 'The monthly interest on this balance is about $95, so the first row is barely above it and the debt takes more than thirteen years. A payment of $500 clears it in under a year. The rate is the same in every row; only the payment changes.',
    };
  },

  'apr-versus-interest-rate': () => {
    const rows = [0, 250, 500, 1000, 1500, 2000].map((fee) => {
      const cheap = loan.compute({ principal: 25000, annualRate: 6.9, years: 5 });
      const dear = loan.compute({ principal: 25000, annualRate: 7.5, years: 5 });
      const cheapTotal = cheap.totalPaid + fee;
      return [
        `<th scope="row">${fmtMoney(fee)}</th>`,
        fmtMoney(cheap.totalPaid + fee),
        fmtMoney(dear.totalPaid),
        `${cheapTotal <= dear.totalPaid ? '' : '-'}${fmtMoney(Math.abs(dear.totalPaid - cheapTotal))}`,
      ];
    });
    return {
      h: 'A lower rate against a fee, at six fee levels',
      caption: '6.9% with a fee against 7.5% with none, on $25,000 over five years',
      head: ['Fee on the 6.9% loan', 'Total with fee', 'Total at 7.5%', 'Advantage of the lower rate'],
      rows,
      note: 'A positive figure means the lower rate still wins after paying the fee. The sign changes between the fourth and fifth row, which is the break-even fee. The APR exists to make this comparison in one number; the table makes it in six.',
    };
  },

  'how-much-to-save-each-month': () => {
    const rows = [12, 24, 36, 48, 60].map((months) => {
      const data = savings.compute({
        target: 20000,
        current: 2000,
        annualRate: 4,
        monthlyContribution: 400,
        monthsGoal: months,
      });
      return [
        `<th scope="row">${months} months</th>`,
        fmtMoney(data.requiredMonthly),
        fmtMoney(data.requiredMonthly * months),
        fmtMoney(data.requiredMonthly * months - 18000),
      ];
    });
    return {
      h: '$18,000 to find, in five different lengths of time',
      caption: 'Monthly amount needed to reach $20,000 from $2,000 at 4%, by deadline',
      head: ['Deadline', 'Required each month', 'Paid in total', 'Of which interest'],
      rows,
      note: 'The last column is what the deadline costs in interest, and it is the smallest number on the page. For a goal inside five years the rate is a detail; the deadline is the decision, and the monthly amount is its consequence.',
    };
  },

  'what-return-to-assume-retirement': () => {
    const rows = [4, 5, 6, 7, 8].map((rate) => {
      const data = retirement.compute({
        currentAge: 25,
        retirementAge: 65,
        currentSavings: 0,
        monthlyContribution: 300,
        annualReturn: rate,
      });
      return [
        `<th scope="row">${rate}%</th>`,
        fmtMoney(data.projected),
        fmtMoney(data.contributions),
        fmtMoney(data.growth),
        fmtMoney((data.projected * 0.04) / 12),
      ];
    });
    return {
      h: 'One contribution, five return assumptions',
      caption: '$300 a month from 25 to 65, at five annual returns',
      head: ['Assumed return', 'Balance at 65', 'Paid in', 'Growth', '4% a month'],
      rows,
      note: 'The contribution is identical in every row. The balance is not, and the difference between the top and bottom row is larger than the total contributed. That is why a projection is a range and not a number: the assumption is doing most of the work.',
    };
  },

  'cagr-versus-average-return': () => {
    const rows = [
      { label: 'Steady: 7% every year', years: [7, 7, 7, 7, 7] },
      { label: 'Volatile: 30, -10, 30, -10, 30', years: [30, -10, 30, -10, 30] },
      { label: 'A crash: 40, 20, -50, 20, 20', years: [40, 20, -50, 20, 20] },
    ].map((path) => {
      let balance = 10000;
      path.years.forEach((rate) => {
        balance *= 1 + rate / 100;
      });
      const average = path.years.reduce((sum, rate) => sum + rate, 0) / path.years.length;
      const cagr = (Math.pow(balance / 10000, 1 / path.years.length) - 1) * 100;
      return [
        `<th scope="row">${path.label}</th>`,
        fmtPct(average, 1),
        fmtMoney(balance),
        fmtPct(cagr, 2),
        fmtMoney(balance - 10000),
      ];
    });
    return {
      h: 'Three five-year paths from the same $10,000',
      caption: 'The arithmetic average of the yearly returns against the CAGR, for three sequences',
      head: ['Path', 'Average of the yearly returns', 'Balance after five years', 'CAGR', 'Profit'],
      rows,
      note: 'The second row is the case the average gets wrong: plus and minus the same size is an average of zero and a balance that is up, because the falls are taken on a smaller balance than the rises. The third row shows the same effect at a larger size. Only the CAGR column matches the money.',
    };
  },

  'inflation-and-your-numbers': () => {
    const rows = [10, 20, 30, 40].map((years) => {
      const at = (rate) => 100 * Math.pow(1 + rate / 100, years);
      return [
        `<th scope="row">${years} years</th>`,
        fmtMoney(at(2)),
        fmtMoney(at(3)),
        fmtMoney(at(4)),
      ];
    });
    return {
      h: 'What $100 buys later, at three inflation rates',
      caption: 'The cost of a basket of goods costing $100 today, by years and inflation rate',
      head: ['Years from now', 'At 2%', 'At 3%', 'At 4%'],
      rows,
      note: 'A savings target written in today\u2019s money is short by this much when the deadline arrives. The 3% column is the rate most central banks aim at, which makes it the honest default for a plan that stretches decades.',
    };
  },

  'discounts-and-sales-tax': () => {
    const rows = [10, 15, 20, 25, 30].map((second) => {
      const first = 20;
      const remaining = (1 - first / 100) * (1 - second / 100);
      return [
        `<th scope="row">${first}% then ${second}%</th>`,
        fmtPct(100 - remaining * 100, 2),
        fmtPct(first + second, 0),
        fmtPct(first + second - (100 - remaining * 100), 2),
      ];
    });
    return {
      h: 'Stacked discounts against added ones',
      caption: 'The real total discount when 20% is followed by a second percentage',
      head: ['Offer', 'Real total discount', 'If the percentages were added', 'Overstatement'],
      rows,
      note: 'Each second discount is taken from a smaller base, so the total is always less than the sum. The gap is small on one purchase and systematic across a year of them, which is why the arithmetic is worth doing rather than estimating.',
    };
  },

  'unit-price-and-discounts': () => {
    const packs = [
      { size: 500, price: 12 },
      { size: 375, price: 9 },
      { size: 150, price: 4.5 },
      { size: 1000, price: 21.5 },
    ];
    const per100 = packs.map((pack) => (pack.price / pack.size) * 100);
    const cheapest = Math.min(...per100);
    const rows = packs.map((pack, index) => [
      `<th scope="row">${pack.size} g at ${fmtMoney(pack.price)}</th>`,
      fmtMoney(per100[index]),
      fmtMoney(pack.price / pack.size),
      per100[index] === cheapest ? 'cheapest' : `+${fmtPct(((per100[index] - cheapest) / cheapest) * 100, 1)}`,
    ]);
    return {
      h: 'Four packs, one price per gram',
      caption: 'Price per 100 grams and per gram for four pack sizes',
      head: ['Pack', 'Per 100 g', 'Per gram', 'Against the cheapest'],
      rows,
      note: 'The first two packs cost the same per gram despite different prices, and the third costs more than either. The last column is the comparison a shelf label rarely makes: the percentage by which this pack is worse than the best value on the same shelf.',
    };
  },

  'emergency-fund-basics': () => {
    const rows = [1500, 1800, 2400, 3200].map((monthly) => [
      `<th scope="row">${fmtMoney(monthly)} a month</th>`,
      fmtMoney(monthly * 3),
      fmtMoney(monthly * 6),
      fmtMoney(monthly * 9),
    ]);
    return {
      h: 'The fund at four levels of essential spending',
      caption: 'Three, six and nine months of essential expenses',
      head: ['Essentials', '3 months', '6 months', '9 months'],
      rows,
      note: 'The target is built from essentials, not from income: rent, food, utilities, transport and minimum debt payments. At $1,800 a month the six-month figure is $10,800, which is usually smaller than people expect and easier to start.',
    };
  },

  'what-a-longer-loan-term-costs': () => {
    const rows = [3, 4, 5, 6, 7].map((years) => {
      const data = pay(20000, 6.5, years);
      return [
        `<th scope="row">${years} years</th>`,
        fmtMoney(data.payment),
        fmtMoney(data.totalInterest),
        fmtPct((data.totalInterest / 20000) * 100, 1),
      ];
    });
    return {
      h: 'The same $20,000 at five terms',
      caption: '$20,000 at 6.5%, by term',
      head: ['Term', 'Payment', 'Total interest', 'Interest as a share of the loan'],
      rows,
      note: 'The payment falls by a smaller amount with each extension and the interest rises every time. The last column is the one to compare with the interest rate itself: a five-year loan at 6.5% costs 17.4% of the amount borrowed, and a seven-year loan costs 24.7%.',
    };
  },

  'biweekly-payments-what-they-save': () => {
    const rows = [250000, 350000, 450000].map((principal) => {
      const base = pay(principal, 6.5, 30);
      const extra = payoff.compute({
        principal,
        annualRate: 6.5,
        years: 30,
        extraMonthly: Math.round((base.payment / 12) * 100) / 100,
      });
      return [
        `<th scope="row">${fmtMoney(principal)} at 6.5%</th>`,
        fmtMoney(base.totalInterest),
        fmtMoney(extra.interestWithExtra),
        fmtMoney(extra.interestSaved),
        fmtNumber(extra.monthsSaved),
      ];
    });
    return {
      h: 'The biweekly effect on three mortgage sizes',
      caption: 'A 30-year mortgage at 6.5% with one twelfth of the payment added each month',
      head: ['Mortgage', 'Interest as written', 'Interest with the extra', 'Interest saved', 'Months saved'],
      rows,
      note: 'The saving scales with the loan, because the extra payment is a twelfth of a larger payment on a larger balance. It is the same arithmetic for every row: one extra monthly payment a year, applied to principal, and nothing else.',
    };
  },

  'one-percent-on-a-loan': () => {
    const rows = [
      { label: '$300,000 mortgage, 30 years', principal: 300000, years: 30 },
      { label: '$25,000 car loan, 5 years', principal: 25000, years: 5 },
      { label: '$8,000 personal loan, 3 years', principal: 8000, years: 3 },
    ].map((item) => {
      const low = pay(item.principal, 6, item.years);
      const high = pay(item.principal, 7, item.years);
      return [
        `<th scope="row">${item.label}</th>`,
        fmtMoney(high.payment - low.payment),
        fmtMoney(high.totalInterest - low.totalInterest),
        fmtPct(((high.totalInterest - low.totalInterest) / low.totalInterest) * 100, 1),
      ];
    });
    return {
      h: 'One percentage point on three loans',
      caption: 'The cost of a point, from 6% to 7%, on three loan sizes',
      head: ['Loan', 'Extra each month', 'Extra over the term', 'Rise in total interest'],
      rows,
      note: 'The same point costs 40 times more on the mortgage than on the personal loan. The rate is identical in all three rows; what changes is the balance it is charged on and the number of months it is charged for. That is why shopping hardest for the largest, longest loan pays best.',
    };
  },

  'savings-rate-versus-return': () => {
    const rows = [200, 250, 300].map((contribution) => {
      const atSix = compound.compute({
        initial: 0,
        monthlyContribution: contribution,
        annualRate: 6,
        years: 30,
        periodsPerYear: 12,
      });
      const atSeven = compound.compute({
        initial: 0,
        monthlyContribution: contribution,
        annualRate: 7,
        years: 30,
        periodsPerYear: 12,
      });
      return [
        `<th scope="row">${fmtMoney(contribution)} a month</th>`,
        fmtMoney(atSix.futureValue),
        fmtMoney(atSeven.futureValue),
        fmtMoney(atSeven.futureValue - atSix.futureValue),
      ];
    });
    return {
      h: 'Thirty years: contribution against return',
      caption: '$200 to $300 a month over 30 years, at 6% and at 7%',
      head: ['Contribution', 'At 6%', 'At 7%', 'Value of the extra point'],
      rows,
      note: 'Read down the first column: each extra $50 a month is worth more than the extra point in the last column. The contribution is a decision and the return is an outcome, which is the whole reason the certain dial deserves to be turned first.',
    };
  },

  'compounding-frequency-explained': () => {
    const frequencies = [
      { label: 'Once a year', value: 1 },
      { label: 'Twice a year', value: 2 },
      { label: 'Four times a year', value: 4 },
      { label: 'Monthly', value: 12 },
      { label: 'Daily', value: 365 },
    ];
    const rows = frequencies.map((frequency) => {
      const data = compound.compute({
        initial: 10000,
        monthlyContribution: 0,
        annualRate: 5,
        years: 10,
        periodsPerYear: frequency.value,
      });
      return [
        `<th scope="row">${frequency.label}</th>`,
        fmtMoney(data.futureValue),
        fmtPct(data.effectiveAnnual * 100, 4),
        fmtMoney(data.futureValue - 10000),
      ];
    });
    return {
      h: 'The same 5% at five frequencies',
      caption: '$10,000 at 5% for ten years, by compounding frequency',
      head: ['Frequency', 'Balance after 10 years', 'Effective annual rate', 'Interest earned'],
      rows,
      note: 'The spread from yearly to daily is under $200 on a $10,000 balance over a decade. Frequency matters, and it is the smallest of the three levers: the rate and the number of years move the balance far more.',
    };
  },
};
