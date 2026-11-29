// Helpers de texto/dose usados no conteúdo clínico
import { num, fmt, porKg, clcr } from '../patient.js';

export const FALTA = '<span class="falta">informe o peso</span>';
export const peso = p => num(p.peso);
export const idade = p => num(p.idade);
export { fmt, clcr, porKg, num };

// dose por kg -> "<b>7 mg</b>"
export function kg(p, d, un, { max = null, casas = 0 } = {}) {
  const r = porKg(d, { max, p });
  if (!r) return FALTA;
  return `<b class="calc">${fmt(r.valor, casas)} ${un}</b>${r.limitado ? ' <span class="tag-max">dose máx.</span>' : ''}`;
}
export function faixaKg(p, a, b, un, { max = null, casas = 0 } = {}) {
  const w = peso(p);
  if (!(w > 0)) return FALTA;
  const lim = v => (max != null ? Math.min(v, max) : v);
  return `<b class="calc">${fmt(lim(a * w), casas)}–${fmt(lim(b * w), casas)} ${un}</b>`;
}
export const c = (v, un, casas = 0) => `<b class="calc">${fmt(v, casas)} ${un}</b>`;
export const bic = (id, nome) => `<a href="#/c/calc-bic/${id}">${nome} em BIC ›</a>`;
export const link = (id, nome) => `<a href="#/d/${id}">${nome} ›</a>`;
