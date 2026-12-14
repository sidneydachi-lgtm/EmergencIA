// EmergêncIA — scores clínicos (motor genérico + definições)
// Item: { id, r (rótulo), tipo: 'sim' (pts) | 'op' (op: [[rótulo, pts], ...]) | 'num' (unid), pts, ajuda }
// total(v): opcional, cálculo próprio. v[id] = pts escolhidos (sim/op) ou número (num).
// interp(total, v) -> { t: texto, cls: ''|'atenc'|'grave' }
import { esc, fmt, num } from './ui.js';
import { SCORES_2, DIAG_2, ESP_ANTIGOS } from './scores-2.js';
import { SCORES_3, DIAG_3 } from './scores-3.js';

const S = (id, nome, extra) => ({ id: 'score-' + id, tipo: 'calc', grupo: 'score', nome, ...extra });
const sim = (id, r, pts = 1, ajuda) => ({ id, r, tipo: 'sim', pts, ajuda });
const op = (id, r, opcoes, ajuda) => ({ id, r, tipo: 'op', op: opcoes, ajuda });
const nm = (id, r, unid) => ({ id, r, tipo: 'num', unid });
const soma = v => Object.values(v).reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0);

export const SCORES = [
  S('heart', 'HEART (dor torácica)', {
    siglas: ['HEART'], sinonimos: ['dor toracica', 'escore heart', 'sca baixo risco'],
    itens: [
      op('h', 'História', [['Pouco suspeita', 0], ['Moderadamente suspeita', 1], ['Muito suspeita', 2]]),
      op('e', 'ECG', [['Normal', 0], ['Repolarização inespecífica, BRE, HVE, marcapasso', 1], ['Desvio de ST significativo', 2]]),
      op('a', 'Idade', [['&lt; 45 anos', 0], ['45–64 anos', 1], ['≥ 65 anos', 2]]),
      op('r', 'Fatores de risco', [['Nenhum', 0], ['1–2', 1], ['≥ 3 ou doença aterosclerótica conhecida', 2]], 'HAS, dislipidemia, DM, obesidade (IMC > 30), tabagismo (atual ou &lt; 3 meses), história familiar'),
      op('t', 'Troponina', [['≤ limite normal', 0], ['1–3× o limite', 1], ['> 3× o limite', 2]]),
    ],
    interp: t => t <= 3 ? { t: 'Baixo risco (MACE 0,9–1,7% em 6 semanas): com troponinas seriadas negativas, considerar alta', cls: '' }
      : t <= 6 ? { t: 'Risco moderado (MACE 12–17%): observação, troponina seriada, estratificação não invasiva', cls: 'atenc' }
      : { t: 'Alto risco (MACE 50–65%): conduta invasiva precoce', cls: 'grave' },
    fonte: 'Six AJ et al. Neth Heart J 2008; Backus BE et al. Int J Cardiol 2013',
  }),
  S('wells-tep', 'Wells para TEP', {
    siglas: ['WELLS'], sinonimos: ['wells tep', 'probabilidade de tep', 'embolia pulmonar'],
    itens: [
      sim('tvp', 'Sinais clínicos de TVP', 3), sim('dx', 'TEP é o diagnóstico mais provável', 3),
      sim('fc', 'FC > 100 bpm', 1.5), sim('imob', 'Imobilização ≥ 3 dias ou cirurgia nas últimas 4 semanas', 1.5),
      sim('prev', 'TVP ou TEP prévios', 1.5), sim('hemo', 'Hemoptise', 1), sim('ca', 'Câncer ativo (tratamento em 6 meses ou paliativo)', 1),
    ],
    interp: t => t > 4 ? { t: `TEP provável (> 4): angio-TC. Três níveis: ${t > 6 ? 'alta' : 'moderada'} probabilidade`, cls: 'grave' }
      : { t: `TEP improvável (≤ 4): D-dímero (ajustado à idade); se baixo risco, aplicar PERC. Três níveis: ${t < 2 ? 'baixa' : 'moderada'}`, cls: '' },
    fonte: 'Wells PS et al. Thromb Haemost 2000',
  }),
  S('perc', 'PERC (excluir TEP)', {
    siglas: ['PERC'], sinonimos: ['regra perc', 'excluir tep'],
    itens: [
      sim('id', 'Idade ≥ 50 anos'), sim('fc', 'FC ≥ 100 bpm'), sim('sat', 'SatO₂ &lt; 95% em ar ambiente'),
      sim('edema', 'Edema unilateral de membro inferior'), sim('hemo', 'Hemoptise'), sim('cir', 'Cirurgia ou trauma nas últimas 4 semanas'),
      sim('prev', 'TVP ou TEP prévios'), sim('horm', 'Uso de estrogênio (contraceptivo, reposição)'),
    ],
    interp: t => t === 0 ? { t: 'PERC negativo: com probabilidade clínica baixa (&lt; 15%), TEP excluído sem exames', cls: '' }
      : { t: `${t} critério(s) presente(s): PERC não exclui; seguir com D-dímero/angio-TC`, cls: 'atenc' },
    fonte: 'Kline JA et al. J Thromb Haemost 2004',
  }),
  S('wells-tvp', 'Wells para TVP', {
    siglas: ['WELLS TVP'], sinonimos: ['trombose venosa profunda', 'wells tvp'],
    itens: [
      sim('ca', 'Câncer ativo'), sim('par', 'Paralisia, paresia ou imobilização gessada recente do membro inferior'),
      sim('leito', 'Acamado ≥ 3 dias ou cirurgia maior nas últimas 12 semanas'), sim('dor', 'Dor localizada no trajeto do sistema venoso profundo'),
      sim('perna', 'Edema de toda a perna'), sim('pant', 'Panturrilha > 3 cm maior que a contralateral'),
      sim('cacifo', 'Edema depressível só na perna sintomática'), sim('colat', 'Veias colaterais superficiais (não varicosas)'),
      sim('prev', 'TVP prévia documentada'), sim('alt', 'Diagnóstico alternativo tão ou mais provável', -2),
    ],
    interp: t => t >= 2 ? { t: 'TVP provável (≥ 2): doppler venoso', cls: 'atenc' } : { t: 'TVP improvável (&lt; 2): D-dímero; se negativo, exclui', cls: '' },
    fonte: 'Wells PS et al. N Engl J Med 2003',
  }),
  S('cha2ds2va', 'CHA₂DS₂-VA (FA)', {
    siglas: ['CHA2DS2-VA', 'CHADS'], sinonimos: ['anticoagulacao fa', 'risco de avc na fa', 'cha2ds2vasc'],
    itens: [
      sim('c', 'Insuficiência cardíaca (ou FE reduzida)'), sim('h', 'Hipertensão'),
      op('a', 'Idade', [['&lt; 65 anos', 0], ['65–74 anos', 1], ['≥ 75 anos', 2]]),
      sim('d', 'Diabetes'), sim('s', 'AVC, AIT ou tromboembolismo prévio', 2), sim('v', 'Doença vascular (IAM, doença arterial periférica, placa aórtica)'),
    ],
    interp: t => t >= 2 ? { t: 'Anticoagulação recomendada (preferir DOAC)', cls: 'grave' } : t === 1 ? { t: 'Considerar anticoagulação (individualizar)', cls: 'atenc' } : { t: 'Anticoagulação não indicada', cls: '' },
    fonte: 'Van Gelder IC et al. 2024 ESC AF Guidelines',
  }),
  S('hasbled', 'HAS-BLED (sangramento)', {
    siglas: ['HAS-BLED'], sinonimos: ['risco de sangramento', 'hasbled'],
    itens: [
      sim('h', 'Hipertensão não controlada (PAS > 160)'), sim('r', 'Função renal alterada (diálise, transplante, Cr ≥ 2,26)'),
      sim('l', 'Função hepática alterada (cirrose ou bilirrubina > 2× e TGO/TGP > 3×)'), sim('s', 'AVC prévio'),
      sim('b', 'Sangramento maior prévio ou predisposição (anemia)'), sim('inr', 'INR lábil (TTR &lt; 60%)'),
      sim('e', 'Idade > 65 anos'), sim('dr', 'Antiplaquetário ou AINE'), sim('al', 'Álcool ≥ 8 doses/semana'),
    ],
    interp: t => t >= 3 ? { t: 'Alto risco de sangramento: corrigir fatores modificáveis e acompanhar de perto (não contraindica a anticoagulação)', cls: 'atenc' } : { t: 'Risco de sangramento baixo a moderado', cls: '' },
    fonte: 'Pisters R et al. Chest 2010',
  }),
  S('nihss', 'NIHSS (AVC)', {
    siglas: ['NIHSS'], sinonimos: ['escala do avc', 'nih stroke scale', 'avc gravidade'],
    itens: [
      op('1a', '1a. Nível de consciência', [['Alerta', 0], ['Sonolento (desperta com estímulo leve)', 1], ['Torporoso (estímulo repetido/doloroso)', 2], ['Coma / só reflexos', 3]]),
      op('1b', '1b. Perguntas (mês e idade)', [['Ambas corretas', 0], ['Uma correta', 1], ['Nenhuma', 2]]),
      op('1c', '1c. Comandos (abrir/fechar olhos, apertar a mão)', [['Ambos', 0], ['Um', 1], ['Nenhum', 2]]),
      op('2', '2. Olhar conjugado', [['Normal', 0], ['Paralisia parcial', 1], ['Desvio forçado', 2]]),
      op('3', '3. Campos visuais', [['Sem perda', 0], ['Hemianopsia parcial', 1], ['Hemianopsia completa', 2], ['Bilateral / cegueira', 3]]),
      op('4', '4. Paralisia facial', [['Normal', 0], ['Leve (sulco apagado)', 1], ['Parcial (face inferior)', 2], ['Completa', 3]]),
      op('5a', '5a. Motor braço esquerdo', [['Sem queda (10 s)', 0], ['Queda sem tocar a cama', 1], ['Algum esforço contra a gravidade', 2], ['Sem esforço contra a gravidade', 3], ['Sem movimento', 4]]),
      op('5b', '5b. Motor braço direito', [['Sem queda (10 s)', 0], ['Queda sem tocar a cama', 1], ['Algum esforço contra a gravidade', 2], ['Sem esforço contra a gravidade', 3], ['Sem movimento', 4]]),
      op('6a', '6a. Motor perna esquerda', [['Sem queda (5 s)', 0], ['Queda sem tocar a cama', 1], ['Algum esforço contra a gravidade', 2], ['Sem esforço contra a gravidade', 3], ['Sem movimento', 4]]),
      op('6b', '6b. Motor perna direita', [['Sem queda (5 s)', 0], ['Queda sem tocar a cama', 1], ['Algum esforço contra a gravidade', 2], ['Sem esforço contra a gravidade', 3], ['Sem movimento', 4]]),
      op('7', '7. Ataxia de membros', [['Ausente', 0], ['Em um membro', 1], ['Em dois membros', 2]]),
      op('8', '8. Sensibilidade', [['Normal', 0], ['Perda leve a moderada', 1], ['Perda grave ou total', 2]]),
      op('9', '9. Linguagem', [['Normal', 0], ['Afasia leve a moderada', 1], ['Afasia grave', 2], ['Mutismo / afasia global', 3]]),
      op('10', '10. Disartria', [['Normal', 0], ['Leve a moderada', 1], ['Grave / ininteligível', 2]]),
      op('11', '11. Extinção ou negligência', [['Ausente', 0], ['Em uma modalidade', 1], ['Grave ou em mais de uma', 2]]),
    ],
    interp: t => t === 0 ? { t: 'Sem déficit mensurável', cls: '' } : t <= 4 ? { t: 'AVC menor (1–4)', cls: 'atenc' } : t <= 15 ? { t: 'AVC moderado (5–15)', cls: 'grave' } : t <= 20 ? { t: 'AVC moderado a grave (16–20)', cls: 'grave' } : { t: 'AVC grave (21–42)', cls: 'grave' },
    fonte: 'Brott T et al. Stroke 1989 (NIH Stroke Scale)',
  }),
  S('qsofa', 'qSOFA', {
    siglas: ['qSOFA'], sinonimos: ['sepse a beira leito', 'quick sofa'],
    itens: [sim('fr', 'FR ≥ 22 irpm'), sim('mental', 'Alteração do estado mental (Glasgow &lt; 15)'), sim('pas', 'PAS ≤ 100 mmHg')],
    interp: t => t >= 2 ? { t: 'qSOFA ≥ 2: maior risco de mau desfecho na suspeita de infecção. Não usar isolado para triagem', cls: 'grave' } : { t: 'qSOFA &lt; 2: não exclui sepse (baixa sensibilidade)', cls: '' },
    fonte: 'Seymour CW et al. JAMA 2016; Surviving Sepsis 2021',
  }),
  S('news2', 'NEWS2 (deterioração clínica)', {
    siglas: ['NEWS', 'NEWS2'], sinonimos: ['escore de alerta precoce', 'deterioracao clinica', 'early warning'],
    itens: [
      op('fr', 'Frequência respiratória', [['≤ 8', 3], ['9–11', 1], ['12–20', 0], ['21–24', 2], ['≥ 25', 3]]),
      op('sat', 'SatO₂ (escala 1)', [['≤ 91%', 3], ['92–93%', 2], ['94–95%', 1], ['≥ 96%', 0]], 'Use a escala 2 (alvo 88–92%) para retentores de CO₂: não implementada aqui'),
      op('o2', 'O₂ suplementar', [['Não (ar ambiente)', 0], ['Sim', 2]]),
      op('pas', 'PAS', [['≤ 90', 3], ['91–100', 2], ['101–110', 1], ['111–219', 0], ['≥ 220', 3]]),
      op('fc', 'Frequência cardíaca', [['≤ 40', 3], ['41–50', 1], ['51–90', 0], ['91–110', 1], ['111–130', 2], ['≥ 131', 3]]),
      op('cons', 'Consciência', [['Alerta', 0], ['Confusão nova, ou responde à voz/dor, ou não responde', 3]]),
      op('temp', 'Temperatura', [['≤ 35,0', 3], ['35,1–36,0', 1], ['36,1–38,0', 0], ['38,1–39,0', 1], ['≥ 39,1', 2]]),
    ],
    interp: (t, v) => t >= 7 ? { t: 'Alto risco (≥ 7): avaliação de emergência, considerar UTI', cls: 'grave' } : t >= 5 ? { t: 'Risco médio (5–6): avaliação médica urgente', cls: 'grave' } : Object.values(v).includes(3) ? { t: 'Baixo-médio: um parâmetro com 3 pontos exige avaliação médica urgente', cls: 'atenc' } : { t: 'Baixo risco (0–4)', cls: '' },
    fonte: 'Royal College of Physicians. NEWS2, 2017',
  }),
  S('gbs', 'Glasgow-Blatchford (HDA)', {
    siglas: ['GBS', 'BLATCHFORD'], sinonimos: ['glasgow blatchford', 'hda risco', 'escore de blatchford'],
    itens: [
      op('ureia', 'Ureia (mg/dL)', [['&lt; 39', 0], ['39–47', 2], ['48–59', 3], ['60–149', 4], ['≥ 150', 6]]),
      op('hb', 'Hemoglobina (g/dL)', [['≥ 13 (H) / ≥ 12 (M)', 0], ['12–12,9 (H) / 10–11,9 (M)', 1], ['10–11,9 (H)', 3], ['&lt; 10', 6]]),
      op('pas', 'PAS', [['≥ 110', 0], ['100–109', 1], ['90–99', 2], ['&lt; 90', 3]]),
      sim('fc', 'FC ≥ 100'), sim('mel', 'Melena'), sim('sinc', 'Síncope', 2), sim('hep', 'Hepatopatia', 2), sim('ic', 'Insuficiência cardíaca', 2),
    ],
    interp: t => t <= 1 ? { t: 'Muito baixo risco (0–1): considerar alta com endoscopia ambulatorial', cls: '' } : t <= 7 ? { t: 'Risco intermediário: internar e endoscopia em até 24 h', cls: 'atenc' } : { t: 'Alto risco: maior chance de intervenção (transfusão, endoscopia terapêutica, cirurgia)', cls: 'grave' },
    fonte: 'Blatchford O et al. Lancet 2000; ESGE 2021',
  }),
  S('bisap', 'BISAP (pancreatite)', {
    siglas: ['BISAP'], sinonimos: ['pancreatite gravidade'],
    itens: [sim('bun', 'Ureia > 53 mg/dL (BUN > 25)'), sim('mental', 'Alteração do estado mental'), sim('sirs', 'SIRS (≥ 2 critérios)'), sim('idade', 'Idade > 60 anos'), sim('derrame', 'Derrame pleural')],
    interp: t => t >= 3 ? { t: 'BISAP ≥ 3: maior risco de mortalidade e de pancreatite grave', cls: 'grave' } : { t: 'BISAP &lt; 3: menor risco', cls: '' },
    fonte: 'Wu BU et al. Gut 2008',
  }),
  S('mascc', 'MASCC (neutropenia febril)', {
    siglas: ['MASCC'], sinonimos: ['neutropenia febril risco'],
    itens: [
      op('carga', 'Sintomas (carga da doença)', [['Nenhum ou leves', 5], ['Moderados', 3], ['Graves', 0]]),
      sim('pa', 'Sem hipotensão (PAS > 90)', 5), sim('dpoc', 'Sem DPOC', 4), sim('fungo', 'Tumor sólido, ou hematológico sem infecção fúngica prévia', 4),
      sim('desid', 'Sem desidratação com necessidade de hidratação IV', 3), sim('amb', 'Ambulatorial no início da febre', 3), sim('idade', 'Idade &lt; 60 anos', 2),
    ],
    interp: t => t >= 21 ? { t: 'Baixo risco (≥ 21): candidato a tratamento VO/ambulatorial selecionado', cls: '' } : { t: 'Alto risco (&lt; 21): internar e ATB IV', cls: 'grave' },
    fonte: 'Klastersky J et al. J Clin Oncol 2000',
  }),
  S('curb65', 'CURB-65 (pneumonia)', {
    siglas: ['CURB-65', 'CURB'], sinonimos: ['pneumonia gravidade', 'pac escore'],
    itens: [sim('c', 'Confusão mental'), sim('u', 'Ureia > 43 mg/dL'), sim('r', 'FR ≥ 30'), sim('b', 'PAS &lt; 90 ou PAD ≤ 60'), sim('a', 'Idade ≥ 65')],
    interp: t => t <= 1 ? { t: 'Baixo risco: ambulatorial', cls: '' } : t === 2 ? { t: 'Intermediário: considerar internação', cls: 'atenc' } : { t: 'Alto risco: internar; 4–5 avaliar UTI', cls: 'grave' },
    fonte: 'Lim WS et al. Thorax 2003',
  }),
  S('alvarado', 'Alvarado (apendicite)', {
    siglas: ['ALVARADO', 'MANTRELS'], sinonimos: ['apendicite', 'dor em fossa iliaca direita'],
    itens: [
      sim('mig', 'Migração da dor para a FID'), sim('anor', 'Anorexia'), sim('nv', 'Náuseas ou vômitos'),
      sim('dor', 'Dor à palpação da FID', 2), sim('desc', 'Descompressão brusca dolorosa'), sim('febre', 'Temperatura ≥ 37,3 °C'),
      sim('leuco', 'Leucocitose > 10.000', 2), sim('desvio', 'Desvio à esquerda (neutrófilos > 75%)'),
    ],
    interp: t => t <= 4 ? { t: 'Baixa probabilidade (1–4)', cls: '' } : t <= 6 ? { t: 'Intermediária (5–6): imagem (US/TC) e reavaliação', cls: 'atenc' } : { t: 'Alta probabilidade (7–10): avaliação cirúrgica', cls: 'grave' },
    fonte: 'Alvarado A. Ann Emerg Med 1986',
  }),
  S('abcd2', 'ABCD² (AIT)', {
    siglas: ['ABCD2'], sinonimos: ['ait', 'ataque isquemico transitorio'],
    itens: [
      sim('a', 'Idade ≥ 60 anos'), sim('b', 'PA ≥ 140/90 na avaliação'),
      op('c', 'Clínica', [['Outros sintomas', 0], ['Alteração da fala sem fraqueza', 1], ['Fraqueza unilateral', 2]]),
      op('d', 'Duração', [['&lt; 10 min', 0], ['10–59 min', 1], ['≥ 60 min', 2]]), sim('dm', 'Diabetes'),
    ],
    interp: t => t <= 3 ? { t: 'Baixo risco (risco de AVC em 2 dias ~1%). Ainda assim, investigar rapidamente', cls: '' } : t <= 5 ? { t: 'Risco moderado (~4% em 2 dias)', cls: 'atenc' } : { t: 'Alto risco (~8% em 2 dias)', cls: 'grave' },
    fonte: 'Johnston SC et al. Lancet 2007',
  }),
  S('child', 'Child-Pugh (cirrose)', {
    siglas: ['CHILD', 'CHILD-PUGH'], sinonimos: ['cirrose gravidade', 'child pugh'],
    itens: [
      op('bili', 'Bilirrubina total (mg/dL)', [['&lt; 2', 1], ['2–3', 2], ['> 3', 3]]),
      op('alb', 'Albumina (g/dL)', [['> 3,5', 1], ['2,8–3,5', 2], ['&lt; 2,8', 3]]),
      op('inr', 'INR', [['&lt; 1,7', 1], ['1,7–2,3', 2], ['> 2,3', 3]]),
      op('asc', 'Ascite', [['Ausente', 1], ['Leve', 2], ['Moderada a grave', 3]]),
      op('enc', 'Encefalopatia', [['Ausente', 1], ['Grau I–II', 2], ['Grau III–IV', 3]]),
    ],
    interp: t => t <= 6 ? { t: 'Classe A (5–6)', cls: '' } : t <= 9 ? { t: 'Classe B (7–9)', cls: 'atenc' } : { t: 'Classe C (10–15)', cls: 'grave' },
    fonte: 'Pugh RN et al. Br J Surg 1973',
  }),
  S('meld', 'MELD-Na', {
    siglas: ['MELD', 'MELD-NA'], sinonimos: ['transplante hepatico', 'cirrose prognostico'],
    itens: [nm('cr', 'Creatinina', 'mg/dL'), nm('bili', 'Bilirrubina total', 'mg/dL'), nm('inr', 'INR', ''), nm('na', 'Sódio', 'mEq/L'), sim('hd', 'Diálise ≥ 2× na última semana', 0)],
    total(v) {
      if ([v.cr, v.bili, v.inr, v.na].some(x => x == null)) return null;
      const cr = v.hdOn ? 4 : Math.min(Math.max(v.cr, 1), 4), bi = Math.max(v.bili, 1), inr = Math.max(v.inr, 1);
      let meld = Math.round((0.957 * Math.log(cr) + 0.378 * Math.log(bi) + 1.12 * Math.log(inr) + 0.643) * 10);
      const na = Math.min(Math.max(v.na, 125), 137);
      if (meld > 11) meld = Math.round(meld + 1.32 * (137 - na) - 0.033 * meld * (137 - na));
      return Math.min(Math.max(meld, 6), 40);
    },
    interp: t => t >= 15 ? { t: 'MELD-Na ≥ 15: encaminhar para avaliação de transplante', cls: 'grave' } : { t: 'MELD-Na &lt; 15', cls: '' },
    fonte: 'Kim WR et al. N Engl J Med 2008 (MELD-Na, UNOS 2016)',
  }),
  S('ciwa', 'CIWA-Ar (abstinência alcoólica)', {
    siglas: ['CIWA', 'CIWA-AR'], sinonimos: ['abstinencia alcoolica', 'escala de abstinencia'],
    itens: [
      op('nv', 'Náuseas/vômitos', [['0 Nenhum', 0], ['1 Náusea leve', 1], ['4 Náusea intermitente com ânsia', 4], ['7 Náusea constante, vômitos', 7]]),
      op('tremor', 'Tremor', [['0 Nenhum', 0], ['1 Só sentido nos dedos', 1], ['4 Moderado, braços estendidos', 4], ['7 Grave, mesmo em repouso', 7]]),
      op('sud', 'Sudorese', [['0 Nenhuma', 0], ['1 Palmas úmidas', 1], ['4 Gotas na fronte', 4], ['7 Encharcado', 7]]),
      op('ans', 'Ansiedade', [['0 Calmo', 0], ['1 Levemente ansioso', 1], ['4 Moderadamente ansioso', 4], ['7 Pânico', 7]]),
      op('agit', 'Agitação', [['0 Normal', 0], ['1 Um pouco mais ativo', 1], ['4 Inquieto', 4], ['7 Anda de um lado a outro', 7]]),
      op('tat', 'Distúrbios táteis', [['0 Nenhum', 0], ['1–3 Leves', 2], ['4–5 Alucinações moderadas', 4], ['6–7 Graves/contínuas', 7]]),
      op('aud', 'Distúrbios auditivos', [['0 Nenhum', 0], ['1–3 Leves', 2], ['4–5 Alucinações moderadas', 4], ['6–7 Graves/contínuas', 7]]),
      op('vis', 'Distúrbios visuais', [['0 Nenhum', 0], ['1–3 Leves', 2], ['4–5 Alucinações moderadas', 4], ['6–7 Graves/contínuas', 7]]),
      op('cef', 'Cefaleia', [['0 Nenhuma', 0], ['1–3 Leve a moderada', 2], ['4–5 Forte', 4], ['6–7 Muito forte', 7]]),
      op('ori', 'Orientação', [['0 Orientado', 0], ['1 Incerto da data', 1], ['2 Desorientado na data (≤ 2 dias)', 2], ['3 Desorientado na data (> 2 dias)', 3], ['4 Desorientado no lugar/pessoa', 4]]),
    ],
    interp: t => t < 10 ? { t: 'Leve (&lt; 10): sintomáticos; geralmente sem benzodiazepínico', cls: '' } : t <= 15 ? { t: 'Moderada (10–15): benzodiazepínico guiado por sintomas', cls: 'atenc' } : { t: 'Grave (> 15): benzodiazepínico, monitorização, risco de delirium tremens', cls: 'grave' },
    fonte: 'Sullivan JT et al. Br J Addict 1989 · valores intermediários aproximados nos itens com faixas',
  }),
  S('ct-head', 'Regra canadense de TC no TCE leve', {
    siglas: ['CCHR', 'TCE'], sinonimos: ['tce leve', 'traumatismo craniano', 'canadian ct head', 'tc de cranio no trauma'],
    itens: [
      sim('g15', 'Glasgow &lt; 15 duas horas após o trauma'), sim('frat', 'Suspeita de fratura aberta ou com afundamento'),
      sim('base', 'Sinais de fratura de base (hemotímpano, olhos de guaxinim, Battle, otoliquorreia/rinoliquorreia)'),
      sim('vom', 'Vômitos ≥ 2 episódios'), sim('idade', 'Idade ≥ 65 anos'),
      sim('amn', 'Amnésia retrógrada ≥ 30 min'), sim('mec', 'Mecanismo perigoso (atropelamento, ejeção, queda > 1 m ou 5 degraus)'),
    ],
    interp: t => t > 0 ? { t: 'Indicada TC de crânio', cls: 'grave' } : { t: 'Sem critérios: TC não necessária (se aplicável: Glasgow 13–15 com perda de consciência, amnésia ou desorientação; exclui anticoagulados, convulsão, &lt; 16 anos)', cls: '' },
    fonte: 'Stiell IG et al. Lancet 2001',
  }),
];

// diagnóstico -> scores relacionados
export const SCORES_DO_DIAG = {
  sca: ['score-heart'], tep: ['score-wells-tep', 'score-perc', 'score-wells-tvp'], fa: ['score-cha2ds2va', 'score-hasbled'],
  avci: ['score-nihss', 'score-abcd2'], sepse: ['score-qsofa', 'score-news2'], hda: ['score-gbs'], pancreatite: ['score-bisap'],
  neutropenia: ['score-mascc'], pac: ['score-curb65'], abstinencia: ['score-ciwa'], 'ence-hep': ['score-child', 'score-meld'],
  hdb: ['score-gbs'], rnc: ['score-ct-head'], choque: ['score-news2'],
};

// ---------- Tela genérica ----------
function renderScore(sc, el) {
  const v = {};
  el.innerHTML = `<h1>${esc(sc.nome)}</h1>
    <div class="score-res" id="sc-res"></div>
    <section class="sec score-itens">${sc.itens.map(it => {
      if (it.tipo === 'sim') return `<label class="sc-sim"><input type="checkbox" data-i="${it.id}"><span>${it.r}</span>${it.pts ? `<b>${it.pts > 0 ? '+' : ''}${fmt(it.pts, 1)}</b>` : ''}</label>${it.ajuda ? `<div class="sc-ajuda">${it.ajuda}</div>` : ''}`;
      if (it.tipo === 'num') return `<label class="sc-num"><span>${it.r}</span><input data-i="${it.id}" inputmode="decimal" placeholder="${esc(it.unid)}"></label>`;
      return `<div class="sc-op"><div class="sc-op-t">${it.r}</div>${it.ajuda ? `<div class="sc-ajuda">${it.ajuda}</div>` : ''}
        <div class="sc-bts">${it.op.map(([r, pts], k) => `<button data-i="${it.id}" data-k="${k}"><span>${r}</span><b>${pts}</b></button>`).join('')}</div></div>`;
    }).join('')}</section>
    <button class="btn-sec2" id="sc-limpar">Limpar</button>
    <p class="aviso">${esc(sc.fonte || '')}</p>`;

  const atualizar = () => {
    let t;
    if (sc.total) t = sc.total(v);
    else {
      const faltam = sc.itens.filter(i => i.tipo === 'op' && v[i.id] === undefined).length;
      t = soma(Object.fromEntries(Object.entries(v).filter(([k]) => !k.endsWith('On'))));
      if (faltam) { el.querySelector('#sc-res').innerHTML = `<div class="sc-total"><span>Parcial</span><b>${fmt(t, 1)}</b></div><div class="sc-int">Responda os ${faltam} item(ns) de opções que faltam.</div>`; return; }
    }
    if (t == null) { el.querySelector('#sc-res').innerHTML = '<div class="sc-int">Responda os itens para calcular.</div>'; return; }
    const r = sc.interp(t, v);
    el.querySelector('#sc-res').innerHTML = `<div class="sc-total ${r.cls}"><span>Total</span><b>${fmt(t, 1)}</b></div><div class="sc-int ${r.cls}">${r.t}</div>`;
  };

  el.querySelectorAll('input[type=checkbox][data-i]').forEach(i => i.addEventListener('change', () => {
    const it = sc.itens.find(x => x.id === i.dataset.i);
    if (i.checked) { v[it.id] = it.pts; v[it.id + 'On'] = true; } else { delete v[it.id]; delete v[it.id + 'On']; }
    atualizar();
  }));
  el.querySelectorAll('.sc-num input').forEach(i => i.addEventListener('input', () => { v[i.dataset.i] = num(i.value); atualizar(); }));
  el.querySelectorAll('.sc-bts button').forEach(b => b.addEventListener('click', () => {
    const it = sc.itens.find(x => x.id === b.dataset.i);
    v[it.id] = it.op[+b.dataset.k][1];
    b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    atualizar();
  }));
  el.querySelector('#sc-limpar').addEventListener('click', () => renderScore(sc, el));
  atualizar();
}

SCORES.forEach(sc => { sc.esp = sc.esp || ESP_ANTIGOS[sc.id] || 'geral'; });
SCORES.push(...SCORES_2, ...SCORES_3);
[DIAG_2, DIAG_3].forEach(D => Object.entries(D).forEach(([d, l]) => { SCORES_DO_DIAG[d] = [...new Set([...(SCORES_DO_DIAG[d] || []), ...l])]; }));

SCORES.forEach(sc => {
  sc.descricao = sc.descricao || 'Score clínico';
  sc.render = el => renderScore(sc, el);
});
