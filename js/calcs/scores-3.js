// EmergêncIA — scores (lote 3)
const S = (id, nome, esp, extra) => ({ id: 'score-' + id, tipo: 'calc', grupo: 'score', esp, nome, ...extra });
const sim = (id, r, pts = 1, ajuda) => ({ id, r, tipo: 'sim', pts, ajuda });
const op = (id, r, opcoes, ajuda) => ({ id, r, tipo: 'op', op: opcoes, ajuda });
const nm = (id, r, unid) => ({ id, r, tipo: 'num', unid });
const todos = (v, ids) => ids.every(i => v[i] !== undefined && v[i] !== null);

export const SCORES_3 = [
  // ===================== CARDIO =====================
  S('csrs', 'Canadian Syncope Risk Score', 'cardio', {
    siglas: ['CSRS'], sinonimos: ['sincope', 'desmaio', 'canadian syncope'],
    itens: [sim('vv', 'Predisposição vasovagal (calor, ambiente cheio, dor, emoção, ortostase prolongada)', -1), sim('dc', 'História de doença cardíaca (DAC, FA/flutter, IC, valvopatia)', 1),
      sim('pa', 'Qualquer PAS &lt; 90 ou > 180 mmHg no PS', 2), sim('tn', 'Troponina elevada (> p99)', 2), sim('eixo', 'Eixo do QRS anormal (&lt; −30° ou > 100°)', 1),
      sim('qrs', 'QRS > 130 ms', 1), sim('qt', 'QTc > 480 ms', 2),
      op('dx', 'Impressão diagnóstica no PS', [['Síncope vasovagal', -2], ['Indeterminada', 0], ['Síncope cardíaca', 2]])],
    interp: t => t <= -2 ? { t: 'Risco muito baixo (~0,4–0,7% em 30 dias): alta', cls: '' } : t <= 0 ? { t: 'Risco baixo (~1,2–1,9%): alta com orientação', cls: '' } : t <= 3 ? { t: 'Risco médio (~3–8%): observação/monitorização e investigação', cls: 'atenc' } : t <= 5 ? { t: 'Risco alto (~13–20%): internar', cls: 'grave' } : { t: 'Risco muito alto (~29–84%): internar com monitorização', cls: 'grave' },
    fonte: 'Thiruganasambandamoorthy V et al. CMAJ 2016; validação JAMA Intern Med 2020',
  }),
  S('rcri', 'RCRI (Lee) — risco cardíaco perioperatório', 'cardio', {
    siglas: ['RCRI', 'LEE'], sinonimos: ['risco cirurgico', 'perioperatorio', 'goldman', 'lee'],
    itens: [sim('cir', 'Cirurgia de alto risco (intraperitoneal, intratorácica ou vascular suprainguinal)'), sim('dac', 'Doença arterial coronariana'), sim('ic', 'Insuficiência cardíaca'),
      sim('avc', 'AVC ou AIT prévio'), sim('ins', 'Diabetes em uso de insulina'), sim('cr', 'Creatinina > 2 mg/dL')],
    interp: t => ({ t: `Risco de morte, IAM ou PCR em 30 dias: ${['3,9', '6,0', '10,1'][t] || '15'}% (Duceppe/CCS 2017)${t >= 1 ? '. Considerar BNP/NT-proBNP e troponina pós-operatória' : ''}`, cls: t >= 3 ? 'grave' : t >= 1 ? 'atenc' : '' }),
    fonte: 'Lee TH et al. Circulation 1999; Duceppe E et al. Canadian Cardiovascular Society Guidelines, 2017',
  }),
  S('crusade', 'CRUSADE (sangramento na SCA sem supra)', 'cardio', {
    siglas: ['CRUSADE'], sinonimos: ['risco de sangramento', 'sca sangramento', 'crusade'],
    itens: [
      op('ht', 'Hematócrito basal', [['&lt; 31%', 9], ['31–33,9%', 7], ['34–36,9%', 3], ['37–39,9%', 2], ['≥ 40%', 0]]),
      op('cl', 'Clearance de creatinina', [['≤ 15', 39], ['15–30', 35], ['30–60', 28], ['60–90', 17], ['90–120', 7], ['> 120', 0]]),
      op('fc', 'Frequência cardíaca', [['≤ 70', 0], ['71–80', 1], ['81–90', 3], ['91–100', 6], ['101–110', 8], ['111–120', 10], ['≥ 121', 11]]),
      op('pas', 'PAS', [['≤ 90', 10], ['91–100', 8], ['101–120', 5], ['121–180', 1], ['181–200', 3], ['≥ 201', 5]]),
      sim('fem', 'Sexo feminino', 8), sim('ic', 'Sinais de IC na apresentação', 7), sim('vasc', 'Doença vascular prévia (arterial periférica ou AVC)', 6), sim('dm', 'Diabetes', 6),
    ],
    interp: t => ({ t: `Sangramento maior intra-hospitalar: ${t <= 20 ? 'muito baixo (~3,1%)' : t <= 30 ? 'baixo (~5,5%)' : t <= 40 ? 'moderado (~8,6%)' : t <= 50 ? 'alto (~11,9%)' : 'muito alto (~19,5%)'}`, cls: t > 40 ? 'grave' : t > 30 ? 'atenc' : '' }),
    fonte: 'Subherwal S et al. Circulation 2009',
  }),
  S('brugada', 'Brugada (taquicardia de QRS largo)', 'cardio', {
    siglas: ['TV', 'TSV'], sinonimos: ['qrs largo', 'tv x tsv', 'taquicardia ventricular', 'aberrancia'],
    itens: [sim('p1', '1. Ausência de RS em todas as precordiais (V1–V6)'), sim('p2', '2. Intervalo R–nadir do S > 100 ms em alguma precordial'), sim('p3', '3. Dissociação AV (ondas P independentes, batimentos de captura/fusão)'),
      sim('p4', '4. Critérios morfológicos de TV em V1–V2 e V6')],
    interp: t => t ? { t: 'Taquicardia ventricular (algum critério positivo). Tratar como TV: instável → cardioversão; estável → amiodarona/procainamida', cls: 'grave' } : { t: 'Nenhum critério: TSV com aberrância provável (sensibilidade ~99%). Em dúvida, tratar como TV', cls: 'atenc' },
    fonte: 'Brugada P et al. Circulation 1991',
  }),

  // ===================== NEURO =====================
  S('4at', '4AT (delirium)', 'neuro', {
    siglas: ['4AT'], sinonimos: ['delirium', 'confusao aguda', 'rastreio delirium'],
    itens: [op('al', 'Alerta', [['Normal (totalmente alerta, não agitado)', 0], ['Sonolência leve &lt; 10 s após acordar', 0], ['Claramente anormal', 4]]),
      op('amt', 'AMT4 (idade, data de nascimento, local, ano)', [['Nenhum erro', 0], ['1 erro', 1], ['≥ 2 erros ou não testável', 2]]),
      op('at', 'Atenção (meses do ano de trás para frente)', [['≥ 7 meses corretos', 0], ['Começa, &lt; 7 corretos ou recusa', 1], ['Não testável (sonolento, desatento)', 2]]),
      op('ag', 'Alteração aguda ou curso flutuante', [['Não', 0], ['Sim', 4]])],
    interp: t => t >= 4 ? { t: 'Possível delirium ± comprometimento cognitivo: buscar causas', cls: 'grave' } : t >= 1 ? { t: 'Possível comprometimento cognitivo', cls: 'atenc' } : { t: 'Delirium improvável', cls: '' },
    fonte: 'Bellelli G et al. Age Ageing 2014; Tieges Z et al. Age Ageing 2021',
  }),
  S('cpot', 'CPOT (dor no paciente crítico)', 'neuro', {
    siglas: ['CPOT'], sinonimos: ['dor intubado', 'dor uti', 'dor em sedado'],
    itens: [op('f', 'Expressão facial', [['Relaxada', 0], ['Tensa (franze, sobrancelha baixa)', 1], ['Careta (olhos apertados)', 2]]),
      op('m', 'Movimentos corporais', [['Ausentes/posição normal', 0], ['Proteção (toca o local da dor)', 1], ['Inquieto, puxa tubo, tenta sentar', 2]]),
      op('t', 'Tensão muscular (flexão passiva)', [['Relaxado', 0], ['Tenso, rígido', 1], ['Muito tenso', 2]]),
      op('v', 'Adaptação ao ventilador / vocalização', [['Tolera VM ou fala normal', 0], ['Tosse mas tolera / suspira', 1], ['Briga com o ventilador / chora, grita', 2]])],
    interp: t => t > 2 ? { t: 'Dor provável (> 2): analgesia e reavaliar', cls: 'atenc' } : { t: 'Dor improvável', cls: '' },
    fonte: 'Gélinas C et al. Am J Crit Care 2006',
  }),
  S('nexus', 'NEXUS (imagem de coluna cervical)', 'neuro', {
    siglas: ['NEXUS'], sinonimos: ['coluna cervical', 'trauma cervical', 'colar cervical', 'raio x cervical'],
    itens: [sim('dor', 'Dor à palpação da linha média posterior'), sim('neuro', 'Déficit neurológico focal'), sim('cons', 'Alteração do nível de consciência'), sim('intox', 'Intoxicação'), sim('dist', 'Lesão dolorosa que distrai')],
    interp: t => t ? { t: 'Imagem indicada (TC de coluna cervical em adulto)', cls: 'atenc' } : { t: 'Nenhum critério: dispensa imagem (sensibilidade ~99,6%)', cls: '' },
    fonte: 'Hoffman JR et al. N Engl J Med 2000',
  }),
  S('ccsr', 'Canadian C-Spine Rule', 'neuro', {
    siglas: ['CCR'], sinonimos: ['coluna cervical', 'trauma cervical', 'canadian c spine'],
    descricao: 'Alerta (Glasgow 15) e estável',
    itens: [sim('alto', 'Fator de alto risco: idade ≥ 65, mecanismo perigoso ou parestesias nas extremidades'),
      sim('baixo', 'Algum fator de baixo risco que permite testar a mobilidade (colisão traseira simples, sentado no PS, deambulou, dor cervical tardia, sem dor na linha média)', 0),
      sim('rot', 'Consegue rodar o pescoço 45° para os dois lados', 0)],
    total: v => (v.altoOn ? 1 : !v.baixoOn ? 1 : !v.rotOn ? 1 : 0),
    interp: t => t ? { t: 'Imagem indicada', cls: 'atenc' } : { t: 'Dispensa imagem (sensibilidade ~99–100%)', cls: '' },
    fonte: 'Stiell IG et al. JAMA 2001; N Engl J Med 2003',
  }),
  S('four', 'FOUR Score (coma)', 'neuro', {
    siglas: ['FOUR'], sinonimos: ['coma', 'alternativa ao glasgow', 'intubado nivel de consciencia'],
    itens: [op('e', 'Resposta ocular', [['Abre, rastreia ou pisca ao comando', 4], ['Abre mas não rastreia', 3], ['Fechados, abrem à voz alta', 2], ['Fechados, abrem à dor', 1], ['Fechados mesmo com dor', 0]]),
      op('m', 'Resposta motora', [['Polegar, punho ou sinal de paz ao comando', 4], ['Localiza a dor', 3], ['Flexão à dor', 2], ['Extensão à dor', 1], ['Nenhuma ou mioclonias generalizadas', 0]]),
      op('b', 'Reflexos de tronco', [['Pupilar e corneano presentes', 4], ['Uma pupila fixa e dilatada', 3], ['Pupilar ou corneano ausente', 2], ['Pupilar e corneano ausentes', 1], ['Pupilar, corneano e tosse ausentes', 0]]),
      op('r', 'Respiração', [['Não intubado, padrão regular', 4], ['Não intubado, Cheyne-Stokes', 3], ['Não intubado, irregular', 2], ['Intubado, respira acima do ventilador', 1], ['Respira no ritmo do ventilador ou apneia', 0]])],
    interp: t => ({ t: t <= 7 ? 'Grave (mortalidade elevada)' : t <= 12 ? 'Moderado' : 'Leve', cls: t <= 7 ? 'grave' : t <= 12 ? 'atenc' : '' }),
    fonte: 'Wijdicks EF et al. Ann Neurol 2005',
  }),
  S('mrs', 'Rankin modificada (mRS)', 'neuro', {
    siglas: ['mRS'], sinonimos: ['rankin', 'funcionalidade avc', 'incapacidade'],
    itens: [op('r', 'Grau', [['0: sem sintomas', 0], ['1: sintomas sem incapacidade', 1], ['2: incapacidade leve, independente', 2], ['3: moderada, anda sem ajuda', 3], ['4: moderadamente grave, não anda sem ajuda', 4], ['5: grave, acamado', 5], ['6: óbito', 6]])],
    interp: t => ({ t: t <= 2 ? 'Independente (desfecho funcional bom)' : t <= 5 ? 'Dependente' : 'Óbito', cls: t >= 3 ? 'atenc' : '' }),
    fonte: 'van Swieten JC et al. Stroke 1988',
  }),
  S('ramsay', 'Ramsay (sedação)', 'neuro', {
    siglas: ['RAMSAY'], sinonimos: ['sedacao', 'ramsay'],
    itens: [op('r', 'Nível', [['1: ansioso, agitado', 1], ['2: cooperativo, orientado, tranquilo', 2], ['3: responde só a comandos', 3], ['4: resposta rápida ao toque/som alto', 4], ['5: resposta lenta ao toque/som alto', 5], ['6: sem resposta', 6]])],
    interp: t => ({ t: t === 1 ? 'Agitado' : t <= 3 ? 'Sedação leve (alvo habitual 2–3)' : 'Sedação profunda', cls: t === 1 || t >= 5 ? 'atenc' : '' }),
    fonte: 'Ramsay MA et al. Br Med J 1974',
  }),
  S('rosier', 'ROSIER (reconhecimento de AVC)', 'neuro', {
    siglas: ['ROSIER'], sinonimos: ['avc', 'reconhecimento avc', 'mimic'],
    itens: [sim('sinc', 'Perda de consciência ou síncope', -1), sim('conv', 'Crise convulsiva', -1), sim('face', 'Assimetria facial nova'), sim('braco', 'Fraqueza de braço nova'), sim('perna', 'Fraqueza de perna nova'), sim('fala', 'Alteração da fala'), sim('campo', 'Defeito de campo visual')],
    interp: t => t > 0 ? { t: 'AVC provável: protocolo de AVC', cls: 'grave' } : { t: 'AVC improvável (mas não excluído): considerar mimetizadores (hipoglicemia, crise, enxaqueca)', cls: '' },
    fonte: 'Nor AM et al. Lancet Neurol 2005',
  }),

  // ===================== PNEUMO =====================
  S('psi', 'PSI/PORT (pneumonia)', 'resp', {
    siglas: ['PSI', 'PORT'], sinonimos: ['pneumonia gravidade', 'fine', 'psi'],
    itens: [nm('id', 'Idade', 'anos'), sim('fem', 'Sexo feminino (−10)', -10), sim('asilo', 'Morador de instituição de longa permanência', 10),
      sim('neo', 'Neoplasia', 30), sim('hep', 'Doença hepática', 20), sim('icc', 'Insuficiência cardíaca', 10), sim('cv', 'Doença cerebrovascular', 10), sim('ren', 'Doença renal', 10),
      sim('conf', 'Confusão mental', 20), sim('fr', 'FR ≥ 30', 20), sim('pas', 'PAS &lt; 90', 20), sim('t', 'Temperatura &lt; 35 ou ≥ 40 °C', 15), sim('fc', 'FC ≥ 125', 10),
      sim('ph', 'pH arterial &lt; 7,35', 30), sim('ur', 'Ureia ≥ 64 mg/dL (BUN ≥ 30)', 20), sim('na', 'Na &lt; 130', 20), sim('gl', 'Glicemia ≥ 250', 10), sim('ht', 'Hematócrito &lt; 30%', 10),
      sim('o2', 'PaO₂ &lt; 60 ou SatO₂ &lt; 90%', 10), sim('der', 'Derrame pleural', 10)],
    total: v => (v.id > 0 ? Object.entries(v).filter(([k, x]) => k !== 'id' && !k.endsWith('On') && typeof x === 'number').reduce((a, [, x]) => a + x, 0) + v.id : null),
    interp: t => t <= 70 ? { t: 'Classe I–II (mortalidade &lt; 1%): ambulatorial (classe I = &lt; 50 anos sem comorbidade ou alteração)', cls: '' } : t <= 90 ? { t: 'Classe III (~1–3%): observação curta ou internação breve', cls: 'atenc' } : t <= 130 ? { t: 'Classe IV (~8–9%): internação', cls: 'grave' } : { t: 'Classe V (~27–31%): internação, considerar UTI', cls: 'grave' },
    fonte: 'Fine MJ et al. N Engl J Med 1997',
  }),
  S('decaf', 'DECAF (exacerbação de DPOC)', 'resp', {
    siglas: ['DECAF'], sinonimos: ['dpoc mortalidade', 'exacerbacao dpoc'],
    itens: [op('d', 'Dispneia basal (eMRCD)', [['Até 4 (sai de casa)', 0], ['5a: preso em casa, independente para banho/vestir', 1], ['5b: dependente para banho e vestir', 2]]),
      sim('e', 'Eosinopenia &lt; 50/mm³'), sim('c', 'Consolidação na radiografia'), sim('a', 'Acidemia (pH &lt; 7,30)'), sim('f', 'Fibrilação atrial')],
    interp: t => t <= 1 ? { t: 'Baixo risco (mortalidade hospitalar ~0–1,5%): considerar alta precoce/hospital-dia', cls: '' } : t === 2 ? { t: 'Risco intermediário (~5%)', cls: 'atenc' } : { t: 'Alto risco (≥ 15–50%): cuidado intensivo e discutir metas', cls: 'grave' },
    fonte: 'Steer J et al. Thorax 2012',
  }),
  S('hacor', 'HACOR (falha de VNI)', 'resp', {
    siglas: ['HACOR'], sinonimos: ['vni', 'falha de vni', 'ventilacao nao invasiva', 'bipap'],
    descricao: 'Calcular após 1–2 h de VNI',
    itens: [op('fc', 'FC', [['≤ 120', 0], ['≥ 121', 1]]), op('ph', 'pH', [['≥ 7,35', 0], ['7,30–7,34', 2], ['7,25–7,29', 3], ['&lt; 7,25', 4]]),
      op('gcs', 'Glasgow', [['15', 0], ['13–14', 2], ['11–12', 5], ['≤ 10', 10]]),
      op('pf', 'PaO₂/FiO₂', [['≥ 201', 0], ['176–200', 2], ['151–175', 3], ['126–150', 4], ['101–125', 5], ['≤ 100', 6]]),
      op('fr', 'FR', [['≤ 30', 0], ['31–35', 1], ['36–40', 2], ['41–45', 3], ['≥ 46', 4]])],
    interp: t => t > 5 ? { t: 'HACOR > 5: alto risco de falha da VNI (~50%). Considerar IOT precoce (associada a menor mortalidade)', cls: 'grave' } : { t: 'Baixo risco de falha: manter VNI e reavaliar', cls: '' },
    fonte: 'Duan J et al. Intensive Care Med 2017; Ann Intensive Care 2019',
  }),
  S('hestia', 'Hestia (TEP ambulatorial)', 'resp', {
    siglas: ['HESTIA'], sinonimos: ['tep ambulatorial', 'alta tep', 'tratamento domiciliar tep'],
    itens: [sim('a', 'Instabilidade hemodinâmica (PAS &lt; 100 + FC > 100, UTI ou critério clínico)'), sim('b', 'Trombólise ou embolectomia necessária'), sim('c', 'Sangramento ativo ou alto risco de sangramento'),
      sim('d', 'Mais de 24 h de O₂ para SatO₂ > 90%'), sim('e', 'TEP na vigência de anticoagulação'), sim('f', 'Dor intensa com necessidade de analgesia EV > 24 h'),
      sim('g', 'Motivo médico ou social para internar > 24 h'), sim('h', 'ClCr &lt; 30 mL/min'), sim('i', 'Insuficiência hepática grave'), sim('j', 'Gestação'), sim('k', 'História de trombocitopenia induzida por heparina')],
    interp: t => t ? { t: 'Algum critério: não elegível para tratamento ambulatorial', cls: 'atenc' } : { t: 'Nenhum critério: elegível para alta precoce/tratamento domiciliar', cls: '' },
    fonte: 'Zondag W et al. J Thromb Haemost 2011',
  }),

  // ===================== GASTRO =====================
  S('oakland', 'Oakland (HDB: alta segura)', 'gastro', {
    siglas: ['OAKLAND'], sinonimos: ['hemorragia digestiva baixa', 'hdb alta', 'enterorragia'],
    itens: [op('id', 'Idade', [['&lt; 40', 0], ['40–69', 1], ['≥ 70', 2]]), op('sx', 'Sexo', [['Feminino', 0], ['Masculino', 1]]), sim('prev', 'Internação prévia por HDB'), sim('tr', 'Sangue ao toque retal'),
      op('fc', 'FC', [['&lt; 70', 0], ['70–89', 1], ['90–109', 2], ['≥ 110', 3]]),
      op('pas', 'PAS', [['50–89', 5], ['90–119', 4], ['120–129', 3], ['130–159', 2], ['≥ 160', 0]]),
      op('hb', 'Hemoglobina (g/dL)', [['3,6–6,9', 22], ['7,0–8,9', 17], ['9,0–10,9', 13], ['11,0–12,9', 8], ['13,0–15,9', 4], ['≥ 16', 0]])],
    interp: t => t <= 8 ? { t: '≤ 8: ~95% de chance de alta segura (investigação ambulatorial), se sangramento autolimitado', cls: '' } : { t: '> 8: internar', cls: 'atenc' },
    fonte: 'Oakland K et al. Lancet Gastroenterol Hepatol 2017; BSG 2019',
  }),
  S('rockall-pos', 'Rockall completo (pós-endoscopia)', 'gastro', {
    siglas: ['ROCKALL'], sinonimos: ['hda pos endoscopia', 'ressangramento'],
    itens: [op('id', 'Idade', [['&lt; 60', 0], ['60–79', 1], ['≥ 80', 2]]), op('ch', 'Choque', [['Nenhum', 0], ['FC ≥ 100 e PAS ≥ 100', 1], ['PAS &lt; 100', 2]]),
      op('co', 'Comorbidade', [['Nenhuma relevante', 0], ['IC, DAC ou outra maior', 2], ['Insuficiência renal/hepática ou câncer disseminado', 3]]),
      op('dx', 'Diagnóstico endoscópico', [['Mallory-Weiss ou sem lesão', 0], ['Outros diagnósticos', 1], ['Neoplasia do TGI alto', 2]]),
      op('est', 'Estigma de sangramento recente', [['Nenhum ou ponto escuro', 0], ['Sangue, coágulo aderido, vaso visível ou jato', 2]])],
    interp: t => t <= 2 ? { t: 'Baixo risco de ressangramento e morte: alta precoce possível', cls: '' } : t <= 4 ? { t: 'Risco intermediário', cls: 'atenc' } : { t: 'Alto risco (mortalidade > 10%)', cls: 'grave' },
    fonte: 'Rockall TA et al. Gut 1996',
  }),
  S('kings', "King's College (insuficiência hepática aguda)", 'gastro', {
    siglas: ['KCC'], sinonimos: ['transplante hepatico', 'insuficiencia hepatica fulminante', 'kings college'],
    itens: [op('et', 'Etiologia', [['Paracetamol', 1], ['Outra causa', 0]]),
      sim('ph', 'Paracetamol: pH &lt; 7,30 após ressuscitação volêmica', 0), sim('tri', 'Paracetamol: INR > 6,5 + creatinina > 3,4 + encefalopatia III/IV', 0),
      sim('inr', 'Não paracetamol: INR > 6,5', 0),
      sim('n1', 'Não paracetamol: idade &lt; 10 ou > 40 anos', 0), sim('n2', 'Não paracetamol: etiologia desfavorável (droga idiossincrática, Wilson, hepatite não A/não B)', 0),
      sim('n3', 'Não paracetamol: icterícia > 7 dias antes da encefalopatia', 0), sim('n4', 'Não paracetamol: INR > 3,5', 0), sim('n5', 'Não paracetamol: bilirrubina > 17,5 mg/dL', 0)],
    total: v => (v.et == null ? null : v.et === 1 ? (v.phOn || v.triOn ? 1 : 0) : (v.inrOn || [v.n1On, v.n2On, v.n3On, v.n4On, v.n5On].filter(Boolean).length >= 3 ? 1 : 0)),
    interp: t => t ? { t: "Critério de King's College preenchido: mau prognóstico sem transplante. Contato imediato com centro transplantador", cls: 'grave' } : { t: 'Critérios não preenchidos (reavaliar com a evolução)', cls: '' },
    fonte: "O'Grady JG et al. Gastroenterology 1989",
  }),

  // ===================== INFECTO =====================
  S('duke', 'Duke modificado (endocardite)', 'infecto', {
    siglas: ['DUKE'], sinonimos: ['endocardite', 'criterios de duke', 'endocardite infecciosa'],
    itens: [sim('M1', 'MAIOR: hemoculturas positivas típicas (2 amostras com germe típico ou persistentes; Coxiella)'), sim('M2', 'MAIOR: imagem (eco/PET/TC) com vegetação, abscesso, deiscência de prótese'),
      sim('m1', 'Menor: predisposição (cardiopatia, prótese, uso de drogas EV)'), sim('m2', 'Menor: febre ≥ 38 °C'), sim('m3', 'Menor: fenômenos vasculares (embolia, aneurisma micótico, Janeway, HIC)'),
      sim('m4', 'Menor: fenômenos imunológicos (Osler, Roth, glomerulonefrite, FR+)'), sim('m5', 'Menor: hemocultura positiva que não preenche critério maior')],
    total: v => { const M = [v.M1On, v.M2On].filter(Boolean).length, m = [v.m1On, v.m2On, v.m3On, v.m4On, v.m5On].filter(Boolean).length; return M >= 2 || (M === 1 && m >= 3) || m >= 5 ? 2 : (M === 1 && m >= 1) || m >= 3 ? 1 : 0; },
    interp: t => t === 2 ? { t: 'Endocardite DEFINITIVA', cls: 'grave' } : t === 1 ? { t: 'Endocardite POSSÍVEL: eco transesofágico/repetir culturas', cls: 'atenc' } : { t: 'Critérios insuficientes (rejeitada se diagnóstico alternativo firme)', cls: '' },
    fonte: 'Li JS et al. Clin Infect Dis 2000; Fowler VG et al. Duke-ISCVID 2023',
  }),
  S('candida', 'Candida Score', 'infecto', {
    siglas: ['CANDIDA'], sinonimos: ['candidemia', 'candidiase invasiva', 'antifungico empirico'],
    itens: [sim('npt', 'Nutrição parenteral total'), sim('cir', 'Cirurgia na admissão na UTI'), sim('col', 'Colonização multifocal por Candida'), sim('sep', 'Sepse grave/choque séptico', 2)],
    interp: t => t >= 3 ? { t: 'Candida Score ≥ 3: risco aumentado de candidíase invasiva — considerar antifúngico empírico (equinocandina)', cls: 'atenc' } : { t: '&lt; 3: baixo risco (alto valor preditivo negativo)', cls: '' },
    fonte: 'León C et al. Crit Care Med 2006',
  }),

  // ===================== RENAL / ENDO =====================
  S('kdigo', 'KDIGO (estadiamento da LRA)', 'renal', {
    siglas: ['KDIGO', 'LRA'], sinonimos: ['lesao renal aguda', 'injuria renal', 'estadio lra'],
    itens: [op('cr', 'Creatinina', [['Sem critério', 0], ['1,5–1,9× basal ou ↑ ≥ 0,3 mg/dL em 48 h', 1], ['2,0–2,9× basal', 2], ['≥ 3× basal, Cr ≥ 4,0 ou início de diálise', 3]]),
      op('diu', 'Diurese', [['Sem critério', 0], ['&lt; 0,5 mL/kg/h por 6–12 h', 1], ['&lt; 0,5 mL/kg/h por ≥ 12 h', 2], ['&lt; 0,3 mL/kg/h por ≥ 24 h ou anúria ≥ 12 h', 3]])],
    total: v => (todos(v, ['cr', 'diu']) ? Math.max(v.cr, v.diu) : null),
    interp: t => t ? { t: `LRA estágio ${t} (pior critério)`, cls: t >= 2 ? 'grave' : 'atenc' } : { t: 'Sem critério de LRA', cls: '' },
    fonte: 'KDIGO Clinical Practice Guideline for Acute Kidney Injury, 2012',
  }),
  S('burch', 'Burch-Wartofsky (crise tireotóxica)', 'endo', {
    siglas: ['BWPS'], sinonimos: ['tempestade tireoidiana', 'crise tireotoxica', 'tireotoxicose'],
    itens: [
      op('t', 'Temperatura (°C)', [['&lt; 37,2', 0], ['37,2–37,7', 5], ['37,8–38,2', 10], ['38,3–38,8', 15], ['38,9–39,3', 20], ['39,4–39,9', 25], ['≥ 40', 30]]),
      op('snc', 'SNC', [['Ausente', 0], ['Agitação leve', 10], ['Delirium, psicose, letargia', 20], ['Convulsão ou coma', 30]]),
      op('gi', 'Gastro-hepático', [['Ausente', 0], ['Diarreia, náusea, vômito, dor abdominal', 10], ['Icterícia sem outra causa', 20]]),
      op('fc', 'FC', [['&lt; 90', 0], ['90–109', 5], ['110–119', 10], ['120–129', 15], ['130–139', 20], ['≥ 140', 25]]),
      op('ic', 'Insuficiência cardíaca', [['Ausente', 0], ['Leve (edema de MMII)', 5], ['Moderada (estertores em bases)', 10], ['Grave (edema pulmonar)', 15]]),
      sim('fa', 'Fibrilação atrial', 10), sim('pre', 'Evento precipitante (infecção, cirurgia, iodo, parto)', 10)],
    interp: t => t >= 45 ? { t: '≥ 45: crise tireotóxica — tratar imediatamente', cls: 'grave' } : t >= 25 ? { t: '25–44: crise iminente (sugestiva)', cls: 'atenc' } : { t: '&lt; 25: improvável', cls: '' },
    fonte: 'Burch HB, Wartofsky L. Endocrinol Metab Clin North Am 1993',
  }),

  // ===================== GERAL / INTENSIVA =====================
  S('mews', 'MEWS (alerta precoce)', 'infecto', {
    siglas: ['MEWS'], sinonimos: ['deterioracao clinica', 'alerta precoce', 'early warning'],
    itens: [op('pas', 'PAS', [['≤ 70', 3], ['71–80', 2], ['81–100', 1], ['101–199', 0], ['≥ 200', 2]]),
      op('fc', 'FC', [['≤ 40', 2], ['41–50', 1], ['51–100', 0], ['101–110', 1], ['111–129', 2], ['≥ 130', 3]]),
      op('fr', 'FR', [['&lt; 9', 2], ['9–14', 0], ['15–20', 1], ['21–29', 2], ['≥ 30', 3]]),
      op('t', 'Temperatura', [['&lt; 35 °C', 2], ['35–38,4 °C', 0], ['≥ 38,5 °C', 2]]),
      op('avpu', 'Consciência (AVPU)', [['Alerta', 0], ['Responde à voz', 1], ['Responde à dor', 2], ['Não responde', 3]])],
    interp: t => t >= 5 ? { t: '≥ 5: alto risco de deterioração/UTI — avaliação médica imediata', cls: 'grave' } : t >= 3 ? { t: '3–4: aumentar monitorização e avaliar', cls: 'atenc' } : { t: 'Baixo risco', cls: '' },
    fonte: 'Subbe CP et al. QJM 2001',
  }),
  S('trts', 'T-RTS (triagem no trauma)', 'proc', {
    siglas: ['RTS', 'T-RTS'], sinonimos: ['trauma score', 'revised trauma score', 'triagem trauma'],
    itens: [op('gcs', 'Glasgow', [['13–15', 4], ['9–12', 3], ['6–8', 2], ['4–5', 1], ['3', 0]]),
      op('pas', 'PAS', [['> 89', 4], ['76–89', 3], ['50–75', 2], ['1–49', 1], ['0', 0]]),
      op('fr', 'FR', [['10–29', 4], ['> 29', 3], ['6–9', 2], ['1–5', 1], ['0', 0]])],
    interp: t => t <= 11 ? { t: 'T-RTS ≤ 11: trauma potencialmente grave — centro de trauma', cls: 'grave' } : { t: 'T-RTS 12: menor gravidade', cls: '' },
    fonte: 'Champion HR et al. J Trauma 1989',
  }),
  S('cfs', 'Clinical Frailty Scale (CFS)', 'geral', {
    siglas: ['CFS'], sinonimos: ['fragilidade', 'idoso fragil', 'rockwood'],
    itens: [op('g', 'Nível', [['1: muito em forma', 1], ['2: em forma', 2], ['3: lidando bem (doença controlada)', 3], ['4: vulnerável (sintomas limitam atividades)', 4], ['5: levemente frágil (ajuda em AIVD)', 5], ['6: moderadamente frágil (ajuda em casa e banho)', 6], ['7: gravemente frágil (dependente para ABVD)', 7], ['8: muito gravemente frágil (fim de vida)', 8], ['9: doente terminal (&lt; 6 meses)', 9]])],
    interp: t => ({ t: t >= 5 ? 'Frágil: considerar no planejamento de suporte e metas de cuidado' : 'Não frágil', cls: t >= 7 ? 'grave' : t >= 5 ? 'atenc' : '' }),
    fonte: 'Rockwood K et al. CMAJ 2005 (versão 2.0, 2020)',
  }),
  S('plasmic', 'PLASMIC (suspeita de PTT)', 'hemato', {
    siglas: ['PLASMIC', 'PTT'], sinonimos: ['purpura trombotica', 'microangiopatia', 'adamts13', 'esquizocitos'],
    itens: [sim('pl', 'Plaquetas &lt; 30 mil'), sim('he', 'Hemólise (reticulócitos > 2,5%, haptoglobina indetectável ou bilirrubina indireta > 2)'), sim('ca', 'Sem câncer ativo'), sim('tx', 'Sem transplante de órgão sólido ou de medula'),
      sim('vcm', 'VCM &lt; 90 fL'), sim('inr', 'INR &lt; 1,5'), sim('cr', 'Creatinina &lt; 2,0 mg/dL')],
    interp: t => t >= 6 ? { t: 'Alto risco de ADAMTS13 grave (~72%): plasmaférese urgente + corticoide (hematologia)', cls: 'grave' } : t === 5 ? { t: 'Risco intermediário (~5%)', cls: 'atenc' } : { t: 'Baixo risco (&lt; 1%)', cls: '' },
    fonte: 'Bendapudi PK et al. Lancet Haematol 2017',
  }),
  S('stone', 'STONE (cálculo ureteral)', 'renal', {
    siglas: ['STONE'], sinonimos: ['colica renal', 'calculo ureteral', 'litiase'],
    itens: [op('s', 'Sexo', [['Feminino', 0], ['Masculino', 2]]), op('t', 'Tempo de dor', [['> 24 h', 0], ['6–24 h', 1], ['&lt; 6 h', 3]]),
      op('o', 'Origem étnica', [['Negro', 0], ['Não negro', 3]]), op('n', 'Náusea/vômito', [['Nenhum', 0], ['Só náusea', 1], ['Vômito', 2]]), sim('e', 'Hematúria (dipstick)', 3)],
    interp: t => t >= 10 ? { t: 'Alta probabilidade (~89%) de cálculo; baixa de diagnóstico alternativo grave', cls: '' } : t >= 6 ? { t: 'Probabilidade moderada (~51%)', cls: 'atenc' } : { t: 'Baixa probabilidade (~9%): pensar em outros diagnósticos', cls: 'atenc' },
    fonte: 'Moore CL et al. BMJ 2014',
  }),
  S('morse', 'Escala de Morse (risco de queda)', 'geral', {
    siglas: ['MORSE'], sinonimos: ['queda', 'risco de queda', 'seguranca do paciente'],
    itens: [sim('h', 'Histórico de queda (3 meses ou nesta internação)', 25), sim('d', 'Diagnóstico secundário (> 1 diagnóstico)', 15),
      op('aux', 'Auxílio na deambulação', [['Nenhum, acamado ou com ajuda da enfermagem', 0], ['Muletas, bengala ou andador', 15], ['Apoia-se em mobília', 30]]),
      sim('ev', 'Terapia EV/dispositivo venoso', 20),
      op('m', 'Marcha', [['Normal, acamado ou cadeira de rodas', 0], ['Fraca', 10], ['Comprometida/cambaleante', 20]]),
      op('e', 'Estado mental', [['Orientado quanto à própria capacidade', 0], ['Superestima a capacidade/esquece limitações', 15]])],
    interp: t => t >= 45 ? { t: 'Risco alto: todas as medidas + vigilância intensiva', cls: 'grave' } : t >= 25 ? { t: 'Risco moderado: sinalização, ajuda na deambulação, revisar sedativos', cls: 'atenc' } : { t: 'Risco baixo: cuidados universais', cls: '' },
    fonte: 'Morse JM et al. Can J Aging 1989',
  }),
  S('braden', 'Escala de Braden (lesão por pressão)', 'geral', {
    siglas: ['BRADEN'], sinonimos: ['escara', 'lesao por pressao', 'ulcera de pressao'],
    itens: [op('p', 'Percepção sensorial', [['Totalmente limitada', 1], ['Muito limitada', 2], ['Levemente limitada', 3], ['Nenhuma limitação', 4]]),
      op('u', 'Umidade', [['Constantemente úmida', 1], ['Muito úmida', 2], ['Ocasionalmente úmida', 3], ['Raramente úmida', 4]]),
      op('a', 'Atividade', [['Acamado', 1], ['Restrito à cadeira', 2], ['Anda ocasionalmente', 3], ['Anda frequentemente', 4]]),
      op('m', 'Mobilidade', [['Totalmente imóvel', 1], ['Muito limitada', 2], ['Levemente limitada', 3], ['Sem limitações', 4]]),
      op('n', 'Nutrição', [['Muito pobre', 1], ['Provavelmente inadequada', 2], ['Adequada', 3], ['Excelente', 4]]),
      op('f', 'Fricção e cisalhamento', [['Problema', 1], ['Problema potencial', 2], ['Nenhum problema aparente', 3]])],
    interp: t => t <= 9 ? { t: 'Risco muito alto', cls: 'grave' } : t <= 12 ? { t: 'Risco alto', cls: 'grave' } : t <= 14 ? { t: 'Risco moderado', cls: 'atenc' } : t <= 18 ? { t: 'Risco leve: mudança de decúbito, colchão adequado', cls: 'atenc' } : { t: 'Sem risco', cls: '' },
    fonte: 'Bergstrom N et al. Nurs Res 1987',
  }),
];

export const DIAG_3 = {
  bradi: ['score-csrs'], taqui: ['score-brugada'], sca: ['score-crusade'], 'dor-toracica': ['score-heart', 'score-add-rs', 'score-wells-tep', 'score-perc'],
  rnc: ['score-four'], agitacao: ['score-4at', 'score-cpot'], sedacao: ['score-cpot', 'score-ramsay'], avci: ['score-rosier', 'score-mrs'], avch: ['score-mrs'],
  pac: ['score-psi'], dpoc: ['score-decaf', 'score-hacor'], asma: ['score-hacor'], eap: ['score-hacor'], tep: ['score-hestia'],
  hdb: ['score-oakland'], hda: ['score-rockall-pos'], 'intox-paracetamol': ['score-kings'], 'ence-hep': ['score-kings'],
  sepse: ['score-mews', 'score-candida'], neutropenia: ['score-candida'], lra: ['score-kdigo'], tireo: ['score-burch'],
  'colica-renal': ['score-stone'], tvp: ['score-padua'], diverticulite: ['score-sirs'],
};
