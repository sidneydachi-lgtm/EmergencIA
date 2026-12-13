// EmergêncIA — Fase 5: temas novos (conduta + prescrição hospitalar)
import { B, SV_PADRAO, mlhKgH, doseKg, peso, fmt, clcr } from './presc-blocos.js';
import { kg } from './helpers.js';

const USP = 'Medicina de Emergência: abordagem prática, HC-FMUSP, 18ª ed. (Drive)';

const leptospirose = {
  id: 'leptospirose', nome: 'Leptospirose', sistema: 'infecto', gravidade: 'amarelo',
  siglas: [], sinonimos: ['doenca de weil', 'enchente', 'urina de rato', 'febre e mialgia em panturrilhas'],
  resumo: 'Febre, mialgia (panturrilhas), sufusão conjuntival e exposição a enchente/esgoto/roedores. A forma grave (Weil) tem icterícia rubínica, LRA com hipocalemia e hemorragia pulmonar.',
  secoes: [
    { titulo: 'Sinais de alerta (internar)', destaque: true, itens: [
      'Dispneia, tosse, hemoptise ou infiltrado pulmonar (hemorragia pulmonar: alta mortalidade)',
      'Oligúria, creatinina elevada, hipotensão, icterícia, sangramentos, alteração da consciência, vômitos persistentes, plaquetas &lt; 70 mil',
    ] },
    { titulo: 'Diagnóstico', itens: [
      'Fase precoce (1ª semana): PCR; após 7 dias: sorologia (ELISA IgM, microaglutinação)',
      'Laboratório: plaquetopenia, CPK elevada, hiperbilirrubinemia com transaminases pouco elevadas, LRA não oligúrica com hipocalemia',
    ] },
  ],
  prescricao: [
    () => '<b>Forma leve (ambulatorial):</b> Doxiciclina 100 mg VO de 12/12 h por 5–7 dias <i>ou</i> Amoxicilina 500 mg VO de 8/8 h por 5–7 dias (gestantes e &lt; 9 anos)',
    () => '<b>Forma grave:</b> Penicilina G cristalina 1,5 milhão UI EV de 6/6 h <i>ou</i> Ceftriaxona 1–2 g EV 1x/dia, por no mínimo 7 dias',
    () => 'Não esperar a confirmação para iniciar o antibiótico; não usar AINE nem AAS',
    () => 'Notificação compulsória',
  ],
  presc: p => [
    B.dieta('oral livre, conforme aceitação'),
    B.acesso(),
    '<b>Hidratação:</b> SF 0,9% 500 mL EV se desidratação, repetir 2–3 vezes conforme resposta. Cautela se oligúria ou acometimento pulmonar',
    '<b>Penicilina G cristalina</b> 1,5 milhão UI EV de 6/6 h <i>ou</i> <b>Ceftriaxona</b> 1–2 g EV 1x/dia, por no mínimo 7 dias. Alergia: Azitromicina 500 mg EV 1x/dia',
    '<b>Repor potássio</b> (hipocalemia frequente) conforme exames',
    '<b>Paracetamol</b> 750 mg VO de 6/6 h, se dor ou febre (evitar AINE e AAS)',
    B.nausea(),
    B.tev(p, { obs: 'Atenção à plaquetopenia' }),
    B.balanco('Diurese horária se oligúria'),
    B.sv('4/4 h', 'dispneia, hemoptise, SatO₂ &lt; 92%, oligúria, PAS &lt; 90 mmHg, sangramento ou rebaixamento'),
    B.exames('hemograma, ureia, creatinina, Na, K, CPK, bilirrubinas, TGO/TGP, coagulograma, gasometria, RX de tórax; sorologia/PCR para leptospira'),
    '<b>Diálise precoce</b> se LRA oligúrica, hipercalemia ou hipervolemia; UTI se hemorragia pulmonar',
    '<b>Notificação compulsória</b>',
  ],
  fontes: ['Ministério da Saúde. Leptospirose: diagnóstico e manejo clínico, 2014 (Guia de Vigilância em Saúde)', USP],
};

const gastroenterite = {
  id: 'gastroenterite', nome: 'Gastroenterite aguda', sistema: 'gastro', gravidade: 'amarelo',
  siglas: ['GECA', 'DDA'], sinonimos: ['diarreia aguda', 'vomito e diarreia', 'gastroenterocolite', 'desidratacao', 'virose', 'intoxicacao alimentar'],
  resumo: 'A maioria é viral e autolimitada: o foco é a hidratação. Antibiótico só na diarreia com sangue e febre alta, sepse, imunossupressão ou cólera/viajante.',
  secoes: [
    { titulo: 'Sinais de gravidade', destaque: true, itens: [
      'Desidratação grave, hipotensão, oligúria, alteração da consciência, sangue nas fezes com febre alta, dor abdominal intensa, idoso/imunossuprimido, > 7 dias de duração',
      'Diferenciais: apendicite, diverticulite, isquemia mesentérica, CAD, colite por C. difficile (ATB recente)',
    ] },
  ],
  prescricao: [
    () => 'Hidratação oral com SRO ou EV se intolerância oral/desidratação moderada a grave',
    () => 'Ondansetrona 4–8 mg para vômitos; Racecadotrila 100 mg VO de 8/8 h opcional',
    () => 'Evitar loperamida se diarreia com sangue ou febre',
    () => '<b>Antibiótico</b> (disenteria com febre, sepse, imunossuprimido): Azitromicina 500 mg VO 1x/dia por 3 dias <i>ou</i> Ciprofloxacino 500 mg VO de 12/12 h por 3 dias',
  ],
  presc: p => [
    B.dietaZero('até controle dos vômitos (2–4 h); depois, dieta líquida, progredindo para leve e fracionada'),
    B.acesso(),
    `<b>SF 0,9%</b> 20 mL/kg (${doseKg(p, 20, 'mL')}) EV em 1–2 h se desidratação; depois, SF 0,9% 500 mL + SG 5% 500 mL EV de 8/8 h + KCl conforme potássio, até aceitação oral`,
    '<b>Sais de reidratação oral</b>: 200–400 mL após cada evacuação líquida, assim que tolerar',
    '<b>Ondansetrona</b> 8 mg EV de 8/8 h; se refratário, Bromoprida 10 mg EV de 8/8 h',
    '<b>Escopolamina</b> 20 mg EV de 8/8 h, se cólica abdominal',
    B.dor(p),
    '<b>Antibiótico</b> só se disenteria com febre, sepse ou imunossupressão: Ciprofloxacino 400 mg EV de 12/12 h (ou 500 mg VO) <i>ou</i> Azitromicina 500 mg VO 1x/dia, por 3 dias',
    B.tev(p),
    B.hgt(),
    B.balanco('Contagem e aspecto das evacuações'),
    B.sv('6/6 h', SV_PADRAO),
    B.exames('hemograma, ureia, creatinina, eletrólitos (Na, K, Mg), PCR; coprocultura se disenteria, surto, imunossupressão ou diarreia > 7 dias; pesquisa de C. difficile se ATB recente'),
    B.cuidados('precaução de contato, higiene das mãos, prevenção de quedas'),
  ],
  fontes: ['Riddle MS et al. ACG Clinical Guideline: acute diarrheal infections in adults, 2016', 'Ministério da Saúde: Manejo do paciente com diarreia', USP],
};

const obstrucao = {
  id: 'obstrucao-intestinal', nome: 'Obstrução intestinal', sistema: 'gastro', gravidade: 'vermelho',
  siglas: ['SOI'], sinonimos: ['suboclusao', 'abdome agudo obstrutivo', 'brida', 'volvo', 'parada de eliminacao de gases'],
  resumo: 'Dor em cólica, distensão, vômitos e parada de gases/fezes. Descompressão (SNG), hidratação, correção de eletrólitos e avaliação cirúrgica; TC define causa e sinais de sofrimento.',
  secoes: [
    { titulo: 'Sinais de sofrimento de alça (cirurgia de urgência)', destaque: true, itens: [
      'Dor contínua e desproporcional, peritonite, febre, taquicardia, hipotensão, leucocitose, lactato elevado, acidose',
      'TC: alça fechada, pneumatose, gás portal, ausência de realce de parede, líquido livre',
    ] },
    { titulo: 'Causas', itens: ['Delgado: bridas (cirurgia prévia), hérnias, tumores', 'Cólon: neoplasia, volvo de sigmoide, diverticulite'] },
  ],
  prescricao: [
    () => 'Dieta zero, SNG aberta, hidratação EV e correção de K e Mg',
    () => 'TC de abdome com contraste; avaliação da cirurgia geral',
    () => 'Obstrução por bridas sem sofrimento: tratamento conservador por 48–72 h (contraste hidrossolúvel tem valor diagnóstico e terapêutico)',
  ],
  presc: p => [
    B.dietaZero('(inclusive medicações VO)'),
    B.acesso('Dois acessos venosos periféricos'),
    '<b>Sonda nasogástrica</b> aberta em frasco; anotar o débito de 6/6 h',
    `<b>SF 0,9%</b> ou Ringer lactato 20 mL/kg (${doseKg(p, 20, 'mL')}) EV em 1–2 h se desidratação; manutenção de 30 mL/kg/dia + reposição do débito da SNG (volume a volume)`,
    '<b>KCl 19,1%</b> conforme o potássio (20–40 mEq por litro de soro); repor Mg',
    B.dor(p),
    '<b>Morfina</b> 2–4 mg EV de 4/4 h, se dor intensa',
    '<b>Ondansetrona</b> 8 mg EV de 8/8 h, se náuseas. Evitar procinéticos (metoclopramida, bromoprida)',
    B.ibp(),
    B.tev(p, { obs: 'Suspender 12 h antes de cirurgia, conforme a equipe' }),
    B.hgt(),
    '<b>Sondagem vesical</b> para controle de diurese, se desidratação importante',
    B.sv('4/4 h', SV_PADRAO + ', dor contínua, distensão progressiva ou sinais de peritonite'),
    B.exames('hemograma, lactato, eletrólitos (Na, K, Mg), ureia, creatinina, gasometria, amilase; TC de abdome com contraste'),
    '<b>Avaliação da cirurgia geral</b>',
    B.cuidados('cabeceira elevada a 30° (risco de broncoaspiração), prevenção de quedas'),
  ],
  fontes: ['ten Broek RPG et al. Bologna guidelines for adhesive small bowel obstruction (WSES), 2018', USP],
};

const pbe = {
  id: 'pbe', nome: 'Peritonite bacteriana espontânea', sistema: 'gastro', gravidade: 'vermelho',
  siglas: ['PBE'], sinonimos: ['peritonite espontanea', 'ascite infectada', 'cirrose com febre', 'cirrose descompensada'],
  resumo: 'Todo cirrótico com ascite internado (ou com piora clínica) deve ter paracentese diagnóstica. Neutrófilos no líquido ascítico ≥ 250/mm³ = PBE: ceftriaxona + albumina.',
  secoes: [
    { titulo: 'Diagnóstico', itens: [
      'Paracentese diagnóstica: polimorfonucleares ≥ 250/mm³; cultura em frasco de hemocultura à beira do leito (10 mL em cada)',
      'PBE secundária (suspeitar se ≥ 2 de: proteína > 1 g/dL, glicose &lt; 50 mg/dL, LDH > limite do sérico; ou flora polimicrobiana): TC e avaliação cirúrgica',
    ] },
  ],
  prescricao: [
    () => '<b>Ceftriaxona</b> 2 g EV 1x/dia (ou Cefotaxima 2 g EV de 8/8 h) por 5–7 dias. Hospitalar/ATB recente: Piperacilina-tazobactam ou Meropenem',
    p => `<b>Albumina 20%</b> 1,5 g/kg no 1º dia (${kg(p, 1.5, 'g', { max: 100 })}) e 1 g/kg no 3º dia (${kg(p, 1, 'g', { max: 100 })}) — previne a síndrome hepatorrenal`,
    () => 'Suspender diuréticos, betabloqueador (se hipotensão ou LRA) e nefrotóxicos',
    () => 'Profilaxia secundária após o episódio: Norfloxacino 400 mg/dia ou Ciprofloxacino 500 mg/dia (ou SMX-TMP)',
  ],
  presc: p => {
    const w = peso(p);
    const alb1 = w > 0 ? Math.min(1.5 * w, 100) : null, alb3 = w > 0 ? Math.min(w, 100) : null;
    return [
      B.dieta('oral hipossódica (2 g de sódio/dia), normoproteica, conforme aceitação'),
      B.acesso(),
      '<b>Ceftriaxona</b> 2 g EV 1x/dia (ou Cefotaxima 2 g EV de 8/8 h) por 5–7 dias. Infecção hospitalar ou ATB recente: Piperacilina-tazobactam 4,5 g EV de 6/6 h ou Meropenem 1 g EV de 8/8 h',
      alb1 ? `<b>Albumina humana 20%</b> ${fmt(alb1, 0)} g (${fmt(alb1 / 10, 1)} frascos de 50 mL) EV no 1º dia, em até 6 h do diagnóstico, e ${fmt(alb3, 0)} g (${fmt(alb3 / 10, 1)} frascos) EV no 3º dia (1,5 e 1 g/kg; máx. 100 g/dia)` : '<b>Albumina humana 20%</b> 1,5 g/kg EV no 1º dia e 1 g/kg no 3º dia (máx. 100 g/dia) — informe o peso',
      '<b>Suspender</b> diuréticos, betabloqueador (se hipotensão ou LRA) e nefrotóxicos',
      '<b>Lactulose</b> 20 mL VO de 8/8 h, titular para 2–3 evacuações pastosas/dia (prevenção de encefalopatia)',
      '<b>Paracetamol</b> 500 mg VO de 6/6 h, se dor ou febre (máx. 2 g/dia)',
      B.nausea(),
      B.tev(p, { obs: 'Avaliar plaquetas e coagulopatia' }),
      B.hgt(),
      '<b>Paracentese de controle</b> em 48 h se ausência de melhora (queda &lt; 25% dos neutrófilos = falha terapêutica)',
      B.exames('função renal e eletrólitos diários, hemograma, coagulograma, função hepática, hemoculturas e cultura do líquido ascítico em frasco de hemocultura'),
      B.sv('6/6 h', SV_PADRAO),
      B.balanco(),
      B.cuidados('cabeceira elevada a 30°, prevenção de quedas, vigiar sinais de encefalopatia'),
      B.fisio(),
    ];
  },
  fontes: ['Biggins SW et al. AASLD Practice Guidance: ascites, SBP and hepatorenal syndrome, 2021', 'EASL Clinical Practice Guidelines on decompensated cirrhosis, 2018', 'Sociedade Brasileira de Hepatologia: condutas em ascite e PBE'],
};

const srag = {
  id: 'srag', nome: 'Síndrome gripal e SRAG', sistema: 'infecto', gravidade: 'amarelo',
  siglas: ['SRAG', 'SG'], sinonimos: ['gripe', 'influenza', 'covid', 'covid-19', 'oseltamivir', 'tamiflu', 'virus respiratorio'],
  resumo: 'Síndrome gripal com dispneia, SatO₂ &lt; 95%, desconforto ou hipotensão = SRAG: internar, isolar, oseltamivir independentemente do tempo de início e notificar.',
  secoes: [
    { titulo: 'Oseltamivir: quando usar', destaque: true, itens: [
      'Toda SRAG (independentemente do tempo de sintomas)',
      'Síndrome gripal com fator de risco: ≥ 60 anos, gestante/puérpera, doença crônica (cardiopatia, pneumopatia, DM, DRC, obesidade IMC ≥ 40), imunossupressão, indígena, &lt; 5 anos',
    ] },
  ],
  prescricao: [
    p => { const cl = clcr(p); const d = cl == null ? '75 mg VO de 12/12 h por 5 dias (ClCr 30–60: 30 mg 12/12 h; 10–30: 30 mg 1x/dia)' : cl > 60 ? '75 mg VO de 12/12 h por 5 dias' : cl >= 30 ? `30 mg VO de 12/12 h por 5 dias (ClCr ${fmt(cl, 0)})` : `30 mg VO 1x/dia por 5 dias (ClCr ${fmt(cl, 0)})`; return `<b>Oseltamivir</b> ${d}`; },
    () => 'COVID-19 com hipoxemia: Dexametasona 6 mg VO/EV 1x/dia por até 10 dias',
    () => 'Antibiótico só se suspeita de pneumonia bacteriana secundária',
    () => 'Notificação de SRAG; isolamento',
  ],
  presc: p => {
    const cl = clcr(p);
    const osel = cl == null ? '75 mg VO de 12/12 h por 5 dias (ClCr 30–60: 30 mg de 12/12 h; ClCr 10–30: 30 mg 1x/dia)' : cl > 60 ? '75 mg VO de 12/12 h por 5 dias' : cl >= 30 ? `30 mg VO de 12/12 h por 5 dias (ClCr ${fmt(cl, 0)})` : `30 mg VO 1x/dia por 5 dias (ClCr ${fmt(cl, 0)})`;
    return [
      B.dieta('oral livre, conforme aceitação'),
      B.acesso(),
      '<b>SF 0,9%</b> 1.000 mL EV em 24 h, ajustar conforme aceitação oral',
      `<b>Oseltamivir</b> ${osel}, iniciar o mais precoce possível`,
      '<b>COVID-19 com hipoxemia:</b> Dexametasona 6 mg VO/EV 1x/dia por até 10 dias',
      '<b>Antibiótico</b> só se suspeita de pneumonia bacteriana secundária: Ceftriaxona 1 g EV de 12/12 h + Azitromicina 500 mg VO 1x/dia',
      B.o2('≥ 94% (92–96% se COVID)'),
      B.dor(p),
      B.nausea(),
      B.tev(p),
      B.hgt(),
      '<b>Isolamento</b> respiratório para gotículas e contato (aerossol se procedimentos geradores)',
      B.sv('4/4 h', 'SatO₂ &lt; 92%, FR > 24, desconforto respiratório, PAS &lt; 90 mmHg ou rebaixamento'),
      B.exames('painel viral/PCR (influenza, SARS-CoV-2, VSR), hemograma, PCR, função renal, gasometria se SatO₂ baixa, RX de tórax'),
      '<b>Notificação</b> de SRAG',
      B.cuidados('cabeceira elevada a 30°, posição prona acordado se hipoxemia e tolerância'),
      B.fisio('respiratória e motora'),
    ];
  },
  fontes: ['Ministério da Saúde: Guia de manejo e tratamento de influenza, 2023', 'Diretrizes Brasileiras para Tratamento Hospitalar do Paciente com COVID-19'],
};

const tvp = {
  id: 'tvp', nome: 'Trombose venosa profunda', sistema: 'cardio', gravidade: 'amarelo',
  siglas: ['TVP'], sinonimos: ['trombose', 'empastamento de panturrilha', 'perna inchada', 'edema unilateral'],
  resumo: 'Wells para TVP + D-dímero/doppler. Anticoagular (DOAC ou enoxaparina) por no mínimo 3 meses; a maioria pode ser tratada ambulatorialmente.',
  secoes: [
    { titulo: 'Internar se', itens: ['Suspeita de TEP associada, flegmasia (isquemia do membro), alto risco de sangramento, insuficiência renal grave, dor intensa, impossibilidade de seguimento'] },
  ],
  prescricao: [
    () => '<b>Rivaroxabana</b> 15 mg VO de 12/12 h por 21 dias, depois 20 mg 1x/dia <i>ou</i> <b>Apixabana</b> 10 mg VO de 12/12 h por 7 dias, depois 5 mg de 12/12 h',
    p => `<b>Enoxaparina</b> 1 mg/kg SC de 12/12 h (${kg(p, 1, 'mg')}) se câncer, gestação ou DOAC contraindicado`,
    () => 'Duração mínima de 3 meses; deambulação precoce; meia elástica para sintomas',
  ],
  presc: p => {
    const w = peso(p), cl = clcr(p);
    const enox = !(w > 0) ? 'Enoxaparina 1 mg/kg SC de 12/12 h' : cl != null && cl < 30 ? `Enoxaparina ${fmt(w, 0)} mg SC 1x/dia (ClCr &lt; 30)` : `Enoxaparina ${fmt(w, 0)} mg SC de 12/12 h`;
    return [
      B.dieta('oral livre, conforme aceitação'),
      B.acesso(),
      `<b>Anticoagulação:</b> ${enox} <i>ou</i> Rivaroxabana 15 mg VO de 12/12 h por 21 dias, depois 20 mg 1x/dia <i>ou</i> Apixabana 10 mg VO de 12/12 h por 7 dias, depois 5 mg de 12/12 h`,
      cl != null && cl < 30 ? `<b>ClCr ${fmt(cl, 0)}:</b> preferir enoxaparina ajustada ou HNF; evitar rivaroxabana e usar apixabana com cautela` : '<b>Duração</b> mínima de 3 meses',
      ...(cl != null && cl < 30 ? ['<b>Duração</b> mínima de 3 meses'] : []),
      B.dor(p),
      B.sv('6/6 h', 'dispneia, dor torácica, taquicardia, SatO₂ &lt; 92% ou sangramento'),
      B.exames('doppler venoso, hemograma, coagulograma, função renal (antes do anticoagulante); investigar câncer conforme a idade e a clínica'),
      B.cuidados('elevação do membro acometido, vigiar sangramentos, evitar injeções IM'),
      B.fisio('motora; deambulação precoce conforme tolerância, assim que anticoagulado'),
    ];
  },
  fontes: ['Stevens SM et al. Antithrombotic therapy for VTE disease: CHEST Guideline, 2021', 'Ortel TL et al. ASH 2020 guidelines for management of VTE'],
};

export const CONDUTAS_C = [leptospirose, gastroenterite, obstrucao, pbe, srag, tvp];
