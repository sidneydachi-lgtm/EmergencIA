// EmergêncIA — Fase 8: scores novos (mesmo formato de scores.js)
const S = (id, nome, esp, extra) => ({ id: 'score-' + id, tipo: 'calc', grupo: 'score', esp, nome, ...extra });
const sim = (id, r, pts = 1, ajuda) => ({ id, r, tipo: 'sim', pts, ajuda });
const op = (id, r, opcoes, ajuda) => ({ id, r, tipo: 'op', op: opcoes, ajuda });
const nm = (id, r, unid) => ({ id, r, tipo: 'num', unid });
const f = (n, c = 0) => (Math.round(n * 10 ** c) / 10 ** c).toLocaleString('pt-BR');
const todos = (v, ids) => ids.every(i => v[i] !== undefined && v[i] !== null);

export const SCORES_2 = [
  // ===================== NEURO =====================
  S('glasgow', 'Escala de coma de Glasgow (GCS-P)', 'neuro', {
    siglas: ['GCS', 'ECG'], sinonimos: ['glasgow', 'nivel de consciencia', 'coma', 'reatividade pupilar'],
    itens: [
      op('o', 'Abertura ocular', [['Espontânea', 4], ['Ao som', 3], ['À pressão', 2], ['Nenhuma', 1]]),
      op('vb', 'Resposta verbal', [['Orientada', 5], ['Confusa', 4], ['Palavras', 3], ['Sons', 2], ['Nenhuma', 1]], 'Intubado: registrar "VT" e usar só ocular + motora'),
      op('mo', 'Resposta motora', [['Obedece comandos', 6], ['Localiza', 5], ['Flexão normal', 4], ['Flexão anormal (decorticação)', 3], ['Extensão (descerebração)', 2], ['Nenhuma', 1]]),
      op('pu', 'Reatividade pupilar (GCS-P)', [['Ambas reativas', 0], ['Uma não reativa', -1], ['Nenhuma reativa', -2]]),
    ],
    total: v => (todos(v, ['o', 'vb', 'mo']) ? v.o + v.vb + v.mo : null),
    interp: (t, v) => {
      const gp = v.pu != null ? ` · GCS-P ${t + v.pu}` : '';
      return t <= 8 ? { t: `TCE/coma grave (≤ 8)${gp}: proteger via aérea (IOT)`, cls: 'grave' }
        : t <= 12 ? { t: `Moderado (9–12)${gp}`, cls: 'atenc' } : { t: `Leve (13–15)${gp}`, cls: '' };
    },
    fonte: 'Teasdale G et al. J Neurosurg 2018 (GCS-P); Glasgow Coma Scale, 2014 (www.glasgowcomascale.org)',
  }),
  S('rass', 'RASS (agitação e sedação)', 'neuro', {
    siglas: ['RASS'], sinonimos: ['richmond', 'sedacao', 'agitacao', 'escala de sedacao'],
    itens: [op('r', 'Nível', [['+4 Combativo, violento', 4], ['+3 Muito agitado, puxa tubos', 3], ['+2 Agitado, briga com o ventilador', 2], ['+1 Inquieto, sem agressividade', 1], ['0 Alerta e calmo', 0],
      ['−1 Sonolento: abre os olhos > 10 s à voz', -1], ['−2 Sedação leve: &lt; 10 s à voz', -2], ['−3 Sedação moderada: movimento à voz, sem contato visual', -3], ['−4 Sedação profunda: só ao estímulo físico', -4], ['−5 Não desperta', -5]])],
    interp: t => t >= 2 ? { t: 'Agitação: tratar dor, delirium e causas; sedação dirigida', cls: 'grave' } : t >= -2 ? { t: 'Meta habitual na UTI: RASS 0 a −2', cls: '' } : { t: 'Sedação profunda: reavaliar a necessidade (despertar diário)', cls: 'atenc' },
    fonte: 'Sessler CN et al. Am J Respir Crit Care Med 2002',
  }),
  S('cam-icu', 'CAM-ICU (delirium)', 'neuro', {
    siglas: ['CAM-ICU', 'CAM'], sinonimos: ['delirium', 'confusao aguda', 'cam icu'],
    itens: [sim('f1', '1. Alteração aguda ou flutuação do estado mental'), sim('f2', '2. Desatenção (≥ 3 erros no teste das letras SAVEAHAART)'),
      sim('f3', '3. Pensamento desorganizado (≥ 2 erros nas perguntas/comando)'), sim('f4', '4. Nível de consciência alterado (RASS ≠ 0)')],
    total: v => (v.f1On && v.f2On && (v.f3On || v.f4On) ? 1 : 0),
    interp: t => t ? { t: 'CAM-ICU positivo: delirium presente. Buscar causas (infecção, drogas, hipóxia, distúrbios metabólicos, abstinência, retenção urinária, dor)', cls: 'grave' } : { t: 'CAM-ICU negativo (positivo exige 1 + 2 + 3 ou 4). Se RASS −4/−5, não avaliável', cls: '' },
    fonte: 'Ely EW et al. JAMA 2001',
  }),
  S('hunt-hess', 'Hunt-Hess (HSA)', 'neuro', {
    siglas: ['HH'], sinonimos: ['hemorragia subaracnoidea', 'hsa gravidade', 'hunt hess'],
    itens: [op('g', 'Grau', [['I: assintomático ou cefaleia leve, rigidez discreta', 1], ['II: cefaleia moderada a grave, rigidez, sem déficit além de par craniano', 2], ['III: sonolência, confusão ou déficit focal leve', 3], ['IV: torpor, hemiparesia moderada a grave', 4], ['V: coma, descerebração', 5]])],
    interp: t => t >= 4 ? { t: `Grau ${t}: mau prognóstico; UTI e neurocirurgia`, cls: 'grave' } : { t: `Grau ${t}: tratamento precoce do aneurisma`, cls: t === 3 ? 'atenc' : '' },
    fonte: 'Hunt WE, Hess RM. J Neurosurg 1968',
  }),
  S('wfns', 'WFNS (HSA)', 'neuro', {
    siglas: ['WFNS'], sinonimos: ['hemorragia subaracnoidea', 'world federation'],
    itens: [op('gcs', 'Glasgow', [['15', 15], ['13–14', 13], ['7–12', 7], ['3–6', 3]]), sim('def', 'Déficit motor focal', 0)],
    total: v => (v.gcs == null ? null : v.gcs === 15 ? 1 : v.gcs === 13 ? (v.defOn ? 3 : 2) : v.gcs === 7 ? 4 : 5),
    interp: t => ({ t: `WFNS grau ${['', 'I', 'II', 'III', 'IV', 'V'][t]}${t >= 4 ? ': alta gravidade (poor grade)' : ''}`, cls: t >= 4 ? 'grave' : t === 3 ? 'atenc' : '' }),
    fonte: 'Teasdale GM et al. J Neurol Neurosurg Psychiatry 1988',
  }),
  S('fisher', 'Fisher modificada (vasoespasmo na HSA)', 'neuro', {
    siglas: ['FISHER'], sinonimos: ['vasoespasmo', 'hsa tomografia', 'fisher'],
    itens: [op('g', 'TC de crânio', [['0: sem HSA nem HIV', 0], ['1: HSA fina, sem HIV', 1], ['2: HSA fina, com HIV', 2], ['3: HSA espessa, sem HIV', 3], ['4: HSA espessa, com HIV', 4]], 'HIV = hemorragia intraventricular')],
    interp: t => ({ t: `Risco de vasoespasmo sintomático: ${['~0%', '~24%', '~33%', '~33%', '~40%'][t]}. Nimodipino 60 mg VO de 4/4 h por 21 dias para todos`, cls: t >= 3 ? 'atenc' : '' }),
    fonte: 'Frontera JA et al. Neurosurgery 2006',
  }),
  S('ich', 'ICH score (hemorragia intraparenquimatosa)', 'neuro', {
    siglas: ['ICH'], sinonimos: ['avc hemorragico', 'hemorragia intracerebral', 'hip prognostico'],
    itens: [op('gcs', 'Glasgow', [['13–15', 0], ['5–12', 1], ['3–4', 2]]), sim('vol', 'Volume ≥ 30 mL (ABC/2)'), sim('ivh', 'Inundação ventricular'), sim('inf', 'Origem infratentorial'), sim('id', 'Idade ≥ 80 anos')],
    interp: t => ({ t: `Mortalidade em 30 dias ~${['0', '13', '26', '72', '97', '100', '100'][t]}%. Não usar isoladamente para limitar suporte`, cls: t >= 3 ? 'grave' : t >= 1 ? 'atenc' : '' }),
    fonte: 'Hemphill JC et al. Stroke 2001',
  }),
  S('cincinnati', 'Cincinnati (triagem de AVC)', 'neuro', {
    siglas: ['CPSS'], sinonimos: ['avc pre hospitalar', 'triagem avc', 'cincinnati'],
    itens: [sim('face', 'Assimetria facial (pedir para sorrir)'), sim('braco', 'Queda de um braço (braços estendidos 10 s)'), sim('fala', 'Fala alterada (arrastada, palavras erradas ou mudo)')],
    interp: t => t ? { t: `${t} sinal(is): alta probabilidade de AVC. Hora do último "visto bem", glicemia, protocolo de AVC`, cls: 'grave' } : { t: 'Sem sinais (não exclui AVC de circulação posterior)', cls: '' },
    fonte: 'Kothari RU et al. Ann Emerg Med 1999',
  }),
  S('race', 'RACE (oclusão de grande vaso)', 'neuro', {
    siglas: ['RACE', 'LVO'], sinonimos: ['oclusao de grande vaso', 'trombectomia', 'avc grande vaso'],
    itens: [
      op('face', 'Paresia facial', [['Ausente', 0], ['Leve', 1], ['Moderada a grave', 2]]),
      op('braco', 'Braço', [['Normal ou leve', 0], ['Moderada (vence a gravidade, cai)', 1], ['Grave (não vence a gravidade)', 2]]),
      op('perna', 'Perna', [['Normal ou leve', 0], ['Moderada', 1], ['Grave', 2]]),
      op('olhar', 'Desvio do olhar/cabeça', [['Ausente', 0], ['Presente', 1]]),
      op('cort', 'Afasia (se hemiparesia D) ou agnosia (se E)', [['Normal', 0], ['Executa 1 de 2 tarefas', 1], ['Nenhuma', 2]]),
    ],
    interp: t => t >= 5 ? { t: 'RACE ≥ 5: provável oclusão de grande vaso. Angio-TC e centro com trombectomia', cls: 'grave' } : { t: 'RACE &lt; 5: baixa probabilidade de oclusão de grande vaso', cls: '' },
    fonte: 'Pérez de la Ossa N et al. Stroke 2014',
  }),
  S('ottawa-hsa', 'Regra de Ottawa para HSA', 'neuro', {
    siglas: [], sinonimos: ['cefaleia subita', 'hemorragia subaracnoidea', 'thunderclap', 'pior cefaleia'],
    descricao: 'Alerta, > 15 anos, cefaleia atraumática com pico em até 1 h',
    itens: [sim('id', 'Idade ≥ 40 anos'), sim('pesc', 'Dor ou rigidez no pescoço'), sim('perda', 'Perda de consciência presenciada'), sim('esf', 'Início durante esforço'),
      sim('trov', 'Cefaleia em trovoada (pico instantâneo)'), sim('flex', 'Limitação da flexão do pescoço ao exame')],
    interp: t => t ? { t: 'Não exclui HSA: TC de crânio sem contraste (≤ 6 h: TC normal exclui; > 6 h: considerar punção lombar/angio-TC)', cls: 'grave' } : { t: 'Nenhum critério: HSA excluída clinicamente (sensibilidade ~100%)', cls: '' },
    fonte: 'Perry JJ et al. JAMA 2013',
  }),

  // ===================== CARDIOVASCULAR =====================
  S('killip', 'Killip-Kimball (IAM)', 'cardio', {
    siglas: ['KILLIP'], sinonimos: ['killip', 'insuficiencia cardiaca no iam'],
    itens: [op('k', 'Classe', [['I: sem sinais de IC', 1], ['II: B3, estertores em bases', 2], ['III: edema agudo de pulmão', 3], ['IV: choque cardiogênico', 4]])],
    interp: t => ({ t: `Mortalidade hospitalar histórica: ${['', '~6%', '~17%', '~38%', '~81%'][t]}`, cls: t >= 3 ? 'grave' : t === 2 ? 'atenc' : '' }),
    fonte: 'Killip T, Kimball JT. Am J Cardiol 1967',
  }),
  S('timi', 'TIMI (SCA sem supra de ST)', 'cardio', {
    siglas: ['TIMI'], sinonimos: ['iamssst', 'angina instavel', 'risco sca'],
    itens: [sim('id', 'Idade ≥ 65 anos'), sim('fr', '≥ 3 fatores de risco para DAC'), sim('dac', 'DAC conhecida (estenose ≥ 50%)'), sim('aas', 'Uso de AAS nos últimos 7 dias'),
      sim('ang', 'Angina grave (≥ 2 episódios em 24 h)'), sim('st', 'Desvio de ST ≥ 0,5 mm'), sim('mk', 'Marcador de necrose elevado')],
    interp: t => ({ t: `Óbito/IAM/revascularização urgente em 14 dias: ${t <= 1 ? '4,7' : ['', '', '8,3', '13,2', '19,9', '26,2'][t] || '40,9'}%${t >= 3 ? '. Estratégia invasiva precoce' : ''}`, cls: t >= 5 ? 'grave' : t >= 3 ? 'atenc' : '' }),
    fonte: 'Antman EM et al. JAMA 2000',
  }),
  S('add-rs', 'ADD-RS (dissecção de aorta)', 'cardio', {
    siglas: ['ADD-RS'], sinonimos: ['disseccao de aorta', 'aortic dissection detection', 'dor toracica rasgando'],
    itens: [
      sim('cond', 'Condição de alto risco: Marfan/colagenose, história familiar, doença valvar aórtica, manipulação aórtica recente, aneurisma torácico conhecido'),
      sim('dor', 'Dor de alto risco: início abrupto, intensa, em rasgão/facada (tórax, dorso ou abdome)'),
      sim('ex', 'Exame de alto risco: déficit de pulso/PA assimétrica, déficit neurológico + dor, sopro de IAo novo + dor, hipotensão/choque'),
    ],
    interp: t => t >= 2 ? { t: 'Alto risco (2–3): angio-TC de aorta direto', cls: 'grave' } : t === 1 ? { t: 'Risco intermediário: D-dímero &lt; 500 ng/mL ajuda a excluir (ADvISED); senão, angio-TC', cls: 'atenc' } : { t: 'Baixo risco: D-dímero &lt; 500 ng/mL praticamente exclui', cls: '' },
    fonte: 'Rogers AM et al. Circulation 2011; Nazerian P et al. Circulation 2018 (ADvISED)',
  }),
  S('spesi', 'sPESI (TEP: gravidade)', 'resp', {
    siglas: ['sPESI', 'PESI'], sinonimos: ['tep gravidade', 'alta precoce tep', 'pesi simplificado'],
    itens: [sim('id', 'Idade > 80 anos'), sim('ca', 'Câncer'), sim('cp', 'Doença cardiopulmonar crônica (IC ou pneumopatia)'), sim('fc', 'FC ≥ 110 bpm'), sim('pas', 'PAS &lt; 100 mmHg'), sim('sat', 'SatO₂ &lt; 90%')],
    interp: t => t === 0 ? { t: 'Baixo risco (mortalidade em 30 dias ~1%): sem disfunção de VD, considerar tratamento ambulatorial (Hestia)', cls: '' } : { t: 'sPESI ≥ 1 (mortalidade ~10,9%): avaliar VD (eco/TC) e troponina para estratificar (intermediário-baixo × intermediário-alto)', cls: 'atenc' },
    fonte: 'Jiménez D et al. Arch Intern Med 2010; ESC 2019 Acute PE Guidelines',
  }),
  S('genebra', 'Genebra revisado (TEP)', 'resp', {
    siglas: ['GENEBRA', 'GENEVA'], sinonimos: ['probabilidade de tep', 'genebra'],
    itens: [sim('id', 'Idade > 65 anos'), sim('prev', 'TVP ou TEP prévios', 3), sim('cir', 'Cirurgia ou fratura no último mês', 2), sim('ca', 'Câncer ativo', 2),
      sim('dor', 'Dor unilateral em membro inferior', 3), sim('hemo', 'Hemoptise', 2),
      op('fc', 'Frequência cardíaca', [['&lt; 75 bpm', 0], ['75–94 bpm', 3], ['≥ 95 bpm', 5]]), sim('palp', 'Dor à palpação venosa profunda e edema unilateral', 4)],
    interp: t => t >= 11 ? { t: 'Alta probabilidade (~74%): angio-TC', cls: 'grave' } : t >= 4 ? { t: 'Probabilidade intermediária (~28%): D-dímero; se positivo, angio-TC', cls: 'atenc' } : { t: 'Baixa probabilidade (~8%): D-dímero (ajustado à idade)', cls: '' },
    fonte: 'Le Gal G et al. Ann Intern Med 2006',
  }),
  S('padua', 'Padua (profilaxia de TEV)', 'cardio', {
    siglas: ['PADUA'], sinonimos: ['profilaxia tev', 'tromboprofilaxia', 'risco de trombose internado'],
    itens: [sim('ca', 'Câncer ativo', 3), sim('tev', 'TEV prévio (exceto trombose superficial)', 3), sim('mob', 'Mobilidade reduzida (≥ 3 dias)', 3), sim('trombof', 'Trombofilia conhecida', 3),
      sim('trauma', 'Trauma ou cirurgia recente (≤ 1 mês)', 2), sim('id', 'Idade ≥ 70 anos'), sim('ic', 'Insuficiência cardíaca ou respiratória'), sim('iam', 'IAM ou AVC isquêmico agudo'),
      sim('inf', 'Infecção aguda ou doença reumatológica'), sim('ob', 'Obesidade (IMC ≥ 30)'), sim('horm', 'Terapia hormonal')],
    interp: t => t >= 4 ? { t: 'Alto risco de TEV (≥ 4): profilaxia farmacológica, se sem contraindicação', cls: 'atenc' } : { t: 'Baixo risco (&lt; 4): deambulação; profilaxia farmacológica não indicada de rotina', cls: '' },
    fonte: 'Barbar S et al. J Thromb Haemost 2010',
  }),
  S('sf-sincope', 'São Francisco (síncope)', 'cardio', {
    siglas: ['SFSR', 'CHESS'], sinonimos: ['sincope', 'desmaio', 'san francisco'],
    itens: [sim('c', 'História de insuficiência cardíaca'), sim('h', 'Hematócrito &lt; 30%'), sim('e', 'ECG anormal (ritmo não sinusal ou alteração nova)'), sim('s', 'Dispneia'), sim('p', 'PAS &lt; 90 mmHg na triagem')],
    interp: t => t ? { t: 'Alto risco de evento grave em 7 dias: investigação/observação', cls: 'grave' } : { t: 'Baixo risco pela regra (sensibilidade variável nos estudos de validação; usar com julgamento clínico)', cls: '' },
    fonte: 'Quinn JV et al. Ann Emerg Med 2004',
  }),
  S('sgarbossa', 'Sgarbossa modificado (IAM com BRE/marcapasso)', 'cardio', {
    siglas: ['SGARBOSSA', 'SMITH'], sinonimos: ['bre', 'bloqueio de ramo esquerdo', 'iam com bre', 'marcapasso iam'],
    itens: [sim('c1', 'Supra de ST concordante ≥ 1 mm em qualquer derivação'), sim('c2', 'Infra de ST concordante ≥ 1 mm em V1–V3'),
      sim('c3', 'Supra de ST discordante com razão ST/S ≥ 25% (Smith) em qualquer derivação')],
    interp: t => t ? { t: 'Critério positivo: equivalente de IAM com supra (oclusão provável). Reperfusão', cls: 'grave' } : { t: 'Negativo (não exclui; seguir com troponina seriada e ECGs)', cls: '' },
    fonte: 'Sgarbossa EB et al. N Engl J Med 1996; Smith SW et al. Ann Emerg Med 2012',
  }),
  S('indice-choque', 'Índice de choque', 'cardio', {
    siglas: ['IC', 'SI'], sinonimos: ['shock index', 'indice de choque', 'fc/pas'],
    itens: [nm('fc', 'FC', 'bpm'), nm('pas', 'PAS', 'mmHg')],
    total: v => (v.fc > 0 && v.pas > 0 ? Math.round(v.fc / v.pas * 100) / 100 : null),
    interp: t => t >= 1.4 ? { t: 'Muito elevado: choque grave provável, transfusão maciça', cls: 'grave' } : t >= 1 ? { t: 'Elevado (≥ 1): hipoperfusão oculta, maior mortalidade', cls: 'grave' } : t > 0.7 ? { t: 'Limítrofe (0,7–0,99)', cls: 'atenc' } : { t: 'Normal (0,5–0,7)', cls: '' },
    fonte: 'Allgöwer M, Burri C. 1967; Mutschler M et al. Crit Care 2013',
  }),

  // ===================== RESPIRATÓRIO =====================
  S('crb65', 'CRB-65 (pneumonia, sem ureia)', 'resp', {
    siglas: ['CRB-65'], sinonimos: ['pneumonia', 'pac gravidade', 'crb65'],
    itens: [sim('c', 'Confusão mental'), sim('r', 'FR ≥ 30 irpm'), sim('b', 'PAS &lt; 90 ou PAD ≤ 60 mmHg'), sim('a', 'Idade ≥ 65 anos')],
    interp: t => t === 0 ? { t: 'Baixo risco: tratamento ambulatorial', cls: '' } : t <= 2 ? { t: 'Risco intermediário: avaliar internação', cls: 'atenc' } : { t: 'Alto risco: internação urgente (considerar UTI)', cls: 'grave' },
    fonte: 'Lim WS et al. Thorax 2003',
  }),
  S('lemon', 'LEMON (via aérea difícil)', 'proc', {
    siglas: ['LEMON'], sinonimos: ['via aerea dificil', 'intubacao dificil', 'mallampati', '3-3-2'],
    itens: [sim('l', 'L: aparência externa (trauma facial, barba, obesidade, retrognatia)'), sim('e', 'E: regra 3-3-2 alterada (abertura bucal, mento-hioide, tireo-assoalho)'),
      sim('m', 'M: Mallampati III ou IV'), sim('o', 'O: obstrução (epiglotite, abscesso, tumor, sangue)'), sim('n', 'N: mobilidade cervical reduzida (colar, artrite)')],
    interp: t => t ? { t: `${t} preditor(es) de via aérea difícil: plano B/C (videolaringoscópio, bougie, dispositivo supraglótico, cricotireoidostomia) e o mais experiente na IOT`, cls: t >= 2 ? 'grave' : 'atenc' } : { t: 'Sem preditores (não garante IOT fácil)', cls: '' },
    fonte: 'Reed MJ et al. Emerg Med J 2005',
  }),
  S('light', 'Critérios de Light (derrame pleural)', 'resp', {
    siglas: ['LIGHT'], sinonimos: ['derrame pleural', 'exsudato', 'transudato', 'toracocentese'],
    itens: [nm('ptl', 'Proteína do líquido', 'g/dL'), nm('pts', 'Proteína sérica', 'g/dL'), nm('ldhl', 'LDH do líquido', 'U/L'), nm('ldhs', 'LDH sérico', 'U/L'), nm('lsn', 'Limite superior do LDH sérico', 'U/L')],
    total: v => (v.ptl > 0 && v.pts > 0 && v.ldhl > 0 && v.ldhs > 0 && v.lsn > 0 ? [v.ptl / v.pts > 0.5, v.ldhl / v.ldhs > 0.6, v.ldhl > (2 / 3) * v.lsn].filter(Boolean).length : null),
    interp: (t, v) => ({ t: `${t ? 'EXSUDATO' : 'Transudato'} (${t} de 3 critérios) · PL/PS ${f(v.ptl / v.pts, 2)} · LDHl/LDHs ${f(v.ldhl / v.ldhs, 2)}${t ? '. Em uso de diurético com exsudato limítrofe: gradiente de albumina > 1,2 sugere transudato' : ''}`, cls: t ? 'atenc' : '' }),
    fonte: 'Light RW et al. Ann Intern Med 1972',
  }),

  // ===================== GASTRO =====================
  S('rockall', 'Rockall pré-endoscópico (HDA)', 'gastro', {
    siglas: ['ROCKALL'], sinonimos: ['hemorragia digestiva alta', 'hda risco', 'rockall'],
    itens: [op('id', 'Idade', [['&lt; 60', 0], ['60–79', 1], ['≥ 80', 2]]), op('ch', 'Choque', [['Nenhum (FC &lt; 100, PAS ≥ 100)', 0], ['Taquicardia (FC ≥ 100, PAS ≥ 100)', 1], ['Hipotensão (PAS &lt; 100)', 2]]),
      op('co', 'Comorbidade', [['Nenhuma relevante', 0], ['IC, DAC ou outra comorbidade maior', 2], ['Insuficiência renal, hepática ou câncer disseminado', 3]])],
    interp: t => ({ t: `Mortalidade estimada ~${['0,2', '2,4', '5,6', '11', '24,6', '39,6', '48,9', '50'][t]}% (pré-endoscopia). Para alta precoce, prefira Glasgow-Blatchford`, cls: t >= 4 ? 'grave' : t >= 2 ? 'atenc' : '' }),
    fonte: 'Rockall TA et al. Gut 1996',
  }),
  S('aims65', 'AIMS65 (HDA)', 'gastro', {
    siglas: ['AIMS65'], sinonimos: ['hemorragia digestiva alta', 'mortalidade hda'],
    itens: [sim('a', 'Albumina &lt; 3,0 g/dL'), sim('i', 'INR > 1,5'), sim('m', 'Alteração do estado mental'), sim('s', 'PAS ≤ 90 mmHg'), sim('e', 'Idade ≥ 65 anos')],
    interp: t => ({ t: `Mortalidade hospitalar ~${['0,3', '1,2', '5,3', '10,3', '16,5', '24,5'][t]}%`, cls: t >= 2 ? 'grave' : t === 1 ? 'atenc' : '' }),
    fonte: 'Saltzman JR et al. Gastrointest Endosc 2011',
  }),
  S('ranson', 'Ranson (pancreatite)', 'gastro', {
    siglas: ['RANSON'], sinonimos: ['pancreatite gravidade', 'ranson'],
    descricao: 'Pancreatite não biliar; critérios da admissão e das 48 h',
    itens: [sim('id', 'Admissão: idade > 55 anos'), sim('leu', 'Admissão: leucócitos > 16.000'), sim('gl', 'Admissão: glicemia > 200 mg/dL'), sim('ldh', 'Admissão: LDH > 350 U/L'), sim('tgo', 'Admissão: TGO > 250 U/L'),
      sim('ht', '48 h: queda do hematócrito > 10 pontos'), sim('ur', '48 h: aumento do BUN > 5 mg/dL (ureia > ~11)'), sim('ca', '48 h: cálcio &lt; 8 mg/dL'), sim('po2', '48 h: PaO₂ &lt; 60 mmHg'),
      sim('be', '48 h: déficit de bases > 4 mEq/L'), sim('liq', '48 h: sequestro de líquidos > 6 L')],
    interp: t => t >= 3 ? { t: `Pancreatite grave (≥ 3). Mortalidade ~${t <= 4 ? '15' : t <= 6 ? '40' : '100'}%`, cls: 'grave' } : { t: 'Leve (&lt; 3): mortalidade baixa', cls: '' },
    fonte: 'Ranson JH et al. Surg Gynecol Obstet 1974',
  }),
  S('west-haven', 'West Haven (encefalopatia hepática)', 'gastro', {
    siglas: ['WH'], sinonimos: ['encefalopatia hepatica', 'grau de encefalopatia', 'flapping'],
    itens: [op('g', 'Grau', [['Mínima: só alterações em testes psicométricos', 0], ['I: alteração do sono, ansiedade, euforia, desatenção', 1], ['II: letargia, desorientação no tempo, asterixis', 2], ['III: sonolência a torpor, desorientação grave, responde a estímulos', 3], ['IV: coma', 4]])],
    interp: t => t >= 3 ? { t: `Grau ${t}: proteger via aérea se Glasgow ≤ 8; lactulose por SNE/enema; UTI`, cls: 'grave' } : t >= 2 ? { t: `Grau ${t} (encefalopatia evidente): lactulose e tratar precipitante`, cls: 'atenc' } : { t: t ? 'Grau I (encoberta)' : 'Mínima (encoberta)', cls: '' },
    fonte: 'Vilstrup H et al. AASLD/EASL Practice Guideline: Hepatic Encephalopathy, 2014',
  }),
  S('maddrey', 'Maddrey (hepatite alcoólica)', 'gastro', {
    siglas: ['FDM', 'DF'], sinonimos: ['hepatite alcoolica', 'funcao discriminante', 'maddrey'],
    itens: [nm('tp', 'TP do paciente', 's'), nm('tpc', 'TP controle', 's'), nm('bt', 'Bilirrubina total', 'mg/dL')],
    total: v => (v.tp > 0 && v.tpc > 0 && v.bt >= 0 ? Math.round((4.6 * (v.tp - v.tpc) + v.bt) * 10) / 10 : null),
    interp: t => t >= 32 ? { t: 'FD ≥ 32: hepatite alcoólica grave. Considerar prednisolona 40 mg/dia por 28 dias (avaliar Lille no 7º dia), se sem infecção/sangramento', cls: 'grave' } : { t: 'FD &lt; 32: forma não grave; suporte e abstinência', cls: '' },
    fonte: 'Maddrey WC et al. Gastroenterology 1978; Crabb DW et al. AASLD Guidance Alcohol-associated liver disease, 2020',
  }),

  // ===================== INFECTO =====================
  S('sirs', 'SIRS', 'infecto', {
    siglas: ['SIRS', 'SRIS'], sinonimos: ['resposta inflamatoria sistemica', 'sirs'],
    itens: [sim('t', 'Temperatura > 38 °C ou &lt; 36 °C'), sim('fc', 'FC > 90 bpm'), sim('fr', 'FR > 20 irpm ou PaCO₂ &lt; 32 mmHg'), sim('leu', 'Leucócitos > 12.000, &lt; 4.000 ou > 10% bastões')],
    interp: t => t >= 2 ? { t: 'SIRS presente (≥ 2): com suspeita de infecção, investigar sepse (pouco específico)', cls: 'atenc' } : { t: 'SIRS ausente', cls: '' },
    fonte: 'Bone RC et al. Chest 1992',
  }),
  S('sofa', 'SOFA', 'infecto', {
    siglas: ['SOFA'], sinonimos: ['disfuncao organica', 'sepse', 'sofa'],
    itens: [
      op('resp', 'Respiratório: PaO₂/FiO₂', [['≥ 400', 0], ['&lt; 400', 1], ['&lt; 300', 2], ['&lt; 200 com suporte ventilatório', 3], ['&lt; 100 com suporte ventilatório', 4]]),
      op('coag', 'Plaquetas (×10³/mm³)', [['≥ 150', 0], ['&lt; 150', 1], ['&lt; 100', 2], ['&lt; 50', 3], ['&lt; 20', 4]]),
      op('fig', 'Bilirrubina (mg/dL)', [['&lt; 1,2', 0], ['1,2–1,9', 1], ['2,0–5,9', 2], ['6,0–11,9', 3], ['≥ 12', 4]]),
      op('cv', 'Cardiovascular', [['PAM ≥ 70', 0], ['PAM &lt; 70', 1], ['Dopamina ≤ 5 ou dobutamina', 2], ['Dopamina > 5 ou nora/adrenalina ≤ 0,1 mcg/kg/min', 3], ['Dopamina > 15 ou nora/adrenalina > 0,1', 4]]),
      op('snc', 'Glasgow', [['15', 0], ['13–14', 1], ['10–12', 2], ['6–9', 3], ['&lt; 6', 4]]),
      op('ren', 'Renal: creatinina (mg/dL) ou diurese', [['&lt; 1,2', 0], ['1,2–1,9', 1], ['2,0–3,4', 2], ['3,5–4,9 ou diurese &lt; 500 mL/dia', 3], ['≥ 5,0 ou diurese &lt; 200 mL/dia', 4]]),
    ],
    interp: t => ({ t: `${t >= 2 ? 'Aumento ≥ 2 pontos com infecção = sepse (Sepsis-3). ' : ''}Mortalidade aproximada: ${t <= 1 ? '&lt; 3%' : t <= 5 ? '~5–20%' : t <= 9 ? '~20–35%' : t <= 12 ? '~40–50%' : '> 50–90%'}`, cls: t >= 10 ? 'grave' : t >= 2 ? 'atenc' : '' }),
    fonte: 'Vincent JL et al. Intensive Care Med 1996; Singer M et al. JAMA 2016 (Sepsis-3)',
  }),
  S('centor', 'Centor/McIsaac (faringite)', 'infecto', {
    siglas: ['CENTOR', 'MCISAAC'], sinonimos: ['faringite', 'amigdalite', 'dor de garganta', 'estreptococo'],
    itens: [sim('f', 'Febre > 38 °C'), sim('t', 'Ausência de tosse'), sim('l', 'Linfonodos cervicais anteriores aumentados e dolorosos'), sim('e', 'Exsudato ou edema amigdaliano'),
      op('id', 'Idade', [['3–14 anos', 1], ['15–44 anos', 0], ['≥ 45 anos', -1]])],
    interp: t => t <= 1 ? { t: 'Risco baixo de estreptococo: sem teste nem antibiótico', cls: '' } : t <= 3 ? { t: 'Risco intermediário: teste rápido/cultura e tratar se positivo', cls: 'atenc' } : { t: 'Risco alto: teste rápido ou antibiótico empírico (amoxicilina 500 mg 8/8 h ou penicilina benzatina 1,2 milhão UI IM)', cls: 'grave' },
    fonte: 'McIsaac WJ et al. CMAJ 1998',
  }),

  // ===================== RENAL =====================
  S('ckd-epi', 'CKD-EPI 2021 (TFG)', 'renal', {
    siglas: ['TFG', 'TFGe', 'CKD-EPI'], sinonimos: ['taxa de filtracao glomerular', 'funcao renal', 'clearance', 'ckd epi'],
    itens: [nm('cr', 'Creatinina', 'mg/dL'), nm('id', 'Idade', 'anos'), op('sx', 'Sexo', [['Masculino', 0], ['Feminino', 1]])],
    total: v => {
      if (!(v.cr > 0 && v.id > 0) || v.sx == null) return null;
      const fem = v.sx === 1, k = fem ? 0.7 : 0.9, a = fem ? -0.241 : -0.302;
      return Math.round(142 * Math.min(v.cr / k, 1) ** a * Math.max(v.cr / k, 1) ** -1.2 * 0.9938 ** v.id * (fem ? 1.012 : 1));
    },
    interp: t => ({ t: `mL/min/1,73 m² · ${t >= 90 ? 'G1' : t >= 60 ? 'G2' : t >= 45 ? 'G3a' : t >= 30 ? 'G3b' : t >= 15 ? 'G4' : 'G5'}. Só vale em função renal estável (na LRA, superestima). Para dose de drogas, muitas bulas usam Cockcroft-Gault`, cls: t < 30 ? 'grave' : t < 60 ? 'atenc' : '' }),
    fonte: 'Inker LA et al. N Engl J Med 2021',
  }),

  // ===================== TÓXICO / PSIQ =====================
  S('cows', 'COWS (abstinência de opioide)', 'psiq', {
    siglas: ['COWS'], sinonimos: ['abstinencia de opioide', 'opioide', 'buprenorfina'],
    itens: [
      op('fc', 'FC em repouso', [['≤ 80', 0], ['81–100', 1], ['101–120', 2], ['> 120', 4]]),
      op('sud', 'Sudorese', [['Nenhuma', 0], ['Pele úmida/calafrios', 1], ['Rubor/umidade na face', 2], ['Gotas na testa', 3], ['Escorrendo', 4]]),
      op('inq', 'Inquietação', [['Fica parado', 0], ['Dificuldade de ficar parado', 1], ['Mexe-se com frequência', 3], ['Não consegue ficar sentado', 5]]),
      op('pup', 'Pupilas', [['Normais/mióticas', 0], ['Possivelmente maiores', 1], ['Moderadamente dilatadas', 2], ['Muito dilatadas', 5]]),
      op('dor', 'Dores ósseas/articulares', [['Ausentes', 0], ['Leve desconforto', 1], ['Dor intensa', 2], ['Esfrega articulações, não fica parado', 4]]),
      op('nar', 'Coriza/lacrimejamento', [['Ausente', 0], ['Congestão/olhos úmidos', 1], ['Coriza/lacrimejamento', 2], ['Escorrendo constantemente', 4]]),
      op('gi', 'Sintomas GI', [['Nenhum', 0], ['Cólicas', 1], ['Náusea/fezes amolecidas', 2], ['Vômito ou diarreia', 3], ['Vários episódios', 5]]),
      op('tre', 'Tremor', [['Ausente', 0], ['Sentido, não visto', 1], ['Leve, observável', 2], ['Grosseiro/abalos', 4]]),
      op('boc', 'Bocejos', [['Nenhum', 0], ['1–2 na avaliação', 1], ['≥ 3', 2], ['Vários por minuto', 4]]),
      op('ans', 'Ansiedade/irritabilidade', [['Nenhuma', 0], ['Relatada', 1], ['Óbvia', 2], ['Impede a avaliação', 4]]),
      op('pil', 'Piloereção', [['Pele lisa', 0], ['Piloereção palpável', 3], ['Proeminente', 5]]),
    ],
    interp: t => t > 36 ? { t: 'Abstinência grave', cls: 'grave' } : t >= 25 ? { t: 'Moderadamente grave', cls: 'grave' } : t >= 13 ? { t: 'Moderada: candidato a buprenorfina (COWS ≥ 8–12)', cls: 'atenc' } : t >= 5 ? { t: 'Leve', cls: '' } : { t: 'Sem abstinência significativa', cls: '' },
    fonte: 'Wesson DR, Ling W. J Psychoactive Drugs 2003',
  }),

  // ===================== HEMATO / TRAUMA =====================
  S('4t', '4T (trombocitopenia induzida por heparina)', 'cardio', {
    siglas: ['4T', 'HIT', 'TIH'], sinonimos: ['plaquetopenia heparina', 'trombocitopenia induzida por heparina'],
    itens: [
      op('t1', 'Trombocitopenia', [['Queda > 50% e nadir ≥ 20 mil', 2], ['Queda 30–50% ou nadir 10–19 mil', 1], ['Queda &lt; 30% ou nadir &lt; 10 mil', 0]]),
      op('t2', 'Tempo da queda', [['5–10 dias, ou ≤ 1 dia com heparina nos últimos 30 dias', 2], ['> 10 dias/incerto, ou ≤ 1 dia com heparina há 30–100 dias', 1], ['&lt; 4 dias sem exposição recente', 0]]),
      op('t3', 'Trombose', [['Trombose nova, necrose de pele ou reação sistêmica após bolus', 2], ['Trombose progressiva/recorrente ou suspeita', 1], ['Nenhuma', 0]]),
      op('t4', 'Outra causa de plaquetopenia', [['Nenhuma aparente', 2], ['Possível', 1], ['Definida', 0]]),
    ],
    interp: t => t >= 6 ? { t: 'Alta probabilidade: suspender toda heparina, anticoagulante não heparínico (argatrobana/fondaparinux/DOAC) e anti-PF4', cls: 'grave' } : t >= 4 ? { t: 'Intermediária: suspender heparina, anticoagulante alternativo e dosar anti-PF4', cls: 'atenc' } : { t: 'Baixa (≤ 3): TIH improvável; não precisa testar', cls: '' },
    fonte: 'Lo GK et al. J Thromb Haemost 2006; Cuker A et al. ASH 2018 HIT guidelines',
  }),
  S('isth-civd', 'ISTH (CIVD)', 'infecto', {
    siglas: ['CIVD', 'CID', 'ISTH'], sinonimos: ['coagulacao intravascular disseminada', 'civd'],
    itens: [
      op('pl', 'Plaquetas', [['> 100 mil', 0], ['50–100 mil', 1], ['&lt; 50 mil', 2]]),
      op('dd', 'D-dímero/PDF', [['Sem aumento', 0], ['Aumento moderado', 2], ['Aumento acentuado', 3]]),
      op('tp', 'Prolongamento do TP', [['&lt; 3 s', 0], ['3–6 s', 1], ['> 6 s', 2]]),
      op('fib', 'Fibrinogênio', [['≥ 100 mg/dL', 0], ['&lt; 100 mg/dL', 1]]),
    ],
    interp: t => t >= 5 ? { t: 'Compatível com CIVD manifesta: tratar a causa; repor plaquetas/plasma/crio se sangramento', cls: 'grave' } : { t: 'Sugestivo de CIVD não manifesta: repetir em 24–48 h', cls: 'atenc' },
    fonte: 'Taylor FB et al. Thromb Haemost 2001 (ISTH)',
  }),
  S('abc', 'ABC (transfusão maciça no trauma)', 'proc', {
    siglas: ['ABC'], sinonimos: ['transfusao macica', 'trauma hemorragico', 'protocolo de transfusao'],
    itens: [sim('pen', 'Mecanismo penetrante'), sim('pas', 'PAS ≤ 90 mmHg na chegada'), sim('fc', 'FC ≥ 120 bpm na chegada'), sim('fast', 'FAST positivo')],
    interp: t => t >= 2 ? { t: 'ABC ≥ 2: acionar protocolo de transfusão maciça (1:1:1) e ácido tranexâmico 1 g em 10 min + 1 g em 8 h (até 3 h do trauma)', cls: 'grave' } : { t: 'ABC &lt; 2: transfusão maciça pouco provável', cls: '' },
    fonte: 'Nunez TC et al. J Trauma 2009',
  }),
];

export const DIAG_2 = {
  rnc: ['score-glasgow', 'score-ct-head'], sedacao: ['score-rass', 'score-cam-icu'], agitacao: ['score-rass', 'score-cam-icu'],
  hsa: ['score-hunt-hess', 'score-wfns', 'score-fisher', 'score-ottawa-hsa'], cefaleia: ['score-ottawa-hsa'],
  avch: ['score-ich', 'score-glasgow'], avci: ['score-nihss', 'score-cincinnati', 'score-race', 'score-abcd2'],
  sca: ['score-heart', 'score-timi', 'score-killip', 'score-sgarbossa'], dissecacao: ['score-add-rs'],
  tep: ['score-wells-tep', 'score-genebra', 'score-perc', 'score-spesi'], tvp: ['score-wells-tvp', 'score-padua'],
  choque: ['score-indice-choque', 'score-sofa'], sepse: ['score-qsofa', 'score-sirs', 'score-sofa', 'score-news2'],
  pac: ['score-curb65', 'score-crb65'], sri: ['score-lemon'], hda: ['score-gbs', 'score-rockall', 'score-aims65'],
  pancreatite: ['score-bisap', 'score-ranson'], 'ence-hep': ['score-west-haven', 'score-child', 'score-meld'],
  lra: ['score-ckd-epi'], abstinencia: ['score-ciwa', 'score-cows'], srag: ['score-crb65'], pbe: ['score-child', 'score-meld'],
};

// especialidade dos scores antigos
export const ESP_ANTIGOS = {
  'score-heart': 'cardio', 'score-wells-tep': 'resp', 'score-perc': 'resp', 'score-wells-tvp': 'cardio', 'score-cha2ds2va': 'cardio', 'score-hasbled': 'cardio',
  'score-nihss': 'neuro', 'score-qsofa': 'infecto', 'score-news2': 'infecto', 'score-gbs': 'gastro', 'score-bisap': 'gastro', 'score-mascc': 'infecto',
  'score-curb65': 'resp', 'score-alvarado': 'gastro', 'score-abcd2': 'neuro', 'score-child': 'gastro', 'score-meld': 'gastro', 'score-ciwa': 'psiq', 'score-ct-head': 'neuro',
};
