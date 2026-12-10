/* The calculator registry the pages and the build script both read. */

import { loanCalculators } from './calcs-loans.js';
import { investingCalculators } from './calcs-investing.js';
import { moneyCalculators } from './calcs-money.js';

export const CALCS = {
  ...loanCalculators,
  ...investingCalculators,
  ...moneyCalculators,
};
