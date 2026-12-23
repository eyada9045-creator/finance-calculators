/*
 * Finance calculator math.
 * Pure functions: no DOM, no formatting, no rounding of intermediate values.
 * Every function returns plain numbers; rounding to cents happens at display time.
 *
 * Rate conventions used across the site (stated on each page):
 *  - Loans, mortgages, credit cards, savings and retirement: the annual rate is a
 *    nominal rate divided by 12 to get the monthly rate.
 *  - Compound interest: the annual rate is nominal, compounded at the frequency the
 *    visitor selects. Monthly deposits use the effective monthly rate that follows
 *    from that frequency: (1 + r/m)^(m/12) - 1.
 */

export function monthlyNominalRate(annualPercent) {
  return annualPercent / 100 / 12;
}

export function effectiveMonthlyRate(annualPercent, periodsPerYear) {
  const periodic = annualPercent / 100 / periodsPerYear;
  return Math.pow(1 + periodic, periodsPerYear / 12) - 1;
}

export function effectiveAnnualRate(annualPercent, periodsPerYear) {
  return Math.pow(1 + annualPercent / 100 / periodsPerYear, periodsPerYear) - 1;
}

/**
 * Level payment that fully repays `principal` over `periods` periods.
 * Annuity (ordinary annuity) formula: P * r / (1 - (1 + r)^-n).
 */
export function annuityPayment(principal, rate, periods) {
  if (!(periods > 0) || !isFinite(periods)) return NaN;
  if (rate === 0) return principal / periods;
  return (principal * rate) / (1 - Math.pow(1 + rate, -periods));
}

/**
 * Month-by-month amortization. The final payment is reduced to whatever is left,
 * so the schedule always ends at exactly zero. Returns cleared:false when the
 * payment never covers the interest.
 */
export function amortize(principal, rate, payment, maxPeriods = 1200) {
  const rows = [];
  let balance = principal;
  let interestTotal = 0;
  let paidTotal = 0;

  for (let month = 1; month <= maxPeriods; month += 1) {
    const interest = balance * rate;
    const available = payment - interest;
    if (!(available > 0)) {
      return { rows, months: Infinity, interestTotal: Infinity, paidTotal: Infinity, cleared: false };
    }
    const principalPart = Math.min(available, balance);
    const amountPaid = principalPart + interest;
    balance = Math.max(0, balance - principalPart);
    /* The payment is built to clear the loan on its last month, so anything
       left over after that month is floating point noise, never money: it
       shows up below a hundredth of a cent across thousands of random loans.
       Snapping it to zero stops a phantom extra payment row appearing at the
       end of a schedule that has already been paid off. */
    if (balance < 1e-6) balance = 0;
    interestTotal += interest;
    paidTotal += amountPaid;
    rows.push({ month, interest, principal: principalPart, payment: amountPaid, balance });
    if (balance <= 0) {
      return { rows, months: month, interestTotal, paidTotal, cleared: true };
    }
  }
  return { rows, months: Infinity, interestTotal: Infinity, paidTotal: Infinity, cleared: false };
}

/** Collapse a monthly schedule into calendar-year rows for display. */
export function yearlySummary(rows) {
  const years = [];
  rows.forEach((row) => {
    const index = Math.ceil(row.month / 12);
    if (!years[index - 1]) {
      years[index - 1] = { year: index, payment: 0, interest: 0, principal: 0, balance: row.balance };
    }
    const bucket = years[index - 1];
    bucket.payment += row.payment;
    bucket.interest += row.interest;
    bucket.principal += row.principal;
    bucket.balance = row.balance;
  });
  return years;
}

/* 1. Loan payment ------------------------------------------------------- */
export function loanPayment({ principal, annualRate, years }) {
  const months = Math.round(years * 12);
  const monthlyRate = monthlyNominalRate(annualRate);
  const payment = annuityPayment(principal, monthlyRate, months);
  const run = amortize(principal, monthlyRate, payment, months + 1);
  return {
    months,
    monthlyRate,
    payment,
    totalPaid: run.paidTotal,
    totalInterest: run.interestTotal,
    schedule: yearlySummary(run.rows),
    // The month-by-month rows, used by the amortization page. Same run as the
    // yearly summary, so the two can never disagree.
    monthly: run.rows.map(({ month, payment, interest, principal, balance }) => ({
      month,
      payment,
      interest,
      principal,
      balance,
    })),
  };
}

/* 2. Mortgage payment --------------------------------------------------- */
export function mortgagePayment({ principal, annualRate, years, annualTax = 0, annualInsurance = 0 }) {
  const loan = loanPayment({ principal, annualRate, years });
  const monthlyTax = annualTax / 12;
  const monthlyInsurance = annualInsurance / 12;
  return {
    ...loan,
    monthlyPrincipalAndInterest: loan.payment,
    monthlyTax,
    monthlyInsurance,
    monthlyTotal: loan.payment + monthlyTax + monthlyInsurance,
  };
}

/* 3. Compound interest -------------------------------------------------- */
export function compoundInterest({ initial, monthlyContribution, annualRate, years, periodsPerYear }) {
  const months = Math.round(years * 12);
  const monthlyRate = effectiveMonthlyRate(annualRate, periodsPerYear);
  const growth = Math.pow(1 + monthlyRate, months);
  const depositGrowth =
    monthlyRate === 0 ? monthlyContribution * months : monthlyContribution * ((growth - 1) / monthlyRate);
  const futureValue = initial * growth + depositGrowth;
  const contributions = initial + monthlyContribution * months;
  return {
    months,
    monthlyRate,
    effectiveAnnual: effectiveAnnualRate(annualRate, periodsPerYear),
    futureValue,
    contributions,
    interest: futureValue - contributions,
  };
}

/* 3b. Simple interest --------------------------------------------------- */
/**
 * Simple interest: charged on the original amount for the whole term, never on
 * interest already earned. I = P x r x t, with r the annual rate as a decimal
 * and t the term in years. Time is a plain multiplier, so a fraction of a year
 * earns that fraction of the yearly interest, and nothing is divided by twelve.
 */
export function simpleInterest({ principal, annualRate, years }) {
  const rate = annualRate / 100;
  const yearlyInterest = principal * rate;
  const interest = yearlyInterest * years;
  return {
    months: years * 12,
    rate,
    interest,
    total: principal + interest,
    yearlyInterest,
    shareOfPrincipal: principal > 0 ? interest / principal : NaN,
  };
}

/* 4. Savings goal ------------------------------------------------------- */
export function savingsGoal({ target, current, annualRate, monthlyContribution, monthsGoal }) {
  const monthlyRate = monthlyNominalRate(annualRate);
  const goalMonths = Math.round(monthsGoal);
  let monthsToReach;

  if (current >= target) {
    monthsToReach = 0;
  } else if (monthlyRate === 0) {
    monthsToReach = monthlyContribution > 0 ? Math.ceil((target - current) / monthlyContribution) : Infinity;
  } else if (monthlyContribution > 0) {
    const ratio =
      (target * monthlyRate + monthlyContribution) / (current * monthlyRate + monthlyContribution);
    monthsToReach = ratio <= 1 ? 0 : Math.ceil(Math.log(ratio) / Math.log(1 + monthlyRate));
  } else {
    monthsToReach = Infinity;
  }

  const growth = Math.pow(1 + monthlyRate, goalMonths);
  const requiredMonthly =
    monthlyRate === 0
      ? Math.max(0, (target - current) / goalMonths)
      : Math.max(0, ((target - current * growth) * monthlyRate) / (growth - 1));

  const projected =
    current * growth +
    (monthlyRate === 0
      ? monthlyContribution * goalMonths
      : monthlyContribution * ((growth - 1) / monthlyRate));

  return { monthlyRate, monthsToReach, goalMonths, requiredMonthly, projected };
}

/* 5. Early loan payoff -------------------------------------------------- */
export function earlyPayoff({ principal, annualRate, years, extraMonthly }) {
  const base = loanPayment({ principal, annualRate, years });
  const monthlyRate = base.monthlyRate;
  const accelerated = amortize(principal, monthlyRate, base.payment + extraMonthly, base.months + 600);
  return {
    baseMonths: base.months,
    basePayment: base.payment,
    baseInterest: base.totalInterest,
    baseTotalPaid: base.totalPaid,
    monthsWithExtra: accelerated.months,
    paymentWithExtra: base.payment + extraMonthly,
    interestWithExtra: accelerated.interestTotal,
    totalPaidWithExtra: accelerated.paidTotal,
    monthsSaved: base.months - accelerated.months,
    interestSaved: base.totalInterest - accelerated.interestTotal,
  };
}

/* 6. ROI ---------------------------------------------------------------- */
export function roi({ cost, finalValue, years }) {
  const profit = finalValue - cost;
  const totalReturn = (profit / cost) * 100;
  const annualized = (Math.pow(finalValue / cost, 1 / years) - 1) * 100;
  return { profit, totalReturn, annualized };
}

/* 7. CAGR --------------------------------------------------------------- */
export function cagr({ startValue, endValue, years }) {
  const multiple = endValue / startValue;
  return {
    multiple,
    totalGrowth: (multiple - 1) * 100,
    cagr: (Math.pow(multiple, 1 / years) - 1) * 100,
  };
}

/* 8. Discount ----------------------------------------------------------- */
export function discount({ price, discountPercent }) {
  const saved = (price * discountPercent) / 100;
  return { saved, finalPrice: price - saved };
}

/* 8b. Percentage --------------------------------------------------------- */
/**
 * The three percentage questions people actually ask, behind one tool.
 * of:     a per cent of b
 * share:  a as a percentage of b
 * change: the percentage change from a to b
 * A zero base is reported as NaN rather than Infinity, and the page blocks the
 * input instead of printing it.
 */
export function percentage({ a, b, mode }) {
  if (mode === 'share') {
    const share = b === 0 ? NaN : (a / b) * 100;
    return { mode, result: share, part: a, whole: b };
  }
  if (mode === 'change') {
    const change = a === 0 ? NaN : ((b - a) / a) * 100;
    return { mode, result: change, from: a, to: b, difference: b - a };
  }
  const value = (b * a) / 100;
  return { mode: 'of', result: value, percent: a, base: b };
}

/* 9. Sales tax / VAT ---------------------------------------------------- */
export function salesTax({ amount, ratePercent, mode }) {
  const rate = ratePercent / 100;
  if (mode === 'extract') {
    const net = amount / (1 + rate);
    return { net, tax: amount - net, gross: amount, rate };
  }
  const tax = amount * rate;
  return { net: amount, tax, gross: amount + tax, rate };
}

/* 10. Loan comparison --------------------------------------------------- */
export function loanOffer({ principal, annualRate, years, fees }) {
  const loan = loanPayment({ principal, annualRate, years });
  return {
    monthlyPayment: loan.payment,
    months: loan.months,
    totalInterest: loan.totalInterest,
    fees,
    totalCost: loan.totalPaid + fees,
  };
}

export function loanComparison({ principal, a, b }) {
  const offerA = loanOffer({ principal, ...a });
  const offerB = loanOffer({ principal, ...b });
  return { a: offerA, b: offerB, difference: Math.abs(offerA.totalCost - offerB.totalCost) };
}

/* 11. Credit card payoff ------------------------------------------------ */
export function creditCardPayoff({ balance, apr, payment, higherPayment }) {
  const monthlyRate = monthlyNominalRate(apr);
  const base = amortize(balance, monthlyRate, payment, 1200);
  const higher = amortize(balance, monthlyRate, higherPayment, 1200);
  return {
    monthlyRate,
    months: base.months,
    interest: base.interestTotal,
    totalPaid: base.paidTotal,
    cleared: base.cleared,
    minimumCovered: payment > balance * monthlyRate,
    higherMonths: higher.months,
    higherInterest: higher.interestTotal,
    higherCleared: higher.cleared,
    monthsSaved: higher.cleared && base.cleared ? base.months - higher.months : NaN,
    interestSaved: higher.cleared && base.cleared ? base.interestTotal - higher.interestTotal : NaN,
  };
}

/* 12. Retirement projection --------------------------------------------- */
export function retirementProjection({
  currentAge,
  retirementAge,
  currentSavings,
  monthlyContribution,
  annualReturn,
}) {
  const months = Math.round((retirementAge - currentAge) * 12);
  const monthlyRate = monthlyNominalRate(annualReturn);
  const growth = Math.pow(1 + monthlyRate, months);
  const depositGrowth =
    monthlyRate === 0 ? monthlyContribution * months : monthlyContribution * ((growth - 1) / monthlyRate);
  const projected = currentSavings * growth + depositGrowth;
  const contributions = currentSavings + monthlyContribution * months;
  return { months, monthlyRate, projected, contributions, growth: projected - contributions };
}
