// Motor de calculadoras de formulário: campos + função que devolve HTML
// campo: { id, r (rótulo), u (unidade), tipo: 'num' (padrão) | 'sel' (op: [[valor, rótulo]]) | 'chk', ficha: 'peso'|'idade'|'cr' (pré-preenche e grava na ficha), def }
import { paciente } from '../patient.js';
import { esc, num, fmt, linha } from './ui.js';

export function calcForm(def) {
  return {
    tipo: 'calc', grupo: def.grupo || 'calc', ...def,
    render(el) {
      const p0 = paciente.get();
      const campo = c => {
        if (c.tipo === 'sel') return `<label class="${c.largo ? 'largo' : ''}">${c.r}<select data-c="${c.id}">${c.op.map(([v, r]) => `<option value="${esc(v)}" ${String(c.def) === String(v) ? 'selected' : ''}>${r}</option>`).join('')}</select></label>`;
        if (c.tipo === 'chk') return `<label class="chk-l largo"><input type="checkbox" data-c="${c.id}" ${c.def ? 'checked' : ''}> ${c.r}</label>`;
        if (c.tipo === 'sexo') return `<label>Sexo<div class="seg" data-sexo-c="${c.id}"><button type="button" data-s="M" class="${p0.sexo === 'M' ? 'on' : ''}">Masc.</button><button type="button" data-s="F" class="${p0.sexo === 'F' ? 'on' : ''}">Fem.</button></div></label>`;
        const v = c.ficha ? (p0[c.ficha] ?? '') : (c.def ?? '');
        return `<label>${c.r}<span class="u">${c.u || ''}</span><input data-c="${c.id}" inputmode="decimal" value="${esc(v)}" placeholder="${esc(c.ph || '')}"></label>`;
      };
      el.innerHTML = `<h1>${esc(def.titulo || def.nome)}</h1>
        ${def.intro ? `<p class="sub">${def.intro}</p>` : ''}
        <section class="sec"><div class="calc-campos">${def.campos.map(campo).join('')}</div></section>
        <div class="f-res"></div>
        ${def.fontes?.length ? `<details class="fontes"><summary>Fontes</summary><ul>${def.fontes.map(f => `<li>${esc(f)}</li>`).join('')}</ul></details>` : ''}
        <p class="aviso">Ferramenta de apoio. Confira antes de prescrever.</p>`;
      const ler = () => {
        const v = {};
        def.campos.forEach(c => {
          if (c.tipo === 'sexo') { v[c.id] = paciente.get().sexo || ''; return; }
          const i = el.querySelector(`[data-c="${c.id}"]`);
          v[c.id] = c.tipo === 'chk' ? i.checked : c.tipo === 'sel' ? i.value : num(i.value);
        });
        return v;
      };
      const atualizar = () => {
        let html;
        try { html = def.calcular(ler(), paciente.get()); } catch (e) { html = `<div class="alerta-dose">Erro no cálculo: ${esc(e.message)}</div>`; }
        el.querySelector('.f-res').innerHTML = html || '';
      };
      el.addEventListener('input', e => {
        const c = def.campos.find(x => x.id === e.target.dataset.c);
        if (c?.ficha) paciente.set({ [c.ficha]: e.target.value.trim() || null });
        atualizar();
      });
      el.addEventListener('change', atualizar);
      el.querySelectorAll('[data-sexo-c] button').forEach(b => b.addEventListener('click', () => {
        const novo = paciente.get().sexo === b.dataset.s ? '' : b.dataset.s;
        paciente.set({ sexo: novo });
        b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.s === novo));
        atualizar();
      }));
      def.montar?.(el, atualizar);
      atualizar();
    },
  };
}

export const vazio = msg => `<p class="sub" style="text-align:center">${msg}</p>`;
export const bloco = (titulo, linhas, cls = '') => `<section class="sec ${cls}">${titulo ? `<h2>${titulo}</h2>` : ''}${linhas}</section>`;
export const lista = (titulo, itens, cls = '') => `<section class="sec ${cls}">${titulo ? `<h2>${titulo}</h2>` : ''}<ul>${itens.map(i => `<li>${i}</li>`).join('')}</ul></section>`;
export const presc = itens => `<section class="sec presc"><h2>Prescrição sugerida</h2><ol>${itens.map(i => `<li>${i}</li>`).join('')}</ol></section>`;
export { linha, fmt, num, esc };
