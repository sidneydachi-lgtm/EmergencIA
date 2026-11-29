// Calculadora de infusão contínua (drogas vasoativas, sedação, analgesia)
import { paciente } from '../patient.js';
import { campoPeso, ligarPeso, linha, esc, num, fmt } from './ui.js';

// qtd: quantidade do fármaco na solução; vol: volume final (mL)
// doseUn: unidade de dose. faixa: [mín, máx usual]. alerta: acima disso, aviso.
export const DROGAS = [
  { id: 'nora', nome: 'Noradrenalina', grupo: 'Vasoativas', qtd: 16, qtdUn: 'mg', vol: 250,
    diluicao: '4 ampolas (4 mg/4 mL) + SG 5% 234 mL', doseUn: 'mcg/kg/min', faixa: [0.01, 1], alerta: 1,
    tabela: [0.05, 0.1, 0.2, 0.3, 0.5, 1],
    notas: ['Confira a apresentação do seu hospital: a ampola de hemitartarato 8 mg/4 mL equivale a 4 mg de noradrenalina base. Ajuste a quantidade acima se for diferente',
      'Acima de ~0,5 mcg/kg/min: associar vasopressina; refratário: adrenalina e hidrocortisona',
      'Pode iniciar em veia periférica calibrosa por curto período, até obter acesso central'] },
  { id: 'adrena', nome: 'Adrenalina', grupo: 'Vasoativas', qtd: 6, qtdUn: 'mg', vol: 100,
    diluicao: '6 ampolas (1 mg/mL) + SF 0,9% 94 mL', doseUn: 'mcg/kg/min', faixa: [0.01, 0.5], alerta: 0.5,
    tabela: [0.02, 0.05, 0.1, 0.2, 0.3, 0.5],
    notas: ['Bolus "push-dose" (periparada/hipotensão na IOT): 1 mg (1 mL) + SF 0,9% 99 mL = 10 mcg/mL; fazer 0,5–2 mL (5–20 mcg) a cada 2–5 min'] },
  { id: 'vaso', nome: 'Vasopressina', grupo: 'Vasoativas', qtd: 20, qtdUn: 'UI', vol: 100,
    diluicao: '1 ampola (20 UI/mL) + SF 0,9% 99 mL', doseUn: 'UI/min', faixa: [0.01, 0.04], alerta: 0.04,
    tabela: [0.01, 0.02, 0.03, 0.04],
    notas: ['Choque séptico: dose fixa de 0,03 UI/min, associada à noradrenalina', 'Não titular como a noradrenalina'] },
  { id: 'dobuta', nome: 'Dobutamina', grupo: 'Vasoativas', qtd: 250, qtdUn: 'mg', vol: 250,
    diluicao: '1 ampola (250 mg/20 mL) + SG 5% 230 mL', doseUn: 'mcg/kg/min', faixa: [2.5, 20], alerta: 20,
    tabela: [2.5, 5, 7.5, 10, 15, 20],
    notas: ['Inotrópico: baixo débito com PA aceitável. Pode causar hipotensão e taquiarritmias'] },
  { id: 'dopa', nome: 'Dopamina', grupo: 'Vasoativas', qtd: 250, qtdUn: 'mg', vol: 250,
    diluicao: '5 ampolas (50 mg/10 mL) + SG 5% 200 mL', doseUn: 'mcg/kg/min', faixa: [5, 20], alerta: 20,
    tabela: [5, 10, 15, 20],
    notas: ['Segunda linha no choque (mais arritmias que a noradrenalina). Opção na bradicardia sintomática: 5–20 mcg/kg/min'] },
  { id: 'tridil', nome: 'Nitroglicerina', grupo: 'Vasodilatadores', qtd: 50, qtdUn: 'mg', vol: 250,
    diluicao: '1 ampola (50 mg/10 mL) + SG 5% 240 mL', doseUn: 'mcg/min', faixa: [5, 200], alerta: 200,
    tabela: [10, 20, 40, 60, 100, 200],
    notas: ['Aumentar 10–20 mcg/min a cada 3–5 min. Contraindicada com inibidor de PDE-5 recente, IAM de VD ou hipotensão', 'Usar frasco de vidro ou equipo próprio'] },
  { id: 'nipride', nome: 'Nitroprussiato', grupo: 'Vasodilatadores', qtd: 50, qtdUn: 'mg', vol: 250,
    diluicao: '1 ampola (50 mg/2 mL) + SG 5% 248 mL', doseUn: 'mcg/kg/min', faixa: [0.3, 10], alerta: 3,
    tabela: [0.3, 0.5, 1, 2, 3, 5],
    notas: ['Proteger da luz. Acima de 2–3 mcg/kg/min, ou com uso por mais de 24–48 h, há risco de intoxicação por cianeto/tiocianato (maior na insuficiência renal)'] },
  { id: 'fenta', nome: 'Fentanil', grupo: 'Sedação e analgesia', qtd: 2500, qtdUn: 'mcg', vol: 250,
    diluicao: '50 mL de fentanil (50 mcg/mL) + SF 0,9% 200 mL', doseUn: 'mcg/kg/h', faixa: [0.5, 3], alerta: 5,
    tabela: [0.5, 1, 1.5, 2, 3],
    notas: ['Analgesia primeiro (analgossedação). Bolus de 0,5–1 mcg/kg se houver dor', 'Acumula em uso prolongado e na obesidade'] },
  { id: 'mida', nome: 'Midazolam', grupo: 'Sedação e analgesia', qtd: 150, qtdUn: 'mg', vol: 150,
    diluicao: '3 ampolas (50 mg/10 mL) + SF 0,9% 120 mL', doseUn: 'mg/kg/h', faixa: [0.02, 0.2], alerta: 0.2,
    tabela: [0.02, 0.05, 0.1, 0.15, 0.2],
    notas: ['Acumula na insuficiência renal e hepática e em idosos; associado a delirium. Prefira a menor dose com meta de RASS'] },
  { id: 'propofol', nome: 'Propofol 1%', grupo: 'Sedação e analgesia', qtd: 500, qtdUn: 'mg', vol: 50,
    diluicao: 'Puro: 10 mg/mL (frasco de 50 mL)', doseUn: 'mg/kg/h', faixa: [0.3, 4], alerta: 4,
    tabela: [0.5, 1, 1.5, 2, 3, 4],
    notas: ['Hipotensão dose-dependente', 'Acima de 4 mg/kg/h por mais de 48 h: risco de síndrome de infusão do propofol. Monitorar triglicérides'] },
  { id: 'keta', nome: 'Cetamina', grupo: 'Sedação e analgesia', qtd: 500, qtdUn: 'mg', vol: 100,
    diluicao: '10 mL de cetamina (50 mg/mL) + SF 0,9% 90 mL', doseUn: 'mg/kg/h', faixa: [0.1, 2], alerta: 2,
    tabela: [0.1, 0.2, 0.3, 0.5, 1, 2],
    notas: ['Analgesia: 0,1–0,3 mg/kg/h · sedação: 0,5–2 mg/kg/h', 'Preserva o drive respiratório e a PA; útil no broncoespasmo'] },
  { id: 'dexmed', nome: 'Dexmedetomidina', grupo: 'Sedação e analgesia', qtd: 200, qtdUn: 'mcg', vol: 50,
    diluicao: '1 ampola (200 mcg/2 mL) + SF 0,9% 48 mL', doseUn: 'mcg/kg/h', faixa: [0.2, 1.4], alerta: 1.4,
    tabela: [0.2, 0.4, 0.6, 0.8, 1, 1.4],
    notas: ['Sedação leve e colaborativa, com pouco efeito respiratório. Causa bradicardia e hipotensão; evitar o bolus'] },
  { id: 'insulina', nome: 'Insulina regular', grupo: 'Outras', qtd: 100, qtdUn: 'UI', vol: 100,
    diluicao: '100 UI + SF 0,9% 100 mL (1 UI/mL)', doseUn: 'UI/kg/h', faixa: [0.05, 0.14], alerta: 0.14,
    tabela: [0.05, 0.1, 0.14],
    notas: ['CAD/EHH: 0,1 UI/kg/h (só com K ≥ 3,5); reduzir para 0,05 UI/kg/h quando a glicemia ficar abaixo de 250'] },
];

// Termo de busca -> droga (para abrir a calculadora já na droga certa)
export const ALIAS_DROGA = {
  nora: 'nora', norepinefrina: 'nora', epinefrina: 'adrena', dobuta: 'dobuta', tridil: 'tridil',
  nipride: 'nipride', fenta: 'fenta', precedex: 'dexmed', dormonid: 'mida', quetamina: 'keta', cetamin: 'keta',
};

// ---------- Matemática ----------
function parseUn(doseUn) {
  const [num_, ...resto] = doseUn.split('/');
  return { numer: num_, porKg: resto.includes('kg'), porMin: resto.includes('min') };
}

// concentração na unidade do numerador da dose (por mL)
export function concentracao(dr, qtd = dr.qtd, vol = dr.vol) {
  const { numer } = parseUn(dr.doseUn);
  let q = qtd;
  if (dr.qtdUn === 'mg' && numer === 'mcg') q = qtd * 1000;
  if (dr.qtdUn === 'mcg' && numer === 'mg') q = qtd / 1000;
  return q / vol;
}

export function doseParaMlh(dr, dose, peso, conc) {
  const { porKg, porMin } = parseUn(dr.doseUn);
  if (porKg && !(peso > 0)) return null;
  return dose * (porKg ? peso : 1) * (porMin ? 60 : 1) / conc;
}

export function mlhParaDose(dr, mlh, peso, conc) {
  const { porKg, porMin } = parseUn(dr.doseUn);
  if (porKg && !(peso > 0)) return null;
  return mlh * conc / (porKg ? peso : 1) / (porMin ? 60 : 1);
}

const casasDose = v => (v < 0.1 ? 3 : v < 1 ? 2 : 1);

// ---------- Tela ----------
export const calc = {
  id: 'calc-bic',
  tipo: 'calc',
  nome: 'Infusão contínua (BIC): drogas vasoativas e sedação',
  siglas: ['BIC', 'DVA'],
  sinonimos: ['droga vasoativa', 'bomba de infusao', 'ml/h', 'vasopressor', 'sedacao continua',
    ...DROGAS.map(d => d.nome), 'nora', 'norepinefrina', 'epinefrina', 'dobuta', 'tridil', 'nipride', 'fenta', 'precedex', 'dormonid', 'quetamina', 'cetamin'],
  descricao: 'Dose ↔ mL/h com a diluição padrão ou a do seu hospital',
  render(el, arg) {
    let dr = DROGAS.find(d => d.id === arg) || DROGAS[0];
    const grupos = [...new Set(DROGAS.map(d => d.grupo))];
    el.innerHTML = `
      <h1>Infusão contínua (BIC)</h1>
      ${campoPeso()}
      <div class="chips-sel">${grupos.map(g => `<div class="grupo-t">${esc(g)}</div>
        <div class="chips">${DROGAS.filter(d => d.grupo === g).map(d => `<button class="chip-sel" data-dr="${d.id}">${esc(d.nome)}</button>`).join('')}</div>`).join('')}</div>
      <section class="sec" id="bic-box"></section>`;
    ligarPeso(el);

    const box = el.querySelector('#bic-box');
    let qtd, vol, ultimo = 'dose';

    const selecionar = d => {
      dr = d; qtd = d.qtd; vol = d.vol; ultimo = 'dose';
      el.querySelectorAll('.chip-sel').forEach(b => b.classList.toggle('on', b.dataset.dr === d.id));
      history.replaceState(null, '', `#/c/calc-bic/${d.id}`);
      box.innerHTML = `
        <h2>${esc(d.nome)}</h2>
        <p class="sub">Padrão: ${esc(d.diluicao)}</p>
        <div class="calc-campos">
          <label>Fármaco na solução<span class="u">${esc(d.qtdUn)}</span><input id="b-qtd" inputmode="decimal" value="${d.qtd}"></label>
          <label>Volume final<span class="u">mL</span><input id="b-vol" inputmode="decimal" value="${d.vol}"></label>
        </div>
        <div id="b-conc" class="conc"></div>
        <div class="calc-campos duplo">
          <label>Dose<span class="u">${esc(d.doseUn)}</span><input id="b-dose" inputmode="decimal" placeholder="${d.faixa[0]}–${d.faixa[1]}"></label>
          <label>Vazão<span class="u">mL/h</span><input id="b-mlh" inputmode="decimal"></label>
        </div>
        <div id="b-alerta"></div>
        <h2>Tabela rápida</h2>
        <div id="b-tab" class="tab-dose"></div>
        <ul class="notas">${d.notas.map(n => `<li>${n}</li>`).join('')}</ul>`;
      box.querySelector('#b-qtd').addEventListener('input', e => { qtd = num(e.target.value); atualizar(); });
      box.querySelector('#b-vol').addEventListener('input', e => { vol = num(e.target.value); atualizar(); });
      box.querySelector('#b-dose').addEventListener('input', () => { ultimo = 'dose'; atualizar(); });
      box.querySelector('#b-mlh').addEventListener('input', () => { ultimo = 'mlh'; atualizar(); });
      atualizar();
    };

    const atualizar = () => {
      if (!box.querySelector('#b-conc')) return;
      const peso = num(paciente.get().peso);
      const { porKg, numer } = parseUn(dr.doseUn);
      const ok = qtd > 0 && vol > 0;
      const conc = ok ? concentracao(dr, qtd, vol) : null;
      box.querySelector('#b-conc').innerHTML = ok
        ? linha('Concentração', `${fmt(conc, conc < 1 ? 3 : 1)} ${numer}/mL`)
        : linha('Concentração', 'informe a quantidade e o volume', 'falta');
      const iDose = box.querySelector('#b-dose'), iMlh = box.querySelector('#b-mlh');
      const alerta = box.querySelector('#b-alerta');
      alerta.innerHTML = '';
      if (porKg && !(peso > 0)) {
        alerta.innerHTML = '<div class="sem-peso">Informe o peso: esta dose é por kg.</div>';
      }
      let dose = null;
      if (ok && ultimo === 'dose') {
        dose = num(iDose.value);
        const v = dose != null ? doseParaMlh(dr, dose, peso, conc) : null;
        iMlh.value = v != null ? fmt(v, 1).replace(/\./g, '') : '';
      } else if (ok && ultimo === 'mlh') {
        const m = num(iMlh.value);
        dose = m != null ? mlhParaDose(dr, m, peso, conc) : null;
        iDose.value = dose != null ? fmt(dose, casasDose(dose)).replace(/\./g, '') : '';
      }
      if (dose != null && dose > dr.alerta) {
        alerta.innerHTML += `<div class="alerta-dose">⚠ Acima da faixa usual (${dr.faixa[0]}–${dr.faixa[1]} ${esc(dr.doseUn)}). Confira.</div>`;
      }
      box.querySelector('#b-tab').innerHTML = ok
        ? `<div class="tab-cab"><span>${esc(dr.doseUn)}</span><span>mL/h</span></div>` +
          dr.tabela.map(t => {
            const v = doseParaMlh(dr, t, peso, conc);
            return `<button class="tab-l" data-t="${t}"><span>${fmt(t, casasDose(t))}</span><b>${v == null ? '—' : fmt(v, 1)}</b></button>`;
          }).join('')
        : '';
      box.querySelectorAll('.tab-l').forEach(b => b.addEventListener('click', () => {
        iDose.value = String(b.dataset.t).replace('.', ','); ultimo = 'dose'; atualizar();
      }));
    };

    el.querySelectorAll('.chip-sel').forEach(b => b.addEventListener('click', () => selecionar(DROGAS.find(d => d.id === b.dataset.dr))));
    const off = paciente.onChange(atualizar);
    selecionar(dr);
    return off;
  },
};
