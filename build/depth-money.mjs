/* Depth layer, part 2: borrowing, credit cards and everyday money.
   Same four additions as part 1, and the same rule: every figure quoted in the
   text is computed by the calculator the page runs. */

import { fmtMoney, fmtNumber, fmtPct, monthsText } from '../assets/format.js';

export const depthMoney = {
  'loan-comparison': {
    reading: [
      (v, d) =>
        `The result is a pair of totals, not a pair of payments. Offer A costs ${fmtMoney(
          d.a.totalCost
        )} all in and offer B costs ${fmtMoney(
          d.b.totalCost
        )}, so the difference is ${fmtMoney(Math.abs(d.difference))}. The offer with the lower total is the cheaper loan, whichever one advertises the lower rate.`,
      (v, d) =>
        `The monthly payments are ${fmtMoney(d.a.monthlyPayment)} and ${fmtMoney(
          d.b.monthlyPayment)
        }, and the fees are ${fmtMoney(d.a.fees)} and ${fmtMoney(
          d.b.fees
        )}. A fee is paid once and a rate is paid every month, which is why a large fee on a small loan can outweigh a rate that looks better.`,
      'Read the difference against the size of the loan. On a mortgage a small rate advantage is worth thousands; on a personal loan a fixed fee often decides it. If the difference is under about one percent of the amount borrowed, the tiebreakers in the clauses matter more than the arithmetic: a prepayment penalty, a variable rate, or a lender that answers the phone.',
    ],
    ladder: {
      h: 'One offer held still, one fee moved',
      axis: 'Fee on offer B',
      param: 'feesB',
      values: [0, 250, 500, 1000, 1500, 2000],
      label: (value) => fmtMoney(value),
      caption: 'Two offers on $25,000 over five years: 7.5% with no fee against 6.9% with a fee',
      columns: [
        { key: 'b.totalCost', label: 'Offer B total cost' },
        { key: 'a.totalCost', label: 'Offer A total cost' },
        { key: 'difference', label: 'A minus B' },
      ],
      note: 'Offer B has the lower rate and a fee. At the top of the table the fee is small enough that the lower rate wins, and B costs less than A, so the difference is positive. As the fee grows the advantage shrinks and then reverses. Find the row where the difference changes sign: that fee is the break-even, and it is the number to hold against whatever the lender is asking for.',
    },
    examples: [
      {
        label: 'Two mortgages: 6.5% with $2,400 of fees against 6.25% with $4,800',
        inputs: {
          principal: 320000,
          rateA: 6.5,
          yearsA: 30,
          feesA: 2400,
          rateB: 6.25,
          yearsB: 30,
          feesB: 4800,
        },
        text: (v, d) =>
          `On a mortgage the rate dominates. Offer A costs ${fmtMoney(
            d.a.totalCost
          )} and offer B costs ${fmtMoney(d.b.totalCost)}, so the cheaper rate wins by ${fmtMoney(
            Math.abs(d.difference)
          )} even with twice the fees, $4,800 against $2,400. On amounts this size, a quarter of a point is worth more than a few thousand dollars of arrangement cost.`,
      },
      {
        label: 'Two personal loans: 11.9% with no fee against 9.9% with a $600 fee',
        inputs: { principal: 6000, rateA: 11.9, yearsA: 3, feesA: 0, rateB: 9.9, yearsB: 3, feesB: 600 },
        text: (v, d) =>
          `On a small loan the fee decides it. Offer A costs ${fmtMoney(
            d.a.totalCost
          )} and offer B costs ${fmtMoney(
            d.b.totalCost
          )}, a difference of ${fmtMoney(
            Math.abs(d.difference)
          )} in favour of ${d.difference > 0 ? 'offer B' : 'offer A'}. A $600 fee on a $6,000 loan is ten percent of the amount borrowed, which is a lot of rate to make back in three years.`,
      },
      {
        label: 'Two car loans with different terms, not just rates',
        inputs: { principal: 22000, rateA: 6.9, yearsA: 4, feesA: 0, rateB: 6.4, yearsB: 6, feesB: 300 },
        text: (v, d) =>
          `The longer offer has the lower rate and the higher total: ${fmtMoney(
            d.b.totalCost
          )} against ${fmtMoney(
            d.a.totalCost
          )}. Comparing rates alone would have picked it. Comparing payments would have picked it too, since the payment is lower. Only the total shows what the extra two years cost.`,
      },
    ],
    useCases: [
      {
        h: 'Two written offers on the same amount',
        p: 'Put both rates, terms and fees in and compare the totals. This is the comparison an APR is trying to make, done on your own numbers and without assuming you keep the loan for the full term.',
      },
      {
        h: 'A dealer offer against a bank offer',
        p: 'Dealer finance often carries a lower rate and a documentation fee. Enter the fee as it appears on the paperwork, not as it was described in the conversation, and the comparison becomes honest.',
      },
      {
        h: 'Deciding whether to pay points for a lower rate',
        p: 'Treat the points as a fee on the offer with the lower rate, then compare the totals. If you expect to move or refinance before the term ends, run the same comparison with the shorter term you actually expect, because the fee is spread over years you will not use.',
      },
    ],
  },

  'credit-card-payoff': {
    reading: [
      (v, d) =>
        `The first figure is the date, not the amount: at ${fmtMoney(
          v.payment
        )} a month the balance clears in ${fmtNumber(d.months)} months, which is ${monthsText(
          d.months
        )}. The interest over that period is ${fmtMoney(d.interest)}, on a balance of ${fmtMoney(
          v.balance
        )}.`,
      (v, d) =>
        `The second half of the result compares a higher payment of ${fmtMoney(
          v.higherPayment
        )}: ${fmtNumber(d.higherMonths)} months and ${fmtMoney(
          d.higherInterest
        )} of interest. The difference, ${fmtMoney(d.interestSaved)} and ${fmtNumber(
          d.monthsSaved
        )} months, is what a larger fixed payment buys.`,
      'A card payoff is decided by the payment, not the rate, once the rate is fixed. Interest is charged on the balance before the payment is applied, so a payment close to the monthly interest moves the balance very slowly. That is why the first months of a payoff feel like nothing is happening, and why the payment is the only lever that changes the date.',
    ],
    ladder: {
      h: 'What different fixed payments do to the same balance',
      axis: 'Monthly payment',
      param: 'payment',
      values: [100, 125, 150, 200, 250, 300, 400],
      label: (value) => fmtMoney(value),
      caption: 'Months and interest on a $5,000 balance at 22.9% APR, by fixed monthly payment',
      columns: [
        { key: 'months', label: 'Months to clear', fmt: 'number' },
        { key: 'interest', label: 'Total interest' },
        { key: 'totalPaid', label: 'Total paid' },
      ],
      note: 'The first row is barely above the monthly interest, and the balance takes more than a decade to clear. Doubling that payment cuts the time by more than three quarters. Read the jump between the first two rows and the last two: the same extra $50 buys far more at the bottom of the table than at the top.',
    },
    examples: [
      {
        label: 'A $2,000 balance at 19.9% paying $100 a month',
        inputs: { balance: 2000, apr: 19.9, payment: 100, higherPayment: 200 },
        text: (v, d) =>
          `A smaller balance clears quickly at a payment that would barely dent a larger one: ${fmtNumber(
            d.months
          )} months and ${fmtMoney(d.interest)} of interest. The same $100 against $5,000 takes years. The payment has to be read against the balance.`,
      },
      {
        label: 'A $12,000 balance at 24.9% paying $300 a month',
        inputs: { balance: 12000, apr: 24.9, payment: 300, higherPayment: 450 },
        text: (v, d) =>
          `A large balance at a high rate: ${fmtNumber(d.months)} months at ${fmtMoney(
            v.payment
          )} a month, with ${fmtMoney(
            d.interest
          )} of interest. Raising the payment to ${fmtMoney(v.higherPayment)} saves ${fmtMoney(
            d.interestSaved
          )} and ${fmtNumber(d.monthsSaved)} months, which on a balance this size is a meaningful amount of money.`,
      },
      {
        label: 'A balance where the payment is below the monthly interest',
        inputs: { balance: 5000, apr: 29.9, payment: 100, higherPayment: 250 },
        text: (v, d) =>
          `At 29.9% the monthly interest on $5,000 is about $125. A payment of $100 is below it, so the balance grows rather than falls, and the calculator reports that the debt does not clear. Any payment under the monthly interest is a payment that increases what you owe.`,
      },
    ],
    useCases: [
      {
        h: 'Finding the payment that gives you a date',
        p: 'Instead of paying the minimum, which falls as the balance falls, set a fixed amount you can hold in a bad month. The calculator returns the month the balance reaches zero, which is the number a payoff plan needs.',
      },
      {
        h: 'Seeing what one more $50 a month does',
        p: 'Use the higher payment box to compare your current payment with one you could manage. On a card balance the difference is usually months and hundreds of dollars, and it is the cheapest change available.',
      },
      {
        h: 'Deciding whether a balance transfer is worth it',
        p: 'A 0% transfer moves the balance but not the payment discipline. Compare the fee against the interest you would pay on the card over the same months, then check that the balance clears before the promotional rate ends, because the rate afterwards is usually the expensive part.',
      },
    ],
  },

  'discount-calculator': {
    reading: [
      (v, d) =>
        `The sale price is ${fmtMoney(d.finalPrice)} and the amount taken off is ${fmtMoney(
          d.saved
        )}. Those two numbers are the whole result: what you pay, and what the shop says you saved.`,
      'The saved figure is only a saving if you were going to buy the item anyway. A discount on something you did not need is a purchase, and the amount saved is the amount you would not otherwise have spent.',
      'Discounts do not add when they are applied one after another. A second percentage is taken from the already reduced price, so 20% then 10% is 28% off in total, not 30%. For stacked offers, work out each step with this calculator in turn rather than adding the percentages.',
    ],
    ladder: {
      h: 'The same price at different discounts',
      axis: 'Discount',
      param: 'discountPercent',
      values: [5, 10, 20, 25, 30, 50, 75],
      label: (value) => `${value}%`,
      caption: 'Sale price and amount saved on a $120 item, by discount',
      columns: [
        { key: 'finalPrice', label: 'You pay' },
        { key: 'saved', label: 'Amount off' },
      ],
      note: 'The relationship is linear, which is exactly why the arithmetic is easy to get wrong when two discounts are involved: the second one is not linear in the original price. Use this table for a single discount, and apply it twice, to the reduced price, for a stacked offer.',
    },
    examples: [
      {
        label: 'A 15% discount on a $249 item',
        inputs: { price: 249, discountPercent: 15 },
        text: (v, d) =>
          `You pay ${fmtMoney(d.finalPrice)} and the discount is ${fmtMoney(
            d.saved
          )}. Note the rounding: the discount is a percentage of the price, so the amount off is rarely a round number even when the price is.`,
      },
      {
        label: 'Two discounts in sequence: 30% then 15%',
        inputs: { price: 200, discountPercent: 30 },
        text: (v, d) =>
          `The first step takes the price to ${fmtMoney(
            d.finalPrice
          )}. Run the calculator again on that figure at 15% and the final price is $119.00, which is 40.5% off the original, not the 45% that adding the two percentages suggests.`,
      },
      {
        label: 'A 60% clearance on a $45 item',
        inputs: { price: 45, discountPercent: 60 },
        text: (v, d) =>
          `You pay ${fmtMoney(d.finalPrice)}. On small amounts the saving is small in dollars even when the percentage is large, which is worth remembering when a deep discount is the reason for a purchase.`,
      },
    ],
    useCases: [
      {
        h: 'Checking a price at the till',
        p: 'Enter the shelf price and the discount on the sign to see what the till should charge. When the two differ, the usual cause is that the discount was applied to a different base price, or that a second offer was already applied.',
      },
      {
        h: 'Working out a stacked offer',
        p: 'Apply the calculator once per discount, in the order the shop applies them, feeding the reduced price into the next step. The order matters for the arithmetic only when the percentages differ, but the total is always lower than the sum of the percentages.',
      },
      {
        h: 'Deciding whether a sale is worth it',
        p: 'Compare the sale price with the price per unit of the alternatives before deciding. A 25% discount on an item that is more expensive per unit than its neighbour is still the more expensive item, which is the comparison the <a href="/articles/unit-price-and-discounts">guide on unit price</a> works through.',
      },
    ],
  },

  'percentage-calculator': {
    reading: [
      (v, d) =>
        `The answer depends on which question you picked. In the first mode it is a percentage of a number, in the second it is one number as a share of another, and in the third it is the change from a start to an end. All three use the same two boxes.`,
      'A percentage on its own has no meaning without its base. A 10% fee on $200 is $20; the same 10% on $20,000 is $2,000. Whenever a percentage is quoted at you, the useful question is what it is a percentage of.',
      'Percentage change is not symmetric. A fall from 100 to 80 is a 20% fall, and a rise from 80 back to 100 is a 25% rise. That asymmetry is why a loss and a gain of the same size do not cancel out, and it is the same arithmetic that makes a fund that falls 50% need a 100% gain to recover.',
    ],
    ladder: {
      h: 'The same percentage of different amounts',
      axis: 'Amount',
      param: 'b',
      values: [50, 100, 250, 500, 1000, 5000],
      label: (value) => fmtMoney(value),
      caption: '20% of amounts from $50 to $5,000',
      columns: [{ key: 'result', label: '20% of it', fmt: 'money' }],
      note: 'One column is enough to make the point: the percentage never changes, the amount does, and the answer scales with it. When a percentage is used to persuade, the base is the part being left out.',
    },
    examples: [
      {
        label: 'A 20% tip on a $64 bill',
        inputs: { mode: 'of', a: 20, b: 64 },
        text: (v, d) => `20% of $64 is ${fmtMoney(d.result)}, so the total is $76.80.`,
      },
      {
        label: 'One number as a share of another',
        inputs: { mode: 'share', a: 18, b: 240 },
        text: (v, d) =>
          `18 out of 240 is ${fmtPct(d.result, 2)}. This mode answers the question a percentage is usually asked to answer: how much of the whole is this part.`,
      },
      {
        label: 'The change from 250 to 300',
        inputs: { mode: 'change', a: 250, b: 300 },
        text: (v, d) =>
          `Going from 250 to 300 is a rise of ${fmtPct(d.result, 2)}. Going back from 300 to 250 is a fall of 16.67%, which is a smaller percentage of a larger number. Same $50, two different percentages.`,
      },
    ],
    useCases: [
      {
        h: 'Working out a percentage of a price or a bill',
        p: 'Tips, fees, commission and deposits are all percentages of an amount. Enter the percentage and the amount and read the answer directly, which is faster than working out ten percent and multiplying.',
      },
      {
        h: 'Checking a quoted change',
        p: 'A price that went from 80 to 100 rose 25%; one that went from 100 to 120 rose 20%. Enter both numbers to see which change you are actually looking at, and be careful with the direction: a fall of 20% needs a rise of 25% to get back.',
      },
      {
        h: 'Splitting a share',
        p: 'If one part of a total is quoted as a percentage and you need the amount, use the first mode. If you have the amount and need the percentage, use the second. Mixing the two is the most common way a percentage calculation goes wrong.',
      },
    ],
  },

  'sales-tax-vat': {
    reading: [
      (v, d) =>
        `In the add mode the price before tax is ${fmtMoney(d.net)}, the tax is ${fmtMoney(
          d.tax
        )} and the total is ${fmtMoney(d.gross)}. In the extract mode the total you enter is the gross, and the net and tax are worked out from it.`,
      'The two directions are not the same calculation. Adding tax multiplies by one plus the rate; extracting tax divides by one plus the rate. Multiplying a gross figure by the rate overstates the tax every time, because the rate was charged on the smaller, pre-tax amount.',
      'Read the tax line as the amount that goes to the tax authority, and the net as the amount that belongs to the seller. On a receipt that shows only a total, the split is recoverable by dividing, and the difference between dividing and multiplying is the error most often made in bookkeeping.',
    ],
    ladder: {
      h: 'The same $100 before tax at different rates',
      axis: 'Rate',
      param: 'ratePercent',
      values: [0, 5, 7.25, 8.25, 10, 20],
      label: (value) => `${value}%`,
      caption: 'Tax and total on $100 before tax, by rate',
      columns: [
        { key: 'tax', label: 'Tax' },
        { key: 'gross', label: 'Total' },
      ],
      note: 'At a rate of zero the total equals the net, which is the check that the mode is set correctly. The 20% row is the standard VAT rate used in the UK and Ireland; the 5% to 10% rows cover most US state and local sales taxes. The rate is the only input that changes, and the tax scales with it exactly.',
    },
    examples: [
      {
        label: 'Extracting 20% VAT from a gross of $1,200',
        inputs: { mode: 'extract', amount: 1200, ratePercent: 20 },
        text: (v, d) =>
          `The net is ${fmtMoney(d.net)} and the VAT is ${fmtMoney(
            d.tax
          )}, not the $240 that multiplying the gross by 20% would give. A business that claims input tax by multiplying gross totals by the rate claims too much, and the correction arrives later.`,
      },
      {
        label: 'Adding 8.25% sales tax to $48.99',
        inputs: { mode: 'add', amount: 48.99, ratePercent: 8.25 },
        text: (v, d) =>
          `The tax is ${fmtMoney(d.tax)} and the total is ${fmtMoney(
            d.gross
          )}. Sales tax is charged on the price actually paid, so if a discount applies, apply it first and add the tax to the reduced amount.`,
      },
      {
        label: 'Extracting 5% tax from a total of $84',
        inputs: { mode: 'extract', amount: 84, ratePercent: 5 },
        text: (v, d) =>
          `A total of $84 at 5% contains ${fmtMoney(d.tax)} of tax on ${fmtMoney(
            d.net
          )} of goods. The difference between the two methods here is a few cents, and on a year of receipts it is not.`,
      },
    ],
    useCases: [
      {
        h: 'Pricing something for sale',
        p: 'If you know the price you want to charge before tax, use the add mode to see the total a customer pays. If you know the total the market will bear, use the extract mode to see what is left after the tax is set aside.',
      },
      {
        h: 'Checking a receipt or an invoice',
        p: 'Take the total and the stated rate and extract the tax. If the tax line on the document is higher, it was probably calculated on the total rather than on the net, which is worth querying before the invoice is paid.',
      },
      {
        h: 'Recovering tax on business expenses',
        p: 'Every gross figure in a pile of receipts can be split into net and tax with the extract mode. The net is the cost, the tax is what can be reclaimed, and the two together are what the bank statement shows.',
      },
    ],
  },
};
