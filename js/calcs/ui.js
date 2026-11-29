// Componentes compartilhados das calculadoras
import { paciente, num, fmt } from '../patient.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Campo rápido de peso ligado à ficha
export function campoPeso(extra = '') {
  return `<div class="peso-rapido">
    <label>Peso <input class="peso-rapido-in" inputmode="decimal" value="${esc(paciente.get().peso ?? '')}" placeholder="kg"> kg</label>
    ${extra}<a href="#/paciente">ficha ›</a></div>`;
}

export function ligarPeso(el) {
  el.querySelectorAll('.peso-rapido-in').forEach(i =>
    i.addEventListener('input', () => paciente.set({ peso: i.value.trim() || null })));
}

export function linha(rotulo, valor, cls = '') {
  return `<div class="der ${cls}"><span>${rotulo}</span><b>${valor}</b></div>`;
}

export { num, fmt };
