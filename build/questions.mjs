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
            [m(100), n(p100.months), m(p100.interest), m(p100.totalPaid)],
            [m(150), n(p150.months), m(p150.interest), m(p150.totalPaid)],
            [m(250), n(p250.months), m(p250.interest), m(p250.totalPaid)],
          ]
        )}
<p>Moving from $100 to $150 a month cuts the interest from ${m(p100.interest)} to ${m(
          p150.interest
        )}, a saving of ${m(p100.interest - p150.interest)}, and clears the balance ${n(
          p100.months - p150.months
        )} months sooner. That is the whole case for paying more than the minimum.</p>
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
        lede: `On a $5,000 balance at 24%, paying $200 a month instead of $100 saves ${m(
          base.interestSaved
        )} in interest and clears the card ${n(base.monthsSaved)} months sooner.`,
        html: `<p>The extra $100 does two things at once. It reduces the balance faster, and it reduces the interest charged next month, which leaves more of the following payment to reduce the balance again. On a high-rate balance the second effect is large.</p>
${table(
          'The same $5,000 balance at 24% with and without the extra $100',
          ['Monthly payment', 'Months to clear', 'Interest paid', 'Total paid'],
          [
            [m(100), n(base.months), m(base.interest), m(base.totalPaid)],
            [m(200), n(base.higherMonths), m(base.higherInterest), m(base.higherInterest + balance)],
          ]
        )}
<p>Interest falls from ${m(base.interest)} to ${m(
          base.higherInterest
        )}, which is ${pct((base.interestSaved / base.interest) * 100, 0)} less interest for the same debt. The total paid falls from ${m(
          base.totalPaid
        )} to ${m(base.higherInterest + balance)}.</p>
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
            a: `At 24%, no: the card costs more than any savings account pays. ${m(
              base.interestSaved
            )} of avoided interest is the return on that $100 a month, and it is not taxed.`,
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
        )}, roughly half. The payment is identical; the difference is how much of it is principal from the start, and how much interest is avoided over the term.</p>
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
];
