// EmergêncIA — ferramentas: push-dose, antiarrítmicos, anticoagulantes
import { calcForm, vazio, bloco, lista, presc, linha, fmt } from './form.js';
import { clcr } from '../patient.js';

const pushDose = calcForm({
  id: 'calc-push-dose', nome: 'Push-dose de adrenalina', esp: 'cardio',
  siglas: ['PUSH DOSE'], sinonimos: ['push dose', 'adrenalina em bolus', 'hipotensao peri-intubacao', 'vasopressor em bolus'],
  descricao: 'Adrenalina diluída 10 mcg/mL para hipotensão transitória',
  campos: [{ id: 'pas', r: 'PAS atual (opcional)', u: 'mmHg' }],
  calcular: () => presc([
    '<b>Preparo:</b> Adrenalina 1 mg/mL — 1 ampola (1 mL) + 99 mL de SF 0,9% = <b>10 mcg/mL</b> (rotular a seringa!)',
    '<b>Dose:</b> 0,5–2 mL (5–20 mcg) EV em bolus a cada 2–5 min, titulando pela PA',
    'Efeito em ~1 min, dura 5–10 min: é ponte até a noradrenalina em BIC',
  ]) + lista('Indicações', ['Hipotensão peri-intubação, pós-sedação ou transitória', 'Ponte enquanto se prepara a droga vasoativa contínua']) + lista('Cuidados', ['Erro de diluição é o principal risco (adrenalina pura 1 mg EV em paciente com pulso pode causar arritmia/IAM)', 'Não substitui volume nem a infusão contínua']),
  fontes: ['Weingart S. Push-dose pressors for ED physicians. J Emerg Med 2015', 'Wigginton JG et al. 2025 AHA Guidelines Part 9: Adult ALS'],
});

const ANTI = {
  adenosina: { nome: 'Adenosina', dose: () => '6 mg EV em bolus <b>rápido</b> em veia calibrosa (antecubital) + flush de 20 mL de SF e elevação do braço; sem resposta em 1–2 min: 12 mg (pode repetir 12 mg)', obs: ['TSV por reentrada estável', 'Avisar sobre mal-estar/pausa transitória', 'Reduzir para 3 mg em acesso central, transplante cardíaco, uso de dipiridamol/carbamazepina', 'Evitar em asma grave e pré-excitação com FA'] },
  amiodarona: { nome: 'Amiodarona', dose: w => `<b>TV estável / FA:</b> 150 mg (3 mL) + SG 5% 100 mL EV em 10 min (FA: 5 mg/kg = ${w ? fmt(5 * w, 0) + ' mg' : '5 mg/kg'} em 1 h); depois 900 mg + SG 5% 500 mL: 1 mg/min por 6 h (33 mL/h) e 0,5 mg/min por 18 h (17 mL/h). <b>PCR:</b> 300 mg em bolus, depois 150 mg`, obs: ['Diluir sempre em SG 5% (veia calibrosa; flebite)', 'Hipotensão, bradicardia, QT longo', 'Hipo/hipertireoidismo e toxicidade pulmonar no uso crônico'] },
  metoprolol: { nome: 'Metoprolol', dose: () => '5 mg EV em 2–5 min; repetir a cada 5 min até 15 mg (controle de FC na FA/flutter/TSV)', obs: ['Evitar em IC descompensada, hipotensão, broncoespasmo, pré-excitação', 'Depois: 25–50 mg VO de 12/12 h'] },
  diltiazem: { nome: 'Diltiazem', dose: w => `0,25 mg/kg EV em 2 min (${w ? fmt(0.25 * w, 0) + ' mg' : '0,25 mg/kg'}); sem resposta em 15 min: 0,35 mg/kg (${w ? fmt(0.35 * w, 0) + ' mg' : '0,35 mg/kg'}). Manutenção 5–15 mg/h`, obs: ['Evitar em FEVE reduzida/IC descompensada e pré-excitação', 'Hipotensão'] },
  deslanosideo: { nome: 'Deslanosídeo / digoxina', dose: () => 'Deslanosídeo 0,2 mg/mL: 0,4 mg (2 mL) EV lento; repetir 0,2–0,4 mg até 0,8–1,6 mg nas 24 h (em 1–4 doses). Máx. 2 mg/dia. Manutenção 0,2–0,6 mg/dia. <i>Ou</i> digoxina 0,25–0,5 mg EV', obs: ['Controle de FC na FA com IC/hipotensão (início lento: horas)', 'Reduzir na insuficiência renal e no idoso (guiar por nível de digoxina); risco de intoxicação com hipocalemia/hipomagnesemia', 'Contraindicado em BAV de 2º/3º grau, bradicardia sinusal e pré-excitação', 'Não fazer cálcio EV em digitalizado'] },
  lidocaina: { nome: 'Lidocaína', dose: w => `1–1,5 mg/kg EV (${w ? fmt(w, 0) + '–' + fmt(1.5 * w, 0) + ' mg' : '1–1,5 mg/kg'}); repetir 0,5–0,75 mg/kg a cada 5–10 min (máx. 3 mg/kg). Manutenção 1–4 mg/min`, obs: ['Alternativa à amiodarona na TV/FV refratária', 'Neurotoxicidade (parestesias, convulsão) em dose alta'] },
  magnesio: { nome: 'Sulfato de magnésio', dose: () => 'Torsades de pointes: 2 g (MgSO₄ 50% 4 mL) EV em 1–2 min (com pulso: em 15 min); pode repetir. Manutenção 1–2 g/h se recorrente', obs: ['Corrigir K (meta > 4) e suspender drogas que prolongam o QT', 'Overdrive pacing ou isoproterenol se torsades recorrente bradicárdica'] },
  verapamil: { nome: 'Verapamil', dose: () => '2,5–5 mg EV em 2 min; repetir 5–10 mg em 15–30 min (máx. 20 mg)', obs: ['Mesmas contraindicações do diltiazem', 'Nunca em taquicardia de QRS largo de origem incerta'] },
};

const antiarritmicos = calcForm({
  id: 'calc-antiarritmicos', nome: 'Antiarrítmicos: doses e diluições', esp: 'cardio',
  siglas: [], sinonimos: ['antiarritmico', 'amiodarona', 'adenosina', 'diltiazem', 'metoprolol', 'cedilanide', 'deslanosideo', 'lidocaina', 'torsades', 'controle de frequencia'],
  descricao: 'Adenosina, amiodarona, betabloqueador, diltiazem, digitálico, lidocaína, magnésio',
  campos: [{ id: 'droga', r: 'Droga', tipo: 'sel', largo: true, op: Object.entries(ANTI).map(([k, a]) => [k, a.nome]), def: 'amiodarona' }, { id: 'peso', r: 'Peso', u: 'kg', ficha: 'peso' }],
  calcular(v) {
    const a = ANTI[v.droga];
    return presc([a.dose(v.peso > 0 ? v.peso : null)]) + lista('Cuidados', a.obs);
  },
  fontes: ['Wigginton JG et al. 2025 AHA Guidelines Part 9: Adult ALS (algoritmo de taquiarritmia 2025)', 'Van Gelder IC et al. 2024 ESC Guidelines for AF', 'Brugada J et al. 2019 ESC Guidelines for SVT', 'Bula Cedilanide® (deslanosídeo), ANVISA'],
});

// Nomograma de Raschke
const RASCHKE = [
  [0, 1.2, 'TTPa &lt; 1,2× controle (&lt; 35 s)', 'Bolus 80 UI/kg e aumentar 4 UI/kg/h', 80, 4],
  [1.2, 1.5, '1,2–1,5× (35–45 s)', 'Bolus 40 UI/kg e aumentar 2 UI/kg/h', 40, 2],
  [1.5, 2.3, '1,5–2,3× (46–70 s): alvo', 'Manter', 0, 0],
  [2.3, 3, '2,3–3× (71–90 s)', 'Reduzir 2 UI/kg/h', 0, -2],
  [3, 99, '> 3× (> 90 s)', 'Pausar 1 h e reduzir 3 UI/kg/h', 0, -3],
];
const anticoag = calcForm({
  id: 'calc-anticoag', nome: 'Anticoagulantes parenterais (HNF, enoxaparina, fondaparinux)', esp: 'cardio',
  siglas: ['HNF', 'HBPM'], sinonimos: ['heparina', 'heparina em bomba', 'nomograma de raschke', 'enoxaparina', 'clexane', 'fondaparinux', 'protamina', 'anticoagulacao plena', 'ttpa'],
  descricao: 'Doses por peso e função renal, nomograma da heparina e reversão',
  campos: [{ id: 'ind', r: 'Indicação', tipo: 'sel', largo: true, op: [['tev', 'TEV (TVP/TEP)'], ['sca', 'SCA / FA']], def: 'tev' },
    { id: 'peso', r: 'Peso', u: 'kg', ficha: 'peso' }, { id: 'idade', r: 'Idade', u: 'anos', ficha: 'idade' }, { id: 'cr', r: 'Creatinina', u: 'mg/dL', ficha: 'cr' },
    { id: 'ttpa', r: 'Relação TTPa (opcional)', u: '×' }, { id: 'atual', r: 'Infusão atual (opc.)', u: 'UI/kg/h' }],
  calcular(v, p) {
    const w = v.peso; if (!(w > 0)) return vazio('Informe o peso.');
    const cl = clcr(p), sca = v.ind === 'sca';
    const bol = sca ? Math.min(60 * w, 4000) : 80 * w, inf = sca ? Math.min(12 * w, 1000) : 18 * w;
    let h = bloco('Heparina não fracionada (25.000 UI + SF 245 mL = 100 UI/mL)',
      linha('Bolus', `${fmt(bol, 0)} UI EV (${sca ? '60 UI/kg, máx. 4.000' : '80 UI/kg'}) = ${fmt(bol / 5000, 1)} mL da ampola de 5.000 UI/mL`)
      + linha('Infusão inicial', `${fmt(inf, 0)} UI/h (${sca ? '12 UI/kg/h, máx. 1.000' : '18 UI/kg/h'}) = <b>${fmt(inf / 100, 1)} mL/h</b>`, 'atenc')
      + linha('Controle', 'TTPa 6 h após o início e após cada ajuste; alvo 1,5–2,5× o controle'));
    if (v.ttpa > 0) {
      const r = RASCHKE.find(([a, b]) => v.ttpa >= a && v.ttpa < b);
      const base = v.atual > 0 ? v.atual : (sca ? 12 : 18);
      const nova = Math.max(base + r[5], 0);
      h += bloco('Ajuste pelo TTPa (Raschke)', linha('Faixa', r[2]) + linha('Conduta', r[3], r[5] ? 'atenc' : '')
        + (r[4] ? linha('Bolus', `${fmt(r[4] * w, 0)} UI`) : '')
        + linha('Nova infusão', `${fmt(nova, 0)} UI/kg/h = ${fmt(nova * w, 0)} UI/h = <b>${fmt(nova * w / 100, 1)} mL/h</b>`));
    }
    const enox = cl != null && cl < 30 ? `${fmt(w, 0)} mg SC 1x/dia (ClCr ${fmt(cl, 0)} &lt; 30)` : sca && v.idade >= 75 ? `${fmt(0.75 * w, 0)} mg SC de 12/12 h, sem bolus EV (≥ 75 anos)` : `${fmt(w, 0)} mg SC de 12/12 h${sca ? ' (± 30 mg EV em bolus se &lt; 75 anos)' : ''}`;
    const fonda = w < 50 ? '5 mg' : w <= 100 ? '7,5 mg' : '10 mg';
    h += bloco('Enoxaparina (1 mg/kg)', linha('Dose', enox, 'atenc') + linha('Obeso > 150 kg', 'considerar anti-Xa (alvo 0,5–1,0 UI/mL 4 h após a 3ª dose)'));
    h += bloco('Fondaparinux', linha(sca ? 'SCA' : 'TEV', sca ? '2,5 mg SC 1x/dia' : `${fonda} SC 1x/dia`) + linha('ClCr &lt; 30', cl != null && cl < 30 ? '<b>Contraindicado</b>' : 'contraindicado'));
    h += lista('Reversão', [`HNF: protamina 1 mg para cada 100 UI infundidas nas últimas 2–3 h (ex.: infusão atual → ${fmt(Math.min(inf * 2.5 / 100, 50), 0)} mg), máx. 50 mg EV lento em 10 min`, 'Enoxaparina &lt; 8 h: protamina 1 mg por 1 mg de enoxaparina; 8–12 h: 0,5 mg por mg (reversão parcial)', 'Fondaparinux: sem antídoto específico (considerar CCP/fator VIIa)']);
    return h;
  },
  fontes: ['Raschke RA et al. Ann Intern Med 1993 (nomograma por peso)', 'Garcia DA et al. Parenteral anticoagulants: CHEST 2012', 'Byrne RA et al. 2023 ESC Guidelines for ACS', 'Bulas ANVISA: Clexane®, Arixtra®, protamina'],
});

export const FERRAMENTAS = [pushDose, antiarritmicos, anticoag];
