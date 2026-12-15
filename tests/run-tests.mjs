/* Unit tests for the finance calculator maths.
   Run from the site root: node tests/run-tests.mjs
   Each test compares the shipped code against an independently worked value:
   a published amortization figure, a hand calculation, or a month-by-month
   simulation that does not use the formula under test. */

import {
  amortize,
  annuityPayment,
  cagr,
  compoundInterest,
  creditCardPayoff,
  discount,
  earlyPayoff,
  loanComparison,
  loanPayment,
  mortgagePayment,
  retirementProjection,
  roi,
  salesTax,
  savingsGoal,
  simpleInterest,
} from '../assets/core.js';
import { CALCS } from '../assets/calculators.js';

let passed = 0;
const failures = [];
const lines = [];

function record(ok, message) {
  if (ok) {
    passed += 1;
    lines.push(`PASS  ${message}`);
  } else {
    failures.push(message);
    lines.push(`FAIL  ${message}`);
  }
}

const money = (value) => `$${value.toFixed(2)}`;

function expectClose(label, actual, expected, tolerance) {
  const diff = Math.abs(actual - expected);
  record(
    diff <= tolerance,
    `${label}: got ${Number.isFinite(actual) ? actual.toFixed(6) : String(actual)}, expected ${expected.toFixed(
      6
    )} (diff ${Number.isFinite(diff) ? diff.toFixed(6) : 'n/a'}, tolerance ${tolerance})`
  );
}

function expectTrue(label, condition) {
  record(Boolean(condition), label);
}

/* --- Independent oracles ------------------------------------------------ */

/** Present value of a level payment stream, summed one period at a time. */
function presentValue(payment, rate, periods) {
  let total = 0;
  for (let k = 1; k <= periods; k += 1) total += payment / Math.pow(1 + rate, k);
  return total;
}

/** Solve for the payment by bisection: find the payment whose present value
    equals the principal. Uses no closed-form annuity formula. */
function solvePaymentByBisection(principal, rate, periods) {
  let low = 0;
  let high = principal;
  for (let step = 0; step < 300; step += 1) {
    const mid = (low + high) / 2;
    if (presentValue(mid, rate, periods) < principal) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

/** Month-by-month growth with deposits at the end of each month. */
function simulateGrowth(start, monthly, monthlyRate, months) {
  let balance = start;
  for (let month = 0; month < months; month += 1) balance = balance * (1 + monthlyRate) + monthly;
  return balance;
}

/** Count the months a fixed payment needs, stepping through the balance. */
function simulatePayoff(balance, monthlyRate, payment, limit = 1200) {
  let remaining = balance;
  let interest = 0;
  let months = 0;
  while (remaining > 0.005 && months < limit) {
    const charged = remaining * monthlyRate;
    const principalPart = Math.min(payment - charged, remaining);
    if (principalPart <= 0) return { months: Infinity, interest: Infinity };
    interest += charged;
    remaining -= principalPart;
    months += 1;
  }
  return { months, interest };
}

/* --- 1. Loan payment ---------------------------------------------------- */

{
  const rate = 0.06 / 12;
  const solved = solvePaymentByBisection(200000, rate, 360);
  const shipped = annuityPayment(200000, rate, 360);
  expectClose('1a loan payment vs bisection ($200,000, 6%, 30 years)', shipped, solved, 0.0001);
  expectClose('1b loan payment vs published figure $1,199.10', shipped, 1199.1, 0.005);

  const loan = loanPayment({ principal: 200000, annualRate: 6, years: 30 });
  expectClose('1c total paid = bisection payment x 360', loan.totalPaid, solved * 360, 0.02);
  expectClose('1d total interest = total paid - principal', loan.totalInterest, solved * 360 - 200000, 0.02);
  expectClose('1e schedule sums to principal', loan.schedule.reduce((sum, y) => sum + y.principal, 0), 200000, 0.01);
  expectClose('1f schedule interest matches total', loan.schedule.reduce((sum, y) => sum + y.interest, 0), loan.totalInterest, 0.01);

  const fiveYear = loanPayment({ principal: 10000, annualRate: 5, years: 5 });
  expectClose('1g five-year loan vs published figure $188.71', fiveYear.payment, 188.71, 0.005);

  const zeroRate = loanPayment({ principal: 12000, annualRate: 0, years: 2 });
  expectClose('1h zero rate: $12,000 over 24 months', zeroRate.payment, 500, 1e-9);
  expectClose('1i zero rate: no interest', zeroRate.totalInterest, 0, 1e-9);

  const zeroTerm = annuityPayment(12000, 0.005, 0);
  expectTrue('1j zero term returns NaN rather than throwing or looping', Number.isNaN(zeroTerm));
}

/* --- 2. Mortgage -------------------------------------------------------- */

{
  const mortgage = mortgagePayment({
    principal: 300000,
    annualRate: 6.5,
    years: 30,
    annualTax: 3600,
    annualInsurance: 1200,
  });
  const pi = solvePaymentByBisection(300000, 0.065 / 12, 360);
  expectClose('2a mortgage principal and interest vs bisection', mortgage.monthlyPrincipalAndInterest, pi, 0.0001);
  expectClose('2b monthly tax is annual / 12', mortgage.monthlyTax, 300, 1e-9);
  expectClose('2c monthly insurance is annual / 12', mortgage.monthlyInsurance, 100, 1e-9);
  expectClose('2d monthly total adds the three parts', mortgage.monthlyTotal, pi + 400, 0.0001);

  const noEscrow = mortgagePayment({ principal: 300000, annualRate: 6.5, years: 30, annualTax: 0, annualInsurance: 0 });
  expectClose('2e zero tax and insurance leaves principal and interest', noEscrow.monthlyTotal, pi, 0.0001);
}

/* --- 2b. Simple interest ------------------------------------------------ */

{
  const three = simpleInterest({ principal: 10000, annualRate: 5, years: 3 });
  expectClose('2b1 $10,000 at 5% for 3 years earns $1,500', three.interest, 1500, 1e-9);
  expectClose('2b2 total is principal plus interest', three.total, 11500, 1e-9);
  expectClose('2b3 yearly interest is P x r', three.yearlyInterest, 500, 1e-9);
  expectClose('2b4 3 years is 36 months', three.months, 36, 1e-9);

  const published = simpleInterest({ principal: 5000, annualRate: 6, years: 2 });
  expectClose('2b5 $5,000 at 6% for 2 years earns $600', published.interest, 600, 1e-9);

  const halfYear = simpleInterest({ principal: 10000, annualRate: 4, years: 0.5 });
  expectClose('2b6 half a year earns half the yearly interest', halfYear.interest, 200, 1e-9);
  expectClose('2b7 half a year is 6 months', halfYear.months, 6, 1e-9);

  const zero = simpleInterest({ principal: 8000, annualRate: 0, years: 5 });
  expectClose('2b8 zero rate earns nothing', zero.interest, 0, 1e-9);
  expectClose('2b9 zero rate leaves the amount untouched', zero.total, 8000, 1e-9);

  const none = simpleInterest({ principal: 0, annualRate: 5, years: 2 });
  expectTrue('2b10 a zero amount reports no share rather than dividing by zero', Number.isNaN(none.shareOfPrincipal));
}

/* --- 3. Compound interest ---------------------------------------------- */

{
  const inputs = { initial: 10000, monthlyContribution: 500, annualRate: 7, years: 10, periodsPerYear: 12 };
  const result = compoundInterest(inputs);
  const simulated = simulateGrowth(10000, 500, 0.07 / 12, 120);
  expectClose('3a future value vs month-by-month simulation', result.futureValue, simulated, 0.01);
  expectClose('3b contributions counted exactly', result.contributions, 10000 + 500 * 120, 1e-9);
  expectClose('3c interest = future value - contributions', result.interest, result.futureValue - result.contributions, 1e-9);

  const annual = compoundInterest({ ...inputs, periodsPerYear: 1 });
  const daily = compoundInterest({ ...inputs, periodsPerYear: 365 });
  expectTrue('3d more frequent compounding gives a larger balance', daily.futureValue > result.futureValue && result.futureValue > annual.futureValue);
  expectClose(
    '3e effective annual rate for 7% compounded monthly',
    result.effectiveAnnual * 100,
    7.229008,
    0.0005
  );

  const lumpSum = compoundInterest({ initial: 10000, monthlyContribution: 0, annualRate: 7, years: 1, periodsPerYear: 1 });
  expectClose('3f lump sum, annual compounding: $10,000 at 7% for a year', lumpSum.futureValue, 10700, 0.005);

  const zeroRate = compoundInterest({ initial: 1000, monthlyContribution: 100, annualRate: 0, years: 1, periodsPerYear: 12 });
  expectClose('3g zero rate: deposits add up, no growth', zeroRate.futureValue, 2200, 1e-9);

  const zeroYears = compoundInterest({ initial: 1000, monthlyContribution: 100, annualRate: 7, years: 0, periodsPerYear: 12 });
  expectClose('3h zero years: balance stays at the starting amount', zeroYears.futureValue, 1000, 1e-9);
}

/* --- 4. Savings goal ---------------------------------------------------- */

{
  const inputs = { target: 20000, current: 2000, annualRate: 4, monthlyContribution: 400, monthsGoal: 24 };
  const result = savingsGoal(inputs);
  const monthlyRate = 0.04 / 12;

  let balance = 2000;
  let months = 0;
  while (balance < 20000 && months < 1200) {
    balance = balance * (1 + monthlyRate) + 400;
    months += 1;
  }
  expectTrue(`4a months to reach target matches simulation (${months} months)`, result.monthsToReach === months);
  expectClose('4b balance after that many months clears the target', simulateGrowth(2000, 400, monthlyRate, result.monthsToReach), balance, 0.01);

  const atGoal = simulateGrowth(2000, result.requiredMonthly, monthlyRate, 24);
  expectClose('4c required monthly amount reaches the target in 24 months', atGoal, 20000, 0.02);

  const zeroRate = savingsGoal({ target: 5000, current: 0, annualRate: 0, monthlyContribution: 250, monthsGoal: 12 });
  expectTrue('4d zero rate: $5,000 at $250 a month takes 20 months', zeroRate.monthsToReach === 20);
  expectClose('4e zero rate: $5,000 in 12 months needs $416.67', zeroRate.requiredMonthly, 5000 / 12, 1e-9);

  const impossible = savingsGoal({ target: 50000, current: 100, annualRate: 3, monthlyContribution: 0, monthsGoal: 24 });
  expectTrue('4f no contribution and a distant target reports unreachable', !Number.isFinite(impossible.monthsToReach));

  const alreadyThere = savingsGoal({ target: 5000, current: 6000, annualRate: 3, monthlyContribution: 100, monthsGoal: 12 });
  expectTrue('4g already past the target reports zero months', alreadyThere.monthsToReach === 0);
  expectClose('4h required contribution is zero when already there', alreadyThere.requiredMonthly, 0, 1e-9);
}

/* --- 5. Early payoff ---------------------------------------------------- */

{
  const result = earlyPayoff({ principal: 20000, annualRate: 6.5, years: 5, extraMonthly: 100 });
  const simulated = simulatePayoff(20000, 0.065 / 12, result.paymentWithExtra);
  expectTrue(`5a months with extra matches simulation (${simulated.months})`, result.monthsWithExtra === simulated.months);
  expectClose('5b interest with extra matches simulation', result.interestWithExtra, simulated.interest, 0.01);
  expectTrue('5c paying extra saves months', result.monthsSaved > 0);
  expectTrue('5d paying extra saves interest', result.interestSaved > 0);
  expectClose(
    '5e interest saved = base interest - interest with extra',
    result.interestSaved,
    result.baseInterest - result.interestWithExtra,
    1e-9
  );

  const noExtra = earlyPayoff({ principal: 20000, annualRate: 6.5, years: 5, extraMonthly: 0 });
  expectTrue('5f zero extra saves nothing', noExtra.monthsSaved === 0 && Math.abs(noExtra.interestSaved) < 0.01);
}

/* --- 6. ROI ------------------------------------------------------------- */

{
  const result = roi({ cost: 10000, finalValue: 13500, years: 3 });
  expectClose('6a total return on 10,000 to 13,500', result.totalReturn, 35, 1e-9);
  expectClose('6b annualized return is the cube root of 1.35 minus 1', result.annualized, 10.520945, 0.0001);
  expectClose('6c profit', result.profit, 3500, 1e-9);

  const loss = roi({ cost: 10000, finalValue: 5000, years: 2 });
  expectClose('6d loss: total return is negative 50%', loss.totalReturn, -50, 1e-9);
  expectClose('6e loss: annualized return is about minus 29.29%', loss.annualized, -29.289322, 0.0001);

  const wipeout = roi({ cost: 10000, finalValue: 0, years: 5 });
  expectClose('6f total loss annualizes to minus 100%', wipeout.annualized, -100, 1e-9);
}

/* --- 7. CAGR ------------------------------------------------------------ */

{
  const result = cagr({ startValue: 10000, endValue: 19000, years: 5 });
  expectClose('7a CAGR of 10,000 to 19,000 over 5 years', result.cagr, 13.697449, 0.0001);
  expectClose('7b total growth', result.totalGrowth, 90, 1e-9);
  expectClose('7c multiple', result.multiple, 1.9, 1e-9);

  const halved = cagr({ startValue: 1000, endValue: 500, years: 1 });
  expectClose('7d a 50% fall in one year is minus 50% CAGR', halved.cagr, -50, 1e-9);

  const doubling = cagr({ startValue: 1000, endValue: 2000, years: 10 });
  expectClose('7e doubling in 10 years is 7.18% a year', doubling.cagr, 7.177346, 0.0001);

  const backToStart = cagr({ startValue: 1000, endValue: 1000, years: 5 });
  expectClose('7f no change is zero CAGR', backToStart.cagr, 0, 1e-12);
}

/* --- 8. Discount -------------------------------------------------------- */

{
  const result = discount({ price: 120, discountPercent: 25 });
  expectClose('8a amount saved on $120 at 25%', result.saved, 30, 1e-9);
  expectClose('8b sale price', result.finalPrice, 90, 1e-9);

  const zero = discount({ price: 120, discountPercent: 0 });
  expectClose('8c zero discount leaves the price alone', zero.finalPrice, 120, 1e-9);

  const full = discount({ price: 80, discountPercent: 100 });
  expectClose('8d full discount makes it free', full.finalPrice, 0, 1e-9);
}

/* --- 9. Sales tax ------------------------------------------------------- */

{
  const added = salesTax({ amount: 100, ratePercent: 8.25, mode: 'add' });
  expectClose('9a add 8.25% to $100', added.gross, 108.25, 1e-9);
  expectClose('9b tax amount', added.tax, 8.25, 1e-9);

  const extracted = salesTax({ amount: 108.25, ratePercent: 8.25, mode: 'extract' });
  expectClose('9c extract tax from $108.25', extracted.net, 100, 0.0000001);
  expectClose('9d extracted tax', extracted.tax, 8.25, 0.0000001);
  expectTrue(
    '9e extracting is not the same as multiplying the gross by the rate',
    Math.abs(extracted.tax - 108.25 * 0.0825) > 0.6
  );

  const zero = salesTax({ amount: 50, ratePercent: 0, mode: 'add' });
  expectClose('9f zero rate leaves the price unchanged', zero.gross, 50, 1e-9);

  const vat = salesTax({ amount: 1200, ratePercent: 20, mode: 'extract' });
  expectClose('9g VAT: a 1,200 gross at 20% contains 200 of tax', vat.tax, 200, 1e-9);
}

/* --- 10. Loan comparison ------------------------------------------------ */

{
  const result = loanComparison({
    principal: 25000,
    a: { annualRate: 7.5, years: 5, fees: 0 },
    b: { annualRate: 6.9, years: 5, fees: 500 },
  });
  const paymentA = solvePaymentByBisection(25000, 0.075 / 12, 60);
  expectClose('10a offer A payment vs bisection', result.a.monthlyPayment, paymentA, 0.0001);
  expectClose('10b offer A total cost = payments + fees', result.a.totalCost, paymentA * 60, 0.05);
  expectClose('10c offer B total cost = payments + 500 in fees', result.b.totalCost, result.b.monthlyPayment * 60 + 500, 1e-6);
  expectClose(
    '10d difference is the gap between the two totals',
    result.difference,
    Math.abs(result.a.totalCost - result.b.totalCost),
    1e-6
  );

  const sameTerm = loanComparison({
    principal: 10000,
    a: { annualRate: 5, years: 3, fees: 0 },
    b: { annualRate: 5, years: 3, fees: 0 },
  });
  expectClose('10e identical offers have no difference', sameTerm.difference, 0, 1e-6);
}

/* --- 11. Credit card payoff -------------------------------------------- */

{
  const result = creditCardPayoff({ balance: 5000, apr: 22.9, payment: 150, higherPayment: 250 });
  const simulated = simulatePayoff(5000, 0.229 / 12, 150);
  expectTrue(`11a months to clear matches simulation (${simulated.months})`, result.months === simulated.months);
  expectClose('11b interest matches simulation', result.interest, simulated.interest, 0.01);
  expectClose('11c total paid = balance + interest', result.totalPaid, 5000 + result.interest, 0.01);

  const closedForm = -Math.log(1 - (5000 * (0.229 / 12)) / 150) / Math.log(1 + 0.229 / 12);
  expectTrue(
    `11d closed-form months (${closedForm.toFixed(3)}) rounds up to the simulated months`,
    Math.ceil(closedForm) === result.months
  );

  expectTrue('11e a higher payment clears the balance sooner', result.higherMonths < result.months);
  expectTrue('11f a higher payment costs less interest', result.interestSaved > 0);

  const stalled = creditCardPayoff({ balance: 5000, apr: 24, payment: 90, higherPayment: 100 });
  expectTrue('11g a payment below the monthly interest is reported as never clearing', stalled.cleared === false);

  const zeroApr = creditCardPayoff({ balance: 1200, apr: 0, payment: 100, higherPayment: 200 });
  expectTrue('11h zero APR: 1,200 at 100 a month takes 12 months', zeroApr.months === 12);
  expectClose('11i zero APR: no interest', zeroApr.interest, 0, 1e-9);
}

/* --- 12. Retirement ----------------------------------------------------- */

{
  const inputs = {
    currentAge: 30,
    retirementAge: 65,
    currentSavings: 25000,
    monthlyContribution: 500,
    annualReturn: 7,
  };
  const result = retirementProjection(inputs);
  const simulated = simulateGrowth(25000, 500, 0.07 / 12, 420);
  expectClose('12a projected balance vs simulation', result.projected, simulated, 0.02);
  expectClose('12b contributions counted exactly', result.contributions, 25000 + 500 * 420, 1e-9);
  expectClose('12c growth = projected - contributions', result.growth, result.projected - result.contributions, 1e-9);

  const zero = retirementProjection({ ...inputs, annualReturn: 0 });
  expectClose('12d zero return: savings plus contributions', zero.projected, 25000 + 500 * 420, 1e-9);

  const late = retirementProjection({ ...inputs, currentAge: 55 });
  expectTrue('12e starting later projects a smaller balance', late.projected < result.projected);
}

/* --- Rendering and edge-case sweep ------------------------------------- */

{
  const bad = [];
  Object.entries(CALCS).forEach(([slug, calc]) => {
    const values = Object.fromEntries(calc.fields.map((field) => [field.id, field.default]));
    const html = calc.render(values, calc.compute(values));
    if (/NaN|Infinity|undefined|null/.test(html)) bad.push(slug);
    if (!html.includes('data-testid="primary-result"')) bad.push(`${slug} (no primary result)`);
  });
  expectTrue(`R1 every calculator renders defaults without NaN, Infinity or undefined${bad.length ? `: ${bad.join(', ')}` : ''}`, bad.length === 0);
}

{
  const cases = [
    ['loan-payment', { principal: 1000, annualRate: 0, years: 1 }],
    ['loan-payment', { principal: 1000, annualRate: 99, years: 50 }],
    ['mortgage-payment', { principal: 1, annualRate: 0, years: 1, annualTax: 0, annualInsurance: 0 }],
    ['compound-interest', { initial: 0, monthlyContribution: 0, annualRate: 0, years: 0, periodsPerYear: 12 }],
    ['savings-goal', { target: 100, current: 0, annualRate: 0, monthlyContribution: 1, monthsGoal: 1 }],
    ['early-loan-payoff', { principal: 5000, annualRate: 0, years: 1, extraMonthly: 0 }],
    ['roi', { cost: 1, finalValue: 1, years: 0.25 }],
    ['cagr', { startValue: 1, endValue: 1, years: 100 }],
    ['discount-calculator', { price: 0, discountPercent: 0 }],
    ['sales-tax-vat', { amount: 0, ratePercent: 0, mode: 'extract' }],
    ['loan-comparison', { principal: 1, rateA: 0, yearsA: 1, feesA: 0, rateB: 0, yearsB: 1, feesB: 0 }],
    ['credit-card-payoff', { balance: 1, apr: 0, payment: 1, higherPayment: 2 }],
    ['retirement-savings', { currentAge: 99, retirementAge: 100, currentSavings: 0, monthlyContribution: 0, annualReturn: 0 }],
  ];
  const bad = [];
  cases.forEach(([slug, values]) => {
    const calc = CALCS[slug];
    let html = '';
    try {
      html = calc.render(values, calc.compute(values));
    } catch (error) {
      bad.push(`${slug} threw ${error.message}`);
      return;
    }
    if (/NaN|Infinity|undefined/.test(html)) bad.push(`${slug} with ${JSON.stringify(values)}`);
  });
  expectTrue(`R2 edge cases (zero rates, zero terms, extremes) render cleanly${bad.length ? `: ${bad.join('; ')}` : ''}`, bad.length === 0);
}

/* --- Colour contrast --------------------------------------------------- */

{
  const hex = (value) => value.replace('#', '').match(/.{2}/g).map((pair) => parseInt(pair, 16) / 255);
  const luminance = (value) => {
    const [r, g, b] = hex(value).map((channel) =>
      channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4)
    );
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
  };

  const light = { bg: '#FAFAF8', surface: '#FFFFFF', text: '#1A1A17', muted: '#6B6B63', accent: '#0E7C66', onAccent: '#FFFFFF', success: '#157F3D', danger: '#B42318' };
  const dark = { bg: '#0E0F0D', surface: '#17181A', text: '#F2F2EE', muted: '#A1A19A', accent: '#2F9E86', onAccent: '#0E0F0D', success: '#57C57E', danger: '#FF8A80' };

  const pairs = [
    ['light text on background', light.text, light.bg],
    ['light muted on background', light.muted, light.bg],
    ['light muted on surface', light.muted, light.surface],
    ['light accent on background', light.accent, light.bg],
    ['light accent on surface', light.accent, light.surface],
    ['light button label on accent', light.onAccent, light.accent],
    ['light danger on surface', light.danger, light.surface],
    ['light success on surface', light.success, light.surface],
    ['dark text on background', dark.text, dark.bg],
    ['dark muted on background', dark.muted, dark.bg],
    ['dark muted on surface', dark.muted, dark.surface],
    ['dark accent on background', dark.accent, dark.bg],
    ['dark accent on surface', dark.accent, dark.surface],
    ['dark button label on accent', dark.onAccent, dark.accent],
    ['dark danger on surface', dark.danger, dark.surface],
    ['dark success on surface', dark.success, dark.surface],
  ];

  pairs.forEach(([label, foreground, background]) => {
    const value = ratio(foreground, background);
    expectTrue(`C ${label}: ${value.toFixed(2)}:1 (needs 4.5:1)`, value >= 4.5);
  });
}

/* --- Report ------------------------------------------------------------ */

console.log(lines.join('\n'));
console.log('');
console.log(`${passed} passed, ${failures.length} failed`);
if (failures.length > 0) {
  console.log('\nFailures:');
  failures.forEach((failure) => console.log(`  - ${failure}`));
  process.exitCode = 1;
}
