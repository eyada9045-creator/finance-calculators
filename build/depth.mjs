/* Depth layer: the material that turns each calculator page from a form into a
   worked reference. Split by topic so the files stay reviewable. */

import { depthLoans } from './depth-loans.mjs';
import { depthMoney } from './depth-money.mjs';
import { depthInvesting } from './depth-investing.mjs';

export const DEPTH = { ...depthLoans, ...depthMoney, ...depthInvesting };
