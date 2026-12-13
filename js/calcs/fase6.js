// EmergêncIA — Fase 6: gasometria, eletrólitos, conversores, soluções e DOAC
import { calcForm, vazio, bloco, lista, presc, linha, fmt, esc, num } from './form.js';
import { clcr, paciente } from '../patient.js';

const USP = 'Medicina de Emergência: abordagem prática, HC-FMUSP, 18ª ed. (Drive)';

// ============================================================
// GASOMETRIA
// ============================================================
export function analisaGaso(v, idade) {
  const { ph, pco2, hco3 } = v;
  if (!(ph > 6.5 && ph < 8) || !(pco2 > 0) || !(hco3 > 0)) return null;
  const out = { disturbios: [], notas: [], causas: [] };
  const acid = ph < 7.35, alc = ph > 7.45;
  let primario = null;
  if (acid) {
    if (hco3 < 22 && pco2 > 45) primario = 'mista-acid';
    else if (hco3 < 22) primario = 'acid-met';
    else if (pco2 > 45) primario = 'acid-resp';
  } else if (alc) {
    if (hco3 > 26 && pco2 < 35) primario = 'mista-alc';
    else if (hco3 > 26) primario = 'alc-met';
    else if (pco2 < 35) primario = 'alc-resp';
  } else if (hco3 < 22 || hco3 > 26 || pco2 < 35 || pco2 > 45) primario = 'ph-normal';
  out.primario = primario;
  const NOMES = {
    'acid-met': 'Acidose metabólica', 'acid-resp': 'Acidose respiratória', 'alc-met': 'Alcalose metabólica', 'alc-resp': 'Alcalose respiratória',
    'mista-acid': 'Acidose mista (metabólica + respiratória)', 'mista-alc': 'Alcalose mista (metabólica + respiratória)',
    'ph-normal': 'pH normal com HCO₃/pCO₂ alterados: distúrbio misto compensando o pH',
  };
  out.nome = primario ? NOMES[primario] : 'Gasometria dentro da normalidade';

  if (primario === 'acid-met') {
    const esp = 1.5 * hco3 + 8;
    out.esperado = `pCO₂ esperada (Winter): ${fmt(esp - 2, 0)}–${fmt(esp + 2, 0)} mmHg`;
    if (pco2 > esp + 2) out.disturbios.push('Acidose respiratória associada (compensação insuficiente: fadiga, rebaixamento, sedação)');
    else if (pco2 < esp - 2) out.disturbios.push('Alcalose respiratória associada (sepse, salicilato, TEP, dor)');
    else out.disturbios.push('Compensação respiratória adequada');
  } else if (primario === 'alc-met') {
    const esp = 0.7 * hco3 + 21;
    out.esperado = `pCO₂ esperada: ${fmt(esp - 2, 0)}–${fmt(esp + 2, 0)} mmHg`;
    if (pco2 > esp + 2) out.disturbios.push('Acidose respiratória associada');
    else if (pco2 < esp - 2) out.disturbios.push('Alcalose respiratória associada');
    else out.disturbios.push('Compensação respiratória adequada');
  } else if (primario === 'acid-resp') {
    const ag = 24 + 0.1 * (pco2 - 40), cr = 24 + 0.35 * (pco2 - 40);
    out.esperado = `HCO₃ esperado: aguda ~${fmt(ag, 0)} · crônica ~${fmt(cr, 0)} mEq/L`;
    if (hco3 < ag - 2) out.disturbios.push('Acidose metabólica associada');
    else if (hco3 > cr + 2) out.disturbios.push('Alcalose metabólica associada');
    else out.disturbios.push(hco3 <= (ag + cr) / 2 ? 'Padrão de acidose respiratória aguda' : 'Padrão de acidose respiratória crônica (compensada pelo rim)');
  } else if (primario === 'alc-resp') {
    const ag = 24 - 0.2 * (40 - pco2), cr = 24 - 0.4 * (40 - pco2);
    out.esperado = `HCO₃ esperado: aguda ~${fmt(ag, 0)} · crônica ~${fmt(cr, 0)} mEq/L`;
    if (hco3 > ag + 2) out.disturbios.push('Alcalose metabólica associada');
    else if (hco3 < cr - 2) out.disturbios.push('Acidose metabólica associada');
    else out.disturbios.push(hco3 >= (ag + cr) / 2 ? 'Padrão de alcalose respiratória aguda' : 'Padrão de alcalose respiratória crônica');
  }

  // Ânion gap
  if (v.na > 0 && v.cl > 0) {
    const ag = v.na - (v.cl + hco3);
    const agc = v.alb > 0 ? ag + 2.5 * (4 - v.alb) : ag;
    out.ag = ag; out.agc = v.alb > 0 ? agc : null;
    const agUso = agc;
    // Na alcalemia/HCO₃ alto, AG discretamente alto é comum (contração); só AG > 20 indica acidose associada
    if (agUso > (hco3 >= 24 ? 20 : 12)) {
      out.agAlto = true;
      const dr = (agUso - 12) / (24 - hco3);
      out.delta = dr;
      if (hco3 >= 24) out.disturbios.push('Ânion gap elevado com HCO₃ normal/alto: acidose de AG alto + alcalose metabólica');
      else if (dr < 0.4) out.disturbios.push(`Delta/delta ${fmt(dr, 2)}: predomina acidose hiperclorêmica (AG normal)`);
      else if (dr < 0.8) out.disturbios.push(`Delta/delta ${fmt(dr, 2)}: acidose de AG alto + acidose de AG normal`);
      else if (dr <= 2) out.disturbios.push(`Delta/delta ${fmt(dr, 2)}: acidose de AG alto pura`);
      else out.disturbios.push(`Delta/delta ${fmt(dr, 2)}: acidose de AG alto + alcalose metabólica (ou acidose respiratória crônica)`);
    } else if (primario === 'acid-met' || primario === 'mista-acid') out.agNormal = true;
  }

  // Gap osmolar
  if (v.osm > 0 && v.na > 0) {
    const calc = 2 * v.na + (v.glic > 0 ? v.glic / 18 : 5) + (v.ureia > 0 ? v.ureia / 6 : 5);
    out.osmCalc = calc; out.gapOsm = v.osm - calc;
  }
  // Oxigenação
  if (v.po2 > 0 && v.fio2 > 0) {
    const f = v.fio2 > 1 ? v.fio2 / 100 : v.fio2;
    out.pf = v.po2 / f;
    const pao2 = f * 713 - pco2 / 0.8;
    out.aa = pao2 - v.po2;
    out.aaEsp = idade > 0 ? idade / 4 + 4 : null;
  }

  // Causas
  const ac = primario === 'acid-met' || primario === 'mista-acid' || out.disturbios.some(d => /Acidose metabólica associada|acidose de AG/i.test(d));
  if (out.agAlto) out.causas.push(['Acidose de ânion gap alto (GOLDMARK)', 'Glicóis (etileno/propilenoglicol) · 5-Oxoprolina (paracetamol crônico) · L-lactato (choque, sepse, metformina) · D-lactato (intestino curto) · Metanol · Aspirina (salicilato) · Renal (uremia) · Cetoacidose (diabética, alcoólica, jejum)']);
  else if (ac && out.ag != null) out.causas.push(['Acidose de ânion gap normal (hiperclorêmica)', 'Diarreia, fístulas e ostomias · SF 0,9% em grande volume · acidose tubular renal · acetazolamida · ureterossigmoidostomia · recuperação da CAD. AG urinário (Na + K − Cl) negativo sugere perda GI; positivo, causa renal']);
  else if (ac) out.notas.push('Informe Na e Cl para calcular o ânion gap e separar as causas.');
  if (primario === 'alc-met' || primario === 'mista-alc' || out.disturbios.some(d => /alcalose metabólica/i.test(d))) out.causas.push(['Alcalose metabólica', 'Cl urinário &lt; 20 (responde a SF): vômitos, SNG, diurético prévio, pós-hipercapnia · Cl urinário > 20: diurético em uso, hiperaldosteronismo, Cushing, hipocalemia grave, Bartter/Gitelman, álcali exógeno']);
  if (primario === 'acid-resp' || primario === 'mista-acid' || out.disturbios.some(d => /Acidose respiratória/i.test(d))) out.causas.push(['Acidose respiratória', 'Hipoventilação: DPOC/asma grave, sedativos e opioides, doença neuromuscular, obesidade-hipoventilação, fadiga, rebaixamento. Considerar VNI ou IOT']);
  if (primario === 'alc-resp' || primario === 'mista-alc' || out.disturbios.some(d => /Alcalose respiratória/i.test(d))) out.causas.push(['Alcalose respiratória', 'Ansiedade e dor, hipoxemia, TEP, pneumonia, sepse precoce, salicilato, cirrose, gestação, lesão de SNC, ventilação mecânica excessiva']);
  return out;
}

const gaso = calcForm({
  id: 'calc-gaso', nome: 'Gasometria arterial (interpretação)', esp: 'renal',
  siglas: ['GASO', 'AG', 'GAP'], sinonimos: ['gasometria', 'acidose', 'alcalose', 'anion gap', 'delta delta', 'winter', 'goldmark', 'disturbio acido base', 'gap osmolar', 'relacao pf'],
  descricao: 'Distúrbio primário, compensação, ânion gap, delta/delta, gap osmolar, P/F e causas',
  campos: [
    { id: 'ph', r: 'pH', ph: '7,40' }, { id: 'pco2', r: 'pCO₂', u: 'mmHg' }, { id: 'hco3', r: 'HCO₃', u: 'mEq/L' },
    { id: 'na', r: 'Na', u: 'mEq/L' }, { id: 'cl', r: 'Cl', u: 'mEq/L' }, { id: 'alb', r: 'Albumina', u: 'g/dL' },
    { id: 'po2', r: 'pO₂ (opcional)', u: 'mmHg' }, { id: 'fio2', r: 'FiO₂ (opcional)', u: '%', def: '21' },
    { id: 'osm', r: 'Osm medida (opc.)', u: 'mOsm' }, { id: 'glic', r: 'Glicemia (opc.)', u: 'mg/dL' }, { id: 'ureia', r: 'Ureia (opc.)', u: 'mg/dL' },
    { id: 'lac', r: 'Lactato (opc.)', u: 'mmol/L' },
  ],
  calcular(v, p) {
    const r = analisaGaso(v, p.idade ? Number(p.idade) : null);
    if (!r) return vazio('Informe pH, pCO₂ e HCO₃.');
    let h = bloco('', linha('Distúrbio principal', r.nome, r.primario ? 'grave' : '') + (r.esperado ? linha('Compensação', r.esperado) : '')
      + (r.ag != null ? linha('Ânion gap', `${fmt(r.ag, 0)} mEq/L${r.agc != null ? ` · corrigido pela albumina ${fmt(r.agc, 0)}` : ''}`, (r.agc ?? r.ag) > 12 ? 'atenc' : '') : '')
      + (r.gapOsm != null ? linha('Gap osmolar', `${fmt(r.gapOsm, 0)} (calc. ${fmt(r.osmCalc, 0)})`, r.gapOsm > 10 ? 'grave' : '') : '')
      + (r.pf != null ? linha('Relação P/F', `${fmt(r.pf, 0)}${r.pf < 100 ? ' (grave)' : r.pf < 200 ? ' (moderada)' : r.pf < 300 ? ' (leve)' : ''}`, r.pf < 300 ? 'atenc' : '') : '')
      + (r.aa != null ? linha('Gradiente A-a', `${fmt(r.aa, 0)} mmHg${r.aaEsp ? ` (esperado até ${fmt(r.aaEsp, 0)})` : ''}`, r.aaEsp && r.aa > r.aaEsp ? 'atenc' : '') : '')
      + (v.lac != null ? linha('Lactato', `${fmt(v.lac, 1)} mmol/L`, v.lac >= 4 ? 'grave' : v.lac > 2 ? 'atenc' : '') : ''));
    if (r.disturbios.length) h += lista('Leitura', r.disturbios);
    if (r.gapOsm > 10) h += '<div class="alerta-dose">Gap osmolar > 10 com acidose de AG alto: pensar em metanol ou etilenoglicol (também etanol, manitol, cetoacidose). Discutir fomepizol/etanol e hemodiálise com o CIATox (0800 722 6001).</div>';
    if (r.causas.length) h += `<section class="sec"><h2>Causas a pensar</h2>${r.causas.map(([t, c]) => `<p><b>${t}:</b> ${c}</p>`).join('')}</section>`;
    if (r.notas.length) h += lista('', r.notas);
    h += lista('Valores de referência', ['pH 7,35–7,45 · pCO₂ 35–45 · HCO₃ 22–26', 'Ânion gap 8–12 (corrigir: +2,5 para cada 1 g/dL de albumina abaixo de 4)', 'Gasometria venosa: pH ~0,03 menor e HCO₃ ~1–2 maior; pCO₂ venosa só exclui hipercapnia se normal']);
    return h;
  },
  fontes: ['Berend K et al. Physiological approach to assessment of acid–base disturbances. N Engl J Med 2014', 'Kraut JA, Madias NE. Serum anion gap. Clin J Am Soc Nephrol 2007', 'Mehta AN et al. GOLD MARK: an anion gap mnemonic for the 21st century. Lancet 2008', USP],
});

// ============================================================
// ELETRÓLITOS
// ============================================================
const naGlic = calcForm({
  id: 'calc-na-glic', nome: 'Sódio corrigido pela glicemia', esp: 'endo',
  siglas: ['Na corrigido'], sinonimos: ['sodio corrigido', 'pseudo-hiponatremia', 'hiperglicemia sodio', 'katz', 'hillier', 'cad sodio'],
  descricao: 'Katz (1,6) e Hillier (2,4) e osmolalidade efetiva',
  campos: [{ id: 'na', r: 'Na medido', u: 'mEq/L' }, { id: 'glic', r: 'Glicemia', u: 'mg/dL' }],
  calcular(v) {
    if (!(v.na > 0 && v.glic > 0)) return vazio('Informe Na e glicemia.');
    const ex = Math.max(v.glic - 100, 0) / 100;
    const k = v.na + 1.6 * ex, h = v.na + 2.4 * ex, osm = 2 * v.na + v.glic / 18;
    return bloco('', linha('Na corrigido (Katz, 1,6)', `${fmt(k, 0)} mEq/L`) + linha('Na corrigido (Hillier, 2,4)', `${fmt(h, 0)} mEq/L`, 'atenc')
      + linha('Osmolalidade efetiva', `${fmt(osm, 0)} mOsm/kg`, osm > 320 ? 'grave' : ''))
      + lista('Na prática', [
        'Hillier (2,4) é mais preciso com glicemia > 400 mg/dL; a ADA usa 1,6',
        'Na corrigido normal ou alto na CAD/EHH: preferir NaCl 0,45% após a expansão inicial',
        'Osmolalidade efetiva > 320 com rebaixamento sugere EHH',
        'O Na medido deve subir à medida que a glicemia cai; queda do Na corrigido aumenta o risco de edema cerebral',
      ]);
  },
  fontes: ['Hillier TA et al. Am J Med 1999', 'Katz MA. N Engl J Med 1973', 'Umpierrez GE et al. Hyperglycemic crises in adults with diabetes: a consensus report (ADA/EASD), 2024'],
});

const calcio = calcForm({
  id: 'calc-ca', nome: 'Cálcio corrigido e reposição', esp: 'renal',
  siglas: ['Ca'], sinonimos: ['calcio corrigido', 'hipocalcemia', 'hipercalcemia', 'gluconato de calcio', 'calcio pela albumina', 'calcio ionico'],
  descricao: 'Correção pela albumina, classificação e prescrição',
  campos: [{ id: 'ca', r: 'Ca total', u: 'mg/dL' }, { id: 'alb', r: 'Albumina', u: 'g/dL' }, { id: 'cai', r: 'Ca iônico (opc.)', u: 'mmol/L' },
    { id: 'sint', r: 'Sintomas (tetania, convulsão, laringoespasmo, arritmia, QT longo) ou rebaixamento', tipo: 'chk' }],
  calcular(v, p) {
    if (!(v.ca > 0)) return vazio('Informe o cálcio total.');
    const cc = v.alb > 0 ? v.ca + 0.8 * (4 - v.alb) : v.ca;
    let cls = '', nome = 'Normal (8,5–10,5 mg/dL)';
    const baixo = v.cai > 0 ? v.cai < 1.1 : cc < 8.5;
    const alto = v.cai > 0 ? v.cai > 1.32 : cc > 10.5;
    if (baixo) { nome = (v.cai > 0 ? v.cai < 0.9 : cc < 7.5) ? 'Hipocalcemia grave' : 'Hipocalcemia'; cls = 'grave'; }
    if (alto) { nome = cc >= 14 ? 'Hipercalcemia grave (≥ 14)' : cc >= 12 ? 'Hipercalcemia moderada (12–13,9)' : 'Hipercalcemia leve (&lt; 12)'; cls = cc >= 12 ? 'grave' : 'atenc'; }
    let h = bloco('', (v.alb > 0 ? linha('Ca corrigido', `${fmt(cc, 1)} mg/dL`, cls) : '') + linha('Classificação', nome, cls)
      + (v.cai > 0 ? linha('Ca iônico', `${fmt(v.cai, 2)} mmol/L (ref. 1,10–1,32)`) : ''));
    if (!v.alb && !v.cai) h += lista('', ['Informe a albumina ou o cálcio iônico: o Ca total isolado engana na hipoalbuminemia (prefira o iônico em doente grave)']);
    if (baixo) h += presc([
      v.sint || (v.cai > 0 ? v.cai < 0.9 : cc < 7.5) ? '<b>Gluconato de cálcio 10%</b> 10–20 mL (1–2 g) + SG 5% 100 mL EV em 10–20 min (monitorizado); repetir se persistirem sintomas' : 'Assintomático e leve: carbonato de cálcio 500–1.000 mg de Ca elementar VO de 8/8 h',
      'Manutenção EV: gluconato de cálcio 10% 100 mL (10 g) + SG 5% 1.000 mL a 50 mL/h (0,5–1,5 mg/kg/h de Ca elementar), titular pelo Ca iônico de 4/4–6/6 h',
      '<b>Dosar e corrigir o magnésio</b> (MgSO₄ 2 g EV se Mg &lt; 2): sem isso o cálcio não sobe',
      'Não infundir com bicarbonato (precipita). Digitalizado: infundir devagar',
      'Calcitriol 0,25–0,5 mcg/dia VO se hipoparatireoidismo ou DRC',
    ]);
    if (alto && cc >= 12) {
      const cl = clcr(p);
      h += presc([
        '<b>SF 0,9%</b> 200–300 mL/h EV (meta diurese 100–150 mL/h), cautela se IC ou DRC',
        `<b>Ácido zoledrônico</b> ${cl != null && cl < 60 ? (cl < 30 ? 'evitar se ClCr &lt; 30 (preferir denosumabe 60–120 mg SC)' : '3–3,5 mg conforme ClCr') : '4 mg'} + SF 0,9% 100 mL EV em 15 min (efeito em 2–4 dias)`,
        `<b>Calcitonina</b> 4 UI/kg SC/IM de 12/12 h por até 48 h (efeito em horas)${p.peso ? ` = ${fmt(4 * Number(String(p.peso).replace(',', '.')), 0)} UI` : ''}`,
        'Furosemida só após correção da volemia, se congestão',
        'Hidrocortisona/prednisona se linfoma, granulomatose ou intoxicação por vitamina D',
        'Hemodiálise se Ca > 18, rebaixamento ou insuficiência renal',
        'Dosar PTH, PTHrp, vitamina D, fósforo; suspender tiazídico, lítio, cálcio e vitamina D',
      ]);
    }
    return h;
  },
  fontes: ['Cooper MS, Gittoes NJ. Diagnosis and management of hypocalcaemia. BMJ 2008', 'Society for Endocrinology emergency guidance: acute hypocalcaemia and hypercalcaemia, 2016', USP],
});

const magnesio = calcForm({
  id: 'calc-mg', nome: 'Magnésio: reposição', esp: 'renal',
  siglas: ['Mg', 'MgSO4'], sinonimos: ['magnesio', 'hipomagnesemia', 'sulfato de magnesio', 'torsades'],
  descricao: 'Dose de MgSO₄ conforme nível, sintomas e função renal',
  campos: [{ id: 'mg', r: 'Mg sérico', u: 'mg/dL' }, { id: 'sint', r: 'Torsades, arritmia, convulsão ou tetania', tipo: 'chk' }],
  calcular(v, p) {
    if (!(v.mg > 0)) return vazio('Informe o magnésio sérico.');
    const cl = clcr(p), renal = cl != null && cl < 30;
    let nivel, itens = [];
    if (v.sint) { nivel = 'Sintomático / torsades'; itens.push('<b>MgSO₄ 50%</b> 4 mL (2 g) + SG 5% 10–50 mL EV em 2–15 min; depois 2–4 g em 24 h'); }
    if (v.mg >= 1.7 && !v.sint) return bloco('', linha('Mg', `${fmt(v.mg, 1)} mg/dL`) + linha('Classificação', 'Normal (1,7–2,4)')) + lista('', ['Torsades ou arritmia com Mg normal: MgSO₄ 2 g EV ainda está indicado']);
    if (v.mg < 1.0) { nivel = nivel || 'Hipomagnesemia grave (&lt; 1,0)'; itens.push('<b>MgSO₄ 50%</b> 8 mL (4 g) + SF 0,9% 250 mL EV em 4 h; repetir até 8 g nas 24 h conforme nível'); }
    else if (v.mg < 1.2) { nivel = nivel || 'Hipomagnesemia moderada (1,0–1,1)'; itens.push('<b>MgSO₄ 50%</b> 4–8 mL (2–4 g) + SF 0,9% 100–250 mL EV em 2–4 h'); }
    else if (v.mg < 1.7) { nivel = nivel || 'Hipomagnesemia leve (1,2–1,6)'; itens.push('<b>MgSO₄ 50%</b> 2–4 mL (1–2 g) + SF 0,9% 100 mL EV em 1–2 h, <i>ou</i> reposição oral (óxido/cloreto de magnésio, 240–1.000 mg/dia de Mg elementar divididos)'); }
    if (renal) itens.push(`<b>ClCr ${fmt(cl, 0)}:</b> reduzir a dose em 50% e dosar Mg a cada 6–12 h (risco de hipermagnesemia)`);
    itens.push('Infusões lentas retêm mais (bolus é excretado em boa parte); dosar Mg 6–12 h após', 'Corrigir junto K e Ca. MgSO₄ 50%: 1 mL = 500 mg = 4 mEq · 10%: 1 mL = 100 mg');
    return bloco('', linha('Mg', `${fmt(v.mg, 1)} mg/dL`, 'atenc') + linha('Classificação', nivel, 'atenc')) + presc(itens)
      + lista('Sinais de toxicidade', ['Perda de reflexos patelares (Mg ~ 7–10), depressão respiratória, bradicardia, hipotensão. Antídoto: gluconato de cálcio 10% 10–20 mL EV']);
  },
  fontes: ['Ahmed F, Mohammed A. Magnesium: the forgotten electrolyte. Med Sci 2019', 'Kraft MD et al. Treatment of electrolyte disorders in adult patients in the ICU. Am J Health Syst Pharm 2005', USP],
});

const bicarb = calcForm({
  id: 'calc-bicarb', nome: 'Bicarbonato de sódio: déficit e reposição', esp: 'renal',
  siglas: ['NaHCO3', 'BIC'], sinonimos: ['bicarbonato', 'acidose metabolica grave', 'deficit de bicarbonato', 'alcalinizacao'],
  descricao: 'Déficit, volume de NaHCO₃ 8,4% e indicações',
  campos: [{ id: 'peso', r: 'Peso', u: 'kg', ficha: 'peso' }, { id: 'hco3', r: 'HCO₃ atual', u: 'mEq/L' }, { id: 'alvo', r: 'HCO₃ alvo', u: 'mEq/L', def: '15' }, { id: 'ph', r: 'pH (opc.)' }],
  calcular(v) {
    if (!(v.peso > 0 && v.hco3 > 0)) return vazio('Informe peso e HCO₃.');
    const alvo = v.alvo > 0 ? v.alvo : 15;
    if (v.hco3 >= alvo) return bloco('', linha('Déficit', 'Sem déficit até o alvo'));
    const def = 0.5 * v.peso * (alvo - v.hco3);
    return bloco('', linha('Déficit até o alvo', `${fmt(def, 0)} mEq`, 'atenc') + linha('NaHCO₃ 8,4% (1 mEq/mL)', `${fmt(def, 0)} mL`) + linha('Primeira etapa (metade)', `${fmt(def / 2, 0)} mL em 3–4 h`))
      + presc([`<b>Bicarbonato de sódio 8,4%</b> ${fmt(def / 2, 0)} mL + SG 5% ou AD até 500 mL (solução quase isotônica) EV em 3–4 h; depois nova gasometria`,
        'Bolus de 1 mEq/kg (8,4% puro, EV lento) só em: hipercalemia grave com acidose, intoxicação por tricíclico (QRS > 100 ms), PCR prolongada com acidose',
        'Ventilar para eliminar o CO₂ gerado; repor K (o bicarbonato baixa o K) e vigiar cálcio iônico e sódio'])
      + lista('Quando considerar', ['pH &lt; 7,1–7,2 por acidose metabólica não lactática/cetoacidótica', 'pH ≤ 7,2 com LRA KDIGO 2–3 (estudo BICAR-ICU)', 'Perda de bicarbonato (diarreia, ATR)', 'CAD: só se pH &lt; 7,0', 'Acidose láctica/sepse: sem benefício de rotina'],
        v.ph && v.ph < 7.1 ? 'destaque' : '');
  },
  fontes: ['Jaber S et al. BICAR-ICU. Lancet 2018', 'Kraut JA, Madias NE. Treatment of acute metabolic acidosis. Nat Rev Nephrol 2012'],
});

const polarizante = calcForm({
  id: 'calc-polarizante', nome: 'Solução polarizante (glicose + insulina)', esp: 'renal',
  siglas: ['GIK'], sinonimos: ['solucao polarizante', 'glicoinsulina', 'insulina com glicose', 'hipercalemia insulina'],
  descricao: 'Para hipercalemia: opções, ajuste à glicemia e vigilância',
  campos: [{ id: 'glic', r: 'Glicemia atual', u: 'mg/dL' }, { id: 'k', r: 'K sérico', u: 'mEq/L' }, { id: 'drc', r: 'DRC/diálise, baixo peso ou idoso frágil (maior risco de hipoglicemia)', tipo: 'chk' }],
  calcular(v) {
    const g = v.glic;
    const ui = v.drc ? 5 : 10;
    const itens = [];
    if (g > 250) itens.push(`<b>Insulina regular ${ui} UI EV</b> sem glicose (glicemia > 250 mg/dL)`);
    else {
      itens.push(`<b>Opção 1:</b> Insulina regular ${ui} UI + <b>glicose 50% 50 mL</b> (25 g) EV em 15–30 min`);
      itens.push(`<b>Opção 2:</b> Insulina regular ${ui} UI + <b>SG 10% 500 mL</b> EV em 1 h (menos flebite e hipoglicemia rebote)`);
      if (g != null && g < 126) itens.push('Glicemia pré &lt; 126: manter SG 10% 50 mL/h por 5 h após (risco de hipoglicemia tardia)');
    }
    itens.push('Glicemia capilar 0, 30, 60, 90, 120 min e de 1/1 h até 6 h', 'Efeito: queda do K de 0,6–1,0 mEq/L em 15–30 min, por 4–6 h (não remove K do corpo)');
    return (v.k ? bloco('', linha('K', `${fmt(v.k, 1)} mEq/L`, v.k >= 6.5 ? 'grave' : v.k > 5.5 ? 'atenc' : '')) : '') + presc(itens)
      + lista('', ['Se alteração de ECG, gluconato de cálcio 10% 30 mL EV <b>antes</b>', 'Associar salbutamol nebulizado e medidas para remover o K (diurético, ciclossilicato, diálise)', 'Dose de 5 UI tem eficácia semelhante com menos hipoglicemia em DRC']);
  },
  fontes: ['UK Kidney Association. Treatment of Acute Hyperkalaemia in Adults, 2023', 'Harel Z, Kamel KS. Optimal dose and method of administration of intravenous insulin in hyperkalemia. PLoS One 2016'],
});

// ============================================================
// CONVERSORES E SOLUÇÕES
// ============================================================
const UNIDADES = [
  ['mcg/kg/min', 'mcg', true, 1 / 60], ['mcg/min', 'mcg', false, 1 / 60], ['mcg/kg/h', 'mcg', true, 1], ['mcg/h', 'mcg', false, 1],
  ['mg/kg/h', 'mg', true, 1], ['mg/h', 'mg', false, 1], ['mg/min', 'mg', false, 1 / 60],
  ['UI/kg/h', 'UI', true, 1], ['UI/h', 'UI', false, 1], ['UI/min', 'UI', false, 1 / 60],
];
// conc em unid-base/mL (mcg, mg ou UI) -> mL/h
export function doseParaMlh(dose, un, concBase, peso) {
  const [, base, porKg, fatorH] = UNIDADES.find(u => u[0] === un);
  const doseH = dose * (porKg ? peso : 1) / fatorH; // por hora na unidade base
  return { mlh: doseH / concBase[base], base };
}
export function mlhParaDose(mlh, un, concBase, peso) {
  const [, base, porKg, fatorH] = UNIDADES.find(u => u[0] === un);
  return mlh * concBase[base] * fatorH / (porKg ? peso : 1);
}
const CHAVE_SOL = 'emergencia.solucoes';
const solucoes = {
  get() { try { return JSON.parse(localStorage.getItem(CHAVE_SOL)) || []; } catch { return []; } },
  set(l) { try { localStorage.setItem(CHAVE_SOL, JSON.stringify(l)); } catch {} },
};
const PRESETS = [
  ['', 'Solução personalizada'],
  ['Noradrenalina|16|mg|250|mcg/kg/min', 'Noradrenalina 16 mg/250 mL'],
  ['Adrenalina|6|mg|100|mcg/kg/min', 'Adrenalina 6 mg/100 mL'],
  ['Dobutamina|250|mg|250|mcg/kg/min', 'Dobutamina 250 mg/250 mL'],
  ['Nitroglicerina|50|mg|250|mcg/min', 'Nitroglicerina 50 mg/250 mL'],
  ['Nitroprussiato|50|mg|250|mcg/kg/min', 'Nitroprussiato 50 mg/250 mL'],
  ['Fentanil|2500|mcg|250|mcg/kg/h', 'Fentanil 2.500 mcg/250 mL'],
  ['Midazolam|150|mg|150|mg/kg/h', 'Midazolam 150 mg/150 mL'],
  ['Propofol 1%|1000|mg|100|mg/kg/h', 'Propofol 1% (10 mg/mL)'],
  ['Dexmedetomidina|200|mcg|50|mcg/kg/h', 'Dexmedetomidina 200 mcg/50 mL'],
  ['Insulina regular|100|UI|100|UI/h', 'Insulina regular 100 UI/100 mL'],
  ['Vasopressina|20|UI|100|UI/min', 'Vasopressina 20 UI/100 mL'],
  ['Amiodarona|900|mg|500|mg/min', 'Amiodarona 900 mg/500 mL'],
  ['Esmolol|2500|mg|250|mcg/kg/min', 'Esmolol 2.500 mg/250 mL'],
];

const infusao = {
  id: 'calc-infusao', tipo: 'calc', grupo: 'calc', esp: 'geral', nome: 'Conversor de infusão e soluções personalizadas',
  siglas: ['mL/h', 'BIC'], sinonimos: ['conversor', 'ml/h para mcg/kg/min', 'mcg/kg/min para ml/h', 'mcg/min', 'solucao personalizada', 'diluicao', 'vazao', 'bomba de infusao', 'converter dose'],
  descricao: 'mL/h ↔ mcg/kg/min, mcg/min, mg/h, UI/h; monte e salve suas diluições',
  render(el) {
    const p0 = paciente.get();
    const desenhar = () => {
      const minhas = solucoes.get();
      el.innerHTML = `<h1>Conversor de infusão</h1>
        <p class="sub">Monte a diluição, escolha a unidade da dose e converta nos dois sentidos. Salve as diluições que você usa.</p>
        <section class="sec"><div class="calc-campos">
          <label class="largo">Diluição pronta<select id="i-pre">${PRESETS.map(([v, r]) => `<option value="${esc(v)}">${r}</option>`).join('')}
            ${minhas.length ? `<optgroup label="Minhas soluções">${minhas.map((s, i) => `<option value="${esc([s.nome, s.qtd, s.un, s.vol, s.dose].join('|'))}" data-m="${i}">${esc(s.nome)} ${fmt(s.qtd, 0)} ${s.un}/${fmt(s.vol, 0)} mL</option>`).join('')}</optgroup>` : ''}</select></label>
          <label class="largo">Nome da droga<input id="i-nome" placeholder="ex.: Noradrenalina"></label>
          <label>Quantidade de droga<span class="u" id="i-unl">mg</span><input id="i-qtd" inputmode="decimal"></label>
          <label>Unidade<select id="i-un"><option>mg</option><option>mcg</option><option>UI</option><option value="g">g</option></select></label>
          <label>Volume final<span class="u">mL</span><input id="i-vol" inputmode="decimal"></label>
          <label>Peso<span class="u">kg</span><input id="i-peso" inputmode="decimal" value="${esc(p0.peso ?? '')}"></label>
          <label class="largo">Unidade da dose<select id="i-dun">${UNIDADES.map(u => `<option>${u[0]}</option>`).join('')}</select></label>
        </div></section>
        <div id="i-conc"></div>
        <section class="sec"><div class="calc-campos duplo">
          <label>Dose<span class="u" id="i-dlab">mcg/kg/min</span><input id="i-dose" inputmode="decimal"></label>
          <label>Vazão<span class="u">mL/h</span><input id="i-mlh" inputmode="decimal"></label>
        </div><div id="i-res" class="sub"></div></section>
        <div class="presc-botoes"><button class="btn-sec" id="i-salvar">💾 Salvar esta solução</button>
          <button class="btn-sec" id="i-apagar" hidden>🗑 Apagar da minha lista</button></div>
        <section class="sec"><h2>Tabela rápida</h2><div id="i-tab"></div></section>
        <p class="aviso">Confira a diluição padronizada no seu serviço.</p>`;
      const $ = s => el.querySelector(s);
      let ultimo = 'dose', idxMinha = null;
      const conc = () => {
        let q = num($('#i-qtd').value), un = $('#i-un').value; const vol = num($('#i-vol').value);
        if (!(q > 0 && vol > 0)) return null;
        if (un === 'g') { q *= 1000; un = 'mg'; }
        const porMl = q / vol;
        const c = { mcg: un === 'mg' ? porMl * 1000 : un === 'mcg' ? porMl : NaN, mg: un === 'mg' ? porMl : un === 'mcg' ? porMl / 1000 : NaN, UI: un === 'UI' ? porMl : NaN };
        return { c, un, porMl };
      };
      const calc = () => {
        const k = conc(); const dun = $('#i-dun').value; const peso = num($('#i-peso').value);
        $('#i-dlab').textContent = dun;
        const base = UNIDADES.find(u => u[0] === dun);
        $('#i-conc').innerHTML = k ? bloco('', linha('Concentração', `${fmt(k.porMl, k.porMl < 1 ? 3 : 2)} ${k.un}/mL${k.un === 'mg' ? ` = ${fmt(k.porMl * 1000, 1)} mcg/mL` : ''}`)) : '';
        const res = $('#i-res'); res.textContent = '';
        if (!k) { res.textContent = 'Informe quantidade e volume.'; $('#i-tab').innerHTML = ''; return; }
        if (!Number.isFinite(k.c[base[1]])) { res.innerHTML = '<span class="obs">A unidade da dose não combina com a unidade da droga (UI × mg).</span>'; return; }
        if (base[2] && !(peso > 0)) { res.textContent = 'Informe o peso para dose por kg.'; return; }
        if (ultimo === 'dose') { const d = num($('#i-dose').value); $('#i-mlh').value = d != null ? cru(doseParaMlh(d, dun, k.c, peso).mlh, 1) : ''; }
        else { const m = num($('#i-mlh').value); $('#i-dose').value = m != null ? cru(mlhParaDose(m, dun, k.c, peso), 3) : ''; }
        const passos = [0.5, 1, 2, 3, 5, 10, 15, 20, 30, 50];
        $('#i-tab').innerHTML = passos.map(m => linha(`${fmt(m, 1)} mL/h`, `${cru(mlhParaDose(m, dun, k.c, peso), 3)} ${dun}`)).join('');
      };
      const preencher = v => {
        if (!v) return;
        const [nome, q, un, vol, dun] = v.split('|');
        $('#i-nome').value = nome; $('#i-qtd').value = cru(+q, 3); $('#i-un').value = un; $('#i-vol').value = vol; $('#i-dun').value = dun;
        $('#i-unl').textContent = un;
      };
      $('#i-pre').addEventListener('change', e => {
        const opt = e.target.selectedOptions[0];
        idxMinha = opt.dataset.m != null ? +opt.dataset.m : null;
        $('#i-apagar').hidden = idxMinha == null;
        preencher(e.target.value); calc();
      });
      $('#i-dose').addEventListener('input', () => { ultimo = 'dose'; calc(); });
      $('#i-mlh').addEventListener('input', () => { ultimo = 'mlh'; calc(); });
      ['#i-qtd', '#i-vol', '#i-peso'].forEach(s => $(s).addEventListener('input', calc));
      $('#i-peso').addEventListener('input', e => paciente.set({ peso: e.target.value.trim() || null }));
      ['#i-un', '#i-dun'].forEach(s => $(s).addEventListener('change', () => { $('#i-unl').textContent = $('#i-un').value; calc(); }));
      $('#i-salvar').addEventListener('click', () => {
        const nome = $('#i-nome').value.trim(), q = num($('#i-qtd').value), vol = num($('#i-vol').value);
        if (!nome || !(q > 0 && vol > 0)) { $('#i-res').innerHTML = '<span class="obs">Dê um nome e informe quantidade e volume para salvar.</span>'; return; }
        const l = solucoes.get(); l.push({ nome, qtd: q, un: $('#i-un').value, vol, dose: $('#i-dun').value }); solucoes.set(l);
        desenhar(); el.querySelector('#i-res').textContent = 'Solução salva em "Minhas soluções".';
      });
      $('#i-apagar').addEventListener('click', () => { const l = solucoes.get(); l.splice(idxMinha, 1); solucoes.set(l); desenhar(); });
      calc();
    };
    desenhar();
  },
};
const cru = (n, c = 3) => (Number.isFinite(n) ? String(+n.toFixed(c)).replace('.', ',') : '');

const gotas = calcForm({
  id: 'calc-gotas', nome: 'Gotejamento (gotas/min ↔ mL/h)', esp: 'geral',
  siglas: ['gts/min'], sinonimos: ['gotejamento', 'gotas por minuto', 'microgotas', 'macrogotas', 'equipo', 'soro em gotas', 'velocidade de infusao'],
  descricao: 'Volume e tempo para mL/h, gotas e microgotas',
  campos: [{ id: 'vol', r: 'Volume', u: 'mL' }, { id: 'h', r: 'Tempo', u: 'horas' }, { id: 'mlh', r: 'ou vazão', u: 'mL/h' }, { id: 'gts', r: 'ou gotas/min', u: 'gts/min' }],
  calcular(v) {
    let mlh = null;
    if (v.vol > 0 && v.h > 0) mlh = v.vol / v.h; else if (v.mlh > 0) mlh = v.mlh; else if (v.gts > 0) mlh = v.gts * 3;
    if (mlh == null) return vazio('Informe volume e tempo, ou a vazão, ou as gotas/min.');
    return bloco('', linha('Vazão', `${fmt(mlh, 1)} mL/h`) + linha('Macrogotas (20 gts/mL)', `${fmt(mlh / 3, 0)} gts/min`) + linha('Microgotas (60 mcgts/mL)', `${fmt(mlh, 0)} mcgts/min`))
      + lista('Fórmulas', ['gotas/min = volume (mL) ÷ (tempo em h × 3)', 'microgotas/min = volume (mL) ÷ tempo em h = mL/h', '1 mL = 20 gotas = 60 microgotas']);
  },
  fontes: ['Potter PA, Perry AG. Fundamentos de Enfermagem'],
});

const porcento = calcForm({
  id: 'calc-porcento', nome: 'Porcentagem → mg/mL', esp: 'geral',
  siglas: ['%'], sinonimos: ['porcentagem', 'concentracao', 'mg/ml', 'quantos mg tem', 'ampola', 'lidocaina 2%'],
  descricao: 'Converte % em mg/mL e calcula o total da ampola ou do volume',
  campos: [{ id: 'pct', r: 'Concentração', u: '%' }, { id: 'vol', r: 'Volume', u: 'mL' }],
  calcular(v) {
    if (!(v.pct > 0)) return vazio('Informe a porcentagem (ex.: lidocaína 2%, glicose 50%).');
    const mgml = v.pct * 10;
    return bloco('', linha('Concentração', `${fmt(mgml, 1)} mg/mL (${fmt(v.pct, 2)} g/100 mL)`) + (v.vol > 0 ? linha(`Em ${fmt(v.vol, 1)} mL`, `${fmt(mgml * v.vol, 1)} mg = ${fmt(mgml * v.vol / 1000, 2)} g`) : ''))
      + lista('Exemplos', ['Lidocaína 2% = 20 mg/mL (dose máx. sem vaso 4,5 mg/kg; com vaso 7 mg/kg)', 'Glicose 50% = 500 mg/mL (50 mL = 25 g)', 'KCl 19,1% = 191 mg/mL ≈ 2,5 mEq/mL', 'NaCl 20% = 200 mg/mL ≈ 3,4 mEq/mL', 'Gluconato de cálcio 10% = 100 mg/mL (≈ 9 mg/mL de Ca elementar)', 'MgSO₄ 50% = 500 mg/mL (4 mEq/mL)']);
  },
});

const CORT = [
  ['hidro', 'Hidrocortisona', 20, '8–12 h', '++'], ['cortisona', 'Cortisona', 25, '8–12 h', '++'], ['pred', 'Prednisona', 5, '12–36 h', '+'], ['predl', 'Prednisolona', 5, '12–36 h', '+'],
  ['metil', 'Metilprednisolona', 4, '12–36 h', '0'], ['trianc', 'Triancinolona', 4, '12–36 h', '0'], ['dexa', 'Dexametasona', 0.75, '36–72 h', '0'], ['beta', 'Betametasona', 0.6, '36–72 h', '0'],
];
const corticoides = calcForm({
  id: 'calc-corticoide', nome: 'Equivalência de corticoides', esp: 'geral',
  siglas: [], sinonimos: ['corticoide', 'equivalencia', 'prednisona', 'dexametasona', 'hidrocortisona', 'metilprednisolona', 'conversao de corticoide'],
  descricao: 'Converte a dose entre corticoides (potência glicocorticoide)',
  campos: [{ id: 'droga', r: 'Corticoide em uso', tipo: 'sel', op: CORT.map(c => [c[0], c[1]]), def: 'pred', largo: true }, { id: 'dose', r: 'Dose diária', u: 'mg' }],
  calcular(v) {
    const orig = CORT.find(c => c[0] === v.droga);
    if (!(v.dose > 0)) return vazio('Informe a dose.');
    const fator = v.dose / orig[2];
    return bloco('Doses equivalentes', CORT.map(c => linha(`${c[1]}${c[0] === orig[0] ? ' (atual)' : ''}`, `${fmt(fator * c[2], c[2] < 1 ? 2 : 1)} mg`, c[0] === orig[0] ? 'atenc' : '')).join(''))
      + lista('Na prática', ['Equivalência por efeito glicocorticoide (anti-inflamatório)', 'Atividade mineralocorticoide: hidrocortisona e cortisona altas, prednisona/prednisolona moderadas, metilprednisolona, dexametasona e betametasona quase nulas (na insuficiência adrenal primária, associar fludrocortisona)', 'Duração biológica: hidrocortisona 8–12 h · prednisona/metilprednisolona 12–36 h · dexametasona/betametasona 36–72 h', 'Uso > 3 semanas (ou > 20 mg/dia de prednisona): risco de supressão do eixo; não suspender abruptamente; dose de estresse em doença aguda']);
  },
  fontes: ['Liu D et al. A practical guide to the monitoring and management of the complications of systemic corticosteroid therapy. Allergy Asthma Clin Immunol 2013', 'Meikle AW, Tyler FH. Potency and duration of action of glucocorticoids. Am J Med 1977'],
});

// ============================================================
// DOAC
// ============================================================
export function doseDoac({ droga, ind, idade, peso, cr, cl, verapamil, pgp }) {
  const r = { dose: '', obs: [], contra: false };
  if (droga === 'apixabana') {
    if (cl != null && cl < 15) { r.contra = true; r.dose = 'Não recomendada (ClCr &lt; 15 ou diálise: dados limitados)'; }
    else if (ind === 'fa') {
      const crit = [idade >= 80, peso > 0 && peso <= 60, cr >= 1.5].filter(Boolean).length;
      r.dose = crit >= 2 ? '2,5 mg VO de 12/12 h' : '5 mg VO de 12/12 h';
      r.obs.push(`Critérios de redução (≥ 2 de: idade ≥ 80, peso ≤ 60 kg, Cr ≥ 1,5): ${crit} presente(s)`);
      if (cl != null && cl < 30) r.obs.push('ClCr 15–29: dados limitados, usar com cautela');
    } else {
      r.dose = '10 mg VO de 12/12 h por 7 dias, depois 5 mg de 12/12 h';
      r.obs.push('Após 6 meses (prevenção estendida): 2,5 mg de 12/12 h');
      if (cl != null && cl < 30) r.obs.push('ClCr 15–29: usar com cautela');
    }
  } else if (droga === 'rivaroxabana') {
    if (cl != null && cl < 15) { r.contra = true; r.dose = 'Contraindicada (ClCr &lt; 15)'; }
    else if (ind === 'fa') { r.dose = cl != null && cl < 50 ? '15 mg VO 1x/dia, com refeição' : '20 mg VO 1x/dia, com refeição'; if (cl == null) r.obs.push('Informe a creatinina: 15 mg se ClCr 15–49'); }
    else { r.dose = '15 mg VO de 12/12 h por 21 dias, depois 20 mg 1x/dia, com refeição'; if (cl != null && cl < 30) r.obs.push('ClCr 15–29: evitar no TEV (preferir HBPM ajustada/HNF)'); }
    r.obs.push('Doses de 15 e 20 mg devem ser tomadas com alimento');
  } else if (droga === 'dabigatrana') {
    if (cl != null && cl < 30) { r.contra = true; r.dose = 'Contraindicada (ClCr &lt; 30)'; }
    else if (ind === 'fa') {
      const red = idade >= 80 || verapamil;
      r.dose = red ? '110 mg VO de 12/12 h' : '150 mg VO de 12/12 h';
      if (!red && (idade >= 75 || (cl != null && cl < 50))) r.obs.push('Idade 75–79, ClCr 30–50 ou alto risco de sangramento: considerar 110 mg de 12/12 h');
    } else r.dose = '150 mg VO de 12/12 h, após ≥ 5 dias de anticoagulante parenteral';
    if (cl == null) r.obs.push('Informe a creatinina: contraindicada se ClCr &lt; 30');
  } else if (droga === 'edoxabana') {
    if (cl != null && cl < 15) { r.contra = true; r.dose = 'Não recomendada (ClCr &lt; 15)'; }
    else {
      const red = (cl != null && cl <= 50) || (peso > 0 && peso <= 60) || pgp;
      r.dose = (red ? '30 mg' : '60 mg') + ' VO 1x/dia' + (ind === 'tev' ? ', após ≥ 5 dias de anticoagulante parenteral' : '');
      r.obs.push('Reduzir para 30 mg se: ClCr 15–50, peso ≤ 60 kg ou inibidor de P-gp (ciclosporina, dronedarona, eritromicina, cetoconazol)');
      if (ind === 'fa' && cl != null && cl > 95) r.obs.push('ClCr > 95: eficácia menor na FA (FDA não recomenda nesse grupo)');
    }
  }
  return r;
}

const doac = calcForm({
  id: 'calc-doac', nome: 'Dose de DOAC (anticoagulante oral direto)', esp: 'cardio',
  siglas: ['DOAC', 'NOAC', 'DOACs'], sinonimos: ['apixabana', 'rivaroxabana', 'dabigatrana', 'edoxabana', 'eliquis', 'xarelto', 'pradaxa', 'lixiana', 'anticoagulante oral', 'ajuste renal anticoagulante'],
  descricao: 'Apixabana, rivaroxabana, dabigatrana e edoxabana por indicação e função renal',
  campos: [
    { id: 'droga', r: 'Droga', tipo: 'sel', op: [['apixabana', 'Apixabana'], ['rivaroxabana', 'Rivaroxabana'], ['dabigatrana', 'Dabigatrana'], ['edoxabana', 'Edoxabana']], def: 'apixabana' },
    { id: 'ind', r: 'Indicação', tipo: 'sel', op: [['fa', 'FA não valvar'], ['tev', 'TVP/TEP (tratamento)']], def: 'fa' },
    { id: 'idade', r: 'Idade', u: 'anos', ficha: 'idade' }, { id: 'peso', r: 'Peso', u: 'kg', ficha: 'peso' },
    { id: 'cr', r: 'Creatinina', u: 'mg/dL', ficha: 'cr' }, { id: 'sexo', tipo: 'sexo' },
    { id: 'verapamil', r: 'Usa verapamil (dabigatrana)', tipo: 'chk' }, { id: 'pgp', r: 'Inibidor de P-gp (edoxabana)', tipo: 'chk' },
  ],
  calcular(v, p) {
    const cl = clcr(p);
    const r = doseDoac({ ...v, cl });
    return bloco('', linha('ClCr (Cockcroft-Gault)', cl != null ? `${fmt(cl, 0)} mL/min` : 'informe idade, peso, sexo e Cr', cl != null && cl < 30 ? 'grave' : '')
      + linha('Dose', r.dose, r.contra ? 'grave' : 'atenc'))
      + (r.obs.length ? lista('Observações', r.obs) : '')
      + lista('Não usar DOAC', ['Prótese valvar mecânica ou estenose mitral moderada a grave (usar varfarina)', 'Síndrome antifosfolípide triplo-positiva', 'Gestação e amamentação', 'Interações fortes: rifampicina, carbamazepina, fenitoína (reduzem o efeito); inibidores fortes de CYP3A4/P-gp (cetoconazol, ritonavir) aumentam'])
      + lista('Reversão', ['Dabigatrana: idarucizumabe 5 g EV', 'Anti-Xa: andexanete alfa (se disponível) ou complexo protrombínico 50 UI/kg']);
  },
  fontes: ['Steffel J et al. 2021 EHRA Practical Guide on the use of NOACs in AF. Europace 2021', 'Van Gelder IC et al. 2024 ESC Guidelines for AF', 'Bulas ANVISA: Eliquis, Xarelto, Pradaxa, Lixiana'],
});

export const CALCS_F6 = [gaso, naGlic, calcio, magnesio, bicarb, polarizante, infusao, gotas, porcento, corticoides, doac];
