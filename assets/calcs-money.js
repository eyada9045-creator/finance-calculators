/* Calculator registry, part 3: prices, percentages and tax (discount, percentage, sales tax / VAT). */

import { discount, percentage, salesTax } from './core.js';
import { fmtMoney, fmtNumber, fmtPct, hero, note, rows } from './format.js';

export const moneyCalculators = {
  'discount-calculator': {
    fields: [
      {
        id: 'price',
        label: 'Original price',
        prefix: '$',
        suffix: '',
        default: 120,
        min: 0,
        max: 100000000,
        step: 1,
        example: '120',
        maxMessage: 'Enter a price of $100,000,000 or less.',
        help: 'The price before the discount.',
      },
      {
        id: 'discountPercent',
        label: 'Discount',
        prefix: '',
        suffix: '%',
        default: 25,
        min: 0,
        max: 100,
        step: 0.1,
        example: '25',
        maxMessage: 'Enter a discount of 100% or less.',
        help: 'The percentage taken off the original price.',
      },
    ],
    compute: (v) => discount(v),
    render: (v, d) =>
      hero('Sale price', fmtMoney(d.finalPrice), `${fmtPct(v.discountPercent, 1)} off ${fmtMoney(v.price)}`) +
      rows([
        ['Amount saved', fmtMoney(d.saved)],
        ['Original price', fmtMoney(v.price)],
        ['You pay', fmtPct(100 - v.discountPercent, 1) + ' of the original price'],
      ]) +
      note(
        'A discount of this kind is taken off the original price. Two discounts applied one after the other do not add up: 20% then 10% is 28% off, not 30%.'
      ),
  },

  'percentage-calculator': {
    fields: [
      {
        id: 'mode',
        label: 'What do you have?',
        type: 'select',
        default: 'of',
        options: [
          { value: 'of', label: 'A percentage and a number (what is 20% of 50)' },
          { value: 'share', label: 'Two numbers (50 is what percent of 200)' },
          { value: 'change', label: 'A start and an end (change from 50 to 65)' },
        ],
        help: 'Each mode answers a different question with the same two boxes below.',
      },
      {
        id: 'a',
        label: 'First number',
        prefix: '',
        suffix: '',
        default: 20,
        min: 0,
        max: 1000000000,
        step: 0.01,
        example: '20',
        maxMessage: 'Enter a number of 1,000,000,000 or less.',
        help: 'The percentage in the first mode, the part in the second, the starting value in the third.',
      },
      {
        id: 'b',
        label: 'Second number',
        prefix: '',
        suffix: '',
        default: 50,
        min: 0,
        max: 1000000000,
        step: 0.01,
        example: '50',
        maxMessage: 'Enter a number of 1,000,000,000 or less.',
        help: 'The number you are taking a percentage of, the whole, or the ending value.',
      },
    ],
    compute: (v) => percentage(v),
    render: (v, d) => {
      // Whole numbers print without decimals; anything else keeps two places.
      const num = (x) => fmtNumber(x, Number.isInteger(x) ? 0 : 2);
      const fmt = (x) => (Number.isFinite(x) ? num(x) : 'not defined');
      if (v.mode === 'share') {
        return (
          hero('First number as a share of the second', `${fmt(d.result)}%`, `${num(v.a)} of ${num(v.b)}`) +
          rows([
            ['Part', num(v.a)],
            ['Whole', num(v.b)],
            ['Share', `${fmt(d.result)}%`],
          ]) +
          note('The part is divided by the whole and multiplied by 100. A whole of zero has no percentage answer, so the page blocks that input rather than printing a number.')
        );
      }
      if (v.mode === 'change') {
        const up = d.result >= 0;
        return (
          hero(up ? 'Increase' : 'Decrease', `${fmt(Math.abs(d.result))}%`, `${num(v.a)} to ${num(v.b)}`) +
          rows([
            ['Starting value', num(v.a)],
            ['Ending value', num(v.b)],
            ['Difference', num(d.difference)],
            ['Change', `${fmt(d.result)}%`],
          ]) +
          note('Percentage change is measured against the starting value, not the ending one. A rise from 50 to 65 is 30%, while a fall from 65 to 50 is 23.1%, because the base is different.')
        );
      }
      return (
        hero(`${num(v.a)}% of ${num(v.b)}`, fmt(d.result), `That is ${num(v.a)} hundredths of the number`) +
        rows([
          ['Percentage', `${num(v.a)}%`],
          ['Number', num(v.b)],
          ['Result', fmt(d.result)],
          ['Remainder', fmt(v.b - d.result)],
        ]) +
        note('A percentage of a number is the number multiplied by the rate and divided by 100. The remainder is what is left when the percentage is taken away.')
      );
    },
  },

  'sales-tax-vat': {
    fields: [
      {
        id: 'mode',
        label: 'What do you have?',
        type: 'select',
        default: 'add',
        options: [
          { value: 'add', label: 'A price before tax (add tax)' },
          { value: 'extract', label: 'A total that includes tax (extract tax)' },
        ],
        help: 'Adding tax turns a net price into a gross price. Extracting tax works backwards from a gross price.',
      },
      {
        id: 'amount',
        label: 'Amount',
        prefix: '$',
        suffix: '',
        default: 100,
        min: 0,
        max: 100000000,
        step: 1,
        example: '100',
        maxMessage: 'Enter an amount of $100,000,000 or less.',
        help: 'The number you already know: net price, or the total with tax.',
      },
      {
        id: 'ratePercent',
        label: 'Tax rate',
        prefix: '',
        suffix: '%',
        default: 8.25,
        min: 0,
        max: 100,
        step: 0.01,
        example: '8.25',
        maxMessage: 'Enter a tax rate of 100% or less.',
        help: 'Your state, county or national rate.',
      },
    ],
    compute: (v) => salesTax(v),
    render: (v, d) =>
      (v.mode === 'extract'
        ? hero('Price before tax', fmtMoney(d.net), `Tax included: ${fmtMoney(d.tax)}`)
        : hero('Total with tax', fmtMoney(d.gross), `Tax added: ${fmtMoney(d.tax)}`)) +
      rows([
        ['Price before tax', fmtMoney(d.net)],
        ['Tax', fmtMoney(d.tax)],
        ['Total with tax', fmtMoney(d.gross)],
        ['Tax rate', fmtPct(v.ratePercent, 2)],
      ]) +
      note(
        'Extracting tax divides the total by one plus the rate, because the tax was charged on the pre-tax price. Taking the rate off the total instead would overstate the tax: at 8.25%, a $108.25 total contains $8.25 of tax, not $8.93.'
      ),
  },
};
