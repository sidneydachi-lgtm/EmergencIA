import { calc as bic } from './bic.js';
import { calc as sri } from './sri.js';
import { calc as k } from './potassio.js';
import { calc as na } from './sodio.js';
export const CALCS = [bic, sri, k, na];
export const calcPorId = Object.fromEntries(CALCS.map(c => [c.id, c]));
