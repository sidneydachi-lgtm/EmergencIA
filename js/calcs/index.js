import { calc as bic } from './bic.js';
import { calc as sri } from './sri.js';
import { calc as k } from './potassio.js';
import { calc as na } from './sodio.js';
import { SCORES, SCORES_DO_DIAG } from './scores.js';
export const CALCS = [bic, sri, k, na];
export { SCORES, SCORES_DO_DIAG };
export const calcPorId = Object.fromEntries([...CALCS, ...SCORES].map(c => [c.id, c]));
