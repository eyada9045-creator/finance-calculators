/* Display formatting. Every helper returns an em dash for non-finite input so a
   result panel can never show NaN or Infinity. */

const moneyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const moneyWholeFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const numberFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export function fmtMoney(value) {
  return Number.isFinite(value) ? moneyFmt.format(value) : 'n/a';
}

export function fmtMoneyWhole(value) {
  return Number.isFinite(value) ? moneyWholeFmt.format(value) : 'n/a';
}

export function fmtPct(value, digits = 2) {
  return Number.isFinite(value) ? `${value.toFixed(digits)}%` : 'n/a';
}

export function fmtNumber(value, digits = 0) {
  if (!Number.isFinite(value)) return 'n/a';
  return digits === 0 ? numberFmt.format(value) : value.toFixed(digits);
}

export function monthsText(months) {
  if (!Number.isFinite(months)) return 'n/a';
  const total = Math.max(0, Math.round(months));
  if (total === 0) return '0 months';
  const years = Math.floor(total / 12);
  const rest = total % 12;
  const parts = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
  if (rest > 0) parts.push(`${rest} ${rest === 1 ? 'month' : 'months'}`);
  return parts.join(' ');
}

export function addMonths(from, months) {
  if (!Number.isFinite(months)) return 'n/a';
  const date = new Date(from.getFullYear(), from.getMonth() + Math.round(months), 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function hero(label, value, sub) {
  return `<div class="result-hero">
  <p class="result-label">${label}</p>
  <p class="result-value" data-testid="primary-result">${value}</p>
  ${sub ? `<p class="result-sub">${sub}</p>` : ''}
</div>`;
}

export function rows(items) {
  return `<dl class="result-rows">${items
    .map(
      ([label, value]) =>
        `<div class="result-row"><dt>${label}</dt><dd>${value}</dd></div>`
    )
    .join('')}</dl>`;
}

export function note(text) {
  return `<p class="result-note">${text}</p>`;
}

export function success(text) {
  return `<p class="result-success">${text}</p>`;
}

export function warning(text) {
  return `<p class="result-warning">${text}</p>`;
}
