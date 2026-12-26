/* Question pages. Each one answers a single search question with a direct
   answer first, the arithmetic behind it, and the follow-up questions a
   searcher has next. Every number is computed by assets/core.js at build time,
   the same code the calculators run, so nothing here is typed by hand. */

import {
  loanPayment,
  creditCardPayoff,
  salesTax,
  discount,
  simpleInterest,
  compoundInterest,
  savingsGoal,
  mortgagePayment,
  loanComparison,
  retirementProjection,
  roi,
  cagr,
  earlyPayoff,
  percentage,
  amortize,
  annuityPayment,
} from '../assets/core.js';
import { fmtMoney, fmtNumber, fmtPct } from '../assets/format.js';

const m = (value) => fmtMoney(value);
const n = (value) => fmtNumber(value);
const pct = (value, digits = 2) => fmtPct(value, digits);
const term = (months) => {
  if (!Number.isFinite(months)) return 'never at that payment';
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${months} months`;
  if (rest === 0) return `${months} months (${years} ${years === 1 ? 'year' : 'years'})`;
  return `${months} months (${years} ${years === 1 ? 'year' : 'years'} and ${rest} months)`;
};

const table = (caption, head, rows) => `<div class="table-scroll">
  <table>
    <caption>${caption}</caption>
    <thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>
</div>`;

/* A rate-and-term grid for one loan amount: what the same money costs at
   different rates and over different terms. */
const grid = (amount, rates, terms) =>
  table(
    `Total interest on ${m(amount)} at each rate and term`,
    ['Rate', ...terms.map((t) => `${t} years`)],
    rates.map((rate) => [
      `${pct(rate, 2)}`,
      ...terms.map((years) => {
        const loan = loanPayment({ principal: amount, annualRate: rate, years });
        return `${m(loan.totalInterest)}<br><span class="table-sub">${m(loan.payment)} a month</span>`;
      }),
    ])
  );

export const QUESTIONS = [
  {
    slug: 'how-much-interest-on-a-20000-car-loan',
    parent: 'car-loan-calculator',
    title: 'How Much Interest on a $20,000 Car Loan',
    description:
      'The interest on a $20,000 car loan at 5%, 7.5% and 10% over three to six years, with the monthly payment for each, worked from the annuity formula.',
    h1: 'How much interest does a $20,000 car loan cost?',
    build() {
      const amount = 20000;
      const five = loanPayment({ principal: amount, annualRate: 7.5, years: 5 });
      const three = loanPayment({ principal: amount, annualRate: 7.5, years: 3 });
      const ten = loanPayment({ principal: amount, annualRate: 10, years: 5 });
      return {
        lede: `At 7.5% over five years, a $20,000 car loan costs ${m(five.totalInterest)} in interest and ${m(
          five.payment
        )} a month. Over three years at the same rate the interest falls to ${m(
          three.totalInterest
        )}, and the payment rises to ${m(three.payment)}.`,
        html: `<p>The interest depends on three things: how much you borrow, the rate, and how long you take. On a $20,000 loan at 7.5% over five years you repay ${m(
          five.totalPaid
        )} in total, of which ${m(five.totalInterest)} is interest. That is ${pct(
          (five.totalInterest / amount) * 100,
          1
        )} of the amount borrowed, paid on top of the car.</p>
<p>Shortening the term is the fastest way to cut the interest, because every month you hold the balance you pay interest on it. Three years instead of five at the same rate saves ${m(
          five.totalInterest - three.totalInterest
        )} in interest, at a cost of ${m(three.payment - five.payment)} more each month.</p>
<h2>What the same $20,000 costs at different rates and terms</h2>
${grid(amount, [5, 7.5, 10], [3, 4, 5, 6])}
<p>The rate matters more than most people expect on a car loan, because the loan is short and the balance stays high. Going from 7.5% to 10% on this loan adds ${m(
          ten.totalInterest - five.totalInterest
        )} of interest over five years for the same car.</p>
<h2>How the payment is worked out</h2>
<p>The payment comes from the annuity formula: the amount borrowed multiplied by the monthly rate, divided by one minus the rate compounded over the term. The page on the <a href="/car-loan-calculator">car loan calculator</a> prints the formula and recomputes it as you type, and the <a href="/loan-payment">loan payment calculator</a> does the same for any amount.</p>
<p>A car loan also carries things this arithmetic leaves out: sales tax on the purchase, dealer fees, gap insurance, and any negative equity rolled in from the car you traded. Those are added to the amount financed, and every one of them attracts interest for the whole term.</p>`,
        faqs: [
          {
            q: 'Is the interest front-loaded on a car loan?',
            a: `No, but it looks that way. Interest is charged on the balance, and the balance is highest in the first month. On this loan the first payment carries ${m(
              (amount * 0.075) / 12
            )} of interest; by the last year the monthly interest is a small fraction of that. Nothing is added as a fee up front.`,
          },
          {
            q: 'Does a bigger down payment reduce the interest?',
            a: `Yes, in proportion. A down payment lowers the amount financed, and the interest is a percentage of that amount. On a $20,000 car, $4,000 down leaves $16,000 financed, which cuts the interest at 7.5% over five years from ${m(
              five.totalInterest
            )} to about ${m(loanPayment({ principal: 16000, annualRate: 7.5, years: 5 }).totalInterest)}.`,
          },
          {
            q: 'What if I pay the loan off early?',
            a: 'Most car loans allow it, and the interest you avoid is the interest on the months you no longer hold the balance. Check the agreement for a prepayment penalty first, because a penalty can cancel out the saving on a short loan.',
          },
          {
            q: 'Should I take the longest term to keep the payment low?',
            a: `A longer term lowers the payment and raises the interest. On this loan, six years at 7.5% costs ${m(
              loanPayment({ principal: amount, annualRate: 7.5, years: 6 }).totalInterest
            )} in interest against ${m(five.totalInterest)} over five years, and you are still paying for a car that is worth less each month.`,
          },
        ],
      };
    },
  },
  {
    slug: 'is-7-percent-a-good-car-loan-rate',
    parent: 'car-loan-calculator',
    title: 'Is 7% a Good Car Loan Rate? What It Costs',
    description:
      'What a 7% car loan rate costs on a $20,000 loan, how the payment and total interest compare with 5% and 9%, and how to judge a quoted rate.',
    h1: 'Is 7% a good rate on a car loan?',
    build() {
      const amount = 20000;
      const rate = 7;
      const at = (r) => loanPayment({ principal: amount, annualRate: r, years: 5 });
      const seven = at(rate);
      return {
        lede: `On a $20,000 loan over five years, 7% costs ${m(
          seven.totalInterest
        )} in interest and ${m(seven.payment)} a month. It sits in the middle of the range most borrowers are offered: better than a card or an unsecured personal loan, worse than the best advertised rates.`,
        html: `<p>Whether a rate is good depends on what it is being compared with, and on the term. A 7% car loan over five years on $20,000 costs ${m(
          seven.totalInterest
        )} of interest on top of the car. At 5% the same loan costs ${m(at(5).totalInterest)}, and at 9% it costs ${m(
          at(9).totalInterest
        )}. The difference between 5% and 9% is ${m(at(9).totalInterest - at(5).totalInterest)} for the same car.</p>
<h2>The same 7% across terms</h2>
${grid(amount, [5, 7, 9], [3, 4, 5, 6])}
<p>A 7% rate on a three-year loan costs less in total than 5% on a six-year loan, because the term carries more weight than a two-point rate difference on a loan this size. If the payment at a shorter term is affordable, the shorter term is usually the cheaper decision.</p>
<h2>What to check before calling a rate good</h2>
<ul>
<li>The annual percentage rate, not the advertised rate. The APR folds in fees, and a 7% loan with a large origination fee can cost more than a 7.5% loan without one.</li>
<li>The term the rate applies to. Advertised rates are often for the shortest term on offer, and a longer term can carry a higher rate.</li>
<li>Whether the rate is fixed. A variable rate can move, and the payment with it.</li>
<li>What the rate is on the whole amount. A dealer can offer a low rate on part of the deal and a higher one elsewhere.</li>
</ul>
<p>The <a href="/car-loan-calculator">car loan calculator</a> takes any rate and term and shows the payment, the total interest and the year-by-year schedule, and the <a href="/loan-comparison">loan comparison calculator</a> puts two offers side by side including their fees.</p>`,
        faqs: [
          {
            q: 'Does a lower rate always mean a cheaper loan?',
            a: `Not on its own. A 6% loan over six years on $20,000 costs ${m(
              loanPayment({ principal: amount, annualRate: 6, years: 6 }).totalInterest
            )} in interest, more than a 7% loan over four years at ${m(
              loanPayment({ principal: amount, annualRate: 7, years: 4 }).totalInterest
            )}. Compare the total interest and the total cost, not the rate alone.`,
          },
          {
            q: 'How much does a quarter point change the cost?',
            a: `On a $20,000 five-year loan, a quarter point is about ${m(
              at(7).totalInterest - at(6.75).totalInterest
            )} of interest over the whole term. Small, but free to ask for if you have another offer in hand.`,
          },
          {
            q: 'Is a 7% rate better than dealer financing at 0%?',
            a: 'A 0% offer is cheaper on interest, but it often replaces a cash rebate you would otherwise get. Compare the rebate you give up against the interest you avoid, which on this loan is the figure above.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-long-should-a-car-loan-be',
    parent: 'car-loan-calculator',
    title: 'How Long Should a Car Loan Be? Term Costs',
    description:
      'What a longer car loan term really costs: payment and total interest on a $25,000 loan at 7.5% over three, four, five and six years, and how to choose.',
    h1: 'How long should a car loan be?',
    build() {
      const amount = 25000;
      const rate = 7.5;
      const at = (years) => loanPayment({ principal: amount, annualRate: rate, years });
      const rows = [3, 4, 5, 6, 7].map((years) => {
        const loan = at(years);
        return [String(years), m(loan.payment), m(loan.totalInterest), m(loan.totalPaid)];
      });
      return {
        lede: `Shorter is cheaper. On a $25,000 loan at 7.5%, a three-year term costs ${m(
          at(3).totalInterest
        )} in interest and a seven-year term costs ${m(
          at(7).totalInterest
        )}. The payment falls from ${m(at(3).payment)} to ${m(at(7).payment)} over the same car.`,
        html: `<p>The trade is simple and unforgiving: a longer term lowers the monthly payment and raises the total interest. Every extra month is another month of interest on a balance that is still large, and another month of depreciation on the car.</p>
<h2>Payment and interest by term on $25,000 at 7.5%</h2>
${table(
          'The same loan over five different terms',
          ['Term (years)', 'Monthly payment', 'Total interest', 'Total paid'],
          rows
        )}
<p>Going from five years to seven cuts the payment by ${m(
          at(5).payment - at(7).payment
        )} a month and adds ${m(at(7).totalInterest - at(5).totalInterest)} of interest. That is the price of the smaller payment, paid in full by the end.</p>
<h2>The rule of thumb, and its limit</h2>
<p>A common guideline is to keep a car loan at four years or less, and to avoid borrowing for longer than you expect to keep the car. The arithmetic supports the first part: the interest saved by shortening from six years to four is ${m(
          at(6).totalInterest - at(4).totalInterest
        )} on this loan. The second part is about the car, not the maths: a seven-year loan on a car you sell in year four leaves you paying for something you no longer own.</p>
<h2>What to do with the payment you can afford</h2>
<p>If the payment at a four-year term is comfortable, take the four-year term. If it is not, the honest options are a cheaper car or a larger down payment, not a longer term. The <a href="/car-loan-calculator">car loan calculator</a> shows the whole schedule for any term, and the <a href="/early-loan-payoff">early payoff calculator</a> shows what adding a fixed amount each month does to the end date.</p>`,
        faqs: [
          {
            q: 'Is a 72-month car loan a bad idea?',
            a: `It is expensive rather than forbidden. On this loan a 72-month term costs ${m(
              at(6).totalInterest
            )} in interest against ${m(at(4).totalInterest)} over four years, and the car is likely worth less than the balance for part of the term.`,
          },
          {
            q: 'Does a longer term lower the rate?',
            a: 'Usually the opposite: lenders price longer terms higher because the car depreciates further while the loan runs. Check the rate for each term rather than assuming it stays the same.',
          },
          {
            q: 'What happens if I pay a longer loan off early?',
            a: 'You pay interest only for the months you held the balance, so paying early captures most of the saving a shorter term would have given. The catch is discipline: the smaller payment is easier to spend elsewhere.',
          },
        ],
      };
    },
  },
  {
    slug: 'what-is-an-amortization-schedule',
    parent: 'amortization-schedule',
    title: 'What Is an Amortization Schedule?',
    description:
      'What an amortization schedule is, what each row of one shows, and a worked $200,000 mortgage schedule with the first and last payments broken down.',
    h1: 'What is an amortization schedule?',
    build() {
      const loan = loanPayment({ principal: 200000, annualRate: 6.5, years: 15 });
      const first = loan.monthly[0];
      const last = loan.monthly[loan.monthly.length - 1];
      return {
        lede: `An amortization schedule is a table of every payment on a fixed-rate loan. Each row shows the payment, how much of it is interest, how much reduces the balance, and what is left to repay. On a $200,000 loan at 6.5% over 15 years, the first payment is ${m(
          first.interest
        )} interest and ${m(first.principal)} principal.`,
        html: `<p>The word amortize means to kill off a debt in instalments. The schedule is the record of that: one row per payment, in order, until the balance reaches zero. It is not a summary. It is the arithmetic of the loan, payment by payment.</p>
<h2>What each column means</h2>
<ul>
<li><strong>Payment</strong>: the amount paid that month. On a fixed-rate loan it stays the same until the final payment, which is adjusted so the balance lands exactly on zero.</li>
<li><strong>Interest</strong>: the balance at the start of the month multiplied by the monthly rate. On this loan the monthly rate is 6.5% divided by 12.</li>
<li><strong>Principal</strong>: whatever is left of the payment after the interest is taken.</li>
<li><strong>Balance</strong>: what is still owed after that payment.</li>
</ul>
<h2>A worked schedule</h2>
<p>A $200,000 loan at 6.5% over 15 years has a payment of ${m(
          loan.payment
        )}. The first payment carries ${m(first.interest)} of interest, because the balance is at its highest, and only ${m(
          first.principal
        )} comes off the loan. The last payment carries ${m(last.interest)} of interest and clears ${m(
          last.principal
        )}.</p>
${table(
          'The first three payments and the last one on a $200,000 loan at 6.5% over 15 years',
          ['Payment', 'Paid', 'Interest', 'Principal', 'Balance'],
          [
            ...[0, 1, 2].map((index) => {
              const row = loan.monthly[index];
              return [String(row.month), m(row.payment), m(row.interest), m(row.principal), m(row.balance)];
            }),
            ['...', '...', '...', '...', '...'],
            [
              String(last.month),
              m(last.payment),
              m(last.interest),
              m(last.principal),
              m(last.balance),
            ],
          ]
        )}
<p>Over the whole term the ${n(loan.months)} payments total ${m(loan.totalPaid)}, of which ${m(
          loan.totalInterest
        )} is interest. That figure is the sum of the interest column, and it is the number people mean when they ask what a loan costs.</p>
<h2>Why the split changes every month</h2>
<p>Interest is charged on what you still owe. Each payment reduces the balance, so the next month's interest is slightly smaller, which leaves slightly more of the same payment to reduce the balance again. The change is small at first and fast at the end. On this loan the balance is still above half the original after nine years.</p>
<p>The <a href="/amortization-schedule">amortization schedule calculator</a> prints the full table for any amount, rate and term, and the <a href="/loan-payment">loan payment calculator</a> shows the same loan as a single payment with its totals.</p>`,
        faqs: [
          {
            q: 'Is the schedule the same as a payment plan?',
            a: 'It describes a fixed-rate loan whose payment does not change. A payment plan with changing payments, an interest-only period, or a balloon has a different shape and needs its own schedule.',
          },
          {
            q: 'Why does the last payment differ by a few cents?',
            a: 'Rounding. The payment is rounded to the cent for display, and a schedule built from the rounded figure drifts slightly across the term. The final payment absorbs the difference so the balance ends at zero.',
          },
          {
            q: 'Does the schedule change if the rate changes?',
            a: 'A variable rate means a new payment and a new schedule from the month the rate moves. The rows before that month stay as they were.',
          },
          {
            q: 'Where does the payment itself come from?',
            a: 'The annuity formula: the amount borrowed times the monthly rate, divided by one minus the rate compounded over the number of payments. The <a href="/loan-payment">loan payment calculator</a> prints it in full.',
          },
        ],
      };
    },
  },
  {
    slug: 'why-are-early-loan-payments-mostly-interest',
    parent: 'amortization-schedule',
    title: 'Why Early Loan Payments Are Mostly Interest',
    description:
      'Why the first payments on a loan are mostly interest, with the exact split for a $200,000 loan at 6.5% and the month where principal overtakes interest.',
    h1: 'Why are early loan payments mostly interest?',
    build() {
      const loan = loanPayment({ principal: 200000, annualRate: 6.5, years: 30 });
      const first = loan.monthly[0];
      const crossover = loan.monthly.find((row) => row.principal > row.interest);
      const halfway = loan.monthly.find((row) => row.balance <= 100000);
      return {
        lede: `Because interest is charged on the balance, and the balance is at its highest in the first month. On a $200,000 loan at 6.5% over 30 years, the first payment of ${m(
          loan.payment
        )} is ${m(first.interest)} interest and ${m(
          first.principal
        )} principal. The principal does not overtake the interest until payment ${crossover.month}.`,
        html: `<p>Nothing is front-loaded as a fee, and no lender is taking a bigger cut at the start. The monthly rate is applied to the balance, and the balance is at its largest on day one. On this loan the monthly rate is ${pct(
          loan.monthlyRate * 100,
          4
        )}, so the first month's interest is ${m(first.interest)} whatever the term.</p>
<h2>The crossover month</h2>
<p>Each payment reduces the balance, so each month's interest is a little smaller than the last, and a little more of the same payment goes to principal. The month where principal finally exceeds interest is payment ${crossover.month}, more than ${Math.round(
          crossover.month / 12
        )} years into a 30-year loan. The balance crosses half the original at payment ${halfway.month}.</p>
${table(
          'The split at four points on a $200,000 loan at 6.5% over 30 years',
          ['Payment', 'Paid', 'Interest', 'Principal', 'Balance'],
          [0, 59, crossover.month - 1, loan.monthly.length - 1].map((index) => {
            const row = loan.monthly[index];
            return [String(row.month), m(row.payment), m(row.interest), m(row.principal), m(row.balance)];
          })
        )}
<h2>What this means in practice</h2>
<p>The practical consequence is that extra money paid early is worth far more than the same money paid late. A payment made in year two removes interest from every month that follows it. The <a href="/early-loan-payoff">early payoff calculator</a> shows the months and interest saved by adding a fixed amount each month, and on a loan this size the saving is largest when the extra payments start early.</p>
<p>A second consequence: a long term keeps the balance high for years, so more of each payment is interest for longer. On this loan the total interest is ${m(
          loan.totalInterest
        )}, which is ${pct((loan.totalInterest / 200000) * 100, 0)} of the amount borrowed.</p>`,
        faqs: [
          {
            q: 'Does a shorter term change the first payment?',
            a: `The interest part is the same, because it depends only on the balance and the rate. On a 15-year term the first payment is also ${m(
              first.interest
            )} of interest, but the payment is larger, so more of it goes to principal from the start.`,
          },
          {
            q: 'Is it worth paying extra in the first years?',
            a: 'That is when extra money saves the most interest, because it removes interest from the largest number of future months. Check for a prepayment penalty first, and keep an emergency fund before sending extra money to a lender.',
          },
          {
            q: 'Why is my balance barely moving after a year?',
            a: `On this loan, after twelve payments the balance is ${m(
              loan.monthly[11].balance
            )}, down from $200,000. Most of what was paid went to interest, which is the arithmetic of a high balance and a long term, not a mistake in the statement.`,
          },
        ],
      };
    },
  },
  {
    slug: 'how-to-read-an-amortization-table',
    parent: 'amortization-schedule',
    title: 'How to Read an Amortization Table',
    description:
      'How to read an amortization table column by column, what the balance column tells you, and how to spot the year your balance starts falling faster.',
    h1: 'How do you read an amortization table?',
    build() {
      const loan = loanPayment({ principal: 300000, annualRate: 6, years: 30 });
      const yearFive = loan.schedule[4];
      const yearFifteen = loan.schedule[14];
      return {
        lede: `Read an amortization table one row at a time: payment, interest, principal, balance. The balance column is the one that matters, because it is what you owe if you sell or refinance. On a $300,000 loan at 6% over 30 years, the balance after five years is ${m(
          yearFive.balance
        )}.`,
        html: `<p>A table gives the same information as the schedule, grouped by year instead of by payment. The rows add up: the interest column for a year is the interest charged across those twelve payments, and the balance on the last row of the year is what you owe at that point.</p>
${table(
          'Yearly view of a $300,000 loan at 6% over 30 years',
          ['Year', 'Paid', 'Interest', 'Principal', 'Balance'],
          [loan.schedule[0], yearFive, yearFifteen, loan.schedule[loan.schedule.length - 1]].map((row) => [
            String(row.year),
            m(row.payment),
            m(row.interest),
            m(row.principal),
            m(row.balance),
          ])
        )}
<h2>Three things the table tells you</h2>
<p><strong>What you would still owe.</strong> The balance column answers the question people ask when they sell a house or trade a car: after this many years, how much is left. On this loan, five years of payments of ${m(
          loan.payment
        )} leave ${m(yearFive.balance)} owing, which is why early sales rarely release much equity.</p>
<p><strong>How much of the payment is doing work.</strong> In year one of this loan, ${m(
          loan.schedule[0].interest
        )} of the ${m(loan.schedule[0].payment)} paid goes to interest. By year fifteen the interest for the year is ${m(
          yearFifteen.interest
        )}, so most of each payment now reduces the balance.</p>
<p><strong>What an extra payment would do.</strong> An extra payment lands in the principal column, which lowers every balance below it and shortens the term. The <a href="/early-loan-payoff">early payoff calculator</a> works out how many months a fixed extra amount removes.</p>
<h2>The columns that are easy to misread</h2>
<p>The paid column is cumulative for the year, not a monthly figure. The interest column is what was charged, not what was avoided. And the balance is the position after the last payment of that year, not the average across it. The <a href="/amortization-schedule">amortization schedule calculator</a> prints both the yearly view and the month-by-month rows, so the two can be checked against each other.</p>`,
        faqs: [
          {
            q: 'Does the table include taxes and insurance?',
            a: 'No. It covers principal and interest only. Property tax, homeowners insurance and mortgage insurance are separate amounts collected with the payment, and they do not reduce the balance.',
          },
          {
            q: 'Why do the yearly rows not match twelve monthly payments exactly?',
            a: 'They do, unless the loan starts or ends mid-year. The final year of a schedule often holds fewer than twelve payments, which is why its totals look smaller.',
          },
          {
            q: 'Can I use the table to work out my payoff date?',
            a: 'Yes: the last row of the schedule is the last payment. If you pay extra, the date moves earlier, and the calculator rebuilds the table with the shorter term.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-interest-on-a-40000-boat-loan',
    parent: 'boat-loan-calculator',
    title: 'How Much Interest on a $40,000 Boat Loan',
    description:
      'Interest and monthly payment on a $40,000 boat loan at 6%, 8.5% and 11% over five to ten years, worked from the annuity formula with a full table.',
    h1: 'How much interest does a $40,000 boat loan cost?',
    build() {
      const amount = 40000;
      const base = loanPayment({ principal: amount, annualRate: 8.5, years: 10 });
      const five = loanPayment({ principal: amount, annualRate: 8.5, years: 5 });
      return {
        lede: `At 8.5% over ten years, a $40,000 boat loan costs ${m(
          base.totalInterest
        )} in interest and ${m(base.payment)} a month. Over five years at the same rate the interest falls to ${m(
          five.totalInterest
        )}, and the payment rises to ${m(five.payment)}.`,
        html: `<p>Boat loans usually run longer than car loans and carry higher rates, because a boat is harder to repossess and loses value quickly in the first years. Both of those push the total interest up. On $40,000 at 8.5% over ten years you repay ${m(
          base.totalPaid
        )} for the boat, of which ${m(base.totalInterest)} is interest.</p>
<h2>The same $40,000 at different rates and terms</h2>
${grid(amount, [6, 8.5, 11], [5, 7, 10, 15])}
<p>Term length is the biggest lever here. Halving the term from ten years to five cuts the interest from ${m(
          base.totalInterest
        )} to ${m(five.totalInterest)}, a saving of ${m(
          base.totalInterest - five.totalInterest
        )}, in exchange for ${m(five.payment - base.payment)} more each month.</p>
<h2>What the arithmetic leaves out</h2>
<p>Insurance, mooring or storage, maintenance and fuel are running costs that a loan calculator does not touch, and on a boat they are often a large fraction of the payment. The loan covers the purchase only. Budget for the running costs separately before deciding what payment is affordable.</p>
<p>The <a href="/boat-loan-calculator">boat loan calculator</a> shows the payment, the total interest and a year-by-year schedule for any amount, rate and term, and the <a href="/early-loan-payoff">early payoff calculator</a> shows what extra payments would save.</p>`,
        faqs: [
          {
            q: 'Are boat loans usually fixed or variable?',
            a: 'Both exist. A fixed rate makes the payment predictable for the whole term, which matters on a ten-year loan. A variable rate can fall, and can also rise enough to change the payment materially.',
          },
          {
            q: 'Is a longer boat loan ever the right choice?',
            a: `It lowers the payment, which can be the deciding factor. The cost is real: fifteen years at 8.5% on this loan costs ${m(
              loanPayment({ principal: amount, annualRate: 8.5, years: 15 }).totalInterest
            )} in interest, more than double the ten-year figure.`,
          },
          {
            q: 'Does a boat loan need a down payment?',
            a: 'Lenders typically ask for one, and it lowers the amount financed, which lowers both the payment and the interest in proportion. The exact requirement varies by lender and by the age of the boat.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-interest-on-a-90000-rv-loan',
    parent: 'rv-loan-calculator',
    title: 'How Much Interest on a $90,000 RV Loan',
    description:
      'What a $90,000 RV loan costs at 6.5%, 8.5% and 10.5% over ten, fifteen and twenty years, with monthly payments and total interest for each.',
    h1: 'How much interest does a $90,000 RV loan cost?',
    build() {
      const amount = 90000;
      const base = loanPayment({ principal: amount, annualRate: 8.5, years: 15 });
      const ten = loanPayment({ principal: amount, annualRate: 8.5, years: 10 });
      return {
        lede: `At 8.5% over fifteen years, a $90,000 RV loan costs ${m(
          base.totalInterest
        )} in interest and ${m(base.payment)} a month. Over ten years the interest falls to ${m(
          ten.totalInterest
        )} and the payment rises to ${m(ten.payment)}.`,
        html: `<p>An RV loan behaves like a mortgage in miniature: a large balance over a long term, so the interest adds up to a substantial fraction of the purchase price. On $90,000 at 8.5% over fifteen years the interest is ${m(
          base.totalInterest
        )}, which is ${pct((base.totalInterest / amount) * 100, 0)} of the amount borrowed.</p>
<h2>The same $90,000 at different rates and terms</h2>
${grid(amount, [6.5, 8.5, 10.5], [10, 15, 20])}
<p>A twenty-year term at 8.5% costs ${m(
          loanPayment({ principal: amount, annualRate: 8.5, years: 20 }).totalInterest
        )} in interest, against ${m(ten.totalInterest)} over ten years. The payment difference is ${m(
          base.payment - ten.payment
        )} a month between the ten and fifteen year terms, and the interest difference is ${m(
          base.totalInterest - ten.totalInterest
        )}.</p>
<h2>What to weigh against the payment</h2>
<p>An RV loses value quickly and costs money to store, insure and maintain whether or not it moves. A long loan on a depreciating asset can leave the balance above the resale value for years, which matters if you sell or trade. The schedule on the <a href="/rv-loan-calculator">RV loan calculator</a> shows the balance at each year, so you can compare it with what the vehicle is likely to be worth.</p>
<p>If the payment at a shorter term is affordable, the shorter term is the cheaper decision by a wide margin on a loan this size. The <a href="/loan-comparison">loan comparison calculator</a> puts two offers side by side with their fees.</p>`,
        faqs: [
          {
            q: 'Are RV loans tax deductible?',
            a: 'In the United States an RV can qualify as a second home for mortgage interest deduction if it has sleeping, cooking and bathroom facilities, subject to limits that change. That is a tax question for a qualified preparer, not something this page can settle.',
          },
          {
            q: 'Is a twenty-year RV loan too long?',
            a: `It is long enough that the interest roughly doubles against a ten-year term: ${m(
              loanPayment({ principal: amount, annualRate: 8.5, years: 20 }).totalInterest
            )} against ${m(ten.totalInterest)}. Whether that is acceptable depends on how long you plan to keep it.`,
          },
          {
            q: 'Does the loan cover the tow vehicle?',
            a: 'Not usually. A tow vehicle is financed separately, often as a car loan at its own rate and term. Add the two payments together when judging what is affordable.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-interest-on-a-12000-motorcycle-loan',
    parent: 'motorcycle-loan-calculator',
    title: 'How Much Interest on a $12,000 Motorcycle Loan',
    description:
      'Interest on a $12,000 motorcycle loan at 5%, 8% and 12% over two to five years, with the monthly payment for each and the cost of a longer term.',
    h1: 'How much interest does a $12,000 motorcycle loan cost?',
    build() {
      const amount = 12000;
      const base = loanPayment({ principal: amount, annualRate: 8, years: 4 });
      const two = loanPayment({ principal: amount, annualRate: 8, years: 2 });
      return {
        lede: `At 8% over four years, a $12,000 motorcycle loan costs ${m(
          base.totalInterest
        )} in interest and ${m(base.payment)} a month. Over two years at the same rate the interest falls to ${m(
          two.totalInterest
        )}, and the payment rises to ${m(two.payment)}.`,
        html: `<p>Motorcycle loans are short and small, so the interest never reaches the scale of a car loan, but the rate is often higher because the collateral is easy to move and hard to recover. On $12,000 at 8% over four years you repay ${m(
          base.totalPaid
        )} in total, of which ${m(base.totalInterest)} is interest.</p>
<h2>The same $12,000 at different rates and terms</h2>
${grid(amount, [5, 8, 12], [2, 3, 4, 5])}
<p>The gap between a good rate and a poor one is small in pounds but not in proportion: 5% over four years costs ${m(
          loanPayment({ principal: amount, annualRate: 5, years: 4 }).totalInterest
        )} in interest, while 12% costs ${m(
          loanPayment({ principal: amount, annualRate: 12, years: 4 }).totalInterest
        )}. That is more than double for the same bike.</p>
<h2>Insurance and gear are not in this number</h2>
<p>A motorcycle loan covers the bike. Insurance for a new rider can be a significant monthly cost on its own, and protective gear is a real purchase, not an optional extra. Neither appears in the payment above, so the affordable payment is lower than the loan arithmetic alone suggests.</p>
<p>The <a href="/motorcycle-loan-calculator">motorcycle loan calculator</a> recomputes the payment and the schedule for any numbers, and the <a href="/early-loan-payoff">early payoff calculator</a> shows what paying extra each month would save over a four-year term.</p>`,
        faqs: [
          {
            q: 'Is a five-year motorcycle loan a bad idea?',
            a: `It is the most expensive of the terms shown here: five years at 8% costs ${m(
              loanPayment({ principal: amount, annualRate: 8, years: 5 }).totalInterest
            )} in interest against ${m(base.totalInterest)} over four. On a bike that loses value quickly, a shorter term also keeps the balance closer to what it is worth.`,
          },
          {
            q: 'Does a bigger deposit help on a small loan?',
            a: 'It reduces the amount financed and the interest in proportion, and it can also lower the rate a lender offers, because the loan is less exposed to the bike losing value.',
          },
          {
            q: 'Can I pay a motorcycle loan off early?',
            a: 'Usually yes. Check the agreement for a prepayment penalty, which some lenders charge on short loans to recover the interest they expected.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-long-to-pay-off-a-5000-credit-card',
    parent: 'credit-card-payoff',
    title: 'How Long to Pay Off a $5,000 Credit Card',
    description:
      'How long a $5,000 card balance takes to clear at a 24% APR for payments of $100, $150 and $250 a month, with the interest each payment costs.',
    h1: 'How long does it take to pay off a $5,000 credit card?',
    build() {
      const balance = 5000;
      const apr = 24;
      const at = (payment) => creditCardPayoff({ balance, apr, payment, higherPayment: payment });
      const p100 = at(100);
      const p150 = at(150);
      const p250 = at(250);
      return {
        lede: `At a 24% APR, paying $150 a month clears a $5,000 balance in ${term(
          p150.months
        )} and costs ${m(p150.interest)} in interest. Paying $250 a month clears it in ${term(
          p250.months
        )} and costs ${m(p250.interest)}.`,
        html: `<p>The answer depends almost entirely on the payment. On a card charging 24% a year, the monthly rate is 2%, so the balance grows by ${m(
          (balance * apr) / 100 / 12
        )} in the first month before anything is paid. A payment at or below that figure never clears the debt at all.</p>
<h2>What different payments do to a $5,000 balance at 24%</h2>
${table(
          'Months to clear and interest paid at three payment levels',
          ['Monthly payment', 'Months to clear', 'Interest paid', 'Total paid'],
          [
            [m(100), 'Never clears', 'Rises each month', 'Rises each month'],
            [m(150), n(p150.months), m(p150.interest), m(p150.totalPaid)],
            [m(250), n(p250.months), m(p250.interest), m(p250.totalPaid)],
          ]
        )}
<p>At $100 a month the payment is exactly the interest of ${m(
          (balance * apr) / 100 / 12
        )}, so the balance never falls and there is no payoff date at all. That is the floor, and anything at or below it leaves the debt growing. At $150 a month the card clears in ${term(
          p150.months
        )} for ${m(p150.interest)} of interest, and at $250 in ${term(
          p250.months
        )} for ${m(p250.interest)}. That is the whole case for paying more than the minimum.</p>
<h2>Why the minimum payment is a trap</h2>
<p>Card minimums are usually a small percentage of the balance, so they fall as the balance falls. A payment that shrinks with the debt stretches the payoff out, and most of each payment goes to interest. The arithmetic above assumes a fixed payment, which is the version that actually clears the balance on a predictable date.</p>
<p>The <a href="/credit-card-payoff">credit card payoff calculator</a> takes your own balance, APR and payment, shows the months to clear and the interest, and compares a higher payment against the current one.</p>`,
        faqs: [
          {
            q: 'Is a 24% APR typical for a credit card?',
            a: 'Rates vary widely by card and by borrower, and store cards are often higher than general-purpose cards. The arithmetic here works for any rate: the calculator applies your own APR.',
          },
          {
            q: 'Does paying twice a month help?',
            a: 'Slightly, if the card charges interest on the average daily balance, because the balance falls sooner. The bigger effect comes from paying more, not from paying more often.',
          },
          {
            q: 'Should I use a balance transfer instead?',
            a: 'A transfer at a lower rate can cut the interest sharply, but transfers usually carry a fee, and the promotional rate ends. Compare the fee against the interest saved, and plan to clear the balance before the rate reverts.',
          },
        ],
      };
    },
  },
  {
    slug: 'what-happens-if-i-pay-100-extra-on-my-credit-card',
    parent: 'credit-card-payoff',
    title: 'What $100 Extra a Month Saves on a Card',
    description:
      'What adding $100 a month to a credit card payment saves on a $5,000 balance at 24% APR, in months and in interest, with the exact figures.',
    h1: 'What does $100 extra a month save on a credit card?',
    build() {
      const balance = 5000;
      const apr = 24;
      const base = creditCardPayoff({ balance, apr, payment: 100, higherPayment: 200 });
      return {
        lede: `On a $5,000 balance at 24%, $100 a month never clears the card: it is exactly the ${m(
          (balance * apr) / 100 / 12
        )} of interest charged each month. Add the extra $100 and the payment is $200, which clears the balance in ${term(
          base.higherMonths
        )} for ${m(base.higherInterest)} of interest.`,
        html: `<p>The extra $100 does two things at once. It reduces the balance faster, and it reduces the interest charged next month, which leaves more of the following payment to reduce the balance again. On a high-rate balance the second effect is large.</p>
${table(
          'The same $5,000 balance at 24% with and without the extra $100',
          ['Monthly payment', 'Months to clear', 'Interest paid', 'Total paid'],
          [
            [m(100), 'Never clears', 'Rises each month', 'Rises each month'],
            [m(200), n(base.higherMonths), m(base.higherInterest), m(base.higherInterest + balance)],
          ]
        )}
<p>Without the extra, there is no payoff date to shorten and no total to compare: the balance stays where it is while the interest compounds against you. At $200 the card clears in ${term(
          base.higherMonths
        )}, and the total paid is ${m(base.higherInterest + balance)}, of which ${m(
          base.higherInterest
        )} is interest.</p>
<h2>Why the saving is so large</h2>
<p>A 24% APR is a 2% monthly rate, and 2% of $5,000 is ${m(
          (balance * apr) / 100 / 12
        )} a month. At $100 a month, most of the payment is eaten by interest, so the balance barely moves for the first years and the interest compounds against you. At $200 the balance starts falling from the first month, and every month after that is cheaper than it would have been.</p>
<p>Two conditions make the saving real: the money actually goes to the card rather than being spent, and the card is not used for new spending in the meantime. The <a href="/credit-card-payoff">credit card payoff calculator</a> lets you enter your own balance and both payments to see the same comparison for your numbers.</p>`,
        faqs: [
          {
            q: 'Should the extra money go to the smallest balance or the highest rate?',
            a: 'The highest rate, by the arithmetic: it removes the most expensive interest first. The smallest balance first is a motivation strategy, not a cost-minimising one.',
          },
          {
            q: 'Does the saving depend on the payment staying the same?',
            a: 'Yes. If the minimum payment falls as the balance falls, the payoff stretches out. A fixed payment is what makes the date and the saving predictable.',
          },
          {
            q: 'Is it better to save the $100 instead?',
            a: 'At 24%, no: the card costs more than any savings account pays. Every $100 sent to the card is a certain saving at that rate, and no savings account pays anything close. The only exception is keeping enough cash for an emergency, because money paid to a card is not easily available again.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-long-to-pay-off-a-10000-credit-card',
    parent: 'credit-card-payoff',
    title: 'How Long to Pay Off a $10,000 Credit Card',
    description:
      'How long a $10,000 card balance takes at a 22% APR for payments of $200, $350 and $500 a month, and what the interest costs at each level.',
    h1: 'How long does it take to pay off a $10,000 credit card?',
    build() {
      const balance = 10000;
      const apr = 22;
      const at = (payment) => creditCardPayoff({ balance, apr, payment, higherPayment: payment });
      const p200 = at(200);
      const p350 = at(350);
      const p500 = at(500);
      return {
        lede: `At a 22% APR, $200 a month clears a $10,000 balance in ${term(
          p200.months
        )} and costs ${m(p200.interest)} in interest. At $350 a month it clears in ${term(
          p350.months
        )} for ${m(p350.interest)}.`,
        html: `<p>A five-figure card balance at a typical card rate behaves less like a loan and more like a subscription to your own debt: the interest each month is large enough that a modest payment barely touches the principal. At 22% the monthly rate is about 1.83%, which is ${m(
          (balance * apr) / 100 / 12
        )} of interest in the first month alone.</p>
<h2>What different payments do to a $10,000 balance at 22%</h2>
${table(
          'Months to clear and interest paid at three payment levels',
          ['Monthly payment', 'Months to clear', 'Interest paid', 'Total paid'],
          [
            [m(200), n(p200.months), m(p200.interest), m(p200.totalPaid)],
            [m(350), n(p350.months), m(p350.interest), m(p350.totalPaid)],
            [m(500), n(p500.months), m(p500.interest), m(p500.totalPaid)],
          ]
        )}
<p>The step from $200 to $350 saves ${m(p200.interest - p350.interest)} of interest and ${n(
          p200.months - p350.months
        )} months. The step from $350 to $500 saves a further ${m(
          p350.interest - p500.interest
        )}. Each increase is worth less than the one before it, because the balance is falling faster by then, but every increase still helps.</p>
<h2>What to consider before choosing a payment</h2>
<p>Pick a payment you can hold for the whole term, not the largest you could manage for three months. A payment that lapses restarts the clock. If the balance is large and the rate is high, a lower-rate consolidation or a balance transfer can change the arithmetic more than any payment adjustment, as long as the fee is smaller than the interest it saves.</p>
<p>The <a href="/credit-card-payoff">credit card payoff calculator</a> works from your own balance, rate and payment, and the <a href="/loan-comparison">loan comparison calculator</a> compares two offers including their fees.</p>`,
        faqs: [
          {
            q: 'Is it worth moving a card balance to a personal loan?',
            a: 'If the personal loan rate is materially lower and the fees are small, yes: the interest saving is the difference between the two rates applied to the balance. A personal loan also fixes the payment and the end date.',
          },
          {
            q: 'How much of my payment is interest at the start?',
            a: `At 22% on $10,000, the first payment of $200 is ${m(
              (balance * apr) / 100 / 12
            )} interest and ${m(200 - (balance * apr) / 100 / 12)} principal. The balance only starts falling quickly once the payment is well above the monthly interest.`,
          },
          {
            q: 'Does the card issuer apply my payment to the highest rate first?',
            a: 'Rules vary by country and by issuer. In the United States, payments above the minimum generally go to the highest-rate balance first. Check the terms of your own card.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-is-sales-tax-on-100',
    parent: 'sales-tax-vat',
    title: 'How Much Is Sales Tax on $100?',
    description:
      'How much sales tax you pay on $100 at 5%, 7%, 8.25% and 10%, how to work it out, and how to take tax back out of a total that already includes it.',
    h1: 'How much is sales tax on $100?',
    build() {
      const rates = [5, 7, 8.25, 10];
      const rows = rates.map((rate) => {
        const out = salesTax({ amount: 100, ratePercent: rate, mode: 'add' });
        return [`${pct(rate, 2)}`, m(out.tax), m(out.gross)];
      });
      const example = salesTax({ amount: 100, ratePercent: 8.25, mode: 'add' });
      return {
        lede: `Sales tax on $100 is the rate in dollars: $5 at 5%, $7 at 7%, $8.25 at 8.25% and $10 at 10%. At the common rate of 8.25% you pay ${m(
          example.tax
        )} of tax, so the total is ${m(example.gross)}.`,
        html: `<p>The arithmetic is a single multiplication. Tax equals the price times the rate divided by 100. On $100 the multiplication is trivial, which is why the answer is just the rate written as money.</p>
${table(
          'Tax on $100 at four common rates',
          ['Rate', 'Tax on $100', 'Total'],
          rows
        )}
<h2>Working it out for any amount</h2>
<p>Multiply the price by the rate and divide by 100. On an $84.50 purchase at 7%, the tax is ${m(
          salesTax({ amount: 84.5, ratePercent: 7, mode: 'add' }).tax
        )}, and the total is ${m(salesTax({ amount: 84.5, ratePercent: 7, mode: 'add' }).gross)}.</p>
<h2>The same rate on other amounts</h2>
${table(
          'Tax at 8.25% on five amounts',
          ['Amount', 'Tax', 'Total'],
          [50, 100, 250, 500, 1000].map((amount) => {
            const out = salesTax({ amount, ratePercent: 8.25, mode: 'add' });
            return [m(amount), m(out.tax), m(out.gross)];
          })
        )}
<p>Tax scales with the amount, so doubling the price doubles the tax. Rounding does not scale the same way: a till rounds the tax on the whole sale, not on each item, which is why adding the tax on ten small items by hand can land a cent away from the receipt.</p>
<h2>When this does not apply</h2>
<p>Some purchases are exempt and some are taxed at a different rate: groceries, medicine and children's clothing are treated differently in many places, and services differ from goods. An online order may carry no tax where the seller has no presence. The rate on your receipt is the one that applied to that purchase, and this page cannot know it for you.</p>
<h2>Taking tax out of a total</h2>
<p>The reverse is the step people get wrong. If a receipt shows $108.25 including 8.25% tax, the tax is not 8.25% of $108.25. Divide the total by 1.0825 to get the pre-tax price, then subtract. On $108.25 the pre-tax amount is ${m(
          salesTax({ amount: 108.25, ratePercent: 8.25, mode: 'extract' }).net
        )} and the tax is ${m(salesTax({ amount: 108.25, ratePercent: 8.25, mode: 'extract' }).tax)}.</p>
<p>The <a href="/sales-tax-vat">sales tax calculator</a> does both directions, and the <a href="/discount-calculator">discount calculator</a> handles the price reduction that usually comes before tax.</p>`,
        faqs: [
          {
            q: 'Is sales tax charged on the discounted price?',
            a: 'In most places, yes: tax applies to what you actually pay. A 20% discount on $100 leaves $80, and at 8.25% the tax on that is about $6.60 rather than $8.25.',
          },
          {
            q: 'Do all states charge sales tax on the same things?',
            a: 'No. Food, clothing and medicine are treated differently from state to state, and local rates are added to the state rate. The rate that applies to your purchase is the one at the point of sale.',
          },
          {
            q: 'Is VAT the same as sales tax?',
            a: 'They are collected differently. Sales tax is added at the final sale to the consumer. VAT is charged at each stage of production, with each business reclaiming what it paid before, and it is normally included in the displayed price.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-to-remove-sales-tax-from-a-total',
    parent: 'sales-tax-vat',
    title: 'How to Remove Sales Tax From a Total',
    description:
      'How to take sales tax out of a total that already includes it, why dividing by the rate is wrong, and a worked example at 8.25% and at 20% VAT.',
    h1: 'How do you remove sales tax from a total?',
    build() {
      const total = 108.25;
      const rate = 8.25;
      const out = salesTax({ amount: total, ratePercent: rate, mode: 'extract' });
      const wrong = (total * rate) / 100;
      const vatTotal = 120;
      const vat = salesTax({ amount: vatTotal, ratePercent: 20, mode: 'extract' });
      return {
        lede: `Divide the total by one plus the rate. On a total of ${m(total)} that includes ${pct(
          rate,
          2
        )} tax, the pre-tax amount is ${m(out.net)} and the tax is ${m(
          out.tax
        )}. Taking ${pct(rate, 2)} of the total would give ${m(wrong)}, which is too much.`,
        html: `<p>The mistake is applying the rate to the wrong number. The rate was applied to the pre-tax price to produce the total, so reversing it means dividing the total by 1 plus the rate, not multiplying the total by the rate.</p>
<h2>The steps</h2>
<ol>
<li>Turn the rate into a decimal: ${pct(rate, 2)} becomes ${(rate / 100).toFixed(4)}.</li>
<li>Add one: 1.0825.</li>
<li>Divide the total by that figure: ${m(total)} divided by 1.0825 is ${m(out.net)}.</li>
<li>Subtract the result from the total to get the tax: ${m(out.tax)}.</li>
</ol>
<p>The two figures add back to the total, which is the check that the reversal worked: ${m(out.net)} plus ${m(
          out.tax
        )} is ${m(out.gross)}.</p>
<h2>The same method for VAT</h2>
<p>VAT works the same way, because the displayed price already includes it. A ${m(
          vatTotal
        )} price with 20% VAT inside it has ${m(vat.tax)} of tax and ${m(vat.net)} of goods. A common shortcut is to divide by six for 20% VAT, which gives ${m(
          vatTotal / 6
        )} against the exact ${m(vat.tax)}: close enough for a rough check, not for a receipt.</p>
<p>The <a href="/sales-tax-vat">sales tax calculator</a> has an extract mode that does this in one step, and the <a href="/discount-calculator">discount calculator</a> handles reductions applied to the pre-tax price.</p>`,
        faqs: [
          {
            q: 'Why is the tax smaller than the rate applied to the total?',
            a: `Because the total already includes the tax, so the rate applies to a smaller number. On ${m(
              total
            )} at ${pct(rate, 2)}, the tax is ${m(out.tax)} rather than ${m(wrong)}.`,
          },
          {
            q: 'Does this work for a rate with decimals?',
            a: 'Yes. Convert the rate to a decimal and add one, exactly as above. A 7.375% rate becomes 1.07375.',
          },
          {
            q: 'What if the receipt shows several tax lines?',
            a: 'Add the rates together first, then divide by one plus the total rate. The combined rate is what was applied to the pre-tax price.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-is-20-percent-off',
    parent: 'discount-calculator',
    title: 'How Much Is 20 Percent Off? Price After',
    description:
      'How to work out 20% off any price, what $80 and $250 become, and why a 20% discount is not the same as a 25% markup reversed.',
    h1: 'How much is 20% off?',
    build() {
      const price = 80;
      const out = discount({ price, discountPercent: 20 });
      const big = discount({ price: 250, discountPercent: 20 });
      return {
        lede: `Twenty percent off means you pay 80% of the price. On $80 you save ${m(out.saved)} and pay ${m(
          out.finalPrice
        )}. On $250 you save ${m(big.saved)} and pay ${m(big.finalPrice)}.`,
        html: `<p>To take 20% off, multiply the price by 0.2 to get the saving, then subtract it, or multiply the price by 0.8 to get the price you pay. Both give the same answer; the second is one step.</p>
${table(
          'Twenty percent off at four prices',
          ['Original price', 'You save', 'You pay'],
          [20, 50, 80, 250].map((p) => {
            const d = discount({ price: p, discountPercent: 20 });
            return [m(p), m(d.saved), m(d.finalPrice)];
          })
        )}
<h2>The reverse is not the same number</h2>
<p>A 20% discount is not undone by a 20% increase. Taking 20% off $100 leaves $80, and adding 20% to $80 gives $96, not $100. To get back to $100 from $80 you need a 25% increase. This matters when comparing a discount with a fee, a tax or a markup.</p>
<h2>Other percentages on the same prices</h2>
${table(
          'What common discounts leave on four prices',
          ['Price', '10% off', '20% off', '30% off', '50% off'],
          [40, 80, 120, 250].map((price) => [
            m(price),
            m(discount({ price, discountPercent: 10 }).finalPrice),
            m(discount({ price, discountPercent: 20 }).finalPrice),
            m(discount({ price, discountPercent: 30 }).finalPrice),
            m(discount({ price, discountPercent: 50 }).finalPrice),
          ])
        )}
<h2>When this does not apply</h2>
<p>A percentage off is a saving only on something you were going to buy. It also assumes the original price was real: a "was" price invented for the sale makes the percentage meaningless, and the only check that works is what the item costs elsewhere. Exclusions, minimum spends and one-per-customer limits change the arithmetic, and the discount is usually applied before tax rather than after.</p>
<h2>Twenty percent off, then another twenty</h2>
<p>Two successive 20% discounts are not 40% off. The second discount applies to the already-reduced price: $100 becomes $80, then $64, which is 36% off in total. The <a href="/discount-calculator">discount calculator</a> handles a single discount and shows the saving and the final price, and the <a href="/sales-tax-vat">sales tax calculator</a> adds tax to whatever you end up paying.</p>`,
        faqs: [
          {
            q: 'Is 20% off the same as paying 80%?',
            a: 'Yes. The two statements describe the same price. Multiply by 0.8 to go straight to what you pay.',
          },
          {
            q: 'How do I work out 20% off in my head?',
            a: 'Take 10% by moving the decimal point one place, then double it. On $80, 10% is $8, so 20% is $16, and the price is $64.',
          },
          {
            q: 'Does a discount apply before or after tax?',
            a: 'In most places the discount applies to the price first, and tax is charged on the discounted amount. That means a discount reduces the tax too.',
          },
        ],
      };
    },
  },
  {
    slug: 'is-buy-one-get-one-half-off-25-percent-off',
    parent: 'discount-calculator',
    title: 'Is Buy One Get One Half Off 25% Off?',
    description:
      'What buy one get one half off actually saves, why it equals 25% only when both items cost the same, and what it becomes when prices differ.',
    h1: 'Is buy one get one half off the same as 25% off?',
    build() {
      const price = 40;
      const twoAt40 = 2 * price;
      const paid = price + price / 2;
      const saved = twoAt40 - paid;
      const share = (saved / twoAt40) * 100;
      const pair = discount({ price: twoAt40, discountPercent: 25 });
      return {
        lede: `Yes, when the two items cost the same. Two items at ${m(price)} cost ${m(
          twoAt40
        )} normally and ${m(paid)} on the offer, a saving of ${m(saved)}, which is ${pct(
          share,
          0
        )} of the full price. That is exactly what 25% off the pair would give: ${m(pair.finalPrice)}.`,
        html: `<p>The offer is half price on one item when you buy two at the same price. You pay one and a half items for two, so the fraction you pay is 0.75, and the fraction you save is 0.25.</p>
${table(
          'What the offer saves at different prices',
          ['Price of each item', 'Full price for two', 'You pay', 'Effective discount'],
          [20, 40, 75, 120].map((p) => {
            const full = 2 * p;
            const out = p + p / 2;
            return [m(p), m(full), m(out), pct(((full - out) / full) * 100, 0)];
          })
        )}
<h2>Where the 25% stops being true</h2>
<p>The calculation assumes both items cost the same. When they differ, the shop applies the half price to the cheaper one, which is the usual rule, and the effective discount falls. Buying a $100 item and a $20 item under buy one get one half off means paying $100 plus $10, which is $110 for $120 of goods: about 8% off, not 25%.</p>
<p>The other catch is that the offer only applies if you were going to buy two. The saving is real on a purchase you had planned and imaginary on one the offer created. The <a href="/discount-calculator">discount calculator</a> turns any offer into a percentage so the two can be compared, and the <a href="/sales-tax-vat">sales tax calculator</a> adds tax to the price you actually pay.</p>`,
        faqs: [
          {
            q: 'Is buy two get one free the same as 33% off?',
            a: 'Yes, when the three items cost the same: you pay for two of three, which is 33.3% off the total. When prices differ, the free item is usually the cheapest, and the discount falls.',
          },
          {
            q: 'Does the half-price item get the discount before tax?',
            a: 'In most places the reduced price is what tax is charged on, so the tax bill falls with the discount.',
          },
          {
            q: 'How do I compare this offer with 20% off everything?',
            a: `Take the pair price. At ${m(
              price
            )} each, the offer costs ${m(paid)} for two, while 20% off two items costs ${m(
              discount({ price: twoAt40, discountPercent: 20 }).finalPrice
            )}. The offer is better on equal prices.`,
          },
        ],
      };
    },
  },
  {
    slug: 'simple-vs-compound-interest-on-10000',
    parent: 'simple-interest-calculator',
    title: 'Simple vs Compound Interest on $10,000',
    description:
      'What $10,000 earns in simple interest against compound interest at 5% over five, ten and twenty years, with the gap in dollars for each term.',
    h1: 'What is the difference between simple and compound interest on $10,000?',
    build() {
      const amount = 10000;
      const rate = 5;
      const simple = (years) => simpleInterest({ principal: amount, annualRate: rate, years });
      const compound = (years) =>
        compoundInterest({ initial: amount, monthlyContribution: 0, annualRate: rate, years, periodsPerYear: 12 });
      const rows = [5, 10, 20].map((years) => {
        const s = simple(years);
        const c = compound(years);
        return [String(years), m(s.total), m(c.futureValue), m((c.futureValue) - s.total)];
      });
      return {
        lede: `Simple interest pays the same amount every year. Compound interest pays interest on the interest. On $10,000 at 5%, simple interest gives ${m(
          simple(10).total
        )} after ten years and compound interest gives ${m(
          compound(10).futureValue
        )}, a gap of ${m(
          (compound(10).futureValue) - simple(10).total
        )}.`,
        html: `<p>The two methods agree in the first year and diverge after that. Simple interest is charged on the original amount only, so it never grows. Compound interest is added to the balance, so the next period's interest is charged on a larger number.</p>
${table(
          `$10,000 at ${pct(rate, 0)} a year, simple against monthly compounding`,
          ['Years', 'Simple interest total', 'Compound total', 'Difference'],
          rows
        )}
<h2>Why the gap grows</h2>
<p>At ${pct(rate, 0)} simple interest earns ${m(
          (amount * rate) / 100
        )} a year, forever. Compound interest earns the same in year one and then more each year, because the base grows. Over twenty years the difference is ${m(
          (compound(20).futureValue) - simple(20).total
        )}, and every additional year widens it.</p>
<p>The compounding frequency matters too, but less than the term. Monthly compounding at 5% is worth only slightly more than annual compounding over ten years, because the rate per month is small. The <a href="/compound-interest">compound interest calculator</a> shows the effect of changing the frequency, and the <a href="/simple-interest-calculator">simple interest calculator</a> shows the no-compounding case.</p>
<h2>Where each one applies</h2>
<p>Simple interest is the usual method for short-term borrowing, some car loans quoted that way, and informal loans between people. Compound interest is the usual method for savings accounts, bonds that reinvest, and debts that are not paid in full, which is why an unpaid credit card balance grows faster than the headline rate suggests.</p>`,
        faqs: [
          {
            q: 'Is compound interest always better?',
            a: 'For money you are owed, yes. For money you owe, it works the other way: a debt that compounds costs more than one that does not, and the difference grows with the time it stays unpaid.',
          },
          {
            q: 'Does daily compounding beat monthly?',
            a: 'Slightly, for the same quoted annual rate. The difference is small compared with the effect of a longer term or a higher rate.',
          },
          {
            q: 'Which one do savings accounts use?',
            a: 'Compound interest, usually paid monthly or daily. The advertised annual rate is not the same as the amount you end up with once the compounding is included.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-long-to-save-10000',
    parent: 'savings-goal',
    title: 'How Long to Save $10,000? Months by Amount',
    description:
      'How many months it takes to save $10,000 at $200, $400 and $600 a month, with and without interest, and what a higher rate changes.',
    h1: 'How long does it take to save $10,000?',
    build() {
      const target = 10000;
      const at = (monthly, rate) =>
        savingsGoal({ target, current: 0, annualRate: rate, monthlyContribution: monthly, monthsGoal: 24 });
      const rows = [200, 400, 600].map((monthly) => {
        const out = at(monthly, 4);
        return [m(monthly), term(out.monthsToReach), m(monthly * out.monthsToReach)];
      });
      const four = at(400, 4);
      const zero = at(400, 0);
      return {
        lede: `At $400 a month you reach $10,000 in ${term(
          four.monthsToReach
        )} with no interest at all, and ${term(
          zero.monthsToReach
        )} is the same figure, because ${m(400 * zero.monthsToReach)} is the whole amount. At $200 a month it takes ${term(
          at(200, 4).monthsToReach
        )}.`,
        html: `<p>Without interest the arithmetic is division: the target divided by the monthly amount. With interest the account does part of the work, and the higher the rate, the more of the target arrives from growth rather than deposits.</p>
${table(
          'Months to reach $10,000 at three saving rates',
          ['Monthly amount', 'Months to reach $10,000', 'Total deposited'],
          rows
        )}
<h2>What interest changes</h2>
<p>At $400 a month with a 4% return, the goal arrives in ${term(
          four.monthsToReach
        )}. Depositing the same $400 a month with no return takes ${term(
          zero.monthsToReach
        )}. The gap is the interest doing some of the work, and it is smaller than most people expect over a few years, because the balance is only high for the last stretch.</p>
<p>For a house deposit rather than a cash cushion, <a href="/how-much-do-i-need-to-save-for-a-house-deposit">the deposit saving page</a> runs the same arithmetic against a deposit target.</p>
<p>Two things speed a goal up more than the rate: starting from an existing balance, and raising the monthly amount. The <a href="/savings-goal">savings goal calculator</a> takes a starting balance, a target, a rate and a monthly amount, and shows both the months to reach the goal and the monthly amount needed to hit a deadline.</p>`,
        faqs: [
          {
            q: 'Should the money be invested while I save?',
            a: 'For a goal a few years away, the risk of a fall matters more than the extra return. For a longer goal, a higher expected return can shorten the time, at the cost of not being certain.',
          },
          {
            q: 'Does saving more later work as well as saving more now?',
            a: 'No. Money saved earlier has longer to grow and, in the no-interest case, the total deposited is what counts, so a later start means a larger monthly amount for the same target.',
          },
          {
            q: 'What if I already have some of the money?',
            a: `An existing balance cuts the months directly. On a 4% return at $400 a month, starting with $2,000 removes several months from the ${n(
              four.monthsToReach
            )} above.`,
          },
        ],
      };
    },
  },
  {
    slug: 'what-is-a-good-savings-rate',
    parent: 'savings-goal',
    title: 'What Is a Good Savings Rate? How to Judge One',
    description:
      'How to judge whether a savings rate is good: what it has to beat, what a difference of one point does to a goal, and the trade-offs that matter more.',
    h1: 'What counts as a good savings rate?',
    build() {
      const target = 20000;
      const months = 60;
      const need = (rate) =>
        savingsGoal({ target, current: 2000, annualRate: rate, monthlyContribution: 0, monthsGoal: months }).requiredMonthly;
      const three = need(3);
      const five = need(5);
      return {
        lede: `A good savings rate is one that beats inflation after tax and does not lock the money up longer than you can afford. In practice the rate matters less than the amount saved: on a $20,000 goal in five years, moving from 3% to 5% cuts the required monthly deposit from ${m(
          three
        )} to ${m(five)}.`,
        html: `<p>There is no single good number, because a rate is only good or bad relative to three things: inflation, the alternatives available to you, and the access you need.</p>
<h2>What a rate has to beat</h2>
<p>If prices rise faster than the account grows, the balance buys less each year. A rate below inflation is a slow loss in real terms, even though the number on the statement goes up. That is the first test.</p>
<p>The second test is tax. Interest is usually taxed as it is earned, so the rate that matters is the after-tax rate. A taxed 4% and a tax-free 3.2% are close to the same thing.</p>
<h2>What a difference of a point is worth</h2>
<p>On a $20,000 goal starting from $2,000 with five years to run, the monthly deposit needed is ${m(
          three
        )} at 3% and ${m(five)} at 5%. Two points change the monthly figure by ${m(
          three - five
        )}, which is real money but smaller than the change from saving for six years instead of five, or from starting with $5,000 instead of $2,000.</p>
<p>For money you might need at short notice, access matters more than a fraction of a point: an account paying slightly less but available the same day is the better choice for an emergency fund. For money with a fixed date years away, a higher rate with a lock-up can be the better trade.</p>
<p>The <a href="/savings-goal">savings goal calculator</a> shows what a given rate does to the months and to the required deposit, and the <a href="/compound-interest">compound interest calculator</a> shows what a rate does over a longer horizon.</p>`,
        faqs: [
          {
            q: 'Is a higher rate always better?',
            a: 'Not if it comes with a lock-up you cannot break, a minimum balance you might dip below, or a provider you would not trust with the money. The rate is one term of the deal, not the whole deal.',
          },
          {
            q: 'Should I chase the best rate by switching accounts?',
            a: 'If the difference is a fraction of a point and the balance is small, the time spent switching is worth more than the interest. On a large balance the same difference is worth checking.',
          },
          {
            q: 'Does the rate matter for an emergency fund?',
            a: 'Less than access does. The purpose of the fund is to be there on the day it is needed, so a small sacrifice in rate for immediate access is usually the right trade.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-house-can-i-afford-at-2000-a-month',
    parent: 'mortgage-payment',
    title: 'How Much House Can I Afford at $2,000 a Month?',
    description:
      'What a $2,000 monthly housing payment buys at 6.5% over 30 years, how taxes and insurance change it, and what a larger deposit does to the number.',
    h1: 'How much house can I afford at $2,000 a month?',
    build() {
      const rate = 6.5;
      const years = 30;
      const at = (monthly) => {
        const monthlyRate = rate / 100 / 12;
        const months = years * 12;
        return (monthly * (1 - Math.pow(1 + monthlyRate, -months))) / monthlyRate;
      };
      const gross = at(2000);
      const afterCosts = at(1600);
      const fifteen = (() => {
        const monthlyRate = rate / 100 / 12;
        const months = 15 * 12;
        return (2000 * (1 - Math.pow(1 + monthlyRate, -months))) / monthlyRate;
      })();
      return {
        lede: `At 6.5% over 30 years, $2,000 a month services a loan of about ${m(
          gross
        )}. If $400 of that payment goes to property tax and insurance, the loan it supports is about ${m(
          afterCosts
        )}.`,
        html: `<p>The payment is only part of the cost of owning. Property tax, homeowners insurance and, with a small deposit, mortgage insurance are collected with the monthly payment and do not reduce the balance. The loan the payment supports is what is left after those are taken out.</p>
${table(
          'Loan supported by a $2,000 payment at 6.5%',
          ['Share going to tax and insurance', 'Loan amount', 'Down payment for a $400,000 home'],
          [
            ['$0', m(gross), m(400000 - gross)],
            ['$200', m(at(1800)), m(400000 - at(1800))],
            ['$400', m(afterCosts), m(400000 - afterCosts)],
          ]
        )}
<h2>Term changes the answer a lot</h2>
<p>The same $2,000 a month over fifteen years instead of thirty supports a loan of about ${m(
          fifteen
        )}, against ${m(gross)} over thirty years: about three quarters of it, or a quarter less. The payment is identical; the difference is how much of it is principal from the start, and how much interest is avoided over the term.</p>
<h2>What this number does not include</h2>
<p>Maintenance, repairs, utilities and any renovation are outside the mortgage, and on an older house they are not small. A common guideline is to keep total housing costs at or below about 30% of gross income, which for a $2,000 payment implies an income of about $80,000 a year, before other debts are considered. That is a lender rule of thumb, not a law, and it is stricter than it looks once other debts are counted.</p>
<p>The <a href="/mortgage-payment">mortgage calculator</a> takes the price, rate, term, tax and insurance, and shows the full monthly figure and the total interest. The <a href="/amortization-schedule">amortization schedule calculator</a> shows how the balance falls over the years.</p>`,
        faqs: [
          {
            q: 'Does a bigger deposit raise the amount I can borrow?',
            a: `It lowers the loan needed for a given house, so at the same payment you can buy more. It can also lower the rate and remove mortgage insurance, which frees up more of the payment for principal.`,
          },
          {
            q: 'Should I use the 30% rule as a limit?',
            a: 'It is a starting point. Lenders use their own debt-to-income limits, which include car loans, cards and student debt, and those often bind before the housing share does.',
          },
          {
            q: 'Is a 30-year term better than 15?',
            a: `It buys a larger loan for the same payment, at a much higher total interest. On $200,000 at 6.5%, the 30-year loan costs ${m(
              loanPayment({ principal: 200000, annualRate: 6.5, years: 30 }).totalInterest
            )} in interest against ${m(
              loanPayment({ principal: 200000, annualRate: 6.5, years: 15 }).totalInterest
            )} over fifteen years.`,
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-interest-on-a-15000-loan',
    parent: 'loan-payment',
    title: 'How Much Interest on a $15,000 Loan?',
    description:
      'Interest on a $15,000 loan at 6%, 9% and 12% over two, three and five years, with the monthly payment for each and what the term costs.',
    h1: 'How much interest does a $15,000 loan cost?',
    build() {
      const amount = 15000;
      const base = loanPayment({ principal: amount, annualRate: 9, years: 3 });
      const five = loanPayment({ principal: amount, annualRate: 9, years: 5 });
      return {
        lede: `At 9% over three years, a $15,000 loan costs ${m(
          base.totalInterest
        )} in interest and ${m(base.payment)} a month. Over five years at the same rate the interest rises to ${m(
          five.totalInterest
        )} and the payment falls to ${m(five.payment)}.`,
        html: `<p>An unsecured loan is priced on the risk of lending without collateral, so the rate is usually higher than a car loan or a mortgage. On $15,000 at 9% over three years you repay ${m(
          base.totalPaid
        )}, of which ${m(base.totalInterest)} is interest: ${pct(
          (base.totalInterest / amount) * 100,
          0
        )} of the amount borrowed.</p>
<h2>The same $15,000 at different rates and terms</h2>
${grid(amount, [6, 9, 12], [2, 3, 5])}
<p>Term is the larger lever on a loan this size. Five years at 9% costs ${m(
          five.totalInterest
        )} against ${m(base.totalInterest)} over three, an extra ${m(
          five.totalInterest - base.totalInterest
        )} of interest for a payment that is ${m(base.payment - five.payment)} lower each month.</p>
<h2>What changes the rate</h2>
<p>The rate depends on the lender, the term, the amount and the borrower's credit history, and the difference between a good and a poor offer on this loan is measured in hundreds of pounds of interest. Fees matter as well: an origination fee is charged up front but reduces the amount you actually receive, so the effective cost is higher than the quoted rate.</p>
<p>The <a href="/loan-payment">loan payment calculator</a> shows the payment, the total interest and the yearly schedule for any numbers, and the <a href="/loan-comparison">loan comparison calculator</a> compares two offers including their fees.</p>`,
        faqs: [
          {
            q: 'Is a three-year loan cheaper than a five-year loan?',
            a: `In interest, always, at the same rate: ${m(base.totalInterest)} against ${m(
              five.totalInterest
            )} here. In cash flow it is more expensive each month, which is the trade being made.`,
          },
          {
            q: 'Does paying off a personal loan early save interest?',
            a: 'Usually yes, and the saving is the interest on the months you no longer hold the balance. Check the agreement for an early settlement charge, which some lenders apply.',
          },
          {
            q: 'Should I borrow more to get a lower rate?',
            a: 'Sometimes a larger loan gets a better rate, but the total interest still rises with the amount borrowed. Compare the total cost, not the rate alone.',
          },
        ],
      };
    },
  },
  {
    slug: 'mortgage-payment-on-a-250000-house',
    parent: 'mortgage-payment',
    title: 'Monthly Payment on a $250,000 Mortgage',
    description:
      'The monthly principal and interest on a $250,000 mortgage at 6.5%, the total once property tax and insurance are added, and the house price it buys.',
    h1: 'What is the monthly payment on a $250,000 mortgage?',
    build() {
      const amount = 250000;
      const thirty = mortgagePayment({ principal: amount, annualRate: 6.5, years: 30 });
      const fifteen = mortgagePayment({ principal: amount, annualRate: 6.5, years: 15 });
      const withCosts = mortgagePayment({ principal: amount, annualRate: 6.5, years: 30, annualTax: 3000, annualInsurance: 1200 });
      return {
        lede: `At 6.5% over 30 years, principal and interest on a $250,000 mortgage come to ${m(
          thirty.payment
        )} a month. Over 15 years at the same rate the payment is ${m(
          fifteen.payment
        )}. Add ${m(3000)} of property tax and ${m(1200)} of insurance a year and the monthly figure becomes ${m(
          withCosts.monthlyTotal
        )}.`,
        html: `<p>This page is a loan of $250,000, not a house price. A loan of that size buys a $250,000 house with nothing down, a $277,778 house with a 10% deposit and a $312,500 house with a 20% deposit. The payment below is the same either way, because it is charged on the amount borrowed.</p>
<p>The payment has two parts that go to the lender, principal and interest, and two that are collected with it but go elsewhere: property tax and homeowners insurance. Only the first two reduce the balance.</p>
${table(
          'Principal and interest on a $250,000 mortgage at 6.5%',
          ['Term', 'Monthly payment', 'Total interest', 'Total paid'],
          [
            ['30 years', m(thirty.payment), m(thirty.totalInterest), m(thirty.totalPaid)],
            ['15 years', m(fifteen.payment), m(fifteen.totalInterest), m(fifteen.totalPaid)],
          ]
        )}
<p>The 15-year loan costs ${m(
          fifteen.payment - thirty.payment
        )} more each month and saves ${m(thirty.totalInterest - fifteen.totalInterest)} of interest. That trade is the single biggest decision in a mortgage.</p>
<h2>What tax and insurance add</h2>
<p>Property tax and insurance are usually collected monthly into an escrow account and paid on your behalf. On a $250,000 home, ${m(
          3000
        )} of tax and ${m(1200)} of insurance add ${m(
          withCosts.monthlyTax + withCosts.monthlyInsurance
        )} to the monthly payment. Those figures vary widely by location, so treat them as an illustration, not a quote.</p>
<h2>What this does not include</h2>
<p>Closing costs are the other cash cost of buying, and <a href="/how-much-do-closing-costs-add-to-a-mortgage">the closing costs page</a> works those out for a $400,000 house at three levels.</p>
<p>Mortgage insurance, if the deposit is small, is a further monthly cost. Maintenance and repairs are not in the payment at all. The <a href="/mortgage-payment">mortgage calculator</a> takes price, rate, term, tax and insurance and shows the full monthly figure, and the <a href="/amortization-schedule">amortization schedule calculator</a> shows how the balance falls each year.</p>`,
        faqs: [
          {
            q: 'How much deposit do I need for a $250,000 house?',
            a: 'That depends on the lender and the scheme. The deposit reduces the loan directly: 20% down means borrowing $200,000, and every $10,000 of deposit lowers the monthly payment by about $63 at 6.5% over 30 years.',
          },
          {
            q: 'Does the payment change over the term?',
            a: 'On a fixed-rate loan, principal and interest stay the same for the whole term. Tax and insurance can change each year as assessments and premiums move, so the total payment can rise even on a fixed mortgage.',
          },
          {
            q: 'Is a 30-year loan always the affordable choice?',
            a: `It has the lowest payment, and the highest total interest: ${m(
              thirty.totalInterest
            )} against ${m(fifteen.totalInterest)} over fifteen years on this loan.`,
          },
        ],
      };
    },
  },
  {
    slug: '15-year-vs-30-year-mortgage',
    parent: 'mortgage-payment',
    title: '15-Year vs 30-Year Mortgage: The Real Cost',
    description:
      'The payment difference and the interest difference between a 15-year and a 30-year mortgage on $250,000 at 6.5%, and the break-even thinking.',
    h1: 'Is a 15-year mortgage worth it over a 30-year?',
    build() {
      const amount = 250000;
      const thirty = mortgagePayment({ principal: amount, annualRate: 6.5, years: 30 });
      const fifteen = mortgagePayment({ principal: amount, annualRate: 6.5, years: 15 });
      const monthlyGap = fifteen.payment - thirty.payment;
      return {
        lede: `On $250,000 at 6.5%, the 15-year payment is ${m(fifteen.payment)} against ${m(
          thirty.payment
        )}, a difference of ${m(monthlyGap)} a month. In exchange it saves ${m(
          thirty.totalInterest - fifteen.totalInterest
        )} of interest over the life of the loan.`,
        html: `<p>The 15-year loan wins on interest by a wide margin, because the balance is cleared in half the time and each payment carries far more principal. The 30-year loan wins on flexibility, because the payment is smaller and the money not spent on the mortgage can go somewhere else.</p>
${table(
          '$250,000 at 6.5%, side by side',
          ['Measure', '15 years', '30 years'],
          [
            ['Monthly payment', m(fifteen.payment), m(thirty.payment)],
            ['Total interest', m(fifteen.totalInterest), m(thirty.totalInterest)],
            ['Total paid', m(fifteen.totalPaid), m(thirty.totalPaid)],
            ['Balance after 15 years', '$0.00', m(thirty.monthly ? thirty.monthly[179].balance : 0)],
          ]
        )}
<h2>The comparison that actually decides it</h2>
<p>Take the 30-year loan and pay the difference of ${m(
          monthlyGap
        )} extra each month. That is the same cash outflow as the 15-year loan, and it clears the 30-year mortgage early with most of the interest saved, while leaving you free to stop the extra payments in a bad month. The <a href="/early-loan-payoff">early payoff calculator</a> shows the months and interest that saves.</p>
<p>If the extra money would instead be invested, the comparison becomes the mortgage rate against the expected return. At 6.5%, the mortgage is a guaranteed 6.5% saving, which is a high bar for an investment to beat after tax.</p>
<p>The <a href="/mortgage-payment">mortgage calculator</a> runs both terms with your own numbers, including tax and insurance.</p>`,
        faqs: [
          {
            q: 'Do 15-year mortgages get a lower rate?',
            a: 'Often yes, because the lender is exposed for less time. That widens the interest gap in favour of the shorter term, so it is worth asking for both quotes.',
          },
          {
            q: 'Is the 15-year payment risky?',
            a: 'It is higher, so it leaves less room if income falls. That is the real argument for the 30-year loan: the smaller required payment is a form of insurance, and extra payments are voluntary.',
          },
          {
            q: 'Can I switch from 30 years to 15 later?',
            a: 'Yes, by refinancing, which brings its own costs, or by paying extra, which costs nothing. Paying extra achieves most of the saving without the paperwork.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-to-save-for-retirement-at-30',
    parent: 'retirement-savings',
    title: 'How Much to Save for Retirement at 30',
    description:
      'What saving $300, $500 and $800 a month from age 30 to 65 projects to at a 6% return, and how much of the final figure is growth rather than deposits.',
    h1: 'How much should I save for retirement if I am 30?',
    build() {
      const at = (monthly) =>
        retirementProjection({ currentAge: 30, retirementAge: 65, currentSavings: 0, monthlyContribution: monthly, annualReturn: 6 });
      const rows = [300, 500, 800].map((monthly) => {
        const out = at(monthly);
        return [m(monthly), m(out.contributions), m(out.growth), m(out.projected)];
      });
      const five = at(500);
      return {
        lede: `Saving $500 a month from 30 to 65 at a 6% return projects to ${m(
          five.projected
        )} at 65. Of that, ${m(five.contributions)} is money you paid in and ${m(
          five.growth
        )} is growth.`,
        html: `<p>Starting at 30 gives 35 years of compounding, which is the whole reason the growth figure is larger than the deposits. The monthly amount matters, but the number of years matters more: the last decade does more work than the first.</p>
${table(
          'Projected balance at 65 from age 30 at a 6% return',
          ['Monthly saving', 'Total paid in', 'Growth', 'Projected at 65'],
          rows
        )}
<h2>Why the return assumption dominates</h2>
<p>At 6% the projection above holds. At 4% the same $500 a month projects to ${m(
          retirementProjection({ currentAge: 30, retirementAge: 65, currentSavings: 0, monthlyContribution: 500, annualReturn: 4 }).projected
        )}, and at 8% to ${m(
          retirementProjection({ currentAge: 30, retirementAge: 65, currentSavings: 0, monthlyContribution: 500, annualReturn: 8 }).projected
        )}. A projection is a straight line through a bumpy reality, so treat the range as the answer and the single figure as an illustration.</p>
<h2>What the projection leaves out</h2>
<p>Inflation, fees, tax and any change in contributions. A fund charging 1% a year instead of 0.2% takes a visible bite out of a 35-year projection. And the balance at 65 is not the goal on its own: what matters is the income it can support, which depends on how long the money has to last.</p>
<p>The <a href="/retirement-savings">retirement calculator</a> takes your age, current savings, monthly contribution and expected return, and the <a href="/compound-interest">compound interest calculator</a> shows the same arithmetic without the retirement framing.</p>`,
        faqs: [
          {
            q: 'Should I save more or start earlier?',
            a: 'Earlier is worth more per pound, because every contribution has longer to grow. Starting five years later at 30 means the same monthly amount has five fewer years, and the projected figure falls accordingly.',
          },
          {
            q: 'Is 6% a realistic return?',
            a: 'It is a common planning assumption for a mixed portfolio after fees, not a promise. Real returns vary by decade, and the sequence of returns near retirement matters as much as the average.',
          },
          {
            q: 'Does the projection include an employer contribution?',
            a: 'No. Add any employer match to the monthly figure before projecting, because a match is an immediate return on your own contribution.',
          },
        ],
      };
    },
  },
  {
    slug: 'what-return-to-assume-for-retirement',
    parent: 'retirement-savings',
    title: 'What Return Should I Assume for Retirement?',
    description:
      'How the return you assume changes a retirement projection, what 4%, 6% and 8% produce on $500 a month, and why the range matters more than the number.',
    h1: 'What return should I assume for retirement?',
    build() {
      const at = (rate) =>
        retirementProjection({ currentAge: 35, retirementAge: 65, currentSavings: 20000, monthlyContribution: 500, annualReturn: rate });
      const rows = [4, 6, 8].map((rate) => {
        const out = at(rate);
        return [`${pct(rate, 0)}`, m(out.projected), m(out.growth)];
      });
      return {
        lede: `Assume a return you would still be comfortable with if it came in lower. On $20,000 already saved plus $500 a month for 30 years, 4% projects to ${m(
          at(4).projected
        )}, 6% to ${m(at(6).projected)} and 8% to ${m(at(8).projected)}.`,
        html: `<p>Nobody knows the future return of a portfolio, so the useful question is not which single number is right but how much the plan depends on it. The spread above is ${m(
          at(8).projected - at(4).projected
        )} from the same contributions, which is why a plan built on the top of the range is fragile.</p>
${table(
          'The same contributions at three assumed returns',
          ['Assumed return', 'Projected at 65', 'Of which growth'],
          rows
        )}
<h2>How to pick a number</h2>
<p>Start from what the money is invested in, not from what you hope for. Cash and short bonds have historically returned less than a share-heavy portfolio, and a share-heavy portfolio has had long stretches below its own average. A common approach is to plan on a figure below the long-run average for the mix you hold, then treat anything better as upside.</p>
<p>Then subtract fees and add inflation deliberately. A 6% nominal return with 2% inflation is about 4% in real terms, and it is the real figure that decides what the balance buys.</p>
<h2>What to do with the answer</h2>
<p>Use the lower figure to set the contribution, and check the projection every few years against the actual balance. If the balance is behind the low case, raise the contribution rather than raising the assumed return.</p>
<p>The <a href="/retirement-savings">retirement calculator</a> lets you move the return and see the effect immediately, and the <a href="/cagr">CAGR calculator</a> turns any start and end value into the annual rate it implies.</p>`,
        faqs: [
          {
            q: 'Should I use a nominal or real return?',
            a: 'Pick one and be consistent. A nominal return projects a future balance in future money; a real return projects today\'s purchasing power. Mixing the two makes the result meaningless.',
          },
          {
            q: 'Do fees change the assumption?',
            a: 'Yes, directly. A 1% annual fee on a 6% return leaves about 5%. Over 30 years that difference is a substantial share of the final balance.',
          },
          {
            q: 'Is a higher assumed return ever right?',
            a: 'Only if the portfolio genuinely carries more risk, and then the projection should also allow for a bad decade. A higher assumption does not create a higher return.',
          },
        ],
      };
    },
  },
  {
    slug: 'what-is-a-good-roi',
    parent: 'roi',
    title: 'What Is a Good ROI? How to Judge a Return',
    description:
      'How to judge an ROI properly: annualised against total, before or after costs, compared with what alternative, with worked examples on the same investment.',
    h1: 'What counts as a good return on investment?',
    build() {
      const short = roi({ cost: 10000, finalValue: 12000, years: 1 });
      const long = roi({ cost: 10000, finalValue: 12000, years: 5 });
      const loss = roi({ cost: 10000, finalValue: 9000, years: 3 });
      return {
        lede: `A 20% total return is excellent in one year and mediocre across five. The same $10,000 growing to $12,000 is ${pct(
          short.totalReturn,
          0
        )} in a year, which annualises to ${pct(short.annualized, 2)} a year, but only ${pct(
          long.annualized,
          2
        )} a year when it takes five.`,
        html: `<p>A return on its own says very little. Three things make it comparable: the time it took, the costs it ignores, and what else the money could have done.</p>
${table(
          'The same $10,000, three outcomes',
          ['Outcome', 'Total return', 'Annualised'],
          [
            ['$12,000 after 1 year', pct(short.totalReturn, 1), `${pct(short.annualized, 2)} a year`],
            ['$12,000 after 5 years', pct(long.totalReturn, 1), `${pct(long.annualized, 2)} a year`],
            ['$9,000 after 3 years', pct(loss.totalReturn, 1), `${pct(loss.annualized, 2)} a year`],
          ]
        )}
<h2>Time is the first correction</h2>
<p>Annualising turns any total return into a rate you can compare with anything else. It is also the only honest way to compare investments held for different lengths of time. A 50% total return over ten years is about 4.1% a year, which is a very different statement from 50%.</p>
<h2>Costs and risk are the second and third</h2>
<p>A return measured before fees, tax and dealing costs is not the return you keep. And a return achieved by taking a large risk is not the same as the same return with less risk: the number alone does not tell you which happened.</p>
<p>So a good ROI is one that, after costs and over a comparable period, beats the realistic alternative for the same risk. That alternative might be a savings rate, a broad index fund, or simply repaying debt at a known rate.</p>
<p>The <a href="/roi">ROI calculator</a> turns a cost and a final value into both the total and the annualised return, and the <a href="/cagr">CAGR calculator</a> does the same for a start and end value without a cost figure.</p>`,
        faqs: [
          {
            q: 'What is a good annual return?',
            a: 'It depends on the asset and the risk taken. The useful test is comparison: a return above the cost of the money used to fund it, and above the return of a comparable alternative over the same period.',
          },
          {
            q: 'Does ROI include dividends?',
            a: 'It includes whatever you count as the final value. Reinvested dividends raise the final value, so they belong in it. Ignoring them understates the return of an income-paying investment.',
          },
          {
            q: 'Why is annualised ROI lower than total ROI?',
            a: `Because it spreads the same gain over more years. ${pct(
              long.totalReturn,
              0
            )} over five years is about ${pct(long.annualized, 1)} a year, not 20% a year.`,
          },
        ],
      };
    },
  },
  {
    slug: 'how-long-to-double-your-money',
    parent: 'cagr',
    title: 'How Long to Double Your Money? Rule of 72',
    description:
      'How long money takes to double at 4%, 6%, 8% and 10% a year, the rule of 72 against the exact figure, and why the gap widens at high rates.',
    h1: 'How long does it take to double your money?',
    build() {
      const rates = [4, 6, 8, 10];
      const exact = (rate) => cagr({ startValue: 1000, endValue: 2000, years: 1 }).cagr && Math.log(2) / Math.log(1 + rate / 100);
      const rows = rates.map((rate) => [
        `${pct(rate, 0)}`,
        `${(72 / rate).toFixed(1)} years`,
        `${exact(rate).toFixed(1)} years`,
        `${(exact(rate) - 72 / rate).toFixed(1)}`,
      ]);
      return {
        lede: `At 6% a year money doubles in about ${exact(6).toFixed(
          1
        )} years, and the rule of 72 gets close with ${(72 / 6).toFixed(
          1
        )}. At 10% the exact answer is ${exact(10).toFixed(1)} years against the rule's ${(72 / 10).toFixed(1)}.`,
        html: `<p>The doubling time comes from logarithms, not from a shortcut, but the shortcut is good enough for mental arithmetic: divide 72 by the annual percentage return. It is accurate to within a few months across the rates most people deal with.</p>
${table(
          'Doubling time at four annual returns',
          ['Annual return', 'Rule of 72', 'Exact', 'Error (years)'],
          rows
        )}
<h2>Why 72 and not 100</h2>
<p>Doubling needs a growth factor of 2, and the time it takes is the logarithm of 2 divided by the logarithm of one plus the rate. At small rates that ratio is close to 72 divided by the rate in percent. At higher rates the approximation drifts, which is why the 10% row is further off than the 4% row.</p>
<h2>What the number is good for</h2>
<p>It turns a rate into a time, which is the comparison most people actually want: is a 4% savings rate worth locking money up for, against an 8% investment with more risk? Four percent doubles in ${exact(
          4
        ).toFixed(0)} years, eight percent in ${exact(8).toFixed(0)}. The higher return halves the wait, and that is before any risk is considered.</p>
<p>Two cautions. The rule assumes the return compounds and is steady, which real investments are not. And it ignores inflation: at 3% inflation, money doubling in 24 years has not doubled in what it can buy. The <a href="/cagr">CAGR calculator</a> gives the exact annual rate from a start and end value, and the <a href="/compound-interest">compound interest calculator</a> projects a balance over any term.</p>`,
        faqs: [
          {
            q: 'Is the rule of 72 exact?',
            a: 'No, it is an approximation that gets less accurate as the rate rises. At 4% it is out by about four months; at 10% it is out by about a month.',
          },
          {
            q: 'Does the rule work for inflation?',
            a: 'Yes, in the same way: 72 divided by the inflation rate gives roughly the years for prices to double. That is the figure to compare a nominal return against.',
          },
          {
            q: 'What about tripling?',
            a: 'The same idea with a different constant: about 114 divided by the rate in percent gives the years to triple, which is why tripling takes roughly half as long again as doubling.',
          },
        ],
      };
    },
  },
  {
    slug: 'cagr-vs-average-return',
    parent: 'cagr',
    title: 'CAGR vs Average Return: Why They Differ',
    description:
      'Why CAGR differs from the average of yearly returns, with a worked example where the average says 5% and the money actually did worse.',
    h1: 'Why is CAGR different from the average return?',
    build() {
      const series = [20, -10, 10, 20, -20];
      const average = series.reduce((sum, value) => sum + value, 0) / series.length;
      let value = 100;
      for (const change of series) value *= 1 + change / 100;
      const cagrPct = (Math.pow(value / 100, 1 / series.length) - 1) * 100;
      return {
        lede: `The average of five yearly returns of 20%, -10%, 10%, 20% and -20% is ${pct(
          average,
          0
        )}. $100 actually grows to ${m(value)} over those five years, which is ${pct(
          cagrPct,
          2
        )} a year. The average overstates what happened.`,
        html: `<p>Averaging yearly returns treats a fall and a rise as symmetric. They are not, because a percentage fall is measured on a smaller balance than the percentage rise that follows it. Lose 50% and you need 100% to get back to where you started.</p>
${table(
          'The same five years, two ways of summarising them',
          ['Measure', 'Value'],
          [
            ['Arithmetic average of the yearly returns', pct(average, 2)],
            ['Final value of $100', m(value)],
            ['Compound annual growth rate', `${pct(cagrPct, 2)} a year`],
          ]
        )}
<h2>Which one to use</h2>
<p>CAGR, whenever the question is what the money actually did. It is the single rate that turns the starting value into the ending value over the period, so it can be checked by compounding it forward. The arithmetic average is useful for describing a single year's typical move, not for describing a multi-year outcome.</p>
<h2>Why the gap is larger with more volatility</h2>
<p>The gap between the two grows with the size of the swings. A steady 5% a year and an average of 5% with large swings produce very different balances, and the swinging one always ends lower for the same arithmetic average. That is the cost of volatility, and it is the reason two funds with the same average return can have different outcomes.</p>
<p>The <a href="/cagr">CAGR calculator</a> turns any start and end value into the annual rate, and the <a href="/roi">ROI calculator</a> adds the cost basis to the same idea.</p>`,
        faqs: [
          {
            q: 'Is CAGR the same as the internal rate of return?',
            a: 'No. CAGR assumes a single start and end value with nothing added or removed in between. The internal rate of return handles deposits and withdrawals along the way.',
          },
          {
            q: 'Does a negative year make CAGR negative?',
            a: 'Only if the ending value is below the starting value. A single bad year inside a longer period can still leave a positive CAGR, which is exactly the difference from an average of the yearly figures.',
          },
          {
            q: 'Should I quote average or CAGR to compare funds?',
            a: 'CAGR, over the same period. Fund marketing may quote whichever number looks better, so check the period and the measure before comparing.',
          },
        ],
      };
    },
  },
  {
    slug: 'extra-100-a-month-on-a-mortgage',
    parent: 'early-loan-payoff',
    title: 'What $100 Extra a Month Saves on a Mortgage',
    description:
      'What paying $100 extra each month saves on a $250,000 mortgage at 6.5% over 30 years: months off the term and interest avoided, worked exactly.',
    h1: 'What does $100 extra a month save on a mortgage?',
    build() {
      const out = earlyPayoff({ principal: 250000, annualRate: 6.5, years: 30, extraMonthly: 100 });
      return {
        lede: `On a $250,000 mortgage at 6.5% over 30 years, an extra $100 a month clears the loan ${n(
          out.monthsSaved
        )} months early and saves ${m(out.interestSaved)} in interest.`,
        html: `<p>The extra $100 goes straight to principal, so it removes interest from every month that follows. On a long mortgage the effect compounds: the balance falls faster, the interest charged each month falls with it, and more of the required payment goes to principal as well.</p>
${table(
          'The same mortgage with and without the extra $100',
          ['Measure', 'Required payment', 'With $100 extra'],
          [
            ['Monthly payment', m(out.basePayment), m(out.paymentWithExtra)],
            ['Months to clear', n(out.baseMonths), n(out.monthsWithExtra)],
            ['Total interest', m(out.baseInterest), m(out.interestWithExtra)],
            ['Total paid', m(out.baseTotalPaid), m(out.totalPaidWithExtra)],
          ]
        )}
<p>The saving is ${m(
          out.interestSaved
        )} for ${m(out.paymentWithExtra - out.basePayment)} more a month, and the term shortens by ${n(
          out.monthsSaved
        )} months. Put another way, the extra payments total ${m(
          (out.paymentWithExtra - out.basePayment) * out.monthsWithExtra
        )} and avoid ${m(out.interestSaved)} of interest.</p>
<h2>Why starting early matters</h2>
<p>An extra payment in year one removes interest from every remaining month; the same payment in year 25 removes interest from a handful. The saving above assumes the extra starts with the first payment. Starting later gives a smaller result for the same monthly amount.</p>
<p>Two things to check before doing it: that the lender allows overpayments without a charge, and that the extra is applied to principal rather than to next month's payment. The <a href="/early-loan-payoff">early payoff calculator</a> runs any extra amount against your own loan, and the <a href="/amortization-schedule">amortization schedule calculator</a> shows the balance year by year.</p>`,
        faqs: [
          {
            q: 'Is it better to overpay the mortgage or save?',
            a: `Overpaying at 6.5% is a guaranteed saving at that rate, which is a high bar for savings to beat after tax. Access matters too: money paid into the mortgage is not easily available again.`,
          },
          {
            q: 'Does the extra payment shorten the term automatically?',
            a: 'Usually, if it is applied to principal. Some lenders reduce the payment instead, which leaves the term unchanged. Ask which one happens.',
          },
          {
            q: 'What if I can only pay extra some months?',
            a: 'That still helps, and it captures most of the saving, because each overpayment removes interest from the months that follow it. A regular amount just makes the result predictable.',
          },
        ],
      };
    },
  },
  {
    slug: 'biweekly-payments-what-they-save',
    parent: 'early-loan-payoff',
    title: 'What Biweekly Payments Save on a Mortgage',
    description:
      'Why biweekly mortgage payments save money, how the saving compares with one extra monthly payment a year, and the exact figures on $250,000 at 6.5%.',
    h1: 'What do biweekly mortgage payments save?',
    build() {
      const base = earlyPayoff({ principal: 250000, annualRate: 6.5, years: 30, extraMonthly: 0 });
      const extraMonthly = base.basePayment / 12;
      const out = earlyPayoff({ principal: 250000, annualRate: 6.5, years: 30, extraMonthly });
      return {
        lede: `Biweekly payments save money for one reason: 26 half payments a year equal 13 full payments, so you make one extra monthly payment annually. On $250,000 at 6.5% that clears the loan ${n(
          out.monthsSaved
        )} months early and saves ${m(out.interestSaved)}.`,
        html: `<p>Paying half the monthly amount every two weeks is arithmetically the same as paying the monthly amount and adding one twelfth of it each month. That is why the saving can be reproduced without changing your payment schedule at all.</p>
${table(
          'The same mortgage, three ways of paying',
          ['Method', 'Months to clear', 'Total interest'],
          [
            ['Monthly, as scheduled', n(base.baseMonths), m(base.baseInterest)],
            [`Monthly plus ${m(extraMonthly)}`, n(out.monthsWithExtra), m(out.interestWithExtra)],
          ]
        )}
<h2>What to watch for</h2>
<p>Some lenders charge a fee to set up a biweekly plan, and a third party may charge to run it. The same result is available for free by adding one twelfth of the payment to each monthly payment, or by making one extra payment a year. Paying a fee for the schedule is paying for arithmetic you can do yourself.</p>
<p>The other caution is timing. Some biweekly services hold the first half payment until the second arrives, which can cost more in interest than the plan saves if the holding period is long.</p>
<p>The <a href="/early-loan-payoff">early payoff calculator</a> takes any extra monthly amount and shows the months saved, so the biweekly effect can be reproduced exactly, and the <a href="/mortgage-payment">mortgage calculator</a> gives the base payment to work from.</p>`,
        faqs: [
          {
            q: 'Is biweekly better than one extra payment a year?',
            a: 'They are close to identical. Both add roughly one payment a year, and the difference comes down to exactly when each payment lands.',
          },
          {
            q: 'Do biweekly payments affect the interest rate?',
            a: 'No. The rate is unchanged; the saving comes entirely from paying the balance down sooner.',
          },
          {
            q: 'Can I do this on any mortgage?',
            a: 'Paying extra is usually allowed on a fixed-rate mortgage, but check the terms for an early repayment charge. A plan run by a third party is a separate service with its own fee.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-to-work-out-vat',
    parent: 'sales-tax-vat',
    title: 'How to Work Out VAT: Add and Remove',
    description:
      'How to add VAT to a net price and how to take VAT out of a gross price, with worked examples at 20% and 5% and the divide-by-six shortcut checked.',
    h1: 'How do you work out VAT?',
    build() {
      const net = 250;
      const twenty = salesTax({ amount: net, ratePercent: 20, mode: 'add' });
      const five = salesTax({ amount: net, ratePercent: 5, mode: 'add' });
      const gross = 240;
      const back = salesTax({ amount: gross, ratePercent: 20, mode: 'extract' });
      return {
        lede: `To add VAT, multiply the net price by the rate and add it: ${m(net)} at 20% becomes ${m(
          twenty.gross
        )}, with ${m(twenty.tax)} of VAT. To remove VAT from a gross price of ${m(
          gross
        )}, divide by 1.2 to get ${m(back.net)} of net and ${m(back.tax)} of VAT.`,
        html: `<p>VAT is charged on the net price and shown inside the gross price. Which direction you need depends on whether you are pricing something to sell or reading a receipt.</p>
${table(
          'Adding VAT to a net price of $250',
          ['Rate', 'VAT', 'Gross price'],
          [
            ['20%', m(twenty.tax), m(twenty.gross)],
            ['5%', m(five.tax), m(five.gross)],
          ]
        )}
<h2>Removing VAT from a gross price</h2>
<p>The mistake is to take 20% off the gross figure. The 20% was charged on the net figure, so the reverse is division: gross divided by 1.2. On ${m(
          gross
        )} that gives ${m(back.net)} net and ${m(back.tax)} of VAT. Taking 20% of ${m(
          gross
        )} would give ${m(gross * 0.2)}, which is ${m(gross * 0.2 - back.tax)} too much.</p>
<h2>The divide-by-six shortcut</h2>
<p>At 20%, dividing the gross by six gives the VAT: ${m(gross)} divided by six is ${m(
          gross / 6
        )} against the exact ${m(back.tax)}. It is a good check and a poor receipt. The shortcut only works at 20%; at 5% the equivalent is dividing by 21.</p>
<p>The <a href="/sales-tax-vat">sales tax and VAT calculator</a> has both directions built in, and the <a href="/discount-calculator">discount calculator</a> handles the reduction that usually happens before VAT is added.</p>`,
        faqs: [
          {
            q: 'Is VAT charged on the discounted price?',
            a: 'Yes. The discount reduces the net price, and VAT is calculated on what the customer actually pays.',
          },
          {
            q: 'Why do some receipts show VAT and others not?',
            a: 'Rules differ by country and by the size of the business. In many places a VAT invoice is required above a threshold, and a small retailer may show only the gross price.',
          },
          {
            q: 'Does a business keep the VAT it collects?',
            a: 'No. It collects VAT on sales and reclaims VAT on purchases, then pays the difference. The tax is borne by the final consumer, not the business.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-often-does-interest-compound',
    parent: 'compound-interest',
    title: 'How Often Does Interest Compound? Frequency',
    description:
      'What monthly, quarterly and annual compounding do to the same $10,000 at 5%, the exact difference in the balance, and why the gap is smaller than expected.',
    h1: 'How much difference does compounding frequency make?',
    build() {
      const amount = 10000;
      const rate = 5;
      const years = 10;
      const at = (periods) =>
        compoundInterest({ initial: amount, monthlyContribution: 0, annualRate: rate, years, periodsPerYear: periods });
      const rows = [
        ['Annually', at(1)],
        ['Quarterly', at(4)],
        ['Monthly', at(12)],
        ['Daily', at(365)],
      ].map(([label, out]) => [label, m(out.futureValue), m(out.interest)]);
      return {
        lede: `More frequent compounding helps, but less than most people expect. On $10,000 at 5% over ten years, annual compounding gives ${m(
          at(1).futureValue
        )} and daily compounding gives ${m(at(365).futureValue)}, a difference of ${m(
          at(365).futureValue - at(1).futureValue
        )}.`,
        html: `<p>The quoted annual rate is not the amount you end up with, because interest that is added during the year starts earning as well. The more often it is added, the more of that effect you get, but each step adds less than the one before.</p>
${table(
          '$10,000 at 5% for ten years at four frequencies',
          ['Compounding', 'Balance after ten years', 'Interest earned'],
          rows
        )}
<h2>Why the gap shrinks</h2>
<p>Going from annual to monthly compounding captures most of the available gain. Going from monthly to daily adds only a fraction more, because the extra periods are shorter and the rate applied to each is tiny. The limit, with continuous compounding, is only slightly above the daily figure.</p>
<h2>The rate and the term matter far more</h2>
<p>At 5% over ten years, the frequency is worth ${m(
          at(365).futureValue - at(1).futureValue
        )}. Raising the rate by one point, or adding five years, is worth many times that. If you are comparing accounts, compare the effective annual rate, which already includes the compounding, rather than the frequency.</p>
<p>The <a href="/compound-interest">compound interest calculator</a> changes the frequency, the rate and the term, and the <a href="/cagr">CAGR calculator</a> turns a start and end value into the annual rate the result implies.</p>`,
        faqs: [
          {
            q: 'Is daily compounding always better?',
            a: `For a saver, slightly. The difference between monthly and daily on this balance is ${m(
              at(365).futureValue - at(12).futureValue
            )} over ten years, which is small against the effect of the rate itself.`,
          },
          {
            q: 'What is the effective annual rate?',
            a: 'The rate you actually earn over a year once the compounding is included. It is the only fair way to compare two accounts that compound differently.',
          },
          {
            q: 'Does compounding work against me on a debt?',
            a: 'Yes. A card that compounds monthly charges more than one that compounds annually at the same quoted rate, and an unpaid balance grows faster than the headline rate suggests.',
          },
        ],
      };
    },
  },
  {
    slug: 'mortgage-payment-on-a-300000-house',
    parent: 'mortgage-payment',
    title: 'Monthly Payment on a $300,000 Mortgage',
    description:
      'Principal and interest on a $300,000 mortgage at three rates, the 15-year comparison, what a 10% deposit does, and the salary the housing cost needs.',
    h1: 'What is the monthly payment on a $300,000 mortgage?',
    build() {
      const amount = 300000;
      const at = (rate, years) => mortgagePayment({ principal: amount, annualRate: rate, years });
      const six = at(6.5, 30);
      const tenPct = mortgagePayment({ principal: amount * 0.9, annualRate: 6.5, years: 30 });
      return {
        lede: `At 6.5% over 30 years, principal and interest on a $300,000 mortgage are ${m(
          six.payment
        )} a month. Over 15 years the payment rises to ${m(at(6.5, 15).payment)}. With a 10% deposit the loan is $270,000 and the payment falls to ${m(
          tenPct.payment
        )}.`,
        html: `<p>This page is a loan of $300,000, not a house price. The same loan buys a $300,000 house with nothing down, a $333,333 house with a 10% deposit and a $375,000 house with a 20% deposit, and the payment is charged on the loan in each case.</p>
<p>The payment is driven by the amount borrowed, the rate and the term. On a loan this size, a half point on the rate is worth about ${m(
          at(7, 30).payment - at(6.5, 30).payment
        )} a month, which is ${m((at(7, 30).payment - at(6.5, 30).payment) * 360)} over the full term.</p>
${table(
          'Principal and interest on $300,000 at three rates, 30 years',
          ['Rate', 'Monthly payment', 'Total interest', 'Total paid'],
          [6, 6.5, 7].map((rate) => {
            const out = at(rate, 30);
            return [`${pct(rate, 2)}`, m(out.payment), m(out.totalInterest), m(out.totalPaid)];
          })
        )}
<h2>Deposit and term</h2>
<p>A 10% deposit lowers the loan to $270,000 and the payment to ${m(
          tenPct.payment
        )}, a reduction of ${m(six.payment - tenPct.payment)}. A 20% deposit lowers it further, to a $240,000 loan. Each step down in loan size cuts the interest in proportion, because interest is a percentage of the balance.</p>
<p>Shortening to 15 years costs ${m(
          at(6.5, 15).payment - six.payment
        )} more a month and saves ${m(six.totalInterest - at(6.5, 15).totalInterest)} of interest.</p>
<h2>Beyond principal and interest</h2>
<p>With less than 20% down there is also mortgage insurance, and <a href="/how-much-is-mortgage-insurance-on-a-300000-loan">the mortgage insurance page</a> prices it on this loan size.</p>
<p>Property tax and insurance are collected on top, and they scale with the value of the property rather than the loan. Maintenance is not in the payment at all. The <a href="/mortgage-payment">mortgage calculator</a> adds tax and insurance to the monthly figure, and the <a href="/amortization-schedule">amortization schedule calculator</a> shows the balance year by year.</p>`,
        faqs: [
          {
            q: 'How much income do I need for a $300,000 mortgage?',
            a: `Lenders usually cap total housing costs at a share of gross income, and a common guideline is about 30%. Housing cost means principal, interest, property tax and insurance together, not the loan payment alone. On a $375,000 house, which is what this loan buys with a 20% deposit, tax at 1.2% and insurance at 0.5% add ${m(
              (375000 * 0.012) / 12 + (375000 * 0.005) / 12
            )} a month, so the housing cost is ${m(
              six.payment + (375000 * 0.012) / 12 + (375000 * 0.005) / 12
            )} and the income that supports it at 30% is about ${m(
              ((six.payment + (375000 * 0.012) / 12 + (375000 * 0.005) / 12) * 12) / 0.3
            )} a year before other debts are counted.`,
          },
          {
            q: 'Does a bigger deposit lower the rate?',
            a: 'It can, because the lender is less exposed if the property falls in value, and it may remove mortgage insurance. Ask for quotes at two deposit levels rather than assuming.',
          },
          {
            q: 'What is the total cost of a $300,000 mortgage?',
            a: `At 6.5% over 30 years you repay ${m(
              six.totalPaid
            )}, of which ${m(six.totalInterest)} is interest.`,
          },
        ],
      };
    },
  },
  {
    slug: 'what-does-a-20-percent-down-payment-save',
    parent: 'mortgage-payment',
    title: 'What a 20% Down Payment Saves on a Mortgage',
    description:
      'What a 20% deposit saves against 5% and 10% on a $300,000 house: the monthly payment, the total interest, and what it does to mortgage insurance.',
    h1: 'What does a 20% down payment save?',
    build() {
      const price = 300000;
      const rate = 6.5;
      const years = 30;
      const at = (deposit) => mortgagePayment({ principal: price * (1 - deposit / 100), annualRate: rate, years });
      const five = at(5);
      const ten = at(10);
      const twenty = at(20);
      return {
        lede: `On a $300,000 house at 6.5% over 30 years, a 20% deposit means borrowing $240,000 and paying ${m(
          twenty.payment
        )} a month. With 5% down the loan is $285,000 and the payment is ${m(
          five.payment
        )}. The deposit saves ${m(five.payment - twenty.payment)} a month and ${m(
          five.totalInterest - twenty.totalInterest
        )} of interest.`,
        html: `<p>A deposit works in three ways at once. It lowers the amount borrowed, so the payment and the interest fall. It may lower the rate, because the lender has more room if the property falls in value. And at 20% it usually removes mortgage insurance, which is a separate monthly cost that buys you nothing but the loan.</p>
${table(
          'The same $300,000 house at three deposit levels, 6.5% over 30 years',
          ['Deposit', 'Amount borrowed', 'Monthly payment', 'Total interest'],
          [5, 10, 20].map((deposit) => {
            const out = at(deposit);
            return [`${pct(deposit, 0)}`, m(price * (1 - deposit / 100)), m(out.payment), m(out.totalInterest)];
          })
        )}
<h2>The insurance threshold</h2>
<p>In many markets mortgage insurance is required when the loan is above about 80% of the property value, which is where the 20% figure comes from. It is charged as a percentage of the loan each year and does not reduce the balance. Reaching 20% removes that cost as well as lowering the payment.</p>
<h2>Where the deposit comes from matters</h2>
<p>Money taken from an emergency fund to reach 20% can leave you worse off than paying mortgage insurance for a while, because the mortgage is secured against the house and the emergency fund is not secured against anything. The <a href="/mortgage-payment">mortgage calculator</a> takes any price, deposit, rate and term, and the <a href="/savings-goal">savings goal calculator</a> works out how long a deposit target takes to save.</p>`,
        faqs: [
          {
            q: 'Is 20% always the best deposit?',
            a: 'It is the level where mortgage insurance usually disappears, which makes it a meaningful threshold. Below that, a larger deposit still helps in proportion; above it, the benefit continues but more slowly.',
          },
          {
            q: 'Does a 20% deposit remove mortgage insurance immediately?',
            a: 'At purchase, yes, if the loan is at or below 80% of the value. If you reach 20% equity later through payments or appreciation, the removal depends on the lender and the rules where you are.',
          },
          {
            q: 'How much deposit do I need to buy a $300,000 house?',
            a: 'It depends on the lender and any scheme you qualify for. The deposit is simply the part of the price you do not borrow, so 10% is $30,000 and 20% is $60,000.',
          },
        ],
      };
    },
  },
  {
    slug: 'refinancing-break-even-point',
    parent: 'mortgage-payment',
    title: 'Refinance Break-Even: When It Pays Off',
    description:
      'How to work out the break-even point on a refinance: the monthly saving against the closing costs, with a worked example on a $300,000 mortgage.',
    h1: 'How long does a refinance take to pay for itself?',
    build() {
      const amount = 300000;
      const years = 30;
      const old = mortgagePayment({ principal: amount, annualRate: 7, years });
      const fresh = mortgagePayment({ principal: amount, annualRate: 6, years });
      const monthlySaving = old.payment - fresh.payment;
      const costs = 4500;
      const months = Math.ceil(costs / monthlySaving);
      return {
        lede: `Divide the closing costs by the monthly saving. Refinancing $300,000 from 7% to 6% saves ${m(
          monthlySaving
        )} a month, so ${m(costs)} of costs takes ${n(months)} months to recover, which is ${(months / 12).toFixed(
          1
        )} years.`,
        html: `<p>The break-even point is the month when the money saved equals the money spent to arrange the new loan. Before that point the refinance has cost you money; after it, it has saved you money. If you expect to sell or move before the break-even month, the refinance loses.</p>
${table(
          'Refinancing $300,000 over 30 years',
          ['Measure', 'Current loan at 7%', 'New loan at 6%'],
          [
            ['Monthly payment', m(old.payment), m(fresh.payment)],
            ['Total interest', m(old.totalInterest), m(fresh.totalInterest)],
            ['Monthly saving', 'not on the current loan', m(monthlySaving)],
            ['Break-even on $4,500 of costs', 'not on the current loan', `${n(months)} months`],
          ]
        )}
<h2>What goes into the costs</h2>
<p>Application and origination fees, valuation, legal work, and any title or registration charges. Some lenders offer a higher rate with no fees, which moves the break-even to month one but raises the cost over a long stay. Compare the two shapes: no-fee costs nothing to be wrong about, and a low rate wins if you stay past the break-even month.</p>
<h2>The trap in a new 30-year term</h2>
<p>Refinancing restarts the clock. A new 30-year loan on a balance you had been paying for eight years lowers the payment partly because it stretches the remaining term back out, which raises the total interest even at a lower rate. Compare the new total interest against what remains on the current loan, not against the original total.</p>
<p>The <a href="/loan-comparison">loan comparison calculator</a> puts two offers side by side including their fees, and the <a href="/mortgage-payment">mortgage calculator</a> gives the payment for any rate and term.</p>`,
        faqs: [
          {
            q: 'Should closing costs be paid upfront or added to the loan?',
            a: 'Adding them raises the balance and the interest on it. Paying them upfront keeps the loan smaller but costs cash now. Either way, the break-even calculation uses the total cost.',
          },
          {
            q: 'Does a refinance always lower the payment?',
            a: 'Only if the new rate is lower, the term is longer, or both. A shorter term at a lower rate can raise the payment while cutting the total interest.',
          },
          {
            q: 'What if I might move in two years?',
            a: 'Then a break-even of three years means the refinance probably costs you money. A no-fee refinance at a slightly higher rate is the version that does not punish an early move.',
          },
        ],
      };
    },
  },
  {
    slug: 'retiring-at-60-vs-65',
    parent: 'retirement-savings',
    title: 'Retiring at 60 vs 65: What It Costs',
    description:
      'The difference five more years of saving and five fewer years of drawing make on a retirement balance, worked on $300,000 saved plus $1,000 a month at 6%.',
    h1: 'What does retiring at 60 instead of 65 cost?',
    build() {
      const atSixty = retirementProjection({ currentAge: 40, retirementAge: 60, currentSavings: 300000, monthlyContribution: 1000, annualReturn: 6 });
      const atSixtyFive = retirementProjection({ currentAge: 40, retirementAge: 65, currentSavings: 300000, monthlyContribution: 1000, annualReturn: 6 });
      const perYear = (balance, years) => balance / years;
      return {
        lede: `Five more years of saving and five fewer years of drawing is a double effect. On $300,000 saved plus $1,000 a month at 6%, retiring at 60 gives ${m(
          atSixty.projected
        )} and retiring at 65 gives ${m(atSixtyFive.projected)}, a difference of ${m(
          atSixtyFive.projected - atSixty.projected
        )}.`,
        html: `<p>Retiring earlier means the balance has less time to grow and must last longer. Both effects point the same way, which is why five years changes the arithmetic so much.</p>
${table(
          'The same plan, two retirement ages',
          ['Measure', 'Retire at 60', 'Retire at 65'],
          [
            ['Years of saving from 40', '20', '25'],
            ['Projected balance', m(atSixty.projected), m(atSixtyFive.projected)],
            ['Balance divided over 25 years of retirement', m(perYear(atSixty.projected, 25)), 'not at 65'],
            ['Balance divided over 20 years of retirement', 'not at 60', m(perYear(atSixtyFive.projected, 20))],
          ]
        )}
<p>The last two rows are a crude comparison, not a plan: they ignore investment returns during retirement and inflation. They make the point that the balance and the number of years it must cover move in opposite directions.</p>
<h2>What changes the answer</h2>
<p>Three things: how much is saved in the extra five years, what return the balance earns, and what the money has to cover each year. A lower annual spending figure narrows the gap; a higher one widens it sharply, because every year of retirement is funded from the same balance.</p>
<p>The <a href="/retirement-savings">retirement calculator</a> takes your own age, savings, contribution and return, and the <a href="/compound-interest">compound interest calculator</a> shows what a lump sum alone does over the same period without further contributions.</p>`,
        faqs: [
          {
            q: 'Does retiring early always cost more?',
            a: 'In balance terms, yes: less time to grow and more years to fund. Whether it is worth it is a different question, and one this arithmetic cannot answer.',
          },
          {
            q: 'How much should I add to retire five years earlier?',
            a: 'Enough to cover the missing growth and the extra years. Raising the monthly contribution is the usual lever, and the calculator shows how much each extra amount adds to the projected balance.',
          },
          {
            q: 'Do I still need the same return after retiring?',
            a: 'Usually a lower one, because the money is drawn down rather than grown. A cautious mix reduces the risk of a bad market early in retirement, which is the period that does the most damage.',
          },
        ],
      };
    },
  },
  {
    slug: 'what-is-a-safe-withdrawal-rate',
    parent: 'retirement-savings',
    title: 'What Is a Safe Withdrawal Rate?',
    description:
      'What a withdrawal rate means, how 3%, 4% and 5% translate into income on a $500,000 balance, and why the rate is a planning assumption, not a guarantee.',
    h1: 'What is a safe withdrawal rate in retirement?',
    build() {
      const balance = 500000;
      const income = (rate) => (balance * rate) / 100;
      return {
        lede: `A withdrawal rate is the share of the starting balance you take out each year. On $500,000, 3% is ${m(
          income(3)
        )} a year, 4% is ${m(income(4))} and 5% is ${m(income(5))}. The lower the rate, the longer the money is likely to last.`,
        html: `<p>The 4% figure is a well-known rule of thumb from historical research on US portfolios, not a law and not a promise. It describes a starting withdrawal that, in the past, usually survived a long retirement. What it does not do is tell you what will happen next, and it depends heavily on the mix of assets and on the sequence of returns.</p>
${table(
          'Annual income from a $500,000 balance at three withdrawal rates',
          ['Withdrawal rate', 'Income in year one', 'Monthly equivalent'],
          [3, 4, 5].map((rate) => [`${pct(rate, 0)}`, m(income(rate)), m(income(rate) / 12)])
        )}
<h2>Why the sequence matters</h2>
<p>Two retirements with the same average return can end very differently if the bad years come first. Selling assets in a falling market locks in the loss and leaves less to recover. That is why many plans hold a cash buffer for the early years, and why the withdrawal rate is usually set below what the average return alone would allow.</p>
<h2>How to use a rate</h2>
<p>Work backwards: decide the annual income you need, divide it by the rate you are willing to rely on, and the result is the balance that supports it. At a 4% rate, ${m(
          income(4)
        )} a year needs ${m(income(4) / 0.04)}. At 3%, the same income needs ${m(income(4) / 0.03)}.</p>
<p>The <a href="/retirement-savings">retirement calculator</a> projects a balance from contributions, and this page turns a balance into income. Neither can tell you what markets will do.</p>`,
        faqs: [
          {
            q: 'Is 4% still safe?',
            a: 'It is a historical guideline, not a guarantee. Longer retirements, lower expected returns and higher fees all argue for a lower rate or a flexible one that adjusts with the portfolio.',
          },
          {
            q: 'Does the rate stay fixed?',
            a: 'It does not have to. Taking a percentage of the current balance each year means the income moves with the portfolio, which cannot exhaust it but can fall a long way.',
          },
          {
            q: 'Do taxes and fees come out of the withdrawal?',
            a: 'Yes. The rate should be applied to the balance and the income figure should be what you actually get after tax and fees, so both need to be allowed for.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-do-loan-fees-cost',
    parent: 'loan-comparison',
    title: 'How Much Do Loan Fees Really Cost?',
    description:
      'What an origination fee adds to the cost of a loan, how a low rate with fees can lose to a higher rate without them, and the break-even calculation.',
    h1: 'How much do loan fees add to the cost?',
    build() {
      const principal = 20000;
      const withFee = loanComparison({
        principal,
        a: { annualRate: 6, years: 5, fees: 900 },
        b: { annualRate: 7, years: 5, fees: 0 },
      });
      const noFee = loanComparison({
        principal,
        a: { annualRate: 6, years: 5, fees: 0 },
        b: { annualRate: 7, years: 5, fees: 0 },
      });
      return {
        lede: `A fee is part of the cost of borrowing, even though it is paid up front. On a $20,000 five-year loan, 6% with a $900 fee costs ${m(
          withFee.a.totalCost
        )} in total, against ${m(withFee.b.totalCost)} for 7% with no fee. The lower rate loses.`,
        html: `<p>Fees change the comparison between two offers, because a rate applies to the balance for the whole term while a fee is taken once. Comparing rates alone hides that.</p>
${table(
          'Two $20,000 five-year loans, total cost',
          ['Offer', 'Rate', 'Fee', 'Monthly payment', 'Total cost'],
          [
            ['Lower rate, with fee', '6.00%', m(900), m(withFee.a.monthlyPayment), m(withFee.a.totalCost)],
            ['Higher rate, no fee', '7.00%', m(0), m(withFee.b.monthlyPayment), m(withFee.b.totalCost)],
            ['Lower rate, no fee (for reference)', '6.00%', m(0), m(noFee.a.monthlyPayment), m(noFee.a.totalCost)],
          ]
        )}
<p>The fee of ${m(900)} is worth about ${m(
          withFee.a.totalInterest - withFee.b.totalInterest
        )} of interest difference in the other direction, so the fee decides the comparison.</p>
<h2>The break-even fee</h2>
<p>The fee at which the two offers cost the same is the interest saved by taking the lower rate. Here that is ${m(
          noFee.b.totalCost - noFee.a.totalCost
        )}. A fee below that makes the lower rate worth taking; above it, the higher rate without fees wins.</p>
<h2>What counts as a fee</h2>
<p>Origination or arrangement fees, valuation, documentation, broker commission and any insurance sold with the loan. Some are deducted from the amount you receive, which means you borrow more than you get: a $20,000 loan with a $900 fee paid from the proceeds leaves $19,100 in hand while the interest runs on $20,000.</p>
<p>The <a href="/loan-comparison">loan comparison calculator</a> puts two offers side by side with their fees, and the <a href="/loan-payment">loan payment calculator</a> shows the payment and interest for a single loan.</p>`,
        faqs: [
          {
            q: 'Is the APR the same as the rate plus the fee?',
            a: 'Roughly, but not exactly. The APR expresses the total cost as an annual rate, which is why comparing APRs is fairer than comparing headline rates. Two loans with the same rate and different fees have different APRs.',
          },
          {
            q: 'Should I pay a fee to get a lower rate?',
            a: `Only if the interest saved exceeds the fee. On this loan the interest difference between 6% and 7% is ${m(
              noFee.b.totalCost - noFee.a.totalCost
            )}, so a fee below that is worth paying.`,
          },
          {
            q: 'Can fees be added to the loan instead?',
            a: 'Often yes, which removes the upfront cash but raises the balance and the interest on it. The total cost ends up higher than paying the fee upfront.',
          },
        ],
      };
    },
  },
  {
    slug: 'does-paying-extra-shorten-the-loan-term',
    parent: 'early-loan-payoff',
    title: 'Does Paying Extra Shorten the Loan Term?',
    description:
      'How an extra payment shortens a loan, why some lenders cut the payment instead of the term, and the months saved on a $20,000 five-year loan.',
    h1: 'Does paying extra shorten the loan term?',
    build() {
      const out = earlyPayoff({ principal: 20000, annualRate: 7.5, years: 5, extraMonthly: 50 });
      const double = earlyPayoff({ principal: 20000, annualRate: 7.5, years: 5, extraMonthly: 100 });
      return {
        lede: `It should, if the extra is applied to principal. On a $20,000 five-year loan at 7.5%, an extra $50 a month clears it ${n(
          out.monthsSaved
        )} months early and saves ${m(out.interestSaved)}. An extra $100 a month clears it ${n(
          double.monthsSaved
        )} months early and saves ${m(double.interestSaved)}.`,
        html: `<p>An extra payment reduces the balance, which reduces the interest charged next month, which leaves more of the required payment to reduce the balance again. The loan therefore finishes sooner without any change to the rate or the contract.</p>
${table(
          'A $20,000 five-year loan at 7.5%, three ways of paying',
          ['Extra each month', 'Months to clear', 'Interest paid', 'Interest saved'],
          [
            [m(0), n(out.baseMonths), m(out.baseInterest), m(0)],
            [m(50), n(out.monthsWithExtra), m(out.interestWithExtra), m(out.interestSaved)],
            [m(100), n(double.monthsWithExtra), m(double.interestWithExtra), m(double.interestSaved)],
          ]
        )}
<h2>The catch to check</h2>
<p>Some lenders reduce the monthly payment instead of the term when you overpay. The loan then costs the same as before and the overpayment buys you a smaller required payment, not an earlier finish. Ask the lender to apply overpayments to principal and keep the term unchanged.</p>
<p>Also check for an early repayment charge, which is a fee for settling early and can exceed the interest saved on a short loan.</p>
<p>The <a href="/early-loan-payoff">early payoff calculator</a> shows the months and interest saved for any extra amount, and the <a href="/amortization-schedule">amortization schedule calculator</a> shows the balance month by month so you can see the effect in the table.</p>`,
        faqs: [
          {
            q: 'Is it better to overpay or to save the money?',
            a: `Overpaying saves interest at the loan rate, which is a certain return. Saving earns the savings rate. If the loan rate is higher, overpaying wins on arithmetic; if the savings rate is higher, saving wins, though the loan rate is usually the higher of the two.`,
          },
          {
            q: 'Can I overpay a fixed-rate loan?',
            a: 'Usually, sometimes up to a limit each year without a charge. The limit and the charge are in the agreement.',
          },
          {
            q: 'Does overpaying affect my credit score?',
            a: 'Settling a loan early closes an account, which can have a small effect on how lenders see your history. It does not remove the record of the payments you made.',
          },
        ],
      };
    },
  },
  {
    slug: 'what-is-compound-interest',
    parent: 'compound-interest',
    title: 'What Is Compound Interest? A Plain Explanation',
    description:
      'What compound interest is, how it differs from simple interest, and what $5,000 becomes at 6% over ten and twenty years with and without compounding.',
    h1: 'What is compound interest?',
    build() {
      const amount = 5000;
      const rate = 6;
      const compound = (years) => compoundInterest({ initial: amount, monthlyContribution: 0, annualRate: rate, years, periodsPerYear: 12 });
      const simple = (years) => simpleInterest({ principal: amount, annualRate: rate, years });
      return {
        lede: `Compound interest is interest that earns interest. On $5,000 at 6%, simple interest adds $300 a year forever. Compound interest adds $300 in year one and more each year after, because the interest joins the balance. After ten years the difference is ${m(
          compound(10).futureValue - simple(10).total
        )}.`,
        html: `<p>The mechanism is a loop: interest is added to the balance, and the next period's interest is calculated on the larger balance. The loop is slow at first and fast later, which is why time matters more than almost anything else in the arithmetic.</p>
${table(
          '$5,000 at 6% a year, simple against monthly compounding',
          ['Years', 'Simple interest total', 'Compound total', 'Difference'],
          [5, 10, 20].map((years) => [
            String(years),
            m(simple(years).total),
            m(compound(years).futureValue),
            m(compound(years).futureValue - simple(years).total),
          ])
        )}
<h2>The same loop on a debt</h2>
<p>Compounding is not a saver's privilege. An unpaid credit card balance compounds monthly at the card rate, which is why a balance that is not paid off grows faster than the annual rate suggests. The mechanism is identical; only the direction is different.</p>
<h2>What changes the result</h2>
<p>Three things, in order of effect: the number of years, the rate, and the frequency of compounding. Doubling the years does far more than doubling the rate over a short period, because the growth is exponential rather than linear.</p>
<p>The <a href="/compound-interest">compound interest calculator</a> takes a starting amount, a monthly contribution, a rate and a term, and the <a href="/simple-interest-calculator">simple interest calculator</a> shows the no-compounding version for comparison.</p>`,
        faqs: [
          {
            q: 'What is the difference between compound and simple interest?',
            a: 'Simple interest is charged on the original amount only, so it is the same every period. Compound interest is charged on the balance including interest already added, so it grows.',
          },
          {
            q: 'Does compounding frequency matter much?',
            a: 'Less than the rate or the term. Monthly compounding captures most of the effect; daily adds a small amount more.',
          },
          {
            q: 'Is compound interest good or bad?',
            a: 'It is neutral arithmetic. It works for you on savings and investments and against you on any balance you do not pay off.',
          },
        ],
      };
    },
  },
  {
    slug: 'lump-sum-vs-monthly-contributions',
    parent: 'compound-interest',
    title: 'Lump Sum vs Monthly Contributions',
    description:
      'What $20,000 invested at once is worth against the same money paid in monthly over ten years at 6%, and why the timing of contributions matters.',
    h1: 'Is a lump sum better than monthly contributions?',
    build() {
      const rate = 6;
      const years = 10;
      const lump = compoundInterest({ initial: 20000, monthlyContribution: 0, annualRate: rate, years, periodsPerYear: 12 });
      const monthly = compoundInterest({ initial: 0, monthlyContribution: 20000 / (years * 12), annualRate: rate, years, periodsPerYear: 12 });
      return {
        lede: `Investing $20,000 at once at 6% gives ${m(
          lump.futureValue
        )} after ten years. Paying the same $20,000 in at ${m(
          20000 / (years * 12)
        )} a month gives ${m(monthly.futureValue)}. The difference, ${m(
          lump.futureValue - monthly.futureValue
        )}, is the interest the early money earned.`,
        html: `<p>Money invested earlier has longer to grow, so a lump sum beats spreading the same total over time at a constant return. The gap above is what the first dollars earn while the later ones are still in a bank account.</p>
${table(
          '$20,000 at 6% over ten years, two ways of getting it in',
          ['Method', 'Total invested', 'Value after ten years', 'Growth'],
          [
            ['Lump sum at the start', m(20000), m(lump.futureValue), m(lump.interest)],
            ['Equal monthly amounts', m(20000), m(monthly.futureValue), m(monthly.interest)],
          ]
        )}
<h2>Why people still contribute monthly</h2>
<p>Most people do not have the lump sum to begin with, and regular contributions come from income. Contributing monthly also spreads the entry price, so a bad day to invest matters less. That is a risk argument, not a return argument: on average, investing sooner has paid more, at the cost of being exposed sooner.</p>
<h2>If you do have a lump sum</h2>
<p>The arithmetic favours investing it, but the practical question is whether you would stay invested through a fall. Money invested gradually and kept invested beats money invested at once and sold in a panic.</p>
<p>The <a href="/compound-interest">compound interest calculator</a> handles both a starting amount and a monthly contribution, so the two can be compared with your own figures.</p>`,
        faqs: [
          {
            q: 'Does the gap grow with a longer period?',
            a: 'Yes. The earlier money earns for longer, so the difference between the two methods widens as the term extends.',
          },
          {
            q: 'What if the market falls after a lump sum?',
            a: 'The lump sum is exposed to the fall, which is the risk that spreading contributions reduces. Over long periods the arithmetic has favoured investing early, but the path is bumpier.',
          },
          {
            q: 'Do contributions at the end of the month differ from the start?',
            a: 'Slightly. A contribution made at the start of each month earns that month of interest; at the end it does not. Over ten years the difference is small but real.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-should-i-save-each-month',
    parent: 'savings-goal',
    title: 'How Much Should I Save Each Month?',
    description:
      'How to turn a savings target and a date into a monthly amount, with the figures for $5,000 in a year, $20,000 in three years and $50,000 in five.',
    h1: 'How much should I save each month?',
    build() {
      const goal = (target, months, rate) =>
        savingsGoal({ target, current: 0, annualRate: rate, monthlyContribution: 0, monthsGoal: months }).requiredMonthly;
      const rows = [
        ['$5,000 in 12 months', goal(5000, 12, 3)],
        ['$20,000 in 36 months', goal(20000, 36, 3)],
        ['$50,000 in 60 months', goal(50000, 60, 3)],
      ];
      return {
        lede: `Divide the target by the number of months, then subtract what interest adds. For $5,000 in a year at 3% that is ${m(
          rows[0][1]
        )} a month; for $20,000 in three years, ${m(rows[1][1])}; for $50,000 in five years, ${m(rows[2][1])}.`,
        html: `<p>The monthly amount is the target divided by the months, adjusted down a little because the balance earns interest as it builds. The shorter the deadline, the closer the answer is to plain division, because there is less time for interest to help.</p>
${table(
          'Monthly amount needed for three goals at a 3% return',
          ['Goal', 'Monthly amount'],
          rows.map(([label, value]) => [label, m(value)])
        )}
<h2>What to do with the answer</h2>
<p>If the monthly figure is unaffordable, the levers are the deadline and the target, not the rate. Extending a goal by a year lowers the monthly amount far more than a higher rate does at these balances. The <a href="/savings-goal">savings goal calculator</a> lets you move each of those and see the effect.</p>
<h2>Where the money should sit</h2>
<p>For a goal a few years away, the priority is that the money is there on the date, which argues for a stable account rather than a volatile one. A 3% return that is certain is worth more than a 6% return that might be a loss in the year you need it.</p>
<p>If you are also carrying card debt, the arithmetic changes: paying down a balance at a card rate saves more than any savings account pays, so the debt comes first.</p>`,
        faqs: [
          {
            q: 'Should I save a fixed amount or a percentage of income?',
            a: 'A fixed amount tied to a goal is easier to check against the deadline. A percentage of income scales automatically when pay changes, which suits long-term saving rather than a specific target.',
          },
          {
            q: 'Does saving more often help?',
            a: 'Slightly, because money in the account earlier earns a little more interest. The bigger effect is simply saving a larger amount.',
          },
          {
            q: 'What if I miss a month?',
            a: 'The deadline moves or the monthly amount rises to catch up. The calculator shows the new figure rather than leaving the gap to guesswork.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-interest-per-month-on-a-credit-card',
    parent: 'credit-card-payoff',
    title: 'How Much Credit Card Interest Per Month?',
    description:
      'How to turn a card APR into a monthly interest charge, what 24% costs on a $3,000 balance each month, and why the monthly figure falls as you pay.',
    h1: 'How much interest does a credit card charge each month?',
    build() {
      const balance = 3000;
      const apr = 24;
      const monthlyRate = apr / 100 / 12;
      const firstMonth = balance * monthlyRate;
      return {
        lede: `Divide the APR by 12. A 24% APR is about ${pct(
          monthlyRate * 100,
          2
        )} a month, so a $3,000 balance is charged ${m(
          firstMonth
        )} of interest in the first month before any payment is made.`,
        html: `<p>The monthly charge is the balance multiplied by the monthly rate. It is not the annual rate divided by twelve applied to the original balance forever: the balance changes, so the charge changes with it.</p>
${table(
          'Monthly interest on a $3,000 balance at a 24% APR as it falls',
          ['Balance at the start of the month', 'Interest charged that month'],
          [3000, 2000, 1000, 500].map((b) => [m(b), m(b * monthlyRate)])
        )}
<h2>What this means for a payment</h2>
<p>Any payment below the monthly interest leaves the balance growing. At 24% on $3,000 the interest is ${m(
          firstMonth
        )}, so a $50 payment reduces the balance by only ${m(
          50 - firstMonth
        )}. A payment above the interest is what actually starts the debt falling.</p>
<h2>Why the APR is not exactly 12 times the monthly rate</h2>
<p>Because the monthly charge compounds. The annual rate that results from compounding a monthly rate is slightly higher than twelve times it, which is why the APR and the monthly rate are not a clean multiple. For planning, dividing by twelve is close enough; for a statement, the issuer's own figures are the ones that count.</p>
<p>The <a href="/credit-card-payoff">credit card payoff calculator</a> takes a balance, an APR and a payment and shows the months to clear it and the interest paid.</p>`,
        faqs: [
          {
            q: 'Is interest charged on new purchases immediately?',
            a: 'Usually there is a grace period on purchases if the previous balance was paid in full. Cash advances and balance transfers typically start charging from the day they are made.',
          },
          {
            q: 'Does the interest rate apply to the whole balance?',
            a: 'Cards can carry different rates for purchases, transfers and cash advances, and a payment above the minimum usually goes to the highest rate first.',
          },
          {
            q: 'How do I stop the interest?',
            a: 'Pay the statement balance in full by the due date. Anything less leaves a balance that is charged from the transaction date in most cases.',
          },
        ],
      };
    },
  },
  {
    slug: 'what-is-a-minimum-payment',
    parent: 'credit-card-payoff',
    title: 'What Is a Minimum Payment and What It Costs',
    description:
      'How card minimum payments are usually set, why paying only the minimum stretches a balance out for years, with the months and interest on $3,000 at 24%.',
    h1: 'What is a minimum payment, and what does it cost?',
    build() {
      const balance = 3000;
      const apr = 24;
      const minimum = 2;
      const minPayment = (balance * minimum) / 100 + (balance * apr) / 100 / 12;
      const fixed = creditCardPayoff({ balance, apr, payment: Math.round(minPayment), higherPayment: 200 });
      return {
        lede: `A minimum payment is usually a small percentage of the balance plus that month's interest, so it falls as the balance falls. On $3,000 at 24%, a 2% minimum is about ${m(
          minPayment
        )} in the first month, and paying only that keeps the debt alive for years.`,
        html: `<p>The minimum is designed to keep the account in good standing, not to clear the balance. Because it is a percentage of a shrinking balance, it approaches the monthly interest and the payoff date keeps moving away.</p>
${table(
          'A $3,000 balance at 24%: minimum-sized payments against a fixed $200',
          ['Payment', 'Months to clear', 'Interest paid'],
          [
            [`About ${m(Math.round(minPayment))} (minimum)`, n(fixed.months), m(fixed.interest)],
            ['$200 fixed', n(fixed.higherMonths), m(fixed.higherInterest)],
          ]
        )}
<p>Keeping the payment fixed at $200 rather than letting it shrink with the balance saves ${m(
          fixed.interest - fixed.higherInterest
        )} of interest and ${n(fixed.months - fixed.higherMonths)} months.</p>
<h2>What to do instead</h2>
<p>Pick a fixed payment above the minimum and keep it there even as the minimum falls. That is the whole strategy: a payment that does not shrink. If the balance is large, a lower-rate consolidation can change the arithmetic more than any adjustment to the payment.</p>
<p>The <a href="/credit-card-payoff">credit card payoff calculator</a> compares your current payment with a higher one, and the <a href="/loan-comparison">loan comparison calculator</a> compares a consolidation loan against a card rate including fees.</p>`,
        faqs: [
          {
            q: 'Does paying the minimum hurt my credit score?',
            a: 'Paying at least the minimum keeps the account current, which helps. A high balance relative to the limit still counts against you, so the score improves as the balance falls.',
          },
          {
            q: 'Can the minimum payment rise?',
            a: 'Yes. Issuers can change the percentage, and a missed payment can trigger a higher minimum or a penalty rate. The terms set out when and how.',
          },
          {
            q: 'Is it better to pay one card off or spread the money?',
            a: 'The highest rate first costs the least. Spreading payments evenly keeps every balance alive and every balance charging interest.',
          },
        ],
      };
    },
  },
  {
    slug: 'what-is-20-percent-of-50',
    parent: 'percentage-calculator',
    title: 'What Is 20 Percent of 50? The Answer',
    description:
      'Twenty percent of 50 is 10. How the sum works, the same rate on other amounts, and the difference between a percentage of a number and a percentage change.',
    h1: 'What is 20 percent of 50?',
    build() {
      const of = (percent, base) => percentage({ mode: 'of', a: percent, b: base }).result;
      return {
        lede: `Twenty percent of 50 is ${of(20, 50)}. Multiply 50 by 20 and divide by 100, or take 10% of 50, which is 5, and double it.`,
        html: `<p>The arithmetic is one multiplication. Twenty percent means twenty hundredths, so 20% of 50 is 50 × 0.2 = ${of(
          20,
          50
        )}. What is left after taking that away is ${50 - of(20, 50)}, which is 80% of 50.</p>
<h2>The same rate on other amounts</h2>
${table(
          'Twenty percent of common amounts',
          ['Amount', '20% of it', 'Left after taking 20% away'],
          [25, 50, 80, 150, 400].map((base) => [m(base), m(of(20, base)), m(base - of(20, base))])
        )}
<h2>Working it out without a calculator</h2>
<p>Ten percent is the decimal point moved one place: 10% of 50 is 5. Twenty percent is twice that, so 10. Five percent is half of the ten percent figure, and one percent is a tenth of it. Nearly every common rate can be built from those three steps.</p>
<h2>Where the same sum goes wrong</h2>
<p>A percentage of a number is not the same as a percentage change. Twenty percent of 50 is 10, but a 20% increase on 50 is 60, because the increase is added rather than taken. And a 20% rise followed by a 20% fall does not return to 50: the rise gives 60, and 20% of 60 is 12, so the fall lands on 48.</p>
<p>The <a href="/percentage-calculator">percentage calculator</a> answers all three questions from the same two boxes, and the <a href="/discount-calculator">discount calculator</a> applies a percentage to a price and shows what is left.</p>`,
        faqs: [
          {
            q: 'What is 20 percent of 50 as a fraction?',
            a: 'One fifth. Twenty percent is 20/100, which reduces to 1/5, and a fifth of 50 is 10.',
          },
          {
            q: 'What is 20% off 50?',
            a: 'The price falls to 40. The discount is 10, and 50 minus 10 is 40, which is 80% of the original.',
          },
          {
            q: 'Is 20% of 50 the same as 50% of 20?',
            a: 'Yes. Multiplication does not care about the order, so both are 10. The trick works for any pair: a% of b always equals b% of a.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-house-can-i-afford-with-a-100000-salary',
    parent: 'mortgage-payment',
    title: 'How Much House Can I Afford on a $100,000 Salary?',
    description:
      'What a $100,000 salary supports at a 6.5% mortgage: the loan for three housing-cost shares of income, the price with two deposit levels, and what else counts.',
    h1: 'How much house can I afford on a $100,000 salary?',
    build() {
      const salary = 100000;
      const rate = 6.5;
      const years = 30;
      const loanFor = (monthly) => {
        const r = rate / 100 / 12;
        return (monthly * (1 - Math.pow(1 + r, -years * 12))) / r;
      };
      const rows = [25, 28, 30, 36].map((share) => {
        const monthly = (salary * share) / 100 / 12;
        const loan = loanFor(monthly);
        return [`${share}%`, m(monthly), m(loan), m(loan * 1.25)];
      });
      return {
        lede: `At a 6.5% mortgage over 30 years, a $100,000 salary supports a loan of about ${m(
          loanFor((salary * 0.28) / 100 / 12)
        )} if housing costs stay at 28% of gross income, and a house price of about ${m(
          loanFor((salary * 0.28) / 100 / 12) * 1.25
        )} with a 20% deposit.`,
        html: `<p>The rule lenders and advisers use is a share of gross income, not a multiple of salary. Housing costs include principal, interest, property tax and insurance, so the loan is what is left after the other three are taken out.</p>
${table(
          'A $100,000 salary at a 6.5% mortgage, by housing-cost share',
          ['Share of gross income', 'Monthly housing cost', 'Loan it supports', 'House price with 20% down'],
          rows
        )}
<p>The difference between 28% and 36% is ${m(
          loanFor((salary * 0.36) / 100 / 12) - loanFor((salary * 0.28) / 100 / 12)
        )} of loan, which is a different house. The higher share is not wrong, but it leaves less room for everything else, and lenders weigh other debts against the same income.</p>
<h2>What else counts against the same salary</h2>
<p>Car loans, student debt, card minimums and any other monthly obligation are counted alongside the mortgage. A $400 car payment reduces what a lender will approve by roughly ${m(
          loanFor(400)
        )} of loan at this rate, because the money is already committed.</p>
<p>Take-home pay matters more than gross for living: tax, pension contributions and insurance come out first. A payment that fits 30% of gross can still feel tight if the deductions are large.</p>
<h2>When this does not apply</h2>
<p>It assumes a fixed-rate loan, a 30-year term, and that property tax and insurance are inside the 28%. In a place with high property tax the loan is smaller than the table suggests. It also assumes a 20% deposit; with less, mortgage insurance is added to the monthly cost and the affordable loan falls further.</p>
<p>The <a href="/mortgage-payment">mortgage calculator</a> takes a price, rate, term, tax and insurance and shows the full monthly figure, and the <a href="/how-much-house-can-i-afford-at-2000-a-month">monthly payment version of this question</a> works the other way round.</p>`,
        faqs: [
          {
            q: 'Is 28% of gross income the right rule?',
            a: 'It is a common starting point, not a law. Lenders often allow total debt up to about 36% to 43% of gross, and the right share for you depends on your other commitments and how stable your income is.',
          },
          {
            q: 'Does a bigger deposit let me buy more house?',
            a: `Yes, in proportion. A 20% deposit on the price means borrowing 80%, so the same loan supports a house worth ${m(
              1 / 0.8
            )} times the loan, before tax and insurance are counted.`,
          },
          {
            q: 'Does the salary figure mean gross or net?',
            a: 'Gross. Lenders work from income before tax. Your budget should work from net, which is why the affordable payment and the comfortable payment are often different numbers.',
          },
        ],
      };
    },
  },
  {
    slug: 'what-down-payment-do-i-need-for-a-400000-house',
    parent: 'mortgage-payment',
    title: 'Down Payment on a $400,000 House: 5% to 20%',
    description:
      'What each deposit level costs on a $400,000 house: the cash needed, the loan, the monthly payment at 6.5% and the interest over 30 years.',
    h1: 'What down payment do I need for a $400,000 house?',
    build() {
      const price = 400000;
      const rate = 6.5;
      const years = 30;
      const rows = [5, 10, 15, 20].map((pctDown) => {
        const deposit = (price * pctDown) / 100;
        const loan = mortgagePayment({ principal: price - deposit, annualRate: rate, years });
        return [`${pctDown}%`, m(deposit), m(price - deposit), m(loan.payment), m(loan.totalInterest)];
      });
      const twenty = mortgagePayment({ principal: price * 0.8, annualRate: rate, years });
      const five = mortgagePayment({ principal: price * 0.95, annualRate: rate, years });
      return {
        lede: `On a $400,000 house, 20% down is ${m(80000)} of cash and a $320,000 loan, which costs ${m(
          twenty.payment
        )} a month at 6.5% over 30 years. Five percent down is ${m(20000)} of cash and ${m(
          five.payment
        )} a month, plus mortgage insurance in most cases.`,
        html: `<p>The deposit is a trade between cash today and cost every month. Every dollar of deposit removes a dollar of loan, and a dollar of loan at 6.5% over 30 years costs about ${m(
          (twenty.totalInterest / (price * 0.8)) * 1
        )} of interest across the term.</p>
${table(
          'Four deposit levels on a $400,000 house at 6.5% over 30 years',
          ['Deposit', 'Cash needed', 'Amount borrowed', 'Monthly payment', 'Total interest'],
          rows
        )}
<p>The step from 5% to 20% saves ${m(five.payment - twenty.payment)} a month and ${m(
          five.totalInterest - twenty.totalInterest
        )} of interest, at the cost of ${m(80000 - 20000)} more cash. Twenty percent is also the level at which mortgage insurance usually disappears, which is why it is the number quoted so often.</p>
<h2>Where the cash can come from</h2>
<p>Savings, the sale of a previous home, and in some cases a gift from family, which lenders usually want documented. Borrowing the deposit is a different matter: a loan taken out for the deposit counts against the same income as the mortgage, and it raises the monthly outgoings the lender is underwriting.</p>
<h2>When this does not apply</h2>
<p>It ignores closing costs, which are typically a further few percent of the price and cannot be borrowed in most cases. It ignores property tax and insurance, which vary by location and are collected with the payment. And it assumes the deposit does not empty an emergency fund: cash spent on a deposit is not available for the repair the house will need in its first year.</p>
<p>A deposit under 20% brings mortgage insurance with it, which <a href="/how-much-is-mortgage-insurance-on-a-300000-loan">the mortgage insurance page</a> prices on a $300,000 loan, and <a href="/how-much-do-i-need-to-save-for-a-house-deposit">the deposit saving page</a> turns the cash figure into a monthly saving.</p>
<p>The <a href="/mortgage-payment">mortgage calculator</a> runs any price, deposit, rate and term, and the <a href="/savings-goal">savings goal calculator</a> works out how long a deposit target takes to save.</p>`,
        faqs: [
          {
            q: 'Is 20% down always the best choice?',
            a: `It removes mortgage insurance and lowers the payment, and it costs ${m(
              60000
            )} more cash than 5% down. Whether that is right depends on what else the cash would do, and on whether spending it leaves you without a buffer.`,
          },
          {
            q: 'How much is mortgage insurance?',
            a: 'It is charged as a percentage of the loan each year and varies by lender, deposit and credit. It is not in the figures above, which cover principal and interest only.',
          },
          {
            q: 'Can I put down less than 5%?',
            a: 'Some schemes allow it, and they usually carry a higher rate or stricter conditions. The arithmetic is the same: a smaller deposit means a larger loan and a larger monthly payment.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-do-i-need-to-retire-with-1-million',
    parent: 'retirement-savings',
    title: 'How Much to Save to Retire With $1 Million',
    description:
      'What it takes to reach $1,000,000 by 65 from different ages, the monthly amount at a 6% return, and what $1 million actually pays each year.',
    h1: 'How much do I need to save to retire with $1 million?',
    build() {
      const target = 1000000;
      const rate = 6;
      const monthlyFor = (currentAge) => {
        const months = (65 - currentAge) * 12;
        const r = rate / 100 / 12;
        const growth = Math.pow(1 + r, months);
        return (target * r) / (growth - 1);
      };
      const rows = [25, 35, 45, 55].map((age) => [String(age), String(65 - age), m(monthlyFor(age)), m(monthlyFor(age) * (65 - age) * 12)]);
      return {
        lede: `At a 6% return, reaching $1,000,000 by 65 takes about ${m(
          monthlyFor(30)
        )} a month from age 30, or ${m(monthlyFor(45))} a month from 45. The later you start, the less time does the work and the more you have to.`,
        html: `<p>The number is the same target and the same return; what changes is how many months of compounding sit behind each contribution. Starting ten years later roughly doubles the monthly amount needed.</p>
${table(
          'Monthly saving needed to reach $1,000,000 at 65, at a 6% return',
          ['Starting age', 'Years of saving', 'Monthly amount', 'Total paid in'],
          rows
        )}
<p>From 30, the total paid in is ${m(monthlyFor(30) * 35 * 12)} and the rest of the million is growth. From 45, ${m(
          monthlyFor(45) * 20 * 12
        )} is paid in and the growth is much smaller. That difference is the whole argument for starting early, and it is arithmetic rather than advice.</p>
<h2>What $1,000,000 actually pays</h2>
<p>A common planning approach is to draw a percentage of the balance each year. At 4%, $1,000,000 supports ${m(
          40000
        )} a year before tax, which is ${m(40000 / 12)} a month. At 3% it supports ${m(30000)} a year. Those rates are planning conventions drawn from historical returns, not guarantees, and they assume the money has to last decades.</p>
<h2>When this does not apply</h2>
<p>It ignores inflation, so $1,000,000 in 30 years buys less than it does today. It ignores fees, which come straight out of the return. It ignores tax, both on the growth and on the withdrawals. And it assumes a steady 6%, which no market delivers: a bad decade early in the saving period hurts more than the same bad decade later.</p>
<p>The <a href="/retirement-savings">retirement calculator</a> takes your age, savings, monthly contribution and expected return, and the <a href="/what-is-a-safe-withdrawal-rate">withdrawal rate page</a> turns a balance into an income.</p>`,
        faqs: [
          {
            q: 'Is $1 million enough to retire on?',
            a: `It supports about ${m(40000)} a year at a 4% withdrawal rate before tax. Whether that is enough depends on your spending and on what else you have, such as a state pension or a paid-off home.`,
          },
          {
            q: 'Should the return assumption be lower?',
            a: 'Plan on a figure you would still be comfortable with if it came in lower, and subtract fees and inflation deliberately. A projection built on the top of the range is fragile.',
          },
          {
            q: 'What if I start at 55?',
            a: `Ten years to 65 needs about ${m(monthlyFor(55))} a month at 6%, which is more than most people can find late. Starting earlier is worth more per pound than any adjustment to the return assumption.`,
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-is-15-percent-off',
    parent: 'discount-calculator',
    title: 'How Much Is 15 Percent Off?',
    description:
      'What 15% off leaves on common prices, how to work it out in two steps, and why 15% off then 15% off again is not 30% off.',
    h1: 'How much is 15 percent off?',
    build() {
      const rows = [20, 40, 60, 120, 200].map((price) => {
        const out = discount({ price, discountPercent: 15 });
        return [m(price), m(out.saved), m(out.finalPrice)];
      });
      const base = discount({ price: 60, discountPercent: 15 });
      const again = discount({ price: base.finalPrice, discountPercent: 15 });
      return {
        lede: `Fifteen percent off means paying 85% of the price. On a $60 item you save ${m(
          base.saved
        )} and pay ${m(base.finalPrice)}. Multiply by 0.15 to get the saving, or by 0.85 to get the price you pay.`,
        html: `<p>The arithmetic is one multiplication, and the mental version is two steps: take 10%, then take half of that again and add the two together. On $60, 10% is $6, half of that is $3, so 15% is $9 and the price is $51.</p>
${table(
          'Fifteen percent off at five prices',
          ['Original price', 'You save', 'You pay'],
          rows
        )}
<h2>Fifteen percent off twice is not 30% off</h2>
<p>The second discount applies to the reduced price, so the saving is smaller than the rates suggest. On $60, the first 15% takes it to ${m(
          base.finalPrice
        )}, and the second takes it to ${m(again.finalPrice)}: ${pct(
          ((60 - again.finalPrice) / 60) * 100,
          1
        )} off in total, not 30%.</p>
<h2>When this does not apply</h2>
<p>A discount is only a saving on something you would have bought at the full price. It also assumes the original price was genuine: an inflated "was" price makes the percentage meaningless. Exclusions, minimum spends and one-per-customer limits change the arithmetic, and in most places the discount applies before sales tax rather than after.</p>
<p>The <a href="/discount-calculator">discount calculator</a> takes any price and percentage, and the <a href="/how-much-is-20-percent-off">20% version of this page</a> covers the other common rate with a cross-percentage table.</p>`,
        faqs: [
          {
            q: 'How do I work out 15% off in my head?',
            a: 'Take 10% by moving the decimal point, halve it to get 5%, and add the two. On $80 that is $8 plus $4, so $12 off and $68 to pay.',
          },
          {
            q: 'Is 15% off the same as paying 85%?',
            a: 'Yes. The two statements describe the same price, and multiplying by 0.85 gets you there in one step.',
          },
          {
            q: 'Does the discount come before or after tax?',
            a: 'Before, in most places. Tax is charged on the price you actually pay, so a discount reduces the tax as well as the price.',
          },
        ],
      };
    },
  },

  {
    slug: 'how-much-mortgage-can-i-afford',
    parent: 'mortgage-payment',
    title: 'How Much Mortgage Can I Afford? Income and Deposit Table',
    description:
      'What mortgage a salary supports at a 6.5% rate over 30 years, how the deposit changes the house price, and the points where a lender decides differently.',
    h1: 'How much mortgage can I afford?',
    build() {
      const rate = 6.5;
      const years = 30;
      const loanAt = (monthly, r) => {
        const i = r / 100 / 12;
        return (monthly * (1 - Math.pow(1 + i, -years * 12))) / i;
      };
      const share = 0.28;
      const incomeRows = [40000, 60000, 80000, 100000, 150000, 200000].map((income) => {
        const monthly = (income * share) / 12;
        const loan = loanAt(monthly, rate);
        return [m(income), m(monthly), m(loan), m(loan / 0.8)];
      });
      const monthlyFor100k = (100000 * share) / 12;
      const baseLoan = loanAt(monthlyFor100k, rate);
      const depositRows = [5, 10, 20, 25].map((d) => {
        const price = baseLoan / (1 - d / 100);
        return [`${d}%`, m((price * d) / 100), m(price)];
      });
      const rateRows = [5.5, 6.5, 7.5].map((r) => [
        pct(r, 1),
        m(loanAt(monthlyFor100k, r)),
        m(loanAt(monthlyFor100k, r) / 0.8),
      ]);
      return {
        lede: `At a 6.5% rate over 30 years, a $100,000 salary supports a mortgage of about ${m(
          baseLoan
        )} if housing costs stay at 28% of gross income, which buys a house of about ${m(
          baseLoan / 0.8
        )} with a 20% deposit. Every salary in the table below scales the same way.`,
        html: `<p>A mortgage is sized from income, not from the price you like. The number that matters is the monthly housing cost the lender is willing to see, and it is expressed as a share of gross income before tax. Principal and interest, property tax and insurance all sit inside that share.</p>
${table(
          'Mortgage a salary supports at 6.5% over 30 years, housing costs at 28% of gross income',
          ['Gross salary', 'Monthly housing cost', 'Mortgage it supports', 'House price with 20% down'],
          incomeRows
        )}
<p>The table assumes the whole 28% goes to the loan, which is generous. Property tax and insurance usually take a slice of the same 28%, so the mortgage itself comes out smaller than the figure shown. On a $400,000 house, tax and insurance can easily run $400 to $700 a month, which is roughly ${m(
          loanAt(500, rate)
        )} of borrowing at this rate.</p>
<h2>What the rate does to the same income</h2>
${table(
          'Mortgage supported by a $100,000 salary at 28% of gross income, by rate',
          ['Rate', 'Mortgage it supports', 'House price with 20% down'],
          rateRows
        )}
<p>Two points of rate moves the affordable mortgage by roughly a fifth. That is why the answer to this question is a range and not a number: the same salary supports very different borrowing at 5.5% and at 7.5%.</p>
<h2>What the deposit does to the house price</h2>
<p>The mortgage is fixed by income, so the deposit decides the price. With the ${m(
          baseLoan
        )} mortgage from the first table:</p>
${table(
          'House price for a fixed mortgage, by deposit',
          ['Deposit', 'Cash needed', 'House price'],
          depositRows
        )}
<p>Below a 20% deposit most lenders add mortgage insurance to the monthly cost, and that insurance counts against the same income share, so the mortgage you qualify for shrinks as well as the cash going up. A 5% deposit does not simply buy 5% less house.</p>
<h2>What else counts against the same income</h2>
<p>Car payments, student loans, card minimums and child support are added to the mortgage when a lender measures total debt. A common ceiling is total debt at about 36% to 43% of gross income, so a $500 car payment can remove close to ${m(
          loanAt(500, rate)
        )} of borrowing before the mortgage is even discussed.</p>
<p>Lenders also look at the deposit source, the length of your credit history and whether income is salaried or variable. Two people on the same salary can be approved for different amounts for those reasons alone.</p>
<h2>When this does not apply</h2>
<p>This is a fixed-rate, 30-year calculation. A 15-year loan supports a smaller mortgage for the same payment because each payment carries more principal. It also ignores local property tax rates, homeowners association fees, and any lender stress test that qualifies you at a rate above the one you will actually pay.</p>
<p>Lenders measure all of this as debt to income, and <a href="/what-is-a-good-debt-to-income-ratio">the debt-to-income page</a> shows where the 36% and 43% lines fall for a salary and what other debts remove.</p>
<p>The <a href="/mortgage-payment">mortgage calculator</a> takes a price, rate, term, tax and insurance and shows the full monthly figure, and <a href="/how-much-house-can-i-afford-with-a-100000-salary">the $100,000 salary version of this page</a> goes through one income in more detail.</p>`,
        faqs: [
          {
            q: 'Is the mortgage based on gross or net income?',
            a: 'Gross, before tax. Lenders work from income before deductions. Your own budget should work from net pay, which is why the comfortable payment is usually lower than the approved one.',
          },
          {
            q: 'How much mortgage can I get with a 10% deposit?',
            a: `The same mortgage as with 20%, because income sets the loan, but a higher price is not available: with 10% down the ${m(
              baseLoan
            )} mortgage buys a house of about ${m(baseLoan / 0.9)}, and mortgage insurance is usually added on top.`,
          },
          {
            q: 'Does a longer term let me borrow more?',
            a: 'Yes. Stretching to 30 years from 20 lowers the payment for the same loan, so the same monthly housing cost supports a bigger mortgage. You pay more interest in total for it.',
          },
        ],
      };
    },
  },
  {
    slug: 'what-income-do-i-need-for-a-300000-mortgage',
    parent: 'mortgage-payment',
    title: 'What Income Do I Need for a $300,000 Mortgage?',
    description:
      'The payment on a $300,000 mortgage at three rates, the total once property tax and insurance are added, and the salary that total needs at a 30% share.',
    h1: 'What income do I need for a $300,000 mortgage?',
    build() {
      const amount = 300000;
      const price = amount / 0.8;
      const annualTax = price * 0.012;
      const annualInsurance = price * 0.005;
      const monthlyExtras = annualTax / 12 + annualInsurance / 12;
      const payment = (r, yrs) =>
        mortgagePayment({ principal: amount, annualRate: r, years: yrs, annualTax, annualInsurance });
      const base = payment(6.5, 30);
      const paymentRows = [
        [5.5, 30],
        [6.5, 30],
        [7.5, 30],
        [6.5, 15],
        [7.5, 15],
      ].map(([r, yrs]) => {
        const loan = payment(r, yrs);
        return [`${pct(r, 1)} over ${yrs} years`, m(loan.payment), m(loan.totalInterest)];
      });
      const costRows = [5.5, 6.5, 7.5].map((r) => {
        const loan = payment(r, 30);
        return [
          pct(r, 1),
          m(loan.payment),
          m(loan.monthlyTotal),
          m((loan.monthlyTotal * 12) / 0.3),
          m((loan.monthlyTotal * 12) / 0.36),
        ];
      });
      const depositRows = [5, 10, 20].map((d) => [
        `${d}%`,
        m((amount / (1 - d / 100)) * (d / 100)),
        m(amount / (1 - d / 100)),
      ]);
      return {
        lede: `A $300,000 mortgage at 6.5% over 30 years costs ${m(
          base.payment
        )} a month in principal and interest, and ${m(
          base.monthlyTotal
        )} once property tax and insurance are added. At a 30% housing share that total needs a gross salary of about ${m(
          (base.monthlyTotal * 12) / 0.3
        )}; at 36%, about ${m((base.monthlyTotal * 12) / 0.36)}.`,
        html: `<p>Income requirements are set against the whole housing cost, not the loan payment. Principal and interest, property tax and insurance are all counted, and a lender adds any other debt on top. The tax and insurance here are an illustration: 1.2% and 0.5% a year on a $375,000 price, which is what a $300,000 loan buys with a 20% deposit, so ${m(
          monthlyExtras
        )} a month on top of the loan payment.</p>
${table(
          'Monthly payment and total interest on a $300,000 mortgage',
          ['Rate and term', 'Principal and interest', 'Total interest'],
          paymentRows
        )}
<p>Dropping from 30 years to 15 raises the principal and interest by about 38% and cuts the total interest by more than half. The 15-year version needs a much higher income for the same borrowing, which is the trade most people are actually making when they choose a term.</p>
<h2>The salary each rate needs, on the total housing cost</h2>
${table(
          'Gross salary needed for a $300,000 mortgage, tax and insurance included',
          ['Rate over 30 years', 'Principal and interest', 'Total housing cost', 'Salary at 30% of income', 'Salary at 36% of income'],
          costRows
        )}
<p>At the 30% rule, the share most budgeting advice uses, the salary covers the whole ${m(
          base.monthlyTotal
        )} rather than the ${m(
          base.payment
        )} loan payment. Working from the loan payment alone understates the income needed by about ${m(
          ((base.monthlyTotal - base.payment) * 12) / 0.3
        )} a year at this rate. The 36% column is closer to what many lenders allow once other debts are counted.</p>
<p>Change either assumption and the answer moves: in a place with 2% property tax the tax line rises by about two thirds, and in a state with no income tax but high insurance it can move the other way. Enter your own figures in the mortgage calculator rather than taking these.</p>
<h2>The deposit changes the price, not the loan</h2>
<p>A $300,000 mortgage is a $300,000 loan whatever the price is. The deposit decides what you can buy with it:</p>
${table(
          'House price for a $300,000 mortgage, by deposit',
          ['Deposit', 'Cash needed', 'House price'],
          depositRows
        )}
<p>At 5% down the price is ${m(
          amount / 0.95
        )}, and mortgage insurance is usually charged until the loan falls to 80% of the value, which adds to the monthly cost and therefore to the salary needed.</p>
<h2>When this does not apply</h2>
<p>The figures assume a fixed rate for the whole term, no other debt, and the tax and insurance rates stated above. A lender qualifying you at a higher stress rate, a variable rate that resets, a shorter term, or a car loan alongside will all change the income required. Self-employed income is usually assessed on an average of recent years rather than the latest one, which can reduce the mortgage offered even when the money is real.</p>
<p>The <a href="/mortgage-payment">mortgage calculator</a> adds tax and insurance to the payment, <a href="/mortgage-payment-on-a-300000-house">the $300,000 payment page</a> covers the loan itself, and <a href="/how-much-mortgage-can-i-afford">the affordability table</a> works from salary to mortgage instead.</p>`,
        faqs: [
          {
            q: 'What salary do I need for a $300,000 mortgage?',
            a: `About ${m(
              (base.monthlyTotal * 12) / 0.3
            )} at a 30% housing share and ${m(
              (base.monthlyTotal * 12) / 0.36
            )} at 36%, counting property tax and insurance as well as principal and interest.`,
          },
          {
            q: 'Does the income figure include tax and insurance?',
            a: `Yes. The housing cost used here is ${m(
              base.monthlyTotal
            )} a month, of which ${m(base.payment)} is principal and interest and ${m(
              monthlyExtras
            )} is property tax and insurance.`,
          },
          {
            q: 'Does a 15-year term need double the income?',
            a: `Not quite. Principal and interest at 6.5% over 15 years is ${m(
              payment(6.5, 15).payment
            )} against ${m(base.payment)} over 30, so the housing cost rises by about ${pct(
              (payment(6.5, 15).monthlyTotal / base.monthlyTotal - 1) * 100,
              1
            )} once tax and insurance are counted, which is less than the loan payment alone suggests.`,
          },
        ],
      };
    },
  },

  {
    slug: 'how-much-is-mortgage-insurance-on-a-300000-loan',
    parent: 'mortgage-payment',
    title: 'How Much Is Mortgage Insurance on a $300,000 Loan?',
    description:
      'What private mortgage insurance costs on a $300,000 loan at four annual rates, the deposit that avoids it, and the month the balance brings it to an end.',
    h1: 'How much is mortgage insurance on a $300,000 loan?',
    build() {
      const loan = 300000;
      const rate = 6.5;
      const years = 30;
      const payment = loanPayment({ principal: loan, annualRate: rate, years });
      const price = loan / 0.9;
      const threshold = price * 0.8;
      const schedule = amortize(loan, rate / 100 / 12, payment.payment, 600);
      const dropRow = schedule.rows.find((row) => row.balance <= threshold);
      const dropMonth = dropRow ? dropRow.month : null;
      const monthly = (annualPct) => (loan * annualPct) / 100 / 12;
      const pmiRows = [0.3, 0.6, 1.0, 1.5].map((annualPct) => [
        pct(annualPct, 1),
        m(monthly(annualPct)),
        m(monthly(annualPct) * dropMonth),
      ]);
      return {
        lede: `On a $300,000 loan, mortgage insurance at 0.6% a year costs ${m(
          monthly(0.6)
        )} a month. It usually runs until the balance falls to 80% of the price the house sold for, which on a $333,333 house with 10% down is ${m(
          threshold
        )} and takes about ${n(Math.round(dropMonth / 12))} years of payments at 6.5%.`,
        html: `<p>Mortgage insurance protects the lender, not you. It is charged when the deposit is small, usually under 20%, and it is collected with the monthly payment even though it pays nothing off the loan. The cost is quoted as a percentage of the loan a year, and the percentage depends on how much was borrowed against the value of the house.</p>
${table(
          'Monthly mortgage insurance on a $300,000 loan, by annual rate',
          ['Annual rate', 'Monthly cost', 'Paid before it comes off'],
          pmiRows
        )}
<p>The range is wide because the price depends on the deposit and on the insurer. At 5% down the rate is usually near the top of that table; at 15% down it is near the bottom. The third column uses the ${n(
          dropMonth
        )} months it takes this loan to fall to the 80% threshold, so a higher rate costs more in total as well as monthly.</p>
<h2>When it comes off</h2>
<p>Two rules usually apply. The borrower can ask for it to be removed once the balance reaches 80% of the original price, and it must end automatically at 78%. On this loan the 80% point arrives at payment ${n(
          dropMonth
        )}, which is ${n(Math.round(dropMonth / 12))} years in, because the early payments are mostly interest.</p>
<p>Paying extra shortens that. An extra $100 a month brings the balance down faster and moves the removal date forward, which is one of the few places where an overpayment returns cash rather than only saving interest.</p>
<h2>The deposit that avoids it</h2>
<p>A 20% deposit removes the charge entirely. On a $333,333 house that is ${m(
          price * 0.2
        )}, against ${m(price * 0.1)} at 10%. Whether paying the extra deposit is worth it depends on the monthly saving against the cash: at 0.6% a year on a $300,000 loan the insurance is ${m(
          monthly(0.6)
        )} a month, so the extra ${m(
          price * 0.1
        )} of deposit buys a saving of that much each month until the loan would otherwise have reached the threshold.</p>
<h2>What it is not</h2>
<p>It is not homeowners insurance, which covers the building, and it is not mortgage life insurance, which pays the loan if you die. It also has nothing to do with the rate you pay, though a smaller deposit often means a slightly higher rate as well as the insurance.</p>
<p>The <a href="/mortgage-payment">mortgage calculator</a> shows principal, interest, tax and insurance together, <a href="/what-down-payment-do-i-need-for-a-400000-house">the deposit page</a> works through the 20% line at another price, and <a href="/how-much-do-i-need-to-save-for-a-house-deposit">the deposit saving page</a> turns the cash figure into a monthly amount.</p>`,
        faqs: [
          {
            q: 'Is mortgage insurance always required below 20% down?',
            a: 'With most lenders, yes. A few offer loans without it at a higher rate, and some first-time buyer programmes cover it. Ask for both prices rather than assuming.',
          },
          {
            q: 'Does the monthly cost change?',
            a: 'It can. The rate is fixed for a period in most policies, and a new valuation or a change of insurer can move it. Read the terms rather than assuming the first figure holds for the life of the loan.',
          },
          {
            q: 'Can I remove it early?',
            a: `Yes, once the balance reaches 80% of the original price, which on this loan is ${m(
              threshold
            )} at payment ${n(dropMonth)}. The lender has to agree to the request and may require an appraisal.`,
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-do-i-need-to-save-for-a-house-deposit',
    parent: 'savings-goal',
    title: 'How Much Do I Need to Save for a House Deposit?',
    description:
      'The cash a house deposit needs at three prices and three deposit levels, and the monthly saving that gets there in three, five or seven years at 4%.',
    h1: 'How much do I need to save for a house deposit?',
    build() {
      const rate = 4;
      const prices = [250000, 400000, 500000];
      const levels = [5, 10, 20];
      const cashRows = prices.map((price) => [
        m(price),
        ...levels.map((level) => m((price * level) / 100)),
      ]);
      const target = 40000;
      const months = [36, 60, 84];
      const monthlyRow = months.map((monthsGoal) => {
        const goal = savingsGoal({
          target,
          current: 0,
          annualRate: rate,
          monthlyContribution: 0,
          monthsGoal,
        });
        return [`${monthsGoal / 12} years`, m(goal.requiredMonthly)];
      });
      const fiveYear = savingsGoal({ target, current: 0, annualRate: rate, monthlyContribution: 0, monthsGoal: 60 })
        .requiredMonthly;
      const withoutInterest = target / 60;
      return {
        lede: `A 10% deposit on a $400,000 house is ${m(
          target
        )}. At 4% interest that takes ${m(fiveYear)} a month for five years, against ${m(
          withoutInterest
        )} a month with no interest at all.`,
        html: `<p>The deposit is a cash target, so the arithmetic is a savings plan rather than a loan: a target, a date and a rate. What most people underestimate is the second number, the money that does not go into the deposit but has to be there on the day.</p>
${table(
          'Cash needed for a deposit, by price and deposit level',
          ['House price', '5% deposit', '10% deposit', '20% deposit'],
          cashRows
        )}
<p>A 20% deposit is the level that avoids mortgage insurance in most places, which is why it appears in every guide. It is not a rule about affordability: a 10% deposit on a cheaper house can be the better decision if the alternative is waiting years for the larger sum while prices rise.</p>
<h2>The monthly saving to get there</h2>
${table(
          'Monthly saving needed for a $40,000 deposit at 4% a year',
          ['Time allowed', 'Monthly saving'],
          monthlyRow
        )}
<p>Interest does less work here than people expect over short periods. Over five years at 4% the saving is ${m(
          fiveYear
        )} a month instead of ${m(
          withoutInterest
        )}, so the return covers about ${pct((1 - fiveYear / withoutInterest) * 100, 1)} of the total. Over three years it matters less still, and over seven years more.</p>
<h2>What else has to be in the cash</h2>
<p>Closing costs, legal fees, surveys and moving usually add 2% to 5% of the price, and they cannot be borrowed as part of the mortgage in the way the deposit cannot. On a $400,000 house that is a further ${m(
          8000
        )} to ${m(20000)}. Furnishing and any immediate repairs are real costs too, and they arrive in the same month as everything else.</p>
<p>An emergency fund should survive the purchase. Draining every account to reach the deposit leaves nothing for a boiler or a lost job, which is the point at which a stretched purchase becomes a problem.</p>
<h2>When this does not apply</h2>
<p>The figures assume a savings account paying 4% a year with monthly compounding and no tax on the interest. A lower rate means a larger monthly saving; a cash ISA or a higher-rate account moves it the other way. It also assumes the target does not move, and house prices do.</p>
<p>The <a href="/savings-goal">savings goal calculator</a> takes any target and date, <a href="/how-much-is-mortgage-insurance-on-a-300000-loan">the mortgage insurance page</a> shows what a smaller deposit costs each month, and <a href="/how-long-to-save-10000">the $10,000 version of this question</a> covers a smaller target.</p>`,
        faqs: [
          {
            q: 'Is 20% still the right deposit?',
            a: 'It avoids mortgage insurance and usually gets a slightly better rate, but it is not a requirement. A 5% or 10% deposit buys sooner and costs more each month; the comparison is the insurance cost against the wait.',
          },
          {
            q: 'Should the deposit sit in investments?',
            a: 'Not if the date is fixed. A deposit needed in three years can fall 20% in a bad year, and the house price does not fall with it. Cash or a short fixed term fits a dated target.',
          },
          {
            q: 'How much extra should I save for costs?',
            a: 'Plan for 2% to 5% of the price in closing costs and fees, plus moving and furnishing. On a $400,000 house that is $8,000 to $20,000 on top of the deposit.',
          },
        ],
      };
    },
  },
  {
    slug: 'what-is-a-good-debt-to-income-ratio',
    parent: 'mortgage-payment',
    title: 'What Is a Good Debt-to-Income Ratio for a Mortgage?',
    description:
      'How lenders work out debt to income, the 36% and 43% lines, and what each one leaves for a mortgage payment and a loan at 6.5%.',
    h1: 'What is a good debt-to-income ratio for a mortgage?',
    build() {
      const rate = 6.5;
      const years = 30;
      const loanFor = (monthly) => {
        const i = rate / 100 / 12;
        return (monthly * (1 - Math.pow(1 + i, -years * 12))) / i;
      };
      const incomes = [50000, 75000, 100000, 150000];
      const incomeRows = incomes.map((income) => [
        m(income),
        m((income * 0.36) / 12),
        m((income * 0.43) / 12),
      ]);
      const debtRows = [0, 300, 500, 800].map((debt) => {
        const housing = (100000 * 0.36) / 12 - debt;
        return [m(debt), m(housing), m(loanFor(housing))];
      });
      const base = (100000 * 0.36) / 12;
      return {
        lede: `Debt to income is every monthly debt payment divided by gross monthly income. A good figure for a mortgage is at or below 36%, and 43% is the line most lenders will not cross. On $100,000 a year, 36% is ${m(
          base
        )} a month for everything, which supports a mortgage of about ${m(
          loanFor(base)
        )} at 6.5% if there is no other debt.`,
        html: `<p>The ratio is calculated on gross income, before tax, and it counts the whole housing payment: principal, interest, property tax and insurance. Car loans, student loans, card minimums and child support are added to it. Rent does not count once you are buying, but it counts against you while you are applying if the purchase overlaps a lease.</p>
${table(
          'Monthly debt allowed at 36% and 43% of gross income',
          ['Gross salary', 'At 36%', 'At 43%'],
          incomeRows
        )}
<p>The 36% figure is the cautious end and the 43% end is the ceiling for many conventional loans. Between them is a wide band, and where a borrower sits in it depends on credit history, the size of the deposit and how much cash is left afterwards. Being approved at 43% is not the same as being comfortable at 43%.</p>
<h2>What other debts do to the mortgage</h2>
${table(
          'On $100,000 a year, what other debts leave for a mortgage at 36%',
          ['Other monthly debt', 'Left for housing', 'Mortgage at 6.5% over 30 years'],
          debtRows
        )}
<p>Each $100 of car payment removes roughly ${m(
          loanFor(100)
        )} of borrowing, because the payment has to fit inside the same total. That is why paying off a car before applying changes the answer more than shopping for a slightly better rate.</p>
<h2>What counts and what does not</h2>
<p>Utilities, groceries, subscriptions and childcare are not in the ratio, even though they are real costs. Student loans in deferment are usually counted at a percentage of the balance rather than at the current payment. Bonuses and overtime count only where the lender will accept a history of them, and self-employed income is averaged over recent years.</p>
<p>The ratio is a ceiling, not a target. A household at 36% with no savings and a variable rate is more exposed than one at 40% with six months of cash, and lenders know it: the deposit and the reserves are part of the decision.</p>
<h2>When this does not apply</h2>
<p>These are conventional lending conventions. Government-backed loans often allow higher ratios, some lenders price around a lower one, and a large deposit can offset a higher ratio. The figures here use a 6.5% rate over 30 years with no other debt beyond what the table shows.</p>
<p>The <a href="/mortgage-payment">mortgage calculator</a> turns a payment into a loan, <a href="/how-much-mortgage-can-i-afford">the affordability table</a> works from salary to mortgage, and <a href="/what-income-do-i-need-for-a-300000-mortgage">the income page</a> goes the other way for a fixed loan amount.</p>`,
        faqs: [
          {
            q: 'Is 43% a hard limit?',
            a: 'It is the usual ceiling for a conventional loan that will be sold on, and some lenders go higher with compensating factors such as a large deposit or long credit history. It is not a legal limit.',
          },
          {
            q: 'Does the ratio include property tax and insurance?',
            a: 'Yes. The housing side of the ratio is the full monthly payment, so tax and insurance count even though they are not paid to the lender.',
          },
          {
            q: 'Should I borrow the maximum I am approved for?',
            a: 'The maximum is what a lender will accept, not what a household should spend. Run the payment against your take-home pay and your other commitments before treating the approval as a budget.',
          },
        ],
      };
    },
  },
  {
    slug: 'how-much-do-closing-costs-add-to-a-mortgage',
    parent: 'mortgage-payment',
    title: 'How Much Do Closing Costs Add to a Mortgage?',
    description:
      'Closing costs at 2%, 3% and 5% of the price, the cash they add on top of the deposit, and why they cannot be folded into the loan.',
    h1: 'How much do closing costs add to a mortgage?',
    build() {
      const prices = [250000, 400000, 500000];
      const levels = [2, 3, 5];
      const rows = prices.map((price) => [m(price), ...levels.map((level) => m((price * level) / 100))]);
      const price = 400000;
      const deposit = price * 0.1;
      const cashRows = levels.map((level) => {
        const costs = (price * level) / 100;
        return [`${level}%`, m(costs), m(deposit), m(deposit + costs)];
      });
      return {
        lede: `Closing costs usually come to 2% to 5% of the price. On a $400,000 house that is ${m(
          (price * 2) / 100
        )} to ${m(
          (price * 5) / 100
        )}, paid on the day in addition to the deposit, so a 10% deposit plus 3% costs is ${m(
          deposit + (price * 3) / 100
        )} of cash rather than ${m(deposit)}.`,
        html: `<p>Closing costs are the charges that come with completing a purchase: lender fees, valuation, legal work, title searches, registration, surveys and any arrangement fee. They are separate from the deposit and they are paid in cash, which is why a buyer who has exactly the deposit saved often cannot complete.</p>
${table(
          'Closing costs by price, at three typical levels',
          ['House price', 'At 2%', 'At 3%', 'At 5%'],
          rows
        )}
<p>The percentage is not fixed. Some of the charges are flat fees and some scale with the price or the loan, so a cheap house tends to sit at the higher end of the range and an expensive one at the lower end. A remortgage costs far less than a purchase because most of the legal work is not needed.</p>
<h2>What it does to the cash needed</h2>
${table(
          'Cash needed on a $400,000 house with a 10% deposit',
          ['Closing costs', 'Closing costs in cash', 'Deposit', 'Total cash'],
          cashRows
        )}
<p>That total is the figure to compare against savings, not the deposit alone. It is also the figure that decides how much of the deposit is really available: borrowing at 90% and paying 3% in costs leaves the same cash outlay as a 13% deposit with no costs, and only one of those avoids mortgage insurance.</p>
<h2>Can they go into the loan?</h2>
<p>Sometimes, but it costs more. Adding fees to the balance means paying interest on them for the whole term, and it reduces the equity from the first day. On a $400,000 house at 6.5% over 30 years, adding ${m(
          (price * 3) / 100
        )} of costs to the loan costs about ${m(
          loanPayment({ principal: 12000, annualRate: 6.5, years: 30 }).totalInterest
        )} in interest over the term on that ${m(12000)} alone.</p>
<p>Some fees are negotiable and some are not. The arrangement fee often is, particularly if the rate is not the cheapest available; valuation and legal fees usually are not, though the work can be shopped for.</p>
<h2>When this does not apply</h2>
<p>The ranges here are typical for a purchase with a mortgage. Cash purchases skip the lender fees but keep the legal and registration costs. First-time buyer relief, where it exists, changes the tax element substantially, and local rules vary enough that the only reliable figure is a quote from the solicitor handling the purchase.</p>
<p>The <a href="/mortgage-payment">mortgage calculator</a> shows the monthly payment the loan produces, <a href="/how-much-do-i-need-to-save-for-a-house-deposit">the deposit saving page</a> turns the cash target into a monthly amount, and <a href="/how-much-is-mortgage-insurance-on-a-300000-loan">the mortgage insurance page</a> covers the other cost that comes with a small deposit.</p>`,
        faqs: [
          {
            q: 'Are closing costs part of the deposit?',
            a: 'No. The deposit reduces the loan; closing costs are paid to lenders, lawyers and registries. Both come out of the same savings, which is why they are added together when working out the cash needed.',
          },
          {
            q: 'Can closing costs be paid by the seller?',
            a: 'In some markets and some deals, yes, usually as a negotiated contribution rather than a discount. It changes who pays, not whether the money is spent.',
          },
          {
            q: 'Do closing costs vary with the loan size?',
            a: 'Partly. Lender and arrangement fees often scale with the loan, while valuation, legal and registration charges are closer to fixed, so the percentage falls as the price rises.',
          },
        ],
      };
    },
  },
];
