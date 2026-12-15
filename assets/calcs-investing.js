/* Calculator registry, part 2: saving and investing (compound interest,
   savings goal, ROI, CAGR, retirement projection). */

import { cagr, compoundInterest, retirementProjection, roi, savingsGoal, simpleInterest } from './core.js';
import { addMonths, fmtMoney, fmtNumber, fmtPct, hero, monthsText, note, rows, success, warning } from './format.js';

const MONEY = (id, label, def, extra = {}) => ({
  id,
  label,
  prefix: '$',
  suffix: '',
  default: def,
  min: 0,
  max: 100000000,
  step: 100,
  example: '10000',
  maxMessage: 'Enter an amount of $100,000,000 or less.',
  ...extra,
});

const RATE = (id, label, def, help, max = 100) => ({
  id,
  label,
  prefix: '',
  suffix: '%',
  default: def,
  min: 0,
  max,
  step: 0.01,
  example: '7',
  maxMessage: `Enter a rate of ${max}% or less.`,
  help,
});

const YEARS = (id, label, def, extra = {}) => ({
  id,
  label,
  prefix: '',
  suffix: 'years',
  default: def,
  min: 0,
  max: 60,
  step: 1,
  example: '10',
  maxMessage: 'Enter 60 years or less.',
  ...extra,
});

export const investingCalculators = {
  'simple-interest-calculator': {
    fields: [
      MONEY('principal', 'Amount', 10000, { help: 'The amount the interest is charged on.' }),
      RATE('annualRate', 'Annual interest rate', 5, 'The yearly rate. It is applied to the original amount only.'),
      YEARS('years', 'Term', 3, {
        min: 0.25,
        step: 0.25,
        example: '3',
        help: 'Whole years, or a quarter of a year at a time. Nothing compounds, so half a year earns half a year of interest.',
        minMessage: 'Enter a term of at least 0.25 years, which is three months.',
      }),
    ],
    compute: (v) => simpleInterest(v),
    render: (v, d) =>
      hero('Interest', fmtMoney(d.interest), `Over ${monthsText(d.months)}, not compounded`) +
      rows([
        ['Total at the end', fmtMoney(d.total)],
        ['Interest per year', fmtMoney(d.yearlyInterest)],
        ['Interest as a share of the amount', fmtPct(d.shareOfPrincipal * 100, 1)],
      ]) +
      note(
        'Simple interest is charged on the original amount for the whole term. Interest already earned never earns interest of its own, which is the difference between this page and the compound interest calculator.'
      ),
  },

  'compound-interest': {
    fields: [
      MONEY('initial', 'Starting amount', 10000, { help: 'The balance you begin with.' }),
      MONEY('monthlyContribution', 'Monthly contribution', 500, {
        help: 'Added at the end of each month. Enter 0 for a single lump sum.',
      }),
      RATE('annualRate', 'Annual interest rate', 7, 'The nominal annual rate before compounding.'),
      YEARS('years', 'Years', 10),
      {
        id: 'periodsPerYear',
        label: 'Compounding frequency',
        type: 'select',
        default: '12',
        options: [
          { value: '12', label: 'Monthly' },
          { value: '4', label: 'Quarterly' },
          { value: '1', label: 'Annually' },
          { value: '365', label: 'Daily' },
        ],
        help: 'How often interest is added to the balance.',
      },
    ],
    compute: (v) => compoundInterest({ ...v, periodsPerYear: Number(v.periodsPerYear) }),
    render: (v, d) =>
      hero('Balance at the end', fmtMoney(d.futureValue), `After ${fmtNumber(d.months)} months`) +
      rows([
        ['Total contributions', fmtMoney(d.contributions)],
        ['Interest earned', fmtMoney(d.interest)],
        ['Effective annual rate', fmtPct(d.effectiveAnnual * 100, 2)],
        ['Monthly rate used', fmtPct(d.monthlyRate * 100, 4)],
      ]) +
      note(
        'Contributions are made at the end of each month. The annual rate is nominal and is compounded at the frequency you chose, so a 7% rate compounded monthly earns slightly more than 7% a year.'
      ),
  },

  'savings-goal': {
    fields: [
      MONEY('target', 'Savings target', 20000, {
        min: 1,
        minMessage: 'Enter a target of at least $1.',
        help: 'The amount you want to reach.',
      }),
      MONEY('current', 'Already saved', 2000, { help: 'What you have set aside today.' }),
      RATE('annualRate', 'Annual interest rate', 4, 'Interest earned on the savings balance.'),
      MONEY('monthlyContribution', 'Monthly contribution', 400, {
        help: 'What you add each month. Enter 0 to rely on interest alone.',
      }),
      {
        id: 'monthsGoal',
        label: 'Target timeline (months)',
        prefix: '',
        suffix: 'months',
        default: 24,
        min: 1,
        max: 600,
        step: 1,
        example: '24',
        minMessage: 'Enter a timeline of at least 1 month.',
        maxMessage: 'Enter 600 months (50 years) or less.',
        help: 'Used for the required monthly contribution.',
      },
    ],
    compute: (v) => savingsGoal(v),
    render: (v, d) => {
      const reachable = Number.isFinite(d.monthsToReach);
      const head = reachable
        ? hero(
            'Time to reach the target',
            monthsText(d.monthsToReach),
            `Reaching ${fmtMoney(v.target)} at ${fmtMoney(v.monthlyContribution)} a month`
          )
        : hero('Time to reach the target', 'Not reached', `At ${fmtMoney(v.monthlyContribution)} a month`);
      const body = rows([
        ['Target date', reachable ? addMonths(new Date(), d.monthsToReach) : 'n/a'],
        [
          `Monthly amount needed in ${fmtNumber(d.goalMonths)} months`,
          fmtMoney(d.requiredMonthly),
        ],
        [`Balance after ${fmtNumber(d.goalMonths)} months at your contribution`, fmtMoney(d.projected)],
        [
          `Gap at ${fmtNumber(d.goalMonths)} months`,
          fmtMoney(Math.max(0, v.target - d.projected)),
        ],
      ]);
      const onTrack = reachable && d.projected >= v.target;
      const extra = reachable
        ? (onTrack
            ? success(
                `At ${fmtMoney(v.monthlyContribution)} a month the balance passes ${fmtMoney(
                  v.target
                )} inside ${fmtNumber(d.goalMonths)} months.`
              )
            : note(
                'Interest is credited monthly at one twelfth of the annual rate. Contributions are added at the end of each month.'
              ))
        : warning(
            'With no monthly contribution and a target above your current savings, the balance never reaches the target. Add a monthly amount or a higher rate.'
          );
      return head + body + extra;
    },
  },

  roi: {
    fields: [
      MONEY('cost', 'Total cost', 10000, {
        min: 1,
        minMessage: 'Enter a cost of at least $1.',
        help: 'Everything you paid, including fees.',
      }),
      MONEY('finalValue', 'Final value', 13500, { help: 'What the investment is worth now, or when sold.' }),
      {
        id: 'years',
        label: 'Holding period',
        prefix: '',
        suffix: 'years',
        default: 3,
        min: 0.25,
        max: 60,
        step: 0.25,
        example: '3',
        minMessage: 'Enter a holding period of at least 3 months (0.25 years).',
        maxMessage: 'Enter 60 years or less.',
        help: 'Time between buying and selling, in years.',
      },
    ],
    compute: (v) => roi(v),
    render: (v, d) =>
      hero('Annualized return', fmtPct(d.annualized, 2), `Total return ${fmtPct(d.totalReturn, 2)}`) +
      rows([
        ['Profit', fmtMoney(d.profit)],
        ['Total return', fmtPct(d.totalReturn, 2)],
        ['Final value', fmtMoney(v.finalValue)],
        ['Total cost', fmtMoney(v.cost)],
      ]) +
      note(
        'The annualized figure is the constant yearly rate that would turn the cost into the final value over the holding period. It ignores taxes, and it assumes no money was added or taken out.'
      ),
  },

  cagr: {
    fields: [
      MONEY('startValue', 'Starting value', 10000, {
        min: 1,
        minMessage: 'Enter a starting value of at least $1.',
      }),
      MONEY('endValue', 'Ending value', 19000, { help: 'The value at the end of the period.' }),
      {
        id: 'years',
        label: 'Period',
        prefix: '',
        suffix: 'years',
        default: 5,
        min: 0.25,
        max: 100,
        step: 0.25,
        example: '5',
        minMessage: 'Enter a period of at least 3 months (0.25 years).',
        maxMessage: 'Enter 100 years or less.',
        help: 'Length of the period being measured, in years.',
      },
    ],
    compute: (v) => cagr(v),
    render: (v, d) =>
      hero('Compound annual growth rate', fmtPct(d.cagr, 2), `${fmtNumber(d.multiple, 2)} times the starting value`) +
      rows([
        ['Total growth', fmtPct(d.totalGrowth, 2)],
        ['Ending value', fmtMoney(v.endValue)],
        ['Starting value', fmtMoney(v.startValue)],
        ['Period', `${fmtNumber(v.years, 2)} years`],
      ]) +
      note(
        'CAGR is a smoothed rate: it is the steady yearly rate that would produce the same ending value. Actual returns vary from year to year, and a negative ending value or a change in contributions is outside what CAGR measures.'
      ),
  },

  'retirement-savings': {
    fields: [
      {
        id: 'currentAge',
        label: 'Current age',
        prefix: '',
        suffix: 'years',
        default: 30,
        min: 16,
        max: 100,
        step: 1,
        example: '30',
        minMessage: 'Enter an age of at least 16.',
        maxMessage: 'Enter an age of 100 or less.',
      },
      {
        id: 'retirementAge',
        label: 'Retirement age',
        prefix: '',
        suffix: 'years',
        default: 65,
        min: 17,
        max: 100,
        step: 1,
        example: '65',
        minMessage: 'Enter a retirement age of at least 17.',
        maxMessage: 'Enter a retirement age of 100 or less.',
        help: 'The age at which contributions stop.',
      },
      MONEY('currentSavings', 'Retirement savings today', 25000, { help: 'What is already set aside for retirement.' }),
      MONEY('monthlyContribution', 'Monthly contribution', 500, {
        help: 'Added at the end of each month until retirement.',
      }),
      RATE('annualReturn', 'Expected annual return', 7, 'Before inflation and fees.', 30),
    ],
    compute: (v) => retirementProjection(v),
    validate: (v) =>
      v.retirementAge <= v.currentAge
        ? { retirementAge: 'Retirement age must be later than your current age.' }
        : {},
    render: (v, d) =>
      hero('Projected balance at retirement', fmtMoney(d.projected), `At age ${fmtNumber(v.retirementAge)}`) +
      rows([
        ['Total contributions', fmtMoney(d.contributions)],
        ['Growth from returns', fmtMoney(d.growth)],
        ['Years of saving', fmtNumber(d.months / 12, 1)],
        ['Monthly rate used', fmtPct(d.monthlyRate * 100, 4)],
      ]) +
      note(
        'The balance is shown in future dollars, before inflation and before any fees or taxes. A steady return is assumed; real markets do not deliver one every year.'
      ),
  },
};
