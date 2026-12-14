// EmergêncIA — telas do módulo Antibióticos
import { paciente, num, fmt, clcr, resumo } from './patient.js';
import { ANTIBIOTICOS, atbPorId, faixaRenal, POR_FOCO, FONTES_ATB } from './data/antibioticos.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const sigla = n => norm(n).replace(/[^a-z]/g, '').slice(0, 3).toUpperCase();

export function viewAtbLista(main, { aba = 'drogas' } = {}) {
  const desenhar = (q = '') => {
    const cl = clcr(paciente.get());
    const classes = [...new Set(ANTIBIOTICOS.map(a => a.classe))];
    const vis = q ? ANTIBIOTICOS.filter(a => norm(a.nome + ' ' + a.marcas + ' ' + a.classe).includes(norm(q))) : ANTIBIOTICOS;
    main.innerHTML = `<a class="voltar" href="#/">‹ Início</a><h1>💊 Antibióticos</h1>
      <p class="sub">${cl != null ? `ClCr da ficha: <b>${fmt(cl, 0)} mL/min</b> (as doses ajustadas aparecem em cada droga)` : '<a href="#/paciente">Preencha idade, peso, sexo e creatinina na ficha</a> para ver a dose ajustada automaticamente'}</p>
      <div class="abas"><button class="aba ${aba === 'drogas' ? 'on' : ''}" data-ab="drogas">Por droga</button><button class="aba ${aba === 'foco' ? 'on' : ''}" data-ab="foco">Por foco</button></div>
      ${aba === 'drogas' ? `<input class="atb-q" id="atb-q" placeholder="Buscar medicamento ou nome comercial" value="${esc(q)}">
        ${classes.map(c => { const l = vis.filter(a => a.classe === c); return l.length ? `<h2>${esc(c)}</h2><div class="lista">${l.map(a => {
          const f = faixaRenal(a, cl);
          return `<a class="item atb-item" href="#/a/${a.id}"><span class="atb-sig">${sigla(a.nome)}</span><span class="atb-tx"><span class="item-nome">${esc(a.nome)}</span><span class="via">${esc(a.marcas)}</span>${f && f[1] !== 'Dose habitual' && !/^Sem ajuste/.test(f[1]) && !/^Dose habitual( de 8\/8 h| 1x\/dia)?$/.test(f[1]) ? `<span class="atb-aj">ClCr ${fmt(cl, 0)}: ${f[1]}</span>` : ''}</span></a>`;
        }).join('')}</div>` : ''; }).join('')}`
        : POR_FOCO.map(f => `<section class="sec"><h2>${esc(f.foco)}</h2><ul>${f.itens.map(i => `<li>${i}</li>`).join('')}</ul>
          <div class="chips-atb">${f.atb.map(id => atbPorId['atb-' + id] ? `<a class="chip-sel" href="#/a/atb-${id}">${esc(atbPorId['atb-' + id].nome)}</a>` : '').join('')}</div></section>`).join('')
          + '<p class="aviso">Esquemas empíricos gerais. Ajuste à epidemiologia local (CCIH), às culturas e à função renal.</p>'}
      <details class="fontes"><summary>Fontes</summary><ul>${FONTES_ATB.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
    main.querySelectorAll('[data-ab]').forEach(b => b.addEventListener('click', () => { aba = b.dataset.ab; desenhar(); }));
    const inp = main.querySelector('#atb-q');
    if (inp) inp.addEventListener('input', () => { const pos = inp.selectionStart; desenhar(inp.value); const n = main.querySelector('#atb-q'); n.focus(); n.setSelectionRange(pos, pos); });
  };
  desenhar();
}

export function viewAtb(main, id, { toast }) {
  const a = atbPorId[id];
  if (!a) { location.hash = '#/atb'; return; }
  const desenhar = () => {
    const p = paciente.get();
    const cl = clcr(p), w = num(p.peso);
    const f = faixaRenal(a, cl);
    const linhaPeso = a.peso ? (w > 0 ? a.peso.map(([r, mgkg, max, un]) => {
      const v = mgkg * w, cap = max && v > max;
      return `<div class="atb-l"><span>${r}</span><b>${fmt(cap ? max : v, v < 10 ? 1 : 0)} ${un}${cap ? ' (máx.)' : ''}</b></div>`;
    }).join('') : '<p class="falta">Informe o peso na ficha para calcular a dose por kg.</p>') : '';
    main.innerHTML = `<a class="voltar" href="javascript:history.back()">‹ Voltar</a>
      <h1>${esc(a.nome)}</h1><p class="sub">${esc(a.classe)} · ${esc(a.marcas)}</p>
      <section class="sec destaque"><h2>Dose para este paciente</h2>
        ${resumo(p) ? `<p class="sub">${esc(resumo(p))}</p>` : ''}
        <div class="atb-l"><span>ClCr (Cockcroft-Gault)</span><b>${cl != null ? fmt(cl, 0) + ' mL/min' : '<a href="#/paciente">preencher ficha</a>'}</b></div>
        ${f ? `<div class="atb-dose">${f[1]}</div>` : ''}
        ${linhaPeso}</section>
      <section class="sec"><h2>Dose habitual</h2><p>${a.usual}</p><p class="sub">Apresentação: ${esc(a.apres)}</p></section>
      <section class="sec"><h2>Ajuste renal</h2><table class="tab atb-tab"><tr><th>ClCr (mL/min)</th><th>Dose</th></tr>
        ${a.ajuste.map(([min, t], i) => { const sup = i ? a.ajuste[i - 1][0] - 1 : null; const faixa = a.ajuste.length === 1 ? 'Qualquer' : i === 0 ? `≥ ${min}` : min === 0 ? `&lt; ${a.ajuste[i - 1][0]}` : `${min}–${sup}`;
          return `<tr class="${f && f[0] === min && f[1] === t ? 'on' : ''}"><td>${faixa}</td><td>${t}</td></tr>`; }).join('')}
        <tr><td>Hemodiálise</td><td>${a.hd}</td></tr></table></section>
      ${a.infusao ? `<section class="sec"><h2>Diluição e infusão</h2><p>${a.infusao}</p></section>` : ''}
      <section class="sec"><h2>Espectro</h2><p>${a.espectro}</p></section>
      ${a.obs?.length ? `<section class="sec"><h2>Cuidados</h2><ul>${a.obs.map(o => `<li>${o}</li>`).join('')}</ul></section>` : ''}
      <button class="btn-pri" id="atb-copiar" style="width:100%">⧉ Copiar dose</button>
      <p class="aviso">Confirme com a CCIH/farmácia do serviço. A dose de ataque nunca é reduzida pela função renal.</p>`;
    main.querySelector('#atb-copiar').addEventListener('click', () => {
      const txt = `${a.nome}: ${f ? f[1].replace(/<[^>]+>/g, '') + (cl != null ? ` (ClCr ${fmt(cl, 0)} mL/min)` : '') : a.usual.replace(/<[^>]+>/g, '')}`;
      navigator.clipboard?.writeText(txt).then(() => toast('Dose copiada'), () => toast('Não foi possível copiar'));
    });
  };
  desenhar();
  return paciente.onChange(desenhar);
}
