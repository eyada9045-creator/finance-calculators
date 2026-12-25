/* Depth layer, part 1: the loan and mortgage pages.

   Each entry adds four things to the page it belongs to:
   reading    how to read the result, in the page's own numbers
   ladder     the same sum across the input people actually vary, computed here
   examples   further worked examples on different numbers
   useCases   the situations the tool is for

   Anything that quotes a figure is a function of the calculator's own output,
   so no number in this file can drift from the code that produces it. */

import { fmtMoney, fmtMoneyWhole, fmtNumber, fmtPct, monthsText } from '../assets/format.js';

export const depthLoans = {
  'loan-payment': {
    reading: [
      (v, d) =>
        `The large figure is the monthly payment: ${fmtMoney(
          d.payment
        )} on the numbers above. Treat it as a fixed obligation for the whole term. It changes only if the rate is variable, if the term is renegotiated, or if you overpay.`,
      (v, d) =>
        `The other two figures decide whether the loan is worth taking. Total interest is what the borrowing costs: ${fmtMoney(
          d.totalInterest
        )} here, which is ${fmtPct(
          (d.totalInterest / v.principal) * 100,
          1
        )} of the amount borrowed. Total repaid is the payment multiplied by the number of payments, ${fmtMoney(
          d.totalPaid
        )}. A payment that fits a budget can still carry a total that does not.`,
      'Read the payment as an affordability test and the total as a price test, and answer them separately. If the payment passes and the price fails, the term is usually the thing to change: a shorter term raises the payment and lowers the price, which is the trade the ladder below prices for you.',
    ],
    ladder: {
      h: 'The same loan at different terms',
      axis: 'Term',
      param: 'years',
      values: [2, 3, 4, 5, 6, 7],
      label: (value) => `${value} years`,
      caption: 'Monthly payment, total interest and total repaid on $20,000 at 6.5%, by term',
      columns: [
        { key: 'payment', label: 'Monthly payment' },
        { key: 'totalInterest', label: 'Total interest' },
        { key: 'totalPaid', label: 'Total repaid' },
      ],
      note: 'Read across one row to see what a term costs, and down a column to see how fast the cost of that term grows. The payment falls by a smaller amount each time the term is extended, while the interest keeps climbing. That gap is the reason the shortest term you can afford is usually the cheapest loan you can get.',
    },
    examples: [
      {
        label: 'A 0% promotion, $5,000 over 24 months',
        inputs: { principal: 5000, annualRate: 0, years: 2 },
        text: (v, d) =>
          `With no interest the formula collapses to the amount divided by the number of payments, so the payment is ${fmtMoney(
            d.payment
          )} and the total repaid is exactly ${fmtMoney(
            d.totalPaid
          )}. A 0% offer is only free if it is repaid inside the promotional window; the same balance at a card rate afterwards is the expensive part.`,
      },
      {
        label: 'A $12,000 personal loan at 9.5% over three years',
        inputs: { principal: 12000, annualRate: 9.5, years: 3 },
        text: (v, d) =>
          `A higher rate on a smaller balance: ${fmtMoney(d.payment)} a month for ${fmtNumber(
            d.months
          )} months, with ${fmtMoney(
            d.totalInterest
          )} of interest. Personal loans are often priced in this range because they are unsecured, which means the lender has no asset to recover if you stop paying.`,
      },
      {
        label: 'A $35,000 loan at 7.25% over ten years',
        inputs: { principal: 35000, annualRate: 7.25, years: 10 },
        text: (v, d) =>
          `Stretching to ten years brings the payment down to ${fmtMoney(
            d.payment
          )}, and the interest up to ${fmtMoney(
            d.totalInterest
          )}, which is ${fmtPct(
            (d.totalInterest / v.principal) * 100,
            1
          )} of what you borrowed. Long terms are where the interest line stops being a detail.`,
      },
    ],
    useCases: [
      {
        h: 'Checking a quote before you sign',
        p: 'A lender or a dealer quotes a payment and a rate. Enter both here, with the term, and see whether the payment they quoted matches the arithmetic. When it does not, the difference is either a fee folded into the loan, a longer term than you were told, or a payment date that is not quite monthly.',
      },
      {
        h: 'Deciding how long to borrow for',
        p: 'The term is the one input you usually control. Run the shortest term you can afford, then the next one up, and compare the total interest rather than the payment. If the difference in payment is small and the difference in interest is large, the longer term is the expensive way to buy a little breathing room.',
      },
      {
        h: 'Testing an overpayment before you commit to it',
        p: 'Add the planned extra to the payment here to see whether the new figure is comfortable, then open the <a href="/early-loan-payoff">early payoff calculator</a> to see what that extra amount actually saves in months and interest.',
      },
    ],
  },

  'mortgage-payment': {
    reading: [
      (v, d) =>
        `The headline figure is the total monthly payment: ${fmtMoney(
          d.monthlyTotal
        )}, made up of ${fmtMoney(d.monthlyPrincipalAndInterest)} of principal and interest, ${fmtMoney(
          d.monthlyTax
        )} of property tax and ${fmtMoney(
          d.monthlyInsurance
        )} of insurance. Only the first part pays off the house.`,
      (v, d) =>
        `Total interest of ${fmtMoney(
          d.totalInterest
        )} is the cost of the loan over the full term, and it is the number to compare between offers. It is not the cost of owning the home: maintenance, closing costs and any mortgage insurance sit outside it.`,
      'A mortgage payment is quoted as if it never changes. The principal and interest part does not change on a fixed rate, but the escrow part can move every year as the tax assessment and the insurance premium are reset. Budget for the total to rise, and check the escrow statement when it does.',
    ],
    ladder: {
      h: 'Fifteen years against thirty, and the steps between',
      axis: 'Term',
      param: 'years',
      values: [10, 15, 20, 25, 30],
      label: (value) => `${value} years`,
      caption: 'Payment and total interest on $300,000 at 6.5%, by term',
      columns: [
        { key: 'monthlyPrincipalAndInterest', label: 'Principal and interest' },
        { key: 'monthlyTotal', label: 'With tax and insurance' },
        { key: 'totalInterest', label: 'Total interest' },
      ],
      note: 'The shortest term has the highest payment and the lowest total interest, and the gap between the two ends of this table is the largest number on the page. Note that the last column grows faster than the first one shrinks: going from thirty years to fifteen saves more interest than the extra payment costs, which is why the shorter term wins on arithmetic whenever the payment is affordable.',
    },
    examples: [
      {
        label: 'A $200,000 mortgage at 6.5% over 30 years, no escrow',
        inputs: { principal: 200000, annualRate: 6.5, years: 30, annualTax: 0, annualInsurance: 0 },
        text: (v, d) =>
          `With no tax or insurance entered, the payment is the principal and interest alone: ${fmtMoney(
            d.monthlyPrincipalAndInterest
          )} a month, and ${fmtMoney(
            d.totalInterest
          )} of interest over the term. This is the figure to use when you are comparing two lenders and both quotes leave escrow out.`,
      },
      {
        label: 'A $450,000 mortgage at 6.5% over 30 years with $5,400 tax and $1,800 insurance',
        inputs: { principal: 450000, annualRate: 6.5, years: 30, annualTax: 5400, annualInsurance: 1800 },
        text: (v, d) =>
          `A larger loan in a higher-tax area: ${fmtMoney(d.monthlyPrincipalAndInterest)} of principal and interest, plus ${fmtMoney(
            d.monthlyTax
          )} of tax and ${fmtMoney(
            d.monthlyInsurance
          )} of insurance, for ${fmtMoney(
            d.monthlyTotal
          )} a month. Escrow is ${fmtPct(
            ((d.monthlyTax + d.monthlyInsurance) / d.monthlyTotal) * 100,
            1
          )} of that total, and none of it reduces the balance.`,
      },
    ],
    useCases: [
      {
        h: 'Working out what a listing actually costs',
        p: 'The asking price is not the payment. Put the loan amount after your deposit, the rate you have been quoted, the term, and the tax figure from the listing. The payment that comes back is the one to hold against your budget, not the one in the estate agent window.',
      },
      {
        h: 'Comparing a 15-year offer with a 30-year offer',
        p: 'Run both and compare the two rows of the ladder rather than the two payments. The shorter term costs more each month and less in total, and the difference in total interest is the price of the lower payment. Whether that is worth paying depends on whether the higher payment survives a bad year.',
      },
      {
        h: 'Stress-testing a payment before you commit',
        p: 'Run the same loan at one and two points above the quoted rate. A fixed payment never moves, but the exercise shows how much room a variable offer would need, and it tells you whether the payment you are about to sign is comfortable or merely possible.',
      },
    ],
  },

  'amortization-schedule': {
    reading: [
      (v, d) =>
        `The table under the calculator is the loan, payment by payment. Each row shows what you paid, how much of it was interest, how much reduced the balance, and what was left afterwards. The payment is the same in every row, which is what makes the split easy to misread.`,
      (v, d) =>
        `On this loan the first payment is mostly interest and the last is almost all principal. Over the ${fmtNumber(
          d.months
        )} payments you pay ${fmtMoney(
          d.totalInterest
        )} of interest on ${fmtMoney(
          v.principal
        )} borrowed. The interest is front-loaded because it is charged on a balance that starts at its largest.`,
      'Read the balance column, not the payment column, when you are planning an exit. The balance at the year you expect to sell or refinance is the number that decides whether the plan works, and it is always higher than the total of the payments you have made suggests.',
    ],
    ladder: {
      h: 'The same rate and term, at five loan sizes',
      axis: 'Amount borrowed',
      param: 'principal',
      values: [100000, 150000, 200000, 250000, 300000],
      label: (value) => fmtMoneyWhole(value),
      caption: 'Payment and total interest on a 15-year loan at 6.5%, by amount',
      columns: [
        { key: 'payment', label: 'Monthly payment' },
        { key: 'totalInterest', label: 'Total interest' },
        { key: 'totalPaid', label: 'Total repaid' },
      ],
      note: 'Interest scales with the amount borrowed, so the totals in the last two columns move in proportion to the first. That is why a schedule is worth reading for the balance, and a comparison worth running for the rate: doubling the loan doubles the cost, while a point on the rate changes the cost by a percentage that depends on the term.',
    },
    examples: [
      {
        label: 'A $25,000 car loan over five years',
        inputs: { principal: 25000, annualRate: 7.5, years: 5 },
        text: (v, d) =>
          `Short schedules are where the front-loading is easiest to see. ${fmtMoney(
            d.payment
          )} a month for ${fmtNumber(d.months)} months, ${fmtMoney(
            d.totalInterest
          )} of interest, and the balance is more than half repaid only in the second half of the term.`,
      },
      {
        label: 'A $350,000 mortgage over 30 years',
        inputs: { principal: 350000, annualRate: 6.5, years: 30 },
        text: (v, d) =>
          `Long schedules are where the front-loading costs the most. ${fmtMoney(
            d.payment
          )} a month for ${fmtNumber(d.months)} months, with ${fmtMoney(
            d.totalInterest
          )} of interest over the term. The first year of payments reduces the balance by a small fraction of the amount borrowed, which is the reason early overpayments are worth more than late ones.`,
      },
    ],
    useCases: [
      {
        h: 'Seeing how little of the first years goes to principal',
        p: 'If you have ever looked at a statement after two years and found the balance barely moved, the schedule explains it. The interest is charged first and the remainder is what reduces the debt, so progress is slow at the start and accelerates towards the end.',
      },
      {
        h: 'Planning a sale or a refinance',
        p: 'The balance at the month you expect to leave the loan is what you will have to clear. Read that row before you decide the loan is affordable, because a payment that fits a ten-year plan can leave you with a balance you cannot cover at year five.',
      },
      {
        h: 'Checking a lender schedule against the arithmetic',
        p: 'Print the first three rows and the last three from the calculator and compare them with the lender schedule. A difference in the first row usually means a fee was added to the balance or the first payment period was not a full month. A difference in the last row is usually rounding.',
      },
    ],
  },

  'car-loan-calculator': {
    reading: [
      (v, d) =>
        `The payment on the numbers above is ${fmtMoney(
          d.payment
        )} a month, and the interest over the term is ${fmtMoney(
          d.totalInterest
        )}. On a car the interest is only part of the cost: depreciation, insurance, fuel and maintenance usually add more per month than the interest does.`,
      (v, d) =>
        `A car loan is usually quoted on the price after your deposit and any trade-in, so make sure the amount you enter here is what is actually being financed. Fees added to the loan, such as documentation or gap insurance, belong in the amount, because you pay interest on them too.`,
      'The number that decides whether the loan is sensible is the length of the term against the life of the car. A 72-month loan on a used car can still be running when the car needs replacing, which leaves the balance owing on a vehicle that is worth less than the loan.',
    ],
    ladder: {
      h: 'The same car loan at different terms',
      axis: 'Term',
      param: 'years',
      values: [3, 4, 5, 6, 7],
      label: (value) => `${value} years`,
      caption: 'Payment and total interest on $25,000 at 7.5%, by term',
      columns: [
        { key: 'payment', label: 'Monthly payment' },
        { key: 'totalInterest', label: 'Total interest' },
        { key: 'totalPaid', label: 'Total repaid' },
      ],
      note: 'Car loans are where the longer term is most tempting and least valuable. The payment falls quickly between three and five years, then slowly, while the interest keeps rising and the car keeps losing value. The last two rows are the ones to look at if a dealer is steering you towards a long term.',
    },
    examples: [
      {
        label: 'A $15,000 used car at 9.5% over 4 years',
        inputs: { principal: 15000, annualRate: 9.5, years: 4 },
        text: (v, d) =>
          `Used-car rates are higher because the collateral is worth less and falls faster. ${fmtMoney(
            d.payment
          )} a month for ${fmtNumber(d.months)} months, with ${fmtMoney(
            d.totalInterest
          )} of interest. On a car that will be eight years old at the end of the term, the interest is a real cost against a depreciating asset.`,
      },
      {
        label: 'A $32,000 new car at 6.9% over 6 years',
        inputs: { principal: 32000, annualRate: 6.9, years: 6 },
        text: (v, d) =>
          `The long-term new-car loan: ${fmtMoney(d.payment)} a month and ${fmtMoney(
            d.totalInterest
          )} of interest over ${fmtNumber(
            d.months
          )} months. The payment looks manageable, and the balance will still be substantial when the warranty ends.`,
      },
    ],
    useCases: [
      {
        h: 'Working out a payment from a sticker price',
        p: 'Take the price, subtract the deposit and the trade-in value, and enter the rest as the amount financed. Add any fees that are going into the loan. The payment that comes back is the one to compare with the dealer quote, and a mismatch of more than a few dollars means something is in the loan that you were not shown.',
      },
      {
        h: 'Deciding between a cheaper car and a shorter term',
        p: 'Two ways to lower the cost: borrow less or borrow for less time. Run both and compare total interest. On a car the shorter term is usually the better trade, because the vehicle is losing value throughout and a long loan keeps you owing more than it is worth for longer.',
      },
      {
        h: 'Checking what a trade-in is really worth',
        p: 'If the dealer offers to roll the remaining balance of your current car into the new loan, enter that combined amount here. The payment will show what the negative equity costs, which is often more than the discount being offered on the new car.',
      },
    ],
  },

  'boat-loan-calculator': {
    reading: [
      (v, d) =>
        `Boats are financed like vehicles but for longer, and the rate reflects it: ${fmtMoney(
          d.payment
        )} a month on the numbers above, with ${fmtMoney(
          d.totalInterest
        )} of interest over the term.`,
      (v, d) =>
        `The cost of owning a boat is not the payment. Berthing, insurance, maintenance and fuel are recurring costs that a loan calculator does not see, and on a financed boat they often come to more per month than the loan itself. Enter the loan here, then budget those separately before deciding the payment is affordable.`,
      'A boat is also a slower-moving asset than a car. Loans of ten to fifteen years are common because the amounts are large, which means the interest over the term is a substantial share of the purchase price. The ladder shows how much the term alone adds.',
    ],
    ladder: {
      h: 'The same boat loan at different terms',
      axis: 'Term',
      param: 'years',
      values: [5, 7, 10, 12, 15],
      label: (value) => `${value} years`,
      caption: 'Payment and total interest on $40,000 at 8.5%, by term',
      columns: [
        { key: 'payment', label: 'Monthly payment' },
        { key: 'totalInterest', label: 'Total interest' },
        { key: 'totalPaid', label: 'Total repaid' },
      ],
      note: 'A fifteen-year boat loan is common and expensive: the interest can approach half the amount borrowed. If the boat is likely to be sold before the loan ends, compare the balance at the expected sale date with the resale value, because that gap is the money you would need to clear the loan.',
    },
    examples: [
      {
        label: 'A $18,000 used boat at 9.5% over 7 years',
        inputs: { principal: 18000, annualRate: 9.5, years: 7 },
        text: (v, d) =>
          `A smaller used boat: ${fmtMoney(d.payment)} a month and ${fmtMoney(
            d.totalInterest
          )} of interest over ${fmtNumber(
            d.months
          )} months. Older boats often attract a higher rate because the lender has less confidence in the resale value.`,
      },
      {
        label: 'A $120,000 boat at 8% over 15 years',
        inputs: { principal: 120000, annualRate: 8, years: 15 },
        text: (v, d) =>
          `At this size the loan behaves like a small mortgage: ${fmtMoney(
            d.payment
          )} a month for ${fmtNumber(d.months)} months, and ${fmtMoney(
            d.totalInterest
          )} of interest, which is ${fmtPct(
            (d.totalInterest / v.principal) * 100,
            1
          )} of the amount borrowed.`,
      },
    ],
    useCases: [
      {
        h: 'Pricing a boat before a sea trial',
        p: 'Enter the amount after the deposit to see the payment and the total interest. Boats are often sold with a trailer, electronics and a berth contract that are not in the asking price, so work out the financed amount first and the payment second.',
      },
      {
        h: 'Comparing a new boat with a used one',
        p: 'A used boat has a shorter realistic loan term and a higher rate, but a smaller amount. Run both and compare total interest rather than payment, because the used boat is usually cheaper overall even at the higher rate.',
      },
      {
        h: 'Checking a broker finance quote',
        p: 'Brokers quote a payment on an assumed rate and term. Enter the same amount and term here to see what the rate has to be for that payment to be true, then ask which rate was used. A payment that looks low is usually a long term.',
      },
    ],
  },

  'rv-loan-calculator': {
    reading: [
      (v, d) =>
        `An RV loan runs longer than a car loan, often fifteen or twenty years, and the payment on the numbers above is ${fmtMoney(
          d.payment
        )} a month with ${fmtMoney(
          d.totalInterest
        )} of interest over the term.`,
      (v, d) =>
        `Interest is deductible on a financed RV only in narrow circumstances, and for most buyers it is simply a cost. Read the total interest as part of the purchase price: on a fifteen-year loan it is often a third or more of what the vehicle costs.`,
      'Motorhomes depreciate quickly in the first years and slowly afterwards, while the loan balance falls on a fixed schedule. That combination means the balance can exceed the resale value for several years, which matters if you plan to sell or trade up.',
    ],
    ladder: {
      h: 'The same RV loan at different terms',
      axis: 'Term',
      param: 'years',
      values: [8, 10, 12, 15, 20],
      label: (value) => `${value} years`,
      caption: 'Payment and total interest on $90,000 at 8.5%, by term',
      columns: [
        { key: 'payment', label: 'Monthly payment' },
        { key: 'totalInterest', label: 'Total interest' },
        { key: 'totalPaid', label: 'Total repaid' },
      ],
      note: 'Twenty-year RV loans exist and they are expensive. The payment in the last row is barely lower than the one above it, while the interest is thousands more. That flattening is the sign that the term has stopped buying affordability and started buying interest.',
    },
    examples: [
      {
        label: 'A $45,000 travel trailer at 9% over 10 years',
        inputs: { principal: 45000, annualRate: 9, years: 10 },
        text: (v, d) =>
          `A towable rather than a motorhome: ${fmtMoney(d.payment)} a month, ${fmtMoney(
            d.totalInterest
          )} of interest over ${fmtNumber(
            d.months
          )} months. Trailers hold value differently from motorhomes, and lenders price them accordingly.`,
      },
      {
        label: 'A $150,000 motorhome at 8% over 20 years',
        inputs: { principal: 150000, annualRate: 8, years: 20 },
        text: (v, d) =>
          `The long end of the market: ${fmtMoney(d.payment)} a month for ${fmtNumber(
            d.months
          )} months, and ${fmtMoney(
            d.totalInterest
          )} of interest. Over twenty years the interest is close to the amount borrowed, which is worth knowing before the term is agreed rather than after.`,
      },
    ],
    useCases: [
      {
        h: 'Working out whether the monthly cost is the real cost',
        p: 'Storage, insurance, fuel and maintenance for a motorhome are substantial and separate from the loan. Enter the financed amount here for the payment, then add those costs on paper before deciding the vehicle fits a budget.',
      },
      {
        h: 'Comparing a long term with a shorter one',
        p: 'Dealers often present a twenty-year term because the payment looks small. Compare the total interest at ten, fifteen and twenty years. If the difference between fifteen and twenty is small in payment and large in interest, the longer term is the expensive choice.',
      },
      {
        h: 'Planning an exit',
        p: 'If the plan is to sell in five years, the balance at that point matters more than the payment. Use the <a href="/amortization-schedule">amortization schedule</a> at the same amount, rate and term to read the balance at the month you expect to sell.',
      },
    ],
  },

  'motorcycle-loan-calculator': {
    reading: [
      (v, d) =>
        `Motorcycle loans are short and often priced higher than car loans, because the amounts are smaller and the collateral is easier to damage or lose. On the numbers above the payment is ${fmtMoney(
          d.payment
        )} a month and the interest is ${fmtMoney(d.totalInterest)}.`,
      'The interest is rarely the largest cost of a motorcycle. Insurance for a new rider, gear, tyres and servicing add up quickly, and a two-year loan on a bike that is ridden daily will need tyres and a service before it is repaid.',
      'Because the amounts are small, the rate matters less than the term. A point on a $12,000 loan over four years is a few hundred dollars in total, while stretching the same loan to six years adds more than that in interest and leaves you paying for a bike that has lost much of its value.',
    ],
    ladder: {
      h: 'The same motorcycle loan at different terms',
      axis: 'Term',
      param: 'years',
      values: [2, 3, 4, 5, 6],
      label: (value) => `${value} years`,
      caption: 'Payment and total interest on $12,000 at 8%, by term',
      columns: [
        { key: 'payment', label: 'Monthly payment' },
        { key: 'totalInterest', label: 'Total interest' },
        { key: 'totalPaid', label: 'Total repaid' },
      ],
      note: 'On a small loan the differences are hundreds rather than thousands, and that is the point: the term is still the lever. A five or six-year term on a motorcycle usually outlasts the owner interest in it, and the balance has to be cleared at sale.',
    },
    examples: [
      {
        label: 'A $6,000 first bike at 10.5% over 2 years',
        inputs: { principal: 6000, annualRate: 10.5, years: 2 },
        text: (v, d) =>
          `A small loan at a higher rate: ${fmtMoney(d.payment)} a month for ${fmtNumber(
            d.months
          )} months, with ${fmtMoney(
            d.totalInterest
          )} of interest. Short terms keep the interest small even when the rate is not.`,
      },
      {
        label: 'A $20,000 touring bike at 7.5% over 5 years',
        inputs: { principal: 20000, annualRate: 7.5, years: 5 },
        text: (v, d) =>
          `A larger, more expensive machine: ${fmtMoney(d.payment)} a month and ${fmtMoney(
            d.totalInterest
          )} of interest over ${fmtNumber(
            d.months
          )} months. At this size the loan behaves like a small car loan, and the same term trade applies.`,
      },
    ],
    useCases: [
      {
        h: 'Checking a dealer finance quote',
        p: 'Dealers quote a monthly figure that often includes an accessory package or a service plan. Enter the amount you are actually financing, without the add-ons, to see the payment on the bike alone, then decide separately whether the extras are worth their own cost.',
      },
      {
        h: 'Deciding between a cheaper bike and a longer term',
        p: 'A shorter term on a cheaper bike usually costs less in total than a longer term on a more expensive one. Run both and compare the interest line, which is the figure the monthly payment hides.',
      },
      {
        h: 'Budgeting for the first year of riding',
        p: 'Use the payment as one line in a first-year budget and add insurance, gear and a service. The loan is the predictable part; the rest is what catches new riders out.',
      },
    ],
  },

  'early-loan-payoff': {
    reading: [
      (v, d) =>
        `The comparison is between two versions of the same loan: ${fmtNumber(
          d.baseMonths
        )} months at ${fmtMoney(d.basePayment)} and ${fmtNumber(
          d.monthsWithExtra
        )} months at ${fmtMoney(d.paymentWithExtra)}. The extra amount is what changes between them, and the two savings figures are what it buys.`,
      (v, d) =>
        `Months saved of ${fmtNumber(d.monthsSaved)} and interest saved of ${fmtMoney(
          d.interestSaved
        )} are not proportional to the extra payment. The first extra dollars save the most, because they remove interest from the longest remaining period; later ones save less. That is why a small overpayment started now beats a larger one started in three years.`,
      'Read the interest saved as a return on the extra money. Paying an extra amount against a loan at a fixed rate earns that rate for certain, with no market risk, which is a comparison worth making against a savings account before deciding where the money goes.',
    ],
    ladder: {
      h: 'What different extra amounts save',
      axis: 'Extra each month',
      param: 'extraMonthly',
      values: [0, 25, 50, 100, 200, 400],
      label: (value) => (value === 0 ? 'None' : fmtMoney(value)),
      caption: 'Months and interest saved on $20,000 at 6.5% over five years, by extra amount',
      columns: [
        { key: 'monthsWithExtra', label: 'Months to clear', fmt: 'number' },
        { key: 'interestWithExtra', label: 'Total interest' },
        { key: 'interestSaved', label: 'Interest saved' },
      ],
      note: 'The first row is the loan as written. Each row after it adds a fixed amount every month, and the saving grows faster than the payment does at first, then slows. Read the middle rows: they are the ones that fit an ordinary budget, and they still remove a meaningful share of the interest.',
    },
    examples: [
      {
        label: 'A mortgage with an extra $200 a month',
        inputs: { principal: 300000, annualRate: 6.5, years: 30, extraMonthly: 200 },
        text: (v, d) =>
          `On a long loan the same extra amount is worth far more: ${fmtNumber(
            d.monthsSaved
          )} months and ${fmtMoney(d.interestSaved)} of interest saved. The balance stays large for years on a mortgage, so every extra dollar removes interest for a long time.`,
      },
      {
        label: 'A car loan with an extra $50 a month',
        inputs: { principal: 20000, annualRate: 7.5, years: 5, extraMonthly: 50 },
        text: (v, d) =>
          `On a short loan the saving is real and small: ${fmtNumber(d.monthsSaved)} months and ${fmtMoney(
            d.interestSaved
          )} of interest. Whether that is worth the effort depends on what else the $50 would do, which is the comparison the <a href="/articles/pay-off-debt-or-save-first">guide on paying debt against saving</a> sets out.`,
      },
      {
        label: 'A loan where the extra is larger than the payment',
        inputs: { principal: 8000, annualRate: 12, years: 4, extraMonthly: 300 },
        text: (v, d) =>
          `A high-rate loan cleared quickly: ${fmtNumber(d.monthsWithExtra)} months instead of ${fmtNumber(
            d.baseMonths
          )}, and ${fmtMoney(
            d.interestSaved
          )} of interest avoided. On expensive debt, overpaying is the highest certain return available to most people.`,
      },
    ],
    useCases: [
      {
        h: 'Deciding whether to overpay or save',
        p: 'Compare the interest saved here with what the same money would earn in a savings account. At a loan rate above the after-tax savings rate, overpaying wins on arithmetic, and the liquidity you give up is the price of that certainty.',
      },
      {
        h: 'Setting up a biweekly payment',
        p: 'A biweekly plan works because it adds one extra monthly payment a year. Enter one twelfth of your payment as the extra amount to see the effect of the free version, which needs no plan and no fee.',
      },
      {
        h: 'Checking a lender claim',
        p: 'If a lender or a broker claims a plan will save a specific number of months, run the same numbers here. The arithmetic is not negotiable, and a claim that does not match usually assumes an extra amount larger than the one being advertised.',
      },
    ],
  },
};
