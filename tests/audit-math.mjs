/* Independent audit of the calculator maths.
   Every number is recomputed with a different method than the site uses: an
   iterative month-by-month simulation, or the annuity payment in its
   sinking-fund arrangement rather than the present-value arrangement. Runs on
   every build, so a regression in core.js fails the deploy. */

import * as core from '../assets/core.js';

let failures = 0;
let checks = 0;
const ok = (condition, label) => {
  checks += 1;
  if (!condition) {
    failures += 1;
    console.log(`  FAILED ${label}`);
  }
};

const near = (a, b, tol = 0.005, label = '') => {
  checks += 1;
  if (a === b) return; // both Infinity, both NaN-free agreement
  if (!(Math.abs(a - b) <= tol)) {
    failures += 1;
    console.log(`  MISMATCH ${label}: site=${a} audit=${b} diff=${(a - b).toFixed(6)}`);
  }
};

// deterministic pseudo random
let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const pick = (lo, hi, step = 1) => Math.round((lo + rnd() * (hi - lo)) / step) * step;

// independent annuity payment: bisection on the present value of n payments
function annuityBisect(P, r, n) {
  if (r === 0) return P / n;
  // sinking-fund arrangement: P*r + P*r / ((1+r)^n - 1), algebraically the same
  // as P*r/(1-(1+r)^-n) but computed a different way on purpose.
  return P * r + (P * r) / (Math.pow(1 + r, n) - 1);
}

// independent amortization simulation
function simulate(P, r, pay) {
  let bal = P, interest = 0, paid = 0, m = 0;
  while (bal > 0.005 && m < 1200) {
    const i = bal * r;
    if (pay <= i) return { months: Infinity, interest: Infinity, paid: Infinity };
    const principal = Math.min(pay - i, bal);
    bal -= principal;
    interest += i;
    paid += principal + i;
    m += 1;
  }
  return { months: m, interest, paid };
}

console.log('1. loan payment');
for (let t = 0; t < 300; t += 1) {
  const P = pick(1000, 2000000, 100);
  const rate = t % 17 === 0 ? 0 : pick(0.5, 30, 0.01);
  const years = pick(1, 40);
  const out = core.loanPayment({ principal: P, annualRate: rate, years });
  const r = rate / 100 / 12;
  const pay = annuityBisect(P, r, years * 12);
  near(out.payment, pay, 0.02, `payment P=${P} r=${rate} y=${years}`);
  const sim = simulate(P, r, pay);
  near(out.totalInterest, sim.interest, 0.05, `interest P=${P} r=${rate} y=${years}`);
  near(out.totalPaid, P + sim.interest, 0.05, `total P=${P} r=${rate} y=${years}`);
}

console.log('2. mortgage');
for (let t = 0; t < 100; t += 1) {
  const P = pick(50000, 1500000, 1000);
  const rate = pick(1, 12, 0.01);
  const years = pick(5, 40);
  const tax = pick(0, 24000, 100);
  const ins = pick(0, 6000, 50);
  const out = core.mortgagePayment({ principal: P, annualRate: rate, years, annualTax: tax, annualInsurance: ins });
  near(out.monthlyTotal, out.payment + tax / 12 + ins / 12, 0.005, 'monthly total');
}

console.log('3. compound interest');
for (let t = 0; t < 200; t += 1) {
  const initial = pick(0, 100000, 100);
  const monthly = pick(0, 3000, 10);
  const rate = pick(0, 15, 0.01);
  const years = pick(1, 40);
  const freq = [1, 4, 12, 365][t % 4];
  const out = core.compoundInterest({ initial, monthlyContribution: monthly, annualRate: rate, years, periodsPerYear: freq });
  // independent: step month by month at the effective monthly rate derived the same documented way
  const i = Math.pow(1 + rate / 100 / freq, freq / 12) - 1;
  let bal = initial;
  for (let m = 0; m < years * 12; m += 1) bal = bal * (1 + i) + monthly;
  near(out.futureValue, bal, 0.05, `FV init=${initial} mo=${monthly} r=${rate} f=${freq}`);
  near(out.contributions, initial + monthly * years * 12, 0.001, 'contributions');
  near(out.interest, out.futureValue - out.contributions, 0.001, 'interest identity');
}

console.log('3b. simple interest');
for (let t = 0; t < 200; t += 1) {
  const P = pick(100, 500000, 100);
  const rate = t % 19 === 0 ? 0 : pick(0.25, 30, 0.01);
  const years = pick(1, 50) / 4;
  const out = core.simpleInterest({ principal: P, annualRate: rate, years });
  // independent: accrue the monthly share of the annual interest, month by month,
  // on the original amount only, and add it up
  const months = Math.round(years * 12);
  let interest = 0;
  for (let m = 0; m < months; m += 1) interest += P * (rate / 100 / 12);
  near(out.interest, interest, 0.005, `interest P=${P} r=${rate} y=${years}`);
  near(out.total, P + interest, 0.005, 'total');
  near(out.months, months, 1e-9, 'months');
}

console.log('4. savings goal');
for (let t = 0; t < 200; t += 1) {
  const target = pick(1000, 500000, 500);
  const current = pick(0, 100000, 100);
  const rate = t % 13 === 0 ? 0 : pick(0.5, 10, 0.01);
  const monthly = pick(0, 3000, 10);
  const goalMonths = pick(1, 120);
  const out = core.savingsGoal({ target, current, annualRate: rate, monthlyContribution: monthly, monthsGoal: goalMonths });
  // monthsToReach: simulate
  if (current >= target) {
    near(out.monthsToReach, 0, 0, 'months zero');
  } else if (monthly > 0 || rate > 0) {
    const i = rate / 100 / 12;
    let bal = current, m = 0;
    while (bal < target && m < 24000) { bal = bal * (1 + i) + monthly; m += 1; }
    near(out.monthsToReach, m, 0, `months t=${target} c=${current} r=${rate} mo=${monthly}`);
  }
  // requiredMonthly: simulate forward at that deposit
  if (out.requiredMonthly > 0 && Number.isFinite(out.requiredMonthly)) {
    const i = rate / 100 / 12;
    let bal = current;
    for (let m = 0; m < goalMonths; m += 1) bal = bal * (1 + i) + out.requiredMonthly;
    near(bal, target, 0.05, `required monthly t=${target} c=${current} r=${rate} n=${goalMonths}`);
  }
}

console.log('5. early payoff');
for (let t = 0; t < 150; t += 1) {
  const P = pick(5000, 500000, 500);
  const rate = t % 11 === 0 ? 0 : pick(1, 20, 0.01);
  const years = pick(1, 30);
  const extra = pick(0, 2000, 50);
  const out = core.earlyPayoff({ principal: P, annualRate: rate, years, extraMonthly: extra });
  const r = rate / 100 / 12;
  const basePay = annuityBisect(P, r, years * 12);
  const simBase = simulate(P, r, basePay);
  const simExtra = simulate(P, r, basePay + extra);
  near(out.baseInterest, simBase.interest, 0.05, 'base interest');
  near(out.interestWithExtra, simExtra.interest, 0.05, `extra interest P=${P} r=${rate} e=${extra}`);
  near(out.monthsSaved, simBase.months - simExtra.months, 0, 'months saved');
  near(out.interestSaved, simBase.interest - simExtra.interest, 0.05, 'interest saved');
}

console.log('6. roi / 7. cagr');
for (let t = 0; t < 200; t += 1) {
  const cost = pick(100, 100000, 50);
  const finalValue = pick(50, 300000, 50);
  const years = pick(1, 30);
  const out = core.roi({ cost, finalValue, years });
  near(out.totalReturn, ((finalValue - cost) / cost) * 100, 1e-9, 'roi total');
  near(out.annualized, (Math.pow(finalValue / cost, 1 / years) - 1) * 100, 1e-9, 'roi annualized');
  const c = core.cagr({ startValue: cost, endValue: finalValue, years });
  near(c.cagr, out.annualized, 1e-9, 'cagr equals roi annualized');
}

console.log('8. discount / 9. sales tax');
for (let t = 0; t < 100; t += 1) {
  const price = pick(1, 10000, 1);
  const d = pick(0, 90, 1);
  const out = core.discount({ price, discountPercent: d });
  near(out.finalPrice, price * (1 - d / 100), 1e-9, 'discount');
  const amount = pick(1, 10000, 1);
  const ratePercent = pick(0, 30, 0.25);
  const add = core.salesTax({ amount, ratePercent, mode: 'add' });
  near(add.tax, amount * ratePercent / 100, 1e-9, 'tax add');
  const ex = core.salesTax({ amount, ratePercent, mode: 'extract' });
  near(ex.net + ex.tax, amount, 1e-9, 'extract identity');
  near(ex.tax, amount - amount / (1 + ratePercent / 100), 1e-9, 'extract tax');
}

console.log('10. loan comparison');
for (let t = 0; t < 100; t += 1) {
  const P = pick(10000, 500000, 1000);
  const a = { annualRate: pick(1, 15, 0.01), years: pick(1, 30), fees: pick(0, 3000, 50) };
  const b = { annualRate: pick(1, 15, 0.01), years: pick(1, 30), fees: pick(0, 3000, 50) };
  const out = core.loanComparison({ principal: P, a, b });
  const la = core.loanPayment({ principal: P, annualRate: a.annualRate, years: a.years });
  near(out.a.totalCost, la.totalPaid + a.fees, 0.01, 'offer A total');
  near(out.difference, Math.abs(out.a.totalCost - out.b.totalCost), 1e-9, 'difference');
}

console.log('11. credit card payoff');
for (let t = 0; t < 150; t += 1) {
  const balance = pick(200, 30000, 50);
  const apr = pick(5, 35, 0.01);
  const payment = pick(25, 2000, 5);
  const higher = payment + pick(25, 1000, 5);
  const out = core.creditCardPayoff({ balance, apr, payment, higherPayment: higher });
  const r = apr / 100 / 12;
  const sim = simulate(balance, r, payment);
  near(out.months, sim.months, 0, `months bal=${balance} apr=${apr} pay=${payment}`);
  near(out.interest, sim.interest, 0.05, 'cc interest');
  const simH = simulate(balance, r, higher);
  near(out.higherMonths, simH.months, 0, 'higher months');
  near(out.higherInterest, simH.interest, 0.05, 'higher interest');
}

console.log('12. retirement');
for (let t = 0; t < 200; t += 1) {
  const currentAge = pick(18, 60);
  const retirementAge = currentAge + pick(1, 47);
  const currentSavings = pick(0, 500000, 500);
  const monthly = pick(0, 5000, 25);
  const annualReturn = t % 19 === 0 ? 0 : pick(1, 12, 0.01);
  const out = core.retirementProjection({ currentAge, retirementAge, currentSavings, monthlyContribution: monthly, annualReturn });
  const i = annualReturn / 100 / 12;
  let bal = currentSavings;
  for (let m = 0; m < (retirementAge - currentAge) * 12; m += 1) bal = bal * (1 + i) + monthly;
  near(out.projected, bal, 0.05, `projected ${currentAge}->${retirementAge} r=${annualReturn}`);
}

console.log('\nedge cases');
const edges = [
  ['0% loan', () => core.loanPayment({ principal: 12000, annualRate: 0, years: 1 })],
  ['1 month loan', () => core.loanPayment({ principal: 500, annualRate: 12, years: 1 / 12 })],
  ['100% rate', () => core.loanPayment({ principal: 1000, annualRate: 100, years: 1 })],
  ['50 year term', () => core.loanPayment({ principal: 1000000, annualRate: 7, years: 50 })],
  ['$1 loan', () => core.loanPayment({ principal: 1, annualRate: 5, years: 1 })],
  ['huge balance', () => core.loanPayment({ principal: 100000000, annualRate: 5, years: 30 })],
  ['0% compound', () => core.compoundInterest({ initial: 1000, monthlyContribution: 100, annualRate: 0, years: 10, periodsPerYear: 12 })],
  ['0 contribution savings', () => core.savingsGoal({ target: 10000, current: 1000, annualRate: 4, monthlyContribution: 0, monthsGoal: 24 })],
  ['payment below interest', () => core.creditCardPayoff({ balance: 5000, apr: 24, payment: 50, higherPayment: 100 })],
  ['roi loss', () => core.roi({ cost: 1000, finalValue: 500, years: 2 })],
];
// A payment that never covers the interest is designed to return Infinity; the
// page blocks that input with a validation message instead of rendering it.
const never = core.creditCardPayoff({ balance: 5000, apr: 24, payment: 50, higherPayment: 100 });
ok(never.cleared === false, 'a payment below the monthly interest is reported as never clearing');

for (const [label, fn] of edges) {
  const out = fn();
  // These are allowed to be Infinity or NaN when the input makes the goal
  // unreachable; the page blocks those inputs with a message instead of showing them.
  const openEnded = new Set(['monthsToReach', 'months', 'interest', 'totalPaid', 'higherMonths', 'higherInterest', 'monthsSaved', 'interestSaved']);
  const bad = Object.entries(out).filter(([k, v]) => typeof v === 'number' && !openEnded.has(k) && (Number.isNaN(v) || !Number.isFinite(v)));
  checks += 1;
  if (bad.length) {
    failures += 1;
    console.log(`  EDGE ${label}: ${bad.map(([k, v]) => `${k}=${v}`).join(', ')}`);
  } else {
    console.log(`  ok ${label}: ${JSON.stringify(out, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)).slice(0, 150)}`);
  }
}

/* Percentages: each mode against the arithmetic done by hand. */
near(core.percentage({ mode: 'of', a: 20, b: 50 }).result, 10, 1e-9, '20% of 50');
near(core.percentage({ mode: 'of', a: 7.5, b: 200 }).result, 15, 1e-9, '7.5% of 200');
near(core.percentage({ mode: 'of', a: 0, b: 999 }).result, 0, 1e-9, '0% of a number');
near(core.percentage({ mode: 'share', a: 50, b: 200 }).result, 25, 1e-9, '50 as a share of 200');
near(core.percentage({ mode: 'share', a: 3, b: 3 }).result, 100, 1e-9, 'a number as a share of itself');
near(core.percentage({ mode: 'change', a: 50, b: 65 }).result, 30, 1e-9, 'change from 50 to 65');
near(core.percentage({ mode: 'change', a: 65, b: 50 }).result, -23.076923, 1e-5, 'change from 65 to 50');
near(core.percentage({ mode: 'change', a: 120, b: 120 }).result, 0, 1e-9, 'no change');
ok(Number.isNaN(core.percentage({ mode: 'share', a: 5, b: 0 }).result), 'a share of zero is not a number');
ok(Number.isNaN(core.percentage({ mode: 'change', a: 0, b: 5 }).result), 'a change from zero is not a number');
for (let i = 0; i < 200; i += 1) {
  const a = pick(0, 100000, 0.01);
  const b = pick(1, 100000, 0.01);
  near(core.percentage({ mode: 'of', a, b }).result, (a * b) / 100, 1e-6, `random ${a}% of ${b}`);
  near(core.percentage({ mode: 'share', a, b }).result, (a / b) * 100, 1e-6, `random share ${a}/${b}`);
  near(core.percentage({ mode: 'change', a, b }).result, ((b - a) / a) * 100, 1e-6, `random change ${a}->${b}`);
}

/* Schedule integrity: the month-by-month rows must stop on the last scheduled
   month, end at a zero balance, and carry no phantom zero-payment row. */
const scheduleCases = [
  ['car loan', { principal: 25000, annualRate: 7.5, years: 5 }],
  ['mortgage', { principal: 200000, annualRate: 6.5, years: 30 }],
  ['short loan', { principal: 12000, annualRate: 8, years: 4 }],
  ['zero rate', { principal: 6000, annualRate: 0, years: 2 }],
  ['random 1', { principal: pick(1000, 90000, 100), annualRate: pick(1, 25, 0.1), years: pick(1, 20) }],
  ['random 2', { principal: pick(1000, 90000, 100), annualRate: pick(1, 25, 0.1), years: pick(1, 20) }],
];
for (const [label, input] of scheduleCases) {
  const out = core.loanPayment(input);
  const rows = out.monthly;
  ok(rows.length === out.months, `${label}: ${rows.length} schedule rows for a ${out.months} month loan`);
  ok(rows[rows.length - 1].balance === 0, `${label}: schedule ends with a balance of ${rows[rows.length - 1].balance}`);
  ok(rows.every((row) => row.payment > 0), `${label}: schedule carries a zero-payment row`);
  near(rows.reduce((sum, row) => sum + row.payment, 0), out.totalPaid, 0.01, `${label}: schedule payments vs total paid`);
  near(rows[rows.length - 1].balance, 0, 1e-9, `${label}: final balance`);
}

console.log(`\n${checks} comparisons, ${failures} failures`);
process.exit(failures ? 1 : 0);
