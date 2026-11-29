// Distúrbios do sódio: Adrogué-Madias e déficit de água livre
import { paciente } from '../patient.js';
import { campoPeso, ligarPeso, linha, esc, num, fmt } from './ui.js';

export const SOLUCOES = [
  { id: 'nacl3', nome: 'NaCl 3%', na: 513 },
  { id: 'sf09', nome: 'SF 0,9%', na: 154 },
  { id: 'rl', nome: 'Ringer lactato', na: 130 },
  { id: 'sf045', nome: 'SF 0,45%', na: 77 },
  { id: 'sg5', nome: 'SG 5% / água livre', na: 0 },
];

// Água corporal total (L)
export function act(peso, idade, sexo) {
  if (!(peso > 0) || !sexo) return null;
  const idoso = idade >= 65;
  const f = sexo === 'M' ? (idoso ? 0.5 : 0.6) : (idoso ? 0.45 : 0.5);
  return peso * f;
}

// Variação do Na sérico com 1 L da solução (Adrogué-Madias)
export function deltaNa(naInf, naSerico, actL) {
  return (naInf - naSerico) / (actL + 1);
}

export function deficitAgua(na, actL) {
  return actL * (na / 140 - 1);
}

export const calc = {
  id: 'calc-na',
  tipo: 'calc',
  nome: 'Distúrbios do sódio (hipo e hipernatremia)',
  siglas: ['Na', 'HipoNa', 'HiperNa'],
  sinonimos: ['hiponatremia', 'hipernatremia', 'sodio baixo', 'sodio alto', 'salina hipertonica', 'NaCl 3%', 'adrogue', 'deficit de agua livre', 'correcao de sodio'],
  descricao: 'Adrogué-Madias, salina 3%, déficit de água livre e limites de correção',
  render(el) {
    const p0 = paciente.get();
    el.innerHTML = `<h1>Distúrbios do sódio</h1>
      ${campoPeso()}
      <section class="sec">
        <div class="calc-campos">
          <label>Na sérico<span class="u">mEq/L</span><input id="n-na" inputmode="decimal"></label>
          <label>Idade<span class="u">anos</span><input id="n-idade" inputmode="decimal" value="${esc(p0.idade ?? '')}"></label>
        </div>
        <div class="seg" id="n-sexo"><button data-s="M" class="${p0.sexo === 'M' ? 'on' : ''}">Masculino</button><button data-s="F" class="${p0.sexo === 'F' ? 'on' : ''}">Feminino</button></div>
        <div id="n-extra"></div>
      </section>
      <div id="n-res"></div>`;
    ligarPeso(el);
    const $ = s => el.querySelector(s);
    let estado = { sint: 'leve', risco: false, cronico: true, meta: null };

    $('#n-idade').addEventListener('input', e => paciente.set({ idade: e.target.value.trim() || null }));
    el.querySelectorAll('#n-sexo button').forEach(b => b.addEventListener('click', () => {
      const novo = paciente.get().sexo === b.dataset.s ? '' : b.dataset.s;
      paciente.set({ sexo: novo });
      el.querySelectorAll('#n-sexo button').forEach(x => x.classList.toggle('on', x.dataset.s === novo));
    }));
    $('#n-na').addEventListener('input', () => { montarExtra(); atualizar(); });

    let modoAtual = null;
    function montarExtra() {
      const na = num($('#n-na').value);
      const modo = na == null ? null : na < 135 ? 'hipo' : na > 145 ? 'hiper' : 'normal';
      if (modo === modoAtual) return;
      modoAtual = modo;
      const ex = $('#n-extra');
      if (modo === 'hipo') {
        ex.innerHTML = `<h2>Sintomas</h2>
          <div class="seg" id="n-sint">
            <button data-v="grave">Graves</button><button data-v="mod">Moderados</button><button data-v="leve" class="on">Leves/ausentes</button>
          </div>
          <p class="sub">Graves: convulsão, coma, vômitos, insuficiência respiratória. Moderados: náusea, confusão, cefaleia.</p>
          <label class="chk-l"><input type="checkbox" id="n-risco"> Alto risco de desmielinização osmótica (Na ≤ 105, etilismo, desnutrição, hipocalemia, hepatopatia)</label>
          <label class="chk-l"><input type="checkbox" id="n-agudo"> Instalação aguda (&lt; 48 h, documentada)</label>`;
        el.querySelectorAll('#n-sint button').forEach(b => b.addEventListener('click', () => {
          estado.sint = b.dataset.v;
          el.querySelectorAll('#n-sint button').forEach(x => x.classList.toggle('on', x === b));
          atualizar();
        }));
        $('#n-risco').addEventListener('change', e => { estado.risco = e.target.checked; atualizar(); });
        $('#n-agudo').addEventListener('change', e => { estado.cronico = !e.target.checked; atualizar(); });
      } else if (modo === 'hiper') {
        ex.innerHTML = `<label class="chk-l"><input type="checkbox" id="n-agudo"> Instalação aguda (&lt; 48 h, documentada)</label>`;
        $('#n-agudo').addEventListener('change', e => { estado.cronico = !e.target.checked; atualizar(); });
      } else ex.innerHTML = '';
    }

    function atualizar() {
      const p = paciente.get();
      const na = num($('#n-na').value), peso = num(p.peso), idade = num(p.idade);
      const A = act(peso, idade, p.sexo);
      const res = $('#n-res');
      if (na == null) { res.innerHTML = '<p class="sub" style="text-align:center">Informe o Na sérico.</p>'; return; }
      if (na >= 135 && na <= 145) { res.innerHTML = `<section class="sec">${linha('Sódio', 'Normal (135–145)')}</section>`; return; }
      const faltam = !A ? '<div class="sem-peso">Informe peso, idade e sexo para calcular a água corporal total e os volumes.</div>' : '';
      const tab = A ? `<section class="sec"><h2>Variação do Na com 1 L de cada solução</h2>
          ${linha('Água corporal total', `${fmt(A)} L`)}
          ${SOLUCOES.map(s => { const d = deltaNa(s.na, na, A); return linha(s.nome, `${d > 0 ? '+' : ''}${fmt(d)} mEq/L`); }).join('')}
          <p class="sub">Adrogué-Madias (não considera diurese nem perdas): sempre redosar.</p></section>` : '';

      if (na < 135) {
        const limite = estado.risco ? 8 : 10;
        const meta24 = Math.min(limite, 6);
        const d3 = A ? deltaNa(513, na, A) : null;
        const grav = na < 125 ? 'Grave (< 125)' : na < 130 ? 'Moderada (125–129)' : 'Leve (130–134)';
        let conduta = [];
        if (estado.sint === 'grave') {
          conduta.push(`<b>NaCl 3% 150 mL IV em 20 min</b>${d3 ? ` (eleva ~<b class="calc">${fmt(d3 * 0.15)} mEq/L</b>)` : ''}. Dosar o Na e repetir até 2 vezes, até subir 5 mEq/L ou os sintomas melhorarem`);
          conduta.push('Alternativa por peso: NaCl 3% 2 mL/kg' + (peso > 0 ? ` = <b class="calc">${fmt(2 * peso, 0)} mL</b>` : '') + ' em 20 min');
          conduta.push('Depois da melhora: parar a salina hipertônica e tratar a causa; não passar do limite em 24 h');
        } else if (estado.sint === 'mod') {
          conduta.push(`NaCl 3% 150 mL IV em 20 min, dose única${d3 ? ` (~+${fmt(d3 * 0.15)} mEq/L)` : ''}; meta de +5 mEq/L em 24 h`);
          conduta.push('Investigar e tratar a causa (volemia, osmolalidade e Na urinários)');
        } else {
          conduta.push('Sem urgência: investigar a causa (osmolalidade sérica, osmolalidade e Na urinários, volemia, TSH, cortisol)');
          conduta.push('Hipovolêmica: SF 0,9% · SIADH: restrição hídrica (&lt; 800–1000 mL/dia), sal oral, ureia · hipervolêmica: restrição hídrica e diurético de alça');
        }
        if (A) {
          const vol = (meta24 / d3) * 1000;
          conduta.push(`Infusão contínua de NaCl 3% para +${meta24} mEq/L em 24 h: ~<b class="calc">${fmt(vol, 0)} mL em 24 h (${fmt(vol / 24, 1)} mL/h)</b>. Usar só com monitorização frequente`);
        }
        res.innerHTML = `${faltam}
          <section class="sec">${linha('Hiponatremia', grav, na < 125 ? 'grave' : 'atenc')}
            ${linha('Limite de correção', `${limite} mEq/L em 24 h${estado.cronico ? '' : ' (aguda: risco menor)'}`, 'atenc')}
            ${linha('Teto até 48 h', `${limite + 8} mEq/L`)}</section>
          <section class="sec presc"><h2>Conduta</h2><ol>${conduta.map(c => `<li>${c}</li>`).join('')}</ol></section>
          ${tab}
          <section class="sec destaque"><h2>Segurança</h2><ul>
            <li>Dosar o Na a cada 2–4 h no início (a cada 20 min durante os bolus)</li>
            <li>SF 0,9% piora a SIADH quando a osmolalidade urinária é alta (&gt; ~500 mOsm/kg)</li>
            <li><b>Correção excessiva</b>: parar a salina, fazer SG 5% 3 mL/kg/h ± desmopressina 2 mcg IV, até voltar ao limite</li>
            <li>Diurese aquosa (&gt; 100 mL/h com urina diluída) indica que o Na vai subir rápido</li>
          </ul></section>
          <section class="sec"><h2>Preparo de NaCl 3%</h2><ul>
            <li>NaCl 20% 15 mL + AD 85 mL = 100 mL a 3%</li>
            <li>NaCl 20% 75 mL + AD 425 mL = 500 mL a 3% (≈ 513 mEq/L)</li></ul></section>
          <details class="fontes"><summary>Fontes</summary><ul><li>Spasovski G et al. Clinical practice guideline on hyponatraemia (ESE/ESICM/ERBP). Eur J Endocrinol 2014</li><li>Verbalis JG et al. Hyponatremia treatment guidelines: expert panel recommendations. Am J Med 2013</li><li>Adrogué HJ, Madias NE. Hyponatremia. N Engl J Med 2000</li></ul></details>`;
      } else {
        const dAgua = A ? deficitAgua(na, A) : null;
        const metaQueda = estado.cronico ? 10 : Math.min(na - 145, 24);
        const dSG = A ? deltaNa(0, na, A) : null, dMeio = A ? deltaNa(77, na, A) : null;
        const conduta = [];
        if (A) {
          conduta.push(`Déficit de água livre: <b class="calc">${fmt(dAgua, 1)} L</b> (repor ao longo de 48–72 h se crônica)`);
          const vSG = (metaQueda / Math.abs(dSG)) * 1000;
          const vMeio = (metaQueda / Math.abs(dMeio)) * 1000;
          conduta.push(`Para baixar ${metaQueda} mEq/L em 24 h: SG 5% ~<b class="calc">${fmt(vSG, 0)} mL (${fmt(vSG / 24, 0)} mL/h)</b> ou SF 0,45% ~<b class="calc">${fmt(vMeio, 0)} mL (${fmt(vMeio / 24, 0)} mL/h)</b>, <u>mais as perdas</u> (insensíveis ~1–1,5 L/dia, diurese, fezes)`);
        }
        conduta.push('Preferir água pela via enteral (VO ou SNE) se possível');
        conduta.push('Hipovolemia com instabilidade: primeiro SF 0,9% para restaurar a volemia; depois, água livre');
        conduta.push('Diabetes insipidus central: desmopressina; tratar a causa (perdas, hiperglicemia, diurético)');
        res.innerHTML = `${faltam}
          <section class="sec">${linha('Hipernatremia', na > 160 ? 'Grave (> 160)' : 'Leve/moderada', na > 160 ? 'grave' : 'atenc')}
            ${linha('Velocidade de correção', estado.cronico ? 'até 10 mEq/L em 24 h (≈ 0,5 mEq/L/h)' : 'aguda: até 1 mEq/L/h')}</section>
          <section class="sec presc"><h2>Conduta</h2><ol>${conduta.map(c => `<li>${c}</li>`).join('')}</ol></section>
          ${tab}
          <section class="sec destaque"><h2>Segurança</h2><ul>
            <li>Dosar o Na a cada 4–6 h; correção rápida na forma crônica causa edema cerebral</li>
            <li>SG 5% em grande volume pode causar hiperglicemia: monitorar a glicemia</li></ul></section>
          <details class="fontes"><summary>Fontes</summary><ul><li>Adrogué HJ, Madias NE. Hypernatremia. N Engl J Med 2000</li><li>Medicina de Emergência: abordagem prática, HC-FMUSP, 18ª ed. (Drive)</li></ul></details>`;
      }
    }
    atualizar();
    return paciente.onChange(atualizar);
  },
};
