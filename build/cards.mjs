/* Home page card content: the category pill, the icon, three bullets and the
   button label for each calculator. Kept apart from the calculator copy so the
   grid can be restyled without touching the pages themselves. */

const icon = (paths) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

export const CARD_META = {
  'loan-payment': {
    category: 'Borrowing',
    cta: 'Use loan calculator',
    icon: icon('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v5M17.5 9.5v5"/>'),
    bullets: [
      'Monthly payment and total interest',
      'Full amortization schedule',
      'Effect of an extra payment',
    ],
  },
  'mortgage-payment': {
    category: 'Home buying',
    cta: 'Use mortgage calculator',
    icon: icon('<path d="M4 10.5 12 4l8 6.5"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>'),
    bullets: [
      'Principal, interest, tax and insurance',
      'Thirty-year against fifteen-year',
      'Total interest over the term',
    ],
  },
  'compound-interest': {
    category: 'Investing',
    cta: 'Use compound calculator',
    icon: icon('<path d="M4 18V6"/><path d="M4 18h16"/><path d="M7 15l4-4 3 3 5-6"/>'),
    bullets: [
      'Lump sum plus monthly deposits',
      'Monthly, quarterly or annual',
      'Contributions against interest',
    ],
  },
  'savings-goal': {
    category: 'Saving',
    cta: 'Use savings calculator',
    icon: icon('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>'),
    bullets: [
      'Months to reach a target',
      'Monthly amount needed',
      'What a higher rate changes',
    ],
  },
  'early-loan-payoff': {
    category: 'Payoff planning',
    cta: 'Use payoff calculator',
    icon: icon('<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4h-4"/><path d="M12 8v4l3 2"/>'),
    bullets: [
      'Months saved by paying more',
      'Interest saved',
      'The new payoff date',
    ],
  },
  roi: {
    category: 'Investing',
    cta: 'Use ROI calculator',
    icon: icon('<path d="M3 19h18"/><rect x="5" y="11" width="3.5" height="8" rx="1"/><rect x="10.5" y="6" width="3.5" height="13" rx="1"/><rect x="16" y="9" width="3.5" height="10" rx="1"/>'),
    bullets: [
      'Total return on a sale',
      'Annualized return',
      'Profit after fees',
    ],
  },
  cagr: {
    category: 'Investing',
    cta: 'Use CAGR calculator',
    icon: icon('<path d="M6 18 18 6"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>'),
    bullets: [
      'Steady yearly growth rate',
      'Any start and end value',
      'Against the average return',
    ],
  },
  'discount-calculator': {
    category: 'Everyday money',
    cta: 'Use discount calculator',
    icon: icon('<path d="M4 12.5V5a1 1 0 0 1 1-1h7.5L20 11.5a1.5 1.5 0 0 1 0 2L14 20a1.5 1.5 0 0 1-2 0L4 12.5Z"/><circle cx="8.5" cy="8.5" r="1.2"/>'),
    bullets: [
      'Sale price from a discount',
      'Amount saved at any rate',
      'What you pay after the sale',
    ],
  },
  'sales-tax-vat': {
    category: 'Everyday money',
    cta: 'Use tax calculator',
    icon: icon('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/>'),
    bullets: [
      'Add tax to a net price',
      'Extract tax from a total',
      'US sales tax or VAT',
    ],
  },
  'loan-comparison': {
    category: 'Borrowing',
    cta: 'Use comparison calculator',
    icon: icon('<rect x="4" y="6" width="6" height="12" rx="1"/><rect x="14" y="9" width="6" height="9" rx="1"/>'),
    bullets: [
      'Two offers side by side',
      'Fees counted in the total',
      'Which one costs less',
    ],
  },
  'credit-card-payoff': {
    category: 'Card payoff',
    cta: 'Use payoff calculator',
    icon: icon('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/><path d="M7 15h4"/>'),
    bullets: [
      'Months to clear a balance',
      'Interest at your card APR',
      'What a higher payment saves',
    ],
  },
  'retirement-savings': {
    category: 'Retirement',
    cta: 'Use retirement calculator',
    icon: icon('<path d="M12 3c4.4 0 8 3.6 8 8H4c0-4.4 3.6-8 8-8Z"/><path d="M12 11v7a2 2 0 0 0 4 0"/>'),
    bullets: [
      'Balance at retirement',
      'Contributions against growth',
      'Earlier and later start dates',
    ],
  },
};
