// EmergêncIA — base de diagnósticos
// Cada item de texto pode ser string ou função (paciente) => string (HTML confiável, escrito por nós).
// Doses: sempre com fonte. Revisar antes de usar.
import { num, fmt, porKg, mlhPorMcgKgMin, mlhPorMcgMin, mlhPorUKgH } from '../patient.js';
import { FLUXOS } from './fluxos.js';
import { CONDUTAS_A } from './condutas-a.js';
import { CONDUTAS_B } from './condutas-b.js';
import { CONDUTAS_C } from './condutas-c.js';
import { CONDUTAS_D } from './condutas-d.js';
import { PRESC_1 } from './prescricoes-1.js';
import { PRESC_2 } from './prescricoes-2.js';

const FALTA = '<span class="falta">informe o peso</span>';

// dose por kg -> "<b>7 UI</b>"
function kg(p, doseKg, unid, { max = null, casas = 1 } = {}) {
  const r = porKg(doseKg, { max, p });
  if (!r) return FALTA;
  return `<b class="calc">${fmt(r.valor, casas)} ${unid}</b>${r.limitado ? ' <span class="tag-max">dose máx.</span>' : ''}`;
}
function faixaKg(p, a, b, unid, casas = 0) {
  const ra = porKg(a, { p }), rb = porKg(b, { p });
  if (!ra) return FALTA;
  return `<b class="calc">${fmt(ra.valor, casas)}–${fmt(rb.valor, casas)} ${unid}</b>`;
}
function mlh(v, casas = 1) {
  return v == null ? FALTA : `<b class="calc">${fmt(v, casas)} mL/h</b>`;
}

// ============================================================
// CETOACIDOSE DIABÉTICA
// ============================================================
const cad = {
  id: 'cad',
  nome: 'Cetoacidose diabética',
  siglas: ['CAD', 'DKA'],
  sinonimos: ['cetoacidose', 'diabetes descompensado', 'hiperglicemia com cetose', 'crise hiperglicemica'],
  sistema: 'endo',
  gravidade: 'vermelho',
  resumo: 'Hiperglicemia + cetose + acidose metabólica com ânion gap aumentado. Prioridades: volume, potássio, insulina.',
  calc: [{
    id: 'cad-lab',
    titulo: 'Calculadora: Na corrigido, ânion gap e osmolalidade',
    campos: [
      { id: 'glic', label: 'Glicemia', unid: 'mg/dL' },
      { id: 'na', label: 'Sódio', unid: 'mEq/L' },
      { id: 'cl', label: 'Cloro', unid: 'mEq/L' },
      { id: 'hco3', label: 'HCO₃', unid: 'mEq/L' },
    ],
    resultado(v) {
      const out = [];
      const { glic, na, cl, hco3 } = v;
      if (glic != null && na != null) {
        const nc = na + 1.6 * Math.max(0, glic - 100) / 100;
        out.push(['Na corrigido (Katz, 1,6)', `${fmt(nc)} mEq/L`, nc < 135 ? 'Baixo: manter SF 0,9%' : 'Normal ou alto: considerar SF 0,45% após a 1ª hora']);
        const osm = 2 * na + glic / 18;
        out.push(['Osmolalidade efetiva', `${fmt(osm, 0)} mOsm/kg`, osm >= 320 ? 'Alta (≥ 320): pensar em componente hiperosmolar' : '']);
      }
      if (na != null && cl != null && hco3 != null) {
        const ag = na - (cl + hco3);
        out.push(['Ânion gap', `${fmt(ag)} mEq/L`, ag > 12 ? 'Aumentado (> 12)' : 'Normal']);
      }
      return out;
    },
  }],
  secoes: [
    {
      titulo: 'Diagnóstico (ADA/EASD 2024)',
      itens: [
        '<b>D</b>: glicemia ≥ 200 mg/dL <i>ou</i> diabetes prévio (inclui CAD euglicêmica, p. ex. com iSGLT2)',
        '<b>K</b>: cetonemia (β-hidroxibutirato) ≥ 3,0 mmol/L <i>ou</i> cetonúria ≥ 2+',
        '<b>A</b>: pH &lt; 7,3 <i>e/ou</i> HCO₃ &lt; 18 mEq/L',
        'Gravidade: <b>leve</b> pH 7,25–7,30 · <b>moderada</b> 7,00–7,24 · <b>grave</b> &lt; 7,00 (ou HCO₃ &lt; 10, rebaixamento)',
      ],
    },
    {
      titulo: 'Exames iniciais',
      itens: [
        'Glicemia capilar e sérica, gasometria venosa, Na, K, Cl, Mg, P, ureia, creatinina',
        'Cetonemia (ou cetonúria), hemograma, EAS, ECG (efeito do potássio)',
        'Buscar o fator precipitante: infecção (hemocultura, RX, urocultura), IAM, suspensão de insulina, iSGLT2, gestação, drogas',
      ],
    },
    {
      titulo: 'Potássio: conferir ANTES da insulina',
      destaque: true,
      itens: [
        '<b>K &lt; 3,5</b>: <u>não iniciar insulina</u>. KCl 10–20 mEq/h até K ≥ 3,5',
        '<b>K 3,5–5,0</b>: 20–30 mEq de KCl em cada litro de soro (meta K 4–5)',
        '<b>K > 5,0</b>: não repor; dosar a cada 2 h',
        'KCl 19,1%: 1 mL ≈ 2,5 mEq (ampola de 10 mL ≈ 25 mEq). Em veia periférica, prefira até ~10 mEq/h · <a href="#/c/calc-k">calculadora de potássio ›</a>',
      ],
    },
  ],
  prescricao: [
    () => 'Dieta zero até a resolução (liberar quando estiver alerta e sem vômitos)',
    p => `SF 0,9% (ou Ringer lactato) 15–20 mL/kg = ${faixaKg(p, 15, 20, 'mL')} IV na 1ª hora (habitualmente 1–1,5 L). Depois 250–500 mL/h, conforme volemia e Na corrigido`,
    p => `Insulina regular 100 UI + SF 0,9% 100 mL (1 UI/mL), em BIC a 0,1 UI/kg/h = ${mlh(mlhPorUKgH(0.1, 1, p))}. Bolus IV opcional de 0,1 UI/kg = ${kg(p, 0.1, 'UI')}. <b>Só iniciar com K ≥ 3,5</b> · <a href="#/c/calc-bic/insulina">BIC ›</a>`,
    () => 'Meta: queda da glicemia de 50–75 mg/dL/h. Se cair menos que isso, rever a hidratação e aumentar a infusão',
    p => `Glicemia &lt; 250 mg/dL: reduzir a insulina para 0,05 UI/kg/h = ${mlh(mlhPorUKgH(0.05, 1, p))} e associar SG 5% (ou SG 10%) 150–250 mL/h, mantendo a glicemia em 150–200 mg/dL até a acidose resolver`,
    () => 'KCl 19,1% conforme o K sérico (ver quadro acima)',
    () => 'pH &lt; 7,0: NaHCO₃ 8,4% 100 mL (100 mEq) + AD 400 mL + KCl 20 mEq, IV em 2 h. Repetir a cada 2 h até pH ≥ 7,0',
    () => 'Fosfato &lt; 1,0 mg/dL, ou disfunção cardíaca/respiratória: fosfato de potássio 20–30 mEq no soro',
    () => 'Glicemia capilar 1/1 h · Na, K e gasometria venosa a cada 2–4 h · diurese horária',
  ],
  secoesFinais: [
    {
      titulo: 'Resolução e transição',
      itens: [
        'Resolução (2024): cetonemia &lt; 0,6 mmol/L <b>e</b> pH ≥ 7,3 (ou HCO₃ ≥ 18)',
        'Critério clássico (ADA 2009): glicemia &lt; 200 + 2 de: HCO₃ ≥ 15, pH > 7,3, ânion gap ≤ 12',
        'Iniciar a insulina basal SC 1–2 h <b>antes</b> de desligar a BIC (evita rebote)',
        p => `Sem uso prévio de insulina: dose total de 0,5–0,6 UI/kg/dia = ${faixaKg(p, 0.5, 0.6, 'UI/dia')} (≈ 50% basal + 50% bolus nas refeições)`,
      ],
    },
    {
      titulo: 'Armadilhas',
      itens: [
        'CAD euglicêmica (iSGLT2, gestação, jejum): glicemia &lt; 250 com acidose. Usar soro glicosado desde o início, junto com a insulina',
        'Não suspender a BIC quando a glicemia normaliza: associar glicose e manter até a cetose resolver',
        'Edema cerebral (mais comum em jovens): evitar queda rápida da osmolalidade; atenção a cefaleia e rebaixamento',
        'Hipocalemia e hipoglicemia são as complicações mais frequentes do tratamento',
      ],
    },
  ],
  fontes: [
    'Umpierrez GE et al. Hyperglycemic crises in adults with diabetes: a consensus report (ADA/EASD/JBDS/AACE/DTS). Diabetes Care 2024;47:1257–1275',
    'Kitabchi AE et al. Hyperglycemic crises in adult patients with diabetes (ADA). Diabetes Care 2009;32:1335–43',
    'Medicina de Emergência: abordagem prática, HC-FMUSP, 18ª ed. (Drive)',
  ],
};

// ============================================================
// EDEMA AGUDO DE PULMÃO
// ============================================================
const eap = {
  id: 'eap',
  nome: 'Edema agudo de pulmão',
  siglas: ['EAP'],
  sinonimos: ['edema pulmonar', 'edema pulmonar cardiogenico', 'insuficiencia cardiaca aguda', 'ic descompensada', 'congestao pulmonar'],
  sistema: 'cardio',
  gravidade: 'vermelho',
  resumo: 'Congestão pulmonar aguda com insuficiência respiratória. Prioridades: oxigenação/VNI, vasodilatador (se PA permitir), diurético e busca da causa.',
  secoes: [
    {
      titulo: 'Reconhecimento',
      itens: [
        'Dispneia súbita, ortopneia, taquipneia, estertores difusos, SatO₂ baixa, sudorese; às vezes escarro róseo',
        'POCUS: linhas B difusas e bilaterais (± derrame pleural, VCI pletórica, FE reduzida)',
        'RX: congestão, cefalização, linhas B de Kerley, infiltrado em asa de borboleta',
        'ECG, troponina, BNP/NT-proBNP, gasometria, eletrólitos, função renal',
      ],
    },
    {
      titulo: 'Perfil pela PA (decide a conduta)',
      destaque: true,
      itens: [
        '<b>PAS > 140 (hipertensivo)</b>: vasodilatador em dose alta é o pilar, com VNI. Diurético é coadjuvante',
        '<b>PAS 90–140 (normotenso)</b>: VNI + diurético; nitrato com cautela se PAS > 110',
        '<b>PAS &lt; 90 ou hipoperfusão</b>: choque cardiogênico. Sem nitrato; considerar noradrenalina ± dobutamina e investigar SCA',
      ],
    },
    {
      titulo: 'Causa: CHAMPIT (ESC)',
      itens: [
        '<b>C</b>oronária (SCA) · <b>H</b>ipertensão (emergência) · <b>A</b>rritmia · <b>M</b>ecânica (valvar aguda, ruptura) · <b>P</b>ulmonar (TEP) · <b>I</b>nfecção · <b>T</b>amponamento',
        'Também: má adesão a medicamentos/dieta, AINE, insuficiência renal, anemia, tireotoxicose',
      ],
    },
  ],
  prescricao: [
    () => 'Paciente sentado (cabeceira elevada, pernas pendentes), monitorização contínua, acesso venoso calibroso',
    () => 'O₂ se SatO₂ &lt; 90%. <b>VNI precoce</b> se houver desconforto: CPAP 5–10 cmH₂O ou BiPAP (IPAP 10–15 / EPAP 5–8), FiO₂ para SatO₂ ≥ 90%',
    () => 'Furosemida 10 mg/mL: 40–80 mg IV em bolus (4–8 mL). Se já usa diurético: 1 a 2,5× a dose oral diária, IV. Reavaliar diurese em 2–6 h (meta > 100–150 mL/h)',
    () => `Nitroglicerina 50 mg (10 mL) + SG 5% 240 mL (200 mcg/mL): iniciar 10–20 mcg/min = <b class="calc">${fmt(mlhPorMcgMin(10, 200))}–${fmt(mlhPorMcgMin(20, 200))} mL/h</b>. Aumentar 10–20 mcg/min a cada 3–5 min, até no máx. 200 mcg/min (<b class="calc">${fmt(mlhPorMcgMin(200, 200), 0)} mL/h</b>). Usar se PAS > 110 · <a href="#/c/calc-bic/tridil">BIC ›</a>`,
    () => 'Sem acesso venoso: dinitrato de isossorbida 5 mg SL, podendo repetir a cada 5–10 min, ou nitroglicerina spray SL',
    p => `PA muito elevada (EAP hipertensivo): nitroprussiato 50 mg + SG 5% 250 mL (200 mcg/mL), 0,3–0,5 mcg/kg/min = ${p && num(p.peso) > 0 ? `<b class="calc">${fmt(mlhPorMcgKgMin(0.3, 200, p))}–${fmt(mlhPorMcgKgMin(0.5, 200, p))} mL/h</b>` : FALTA}. Titular até 10 mcg/kg/min; proteger da luz`,
    () => 'Morfina: <b>não usar de rotina</b> (associada a mais IOT e mortalidade)',
    () => 'Tratar a causa: SCA (ECG em 10 min), arritmia (cardioversão se instável), emergência hipertensiva',
    () => 'Falha da VNI (rebaixamento, exaustão, não tolera): IOT',
  ],
  secoesFinais: [
    {
      titulo: 'Contraindicações e cuidados com nitrato',
      itens: [
        'Inibidor de PDE-5 recente (sildenafila &lt; 24 h, tadalafila &lt; 48 h)',
        'Infarto de VD, estenose aórtica grave, cardiomiopatia hipertrófica obstrutiva, hipotensão',
        'Nitroprussiato: risco de intoxicação por cianeto/tiocianato em uso prolongado, em dose alta ou com insuficiência renal',
      ],
    },
  ],
  fontes: [
    'McDonagh TA et al. 2021 ESC Guidelines for heart failure (atualização 2023). Eur Heart J',
    'Diretriz Brasileira de Insuficiência Cardíaca Crônica e Aguda, SBC 2018',
    'Medicina de Emergência: abordagem prática, HC-FMUSP, 18ª ed. (Drive)',
  ],
};

// ============================================================
// Diagnósticos já catalogados (conteúdo nas próximas fases)
// ============================================================
const s = (id, nome, sistema, siglas = [], sinonimos = []) => ({ id, nome, sistema, siglas, sinonimos, status: 'em-breve' });

const EM_BREVE = [
  // Cardio
  s('pcr', 'Parada cardiorrespiratória', 'cardio', ['PCR', 'RCP', 'ACLS'], ['parada cardiaca', 'parada', 'reanimacao', 'fibrilacao ventricular', 'assistolia', 'AESP', 'FV', 'TV sem pulso']),
  s('sca', 'Síndrome coronariana aguda', 'cardio', ['SCA', 'IAM', 'IAMCSST', 'IAMSSST', 'AI'], ['infarto', 'dor toracica', 'angina instavel', 'supra de ST', 'sem supra']),
  s('fa', 'Fibrilação atrial aguda', 'cardio', ['FA', 'FARV', 'FLA'], ['arritmia', 'flutter atrial', 'fibrilacao atrial']),
  s('taqui', 'Taquiarritmias', 'cardio', ['TSV', 'TV', 'TPSV'], ['taquicardia', 'taquicardia supraventricular', 'taquicardia ventricular', 'arritmia']),
  s('bradi', 'Bradiarritmias', 'cardio', ['BAVT', 'BAV'], ['bradicardia', 'bloqueio atrioventricular', 'marcapasso transcutaneo']),
  s('crise-has', 'Crise hipertensiva', 'cardio', ['EH', 'UH'], ['pressao alta', 'emergencia hipertensiva', 'urgencia hipertensiva', 'hipertensao']),
  s('dissecacao', 'Dissecção aguda de aorta', 'cardio', ['DAA'], ['disseccao de aorta', 'aneurisma de aorta']),
  s('choque', 'Choque', 'cardio', [], ['hipotensao', 'droga vasoativa', 'noradrenalina', 'choque cardiogenico', 'choque hipovolemico']),
  s('tamponamento', 'Tamponamento cardíaco', 'cardio', [], ['derrame pericardico', 'pericardiocentese']),
  // Resp
  s('asma', 'Crise de asma', 'resp', [], ['broncoespasmo', 'asma grave', 'chiado', 'bombinha']),
  s('dpoc', 'DPOC exacerbada', 'resp', ['DPOC', 'EDPOC'], ['exacerbacao de dpoc', 'enfisema', 'bronquite cronica']),
  s('pac', 'Pneumonia adquirida na comunidade', 'resp', ['PAC'], ['pneumonia', 'CURB-65']),
  s('tep', 'Tromboembolismo pulmonar', 'resp', ['TEP'], ['embolia pulmonar', 'trombolise']),
  s('pnx', 'Pneumotórax', 'resp', ['PNX'], ['pneumotorax hipertensivo', 'drenagem toracica']),
  // Neuro
  s('avci', 'AVC isquêmico', 'neuro', ['AVC', 'AVCi', 'AVE'], ['derrame', 'acidente vascular cerebral', 'trombolise', 'alteplase', 'tenecteplase', 'NIHSS']),
  s('avch', 'AVC hemorrágico', 'neuro', ['AVCh', 'HIP'], ['hemorragia intraparenquimatosa', 'derrame hemorragico']),
  s('hsa', 'Hemorragia subaracnóidea', 'neuro', ['HSA'], ['aneurisma cerebral', 'pior cefaleia da vida']),
  s('convulsao', 'Crise convulsiva e estado de mal epiléptico', 'neuro', ['EME'], ['convulsao', 'epilepsia', 'crise epileptica', 'estado de mal']),
  s('cefaleia', 'Cefaleia na emergência', 'neuro', [], ['dor de cabeca', 'enxaqueca', 'migranea']),
  s('vertigem', 'Vertigem aguda', 'neuro', ['VPPB'], ['tontura', 'labirintite', 'HINTS']),
  s('rnc', 'Rebaixamento do nível de consciência', 'neuro', ['RNC'], ['coma', 'Glasgow', 'confusao mental', 'delirium']),
  // Endo
  s('ehh', 'Estado hiperglicêmico hiperosmolar', 'endo', ['EHH', 'EHHNC'], ['hiperosmolar', 'coma hiperosmolar']),
  s('hipoglicemia', 'Hipoglicemia', 'endo', [], ['glicose baixa', 'glicemia baixa']),
  s('crise-adrenal', 'Insuficiência adrenal aguda', 'endo', [], ['crise addisoniana', 'crise adrenal', 'hidrocortisona']),
  s('tireo', 'Crise tireotóxica e coma mixedematoso', 'endo', [], ['tempestade tireoidiana', 'tireotoxicose', 'mixedema']),
  // Renal/eletrólitos
  s('hipercalemia', 'Hipercalemia', 'renal', ['HiperK'], ['potassio alto', 'K alto', 'gluconato de calcio']),
  s('hipocalemia', 'Hipocalemia', 'renal', ['HipoK'], ['potassio baixo', 'K baixo', 'reposicao de potassio']),
  s('hiponatremia', 'Hiponatremia', 'renal', ['HipoNa'], ['sodio baixo', 'Na baixo', 'salina hipertonica']),
  s('hipernatremia', 'Hipernatremia', 'renal', ['HiperNa'], ['sodio alto', 'Na alto', 'deficit de agua livre']),
  s('calcio-mg', 'Distúrbios do cálcio e magnésio', 'renal', [], ['hipocalcemia', 'hipercalcemia', 'hipomagnesemia']),
  s('lra', 'Lesão renal aguda', 'renal', ['LRA', 'IRA'], ['insuficiencia renal aguda', 'KDIGO', 'dialise de urgencia']),
  // Gastro
  s('hda', 'Hemorragia digestiva alta', 'gastro', ['HDA'], ['hematemese', 'melena', 'sangramento digestivo', 'varizes esofagicas', 'Glasgow-Blatchford']),
  s('hdb', 'Hemorragia digestiva baixa', 'gastro', ['HDB'], ['hematoquezia', 'enterorragia', 'sangramento retal']),
  s('pancreatite', 'Pancreatite aguda', 'gastro', [], ['dor epigastrica', 'amilase', 'lipase']),
  s('ence-hep', 'Encefalopatia hepática', 'gastro', ['EH'], ['cirrose descompensada', 'lactulose']),
  // Infecto
  s('sepse', 'Sepse e choque séptico', 'infecto', ['SEPSE', 'qSOFA', 'SOFA'], ['choque septico', 'infeccao grave', 'pacote de 1 hora']),
  s('itu', 'ITU e pielonefrite', 'infecto', ['ITU', 'PNA'], ['infeccao urinaria', 'cistite', 'pielonefrite']),
  s('meningite', 'Meningite bacteriana', 'infecto', [], ['rigidez de nuca', 'puncao lombar', 'liquor']),
  s('neutropenia', 'Neutropenia febril', 'infecto', ['NF'], ['febre neutropenica', 'quimioterapia febre']),
  // Tox/alergia
  s('anafilaxia', 'Anafilaxia', 'tox', [], ['choque anafilatico', 'alergia grave', 'reacao alergica', 'adrenalina']),
  s('angioedema', 'Angioedema', 'tox', [], ['edema de glote', 'edema de labio', 'IECA']),
  s('intox', 'Intoxicações exógenas (abordagem geral)', 'tox', [], ['envenenamento', 'overdose', 'carvao ativado', 'antidoto']),
  s('intox-paracetamol', 'Intoxicação por paracetamol', 'tox', ['NAC'], ['acetaminofeno', 'N-acetilcisteina']),
  s('intox-bzd-opio', 'Intoxicação por benzodiazepínico ou opioide', 'tox', [], ['flumazenil', 'naloxona', 'overdose']),
  s('intox-organofosforado', 'Intoxicação por organofosforado', 'tox', [], ['chumbinho', 'carbamato', 'atropina', 'pralidoxima']),
  // Psiq
  s('agitacao', 'Agitação psicomotora', 'psiq', [], ['paciente agitado', 'contencao quimica', 'haloperidol', 'agressivo']),
  s('abstinencia', 'Abstinência alcoólica', 'psiq', ['SAA', 'CIWA'], ['delirium tremens', 'alcool', 'etilista']),
  // Procedimentos
  s('sri', 'Intubação em sequência rápida', 'proc', ['SRI', 'IOT', 'ISR'], ['intubacao', 'intubar', 'via aerea', 'sedacao', 'etomidato', 'cetamina', 'rocuronio', 'succinilcolina']),
  s('sedacao', 'Sedação e analgesia contínua', 'proc', ['BIC'], ['fentanil', 'midazolam', 'propofol', 'sedacao continua']),
  s('cardioversao', 'Cardioversão e desfibrilação', 'proc', ['CVE'], ['choque', 'desfibrilar', 'cardioverter']),
];

// Diagnósticos que já têm calculadora pronta
const LINK_CALC = { sri: 'calc-sri', sedacao: 'calc-bic', choque: 'calc-bic', hipocalemia: 'calc-k', hiponatremia: 'calc-na', hipernatremia: 'calc-na' };
EM_BREVE.forEach(d => { if (LINK_CALC[d.id]) d.calcLink = LINK_CALC[d.id]; });

// Fluxogramas (Fase 3) completam os diagnósticos catalogados
[...FLUXOS, ...CONDUTAS_A, ...CONDUTAS_B].forEach(f => {
  const d = EM_BREVE.find(x => x.id === f.id);
  if (d) { Object.assign(d, f); delete d.status; }
});

export const DIAGNOSTICOS = [cad, eap, ...EM_BREVE, ...CONDUTAS_C, ...CONDUTAS_D];

// Fase 5: prescrição hospitalar completa (aba Prescrição)
const PRESC = { ...PRESC_1, ...PRESC_2 };
DIAGNOSTICOS.forEach(d => { if (PRESC[d.id]) d.presc = PRESC[d.id]; });
export const porId = Object.fromEntries(DIAGNOSTICOS.map(d => [d.id, d]));
