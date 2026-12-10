/* Calculator registry, part 3: prices and tax (discount, sales tax / VAT). */

import { discount, salesTax } from './core.js';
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
