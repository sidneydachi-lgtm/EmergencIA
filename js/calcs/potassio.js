// Reposição de potássio (hipocalemia)
import { paciente, clcr } from '../patient.js';
import { linha, esc, num, fmt } from './ui.js';

// Estimativa grosseira: queda de ~0,27 mEq/L para cada 100 mEq de déficit corporal
export function deficitK(k) {
  if (!(k > 0) || k >= 3.5) return 0;
  return ((3.5 - k) / 0.27) * 100;
}

export function classificaK(k) {
  if (k == null) return null;
  if (k >= 3.5) return { nome: 'Normal ou alto', cls: '' };
  if (k >= 3.0) return { nome: 'Hipocalemia leve (3,0–3,4)', cls: 'atenc' };
  if (k >= 2.5) return { nome: 'Hipocalemia moderada (2,5–2,9)', cls: 'grave' };
  return { nome: 'Hipocalemia grave (< 2,5)', cls: 'grave' };
}

export const calc = {
  id: 'calc-k',
  tipo: 'calc',
  nome: 'Reposição de potássio (hipocalemia)',
  siglas: ['KCl', 'HipoK'],
  sinonimos: ['potassio baixo', 'hipocalemia', 'hipopotassemia', 'reposicao de potassio', 'cloreto de potassio', 'K baixo'],
  descricao: 'Via oral ou IV, velocidade máxima e prescrição pronta',
  render(el) {
    el.innerHTML = `<h1>Reposição de potássio</h1>
      <section class="sec"><div class="calc-campos">
        <label>K sérico<span class="u">mEq/L</span><input id="k-k" inputmode="decimal"></label>
        <label>Mg sérico (opcional)<span class="u">mg/dL</span><input id="k-mg" inputmode="decimal"></label>
      </div>
      <label class="chk-l"><input type="checkbox" id="k-grave"> Arritmia, alteração de ECG, fraqueza importante ou paralisia</label>
      <label class="chk-l"><input type="checkbox" id="k-vo"> Não pode usar a via oral</label>
      <label class="chk-l"><input type="checkbox" id="k-cvc"> Tem acesso venoso central</label>
      </section><div id="k-res"></div>`;
    const $ = s => el.querySelector(s);
    const atualizar = () => {
      const k = num($('#k-k').value), mg = num($('#k-mg').value);
      const grave = $('#k-grave').checked, semVO = $('#k-vo').checked, cvc = $('#k-cvc').checked;
      const res = $('#k-res');
      if (k == null) { res.innerHTML = '<p class="sub" style="text-align:center">Informe o K sérico.</p>'; return; }
      const c = classificaK(k);
      if (k >= 3.5) { res.innerHTML = `<section class="sec">${linha('Classificação', c.nome)}<p class="sub">Não há indicação de reposição. Se o K estiver acima de 5,0, ver a conduta de hipercalemia.</p></section>`; return; }
      const def = deficitK(k);
      const cl = clcr(paciente.get());
      const iv = k < 3.0 || grave || semVO;
      const presc = [];
      if (!iv) {
        presc.push('KCl xarope 6% (12 mEq/15 mL): 15–30 mL VO 2–3×/dia, diluído em água ou suco, após as refeições');
        presc.push('ou KCl comprimido 600 mg (8 mEq): 2 cp VO 2–3×/dia');
        presc.push('Total habitual: 40–100 mEq/dia, divididos (no máx. ~40 mEq por tomada)');
      } else {
        if (cvc && (k < 2.5 || grave)) {
          presc.push('<b>Acesso central, com monitorização cardíaca</b>: SF 0,9% 100 mL + KCl 19,1% 8 mL (20 mEq) IV em 1 h (20 mEq/h). Repetir conforme o K');
        }
        presc.push(`<b>Veia periférica</b>: SF 0,9% 1000 mL + KCl 19,1% 16 mL (40 mEq) IV a 250 mL/h (10 mEq/h, 40 mEq/L)`);
        presc.push('ou SF 0,9% 500 mL + KCl 19,1% 8 mL (20 mEq) IV em 2 h');
        presc.push('Associar a via oral assim que possível');
      }
      if (mg != null && mg < 2) presc.push('Mg baixo (corrigir primeiro, senão o K não sobe): MgSO₄ 50% 4 mL (2 g) + SF 0,9% 100 mL IV em 1 h');
      else if (mg == null) presc.push('Dosar o magnésio: a hipomagnesemia impede a correção do K');
      presc.push(iv ? 'Dosar o K após cada 40–60 mEq IV (ou a cada 2–4 h na grave)' : 'Dosar o K em 24–72 h');

      res.innerHTML = `<section class="sec">
          ${linha('Classificação', c.nome, c.cls)}
          ${linha('Déficit corporal estimado', `~${fmt(Math.round(def / 10) * 10, 0)} mEq`)}
          ${linha('Via sugerida', iv ? 'Intravenosa' : 'Oral')}
          ${cl != null ? linha('ClCr', `${fmt(cl, 0)} mL/min`, cl < 30 ? 'grave' : '') : ''}
          <p class="sub">A estimativa do déficit é grosseira (redistribuição, acidose e insulina alteram o K). Reponha em etapas e redose.</p>
        </section>
        ${cl != null && cl < 30 ? '<div class="alerta-dose">⚠ Função renal reduzida: repor com cautela, em doses menores, e redosar com mais frequência.</div>' : ''}
        <section class="sec presc"><h2>Prescrição sugerida</h2><ol>${presc.map(x => `<li>${x}</li>`).join('')}</ol></section>
        <section class="sec destaque"><h2>Limites de segurança</h2><ul>
          <li>Veia periférica: até <b>10 mEq/h</b> e concentração de até 40–60 mEq/L (dói e causa flebite)</li>
          <li>Acesso central: até <b>20 mEq/h</b> com monitorização (até 40 mEq/h só em arritmia com risco de vida)</li>
          <li>Diluir em SF 0,9%, não em soro glicosado (a glicose estimula a insulina e baixa ainda mais o K)</li>
          <li><b>Nunca</b> fazer KCl em bolus ou sem diluir. KCl 19,1%: 1 mL ≈ 2,5 mEq</li>
        </ul></section>
        <details class="fontes"><summary>Fontes</summary><ul><li>Kardalas E et al. Hypokalemia: a clinical update. Endocr Connect 2018</li><li>Medicina de Emergência: abordagem prática, HC-FMUSP, 18ª ed. (Drive)</li></ul></details>`;
    };
    el.addEventListener('input', atualizar);
    atualizar();
    return paciente.onChange(atualizar);
  },
};
