/* The home page hero calculator. Reads the three inputs, recomputes on every
   change, and writes the payment, total interest and total paid. The markup is
   server-rendered with the same maths, so the numbers are correct before this
   script runs and stay correct if it never does. */

import { fmtMoney } from './format.js';

const form = document.querySelector('[data-hero-calc]');

if (form) {
  const { CALCS } = await import('./calculators.js');
  const calc = CALCS['loan-payment'];
  const amountInput = form.querySelector('#hero-amount');
  const rateInput = form.querySelector('#hero-rate');
  const yearsInput = form.querySelector('#hero-years');
  const payment = document.getElementById('hero-payment');
  const interest = document.getElementById('hero-interest');
  const total = document.getElementById('hero-total');
  const note = document.getElementById('hero-note');

  form.addEventListener('submit', (event) => event.preventDefault());

  function render() {
    const values = {
      principal: Number(amountInput.value),
      annualRate: Number(rateInput.value),
      years: Number(yearsInput.value),
    };
    const valid =
      Number.isFinite(values.principal) &&
      Number.isFinite(values.annualRate) &&
      Number.isFinite(values.years) &&
      values.principal > 0 &&
      values.years > 0 &&
      values.annualRate >= 0;

    if (!valid) {
      payment.textContent = 'No result';
      interest.textContent = 'No result';
      total.textContent = 'No result';
      note.textContent = 'Enter a loan amount above zero, a rate and a term in years.';
      return;
    }

    const result = calc.compute(values);
    payment.textContent = fmtMoney(result.payment);
    interest.textContent = fmtMoney(result.totalInterest);
    total.textContent = fmtMoney(result.totalPaid);
    note.textContent = 'Example values. Estimates only.';
  }

  form.addEventListener('input', render);
  render();
}
