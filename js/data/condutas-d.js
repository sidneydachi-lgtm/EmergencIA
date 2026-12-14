// EmergêncIA — temas novos (lote 2): conduta + prescrição hospitalar
import { B, SV_PADRAO, mlhKgH, doseKg, peso, idade, fmt, clcr, alergico } from './presc-blocos.js';

const USP = 'Medicina de Emergência: abordagem prática, HC-FMUSP, 18ª ed. (Drive)';
const semDip = p => alergico(p, 'dipirona', 'metamizol');
const semAine = p => alergico(p, 'aine', 'anti-inflamatorio', 'cetoprofeno', 'diclofenaco', 'ibuprofeno');

const colica = {
  id: 'colica-renal', nome: 'Cólica renal (nefrolitíase)', sistema: 'renal', gravidade: 'amarelo',
  siglas: [], sinonimos: ['calculo renal', 'litiase', 'pedra no rim', 'colica nefretica', 'ureterolitiase'],
  resumo: 'AINE é a 1ª linha (se função renal normal). Febre + obstrução = urgência urológica (descompressão). Tansulosina ajuda cálculos distais de 5–10 mm.',
  secoes: [
    { titulo: 'Sinais de alarme (urologia de urgência)', destaque: true, itens: [
      'Febre/sepse com obstrução (pielonefrite obstrutiva): ATB + desobstrução (duplo J ou nefrostomia)',
      'Rim único ou transplantado obstruído, anúria, LRA, dor refratária, vômitos incoercíveis',
      'Diferenciais: aneurisma de aorta (> 60 anos), dissecção, apendicite, gestação ectópica, isquemia mesentérica',
    ] },
    { titulo: 'Exames', itens: ['TC de abdome sem contraste (padrão); USG em gestante e jovem', 'EAS, urocultura, creatinina, hemograma; β-hCG em mulher fértil'] },
  ],
  prescricao: [
    p => semAine(p) ? 'AINE: alergia registrada; usar dipirona e opioide' : '<b>Cetoprofeno</b> 100 mg EV (ou diclofenaco 75 mg IM), se ClCr ≥ 60 e sem contraindicação',
    () => '<b>Dipirona</b> 1 g EV associada',
    p => `Dor refratária: <b>Morfina</b> 0,05–0,1 mg/kg EV (${doseKg(p, 0.05, 'mg', { max: 5 })}–${doseKg(p, 0.1, 'mg', { max: 10 })})`,
    () => '<b>Tansulosina</b> 0,4 mg VO 1x/dia (terapia expulsiva, cálculo distal 5–10 mm)',
  ],
  presc: p => {
    const cl = clcr(p);
    return [
      B.dieta('oral livre, conforme aceitação'),
      B.acesso(),
      '<b>SF 0,9%</b> 500 mL EV se vômitos/desidratação (hiper-hidratação não acelera a expulsão)',
      semAine(p) ? '<b>AINE contraindicado</b> (alergia registrada)' : cl != null && cl < 60 ? `<b>Evitar AINE</b> (ClCr ${fmt(cl, 0)} mL/min)` : '<b>Cetoprofeno</b> 100 mg EV de 12/12 h por até 3 dias (se ClCr ≥ 60, sem úlcera, sem gestação)',
      semDip(p) ? '<b>Paracetamol</b> 1 g VO/EV de 6/6 h, se dor' : '<b>Dipirona</b> 500 mg/mL: 1 g (2 mL) EV de 6/6 h, fixo',
      `<b>Morfina</b> 10 mg/mL: ${doseKg(p, 0.05, 'mg', { max: 5 })} EV de 4/4 h, se dor refratária`,
      '<b>Tansulosina</b> 0,4 mg VO 1x/dia, se cálculo distal de 5–10 mm',
      '<b>Ondansetrona</b> 4 mg EV de 8/8 h, se náuseas ou vômitos',
      '<b>Coar a urina</b> para recuperar o cálculo',
      B.sv('6/6 h', SV_PADRAO + ', anúria ou dor refratária'),
      B.exames('EAS, urocultura, creatinina, eletrólitos, hemograma, β-hCG; TC de abdome sem contraste (USG em gestante/jovem)'),
      '<b>Antibiótico e avaliação urológica imediata</b> se febre ou sepse com obstrução',
      B.cuidados('observar diurese e retorno da dor; deambulação livre'),
    ];
  },
  fontes: ['EAU Guidelines on Urolithiasis, 2024', 'Pathan SA et al. Lancet 2016 (AINE × opioide na cólica renal)', USP],
};

const falciforme = {
  id: 'falciforme', nome: 'Crise álgica na doença falciforme', sistema: 'hemato', gravidade: 'amarelo',
  siglas: ['CVO', 'DF'], sinonimos: ['anemia falciforme', 'crise vaso-oclusiva', 'crise de dor falciforme', 'hemoglobina s', 'sindrome toracica aguda'],
  resumo: 'Analgesia em até 60 min (opioide EV, reavaliar a cada 15–30 min). Buscar síndrome torácica aguda, infecção (asplenia funcional), sequestro esplênico, AVC e priapismo.',
  secoes: [
    { titulo: 'Complicações a excluir', destaque: true, itens: [
      '<b>Síndrome torácica aguda:</b> dor torácica, febre, hipoxemia, infiltrado novo → ceftriaxona + azitromicina, O₂, transfusão',
      '<b>Febre ≥ 38,3 °C:</b> hemoculturas + ceftriaxona (asplenia funcional)',
      '<b>Queda da Hb ≥ 2 g/dL:</b> sequestro esplênico/hepático ou crise aplástica (parvovírus: reticulócitos baixos)',
      '<b>Déficit focal:</b> AVC → exsanguineotransfusão',
      '<b>Priapismo > 4 h:</b> urologia',
    ] },
  ],
  prescricao: [
    p => `<b>Morfina</b> 0,1 mg/kg EV (${doseKg(p, 0.1, 'mg', { max: 10 })}); repetir 0,05 mg/kg a cada 15–30 min até controle`,
    () => '<b>Dipirona</b> 1 g EV de 6/6 h + AINE se função renal normal',
    () => 'Hidratação moderada (evitar hiper-hidratação: risco de síndrome torácica)',
    () => 'Espirometria de incentivo; O₂ só se SatO₂ &lt; 95%',
  ],
  presc: p => {
    const cl = clcr(p);
    return [
      B.dieta('oral livre, conforme aceitação'),
      B.acesso(),
      `<b>SF 0,9%</b> 1.000–1.500 mL EV em 24 h, ajustar conforme aceitação oral (total ~1–1,5× a manutenção; evitar hiper-hidratação)`,
      `<b>Morfina</b> 10 mg/mL: ${doseKg(p, 0.1, 'mg', { max: 10 })} EV na admissão (até 60 min da chegada); repetir ${doseKg(p, 0.05, 'mg', { max: 5 })} a cada 15–30 min até controle; depois de 3/3–4/4 h fixo (ou PCA)`,
      semDip(p) ? '<b>Paracetamol</b> 1 g EV/VO de 6/6 h, fixo' : '<b>Dipirona</b> 500 mg/mL: 1 g (2 mL) EV de 6/6 h, fixo (adjuvante)',
      semAine(p) || (cl != null && cl < 60) ? '<b>AINE</b>: não usar (alergia ou função renal reduzida)' : '<b>Cetoprofeno</b> 100 mg EV de 12/12 h por até 5 dias (adjuvante, se função renal normal)',
      '<b>Ondansetrona</b> 8 mg EV de 8/8 h, se náuseas (inclusive por opioide)',
      '<b>Lactulose</b> 15 mL VO de 12/12 h enquanto em uso de opioide',
      '<b>Ácido fólico</b> 5 mg VO 1x/dia; manter hidroxiureia se em uso',
      '<b>Se febre ≥ 38,3 °C:</b> Ceftriaxona 2 g EV 1x/dia após hemoculturas (asplenia funcional)',
      '<b>Oxigênio</b> apenas se SatO₂ &lt; 95% ou abaixo do basal',
      '<b>Espirometria de incentivo</b> 10 vezes de 2/2 h enquanto acordado (prevenção de síndrome torácica aguda)',
      B.tev(p),
      B.sv('4/4 h + escala de dor', 'dor torácica, dispneia, SatO₂ &lt; 95%, febre, priapismo, déficit neurológico ou queda da Hb > 2 g/dL'),
      B.exames('hemograma com reticulócitos, LDH, bilirrubinas, função renal e hepática, PCR, tipagem; RX de tórax se febre, dor torácica ou sintomas respiratórios'),
      B.cuidados('aquecimento das extremidades, evitar frio; evitar corticoide (precipita crises)'),
      B.fisio('respiratória e motora'),
    ];
  },
  fontes: ['Brandow AM et al. ASH 2020 guidelines for sickle cell disease: management of acute and chronic pain. Blood Adv 2020', 'NHLBI Expert Panel. Evidence-Based Management of Sickle Cell Disease, 2014', 'Ministério da Saúde: Doença falciforme — condutas básicas, 2012'],
};

const chik = {
  id: 'chikungunya', nome: 'Chikungunya (fase aguda)', sistema: 'infecto', gravidade: 'verde',
  siglas: ['CHIKV'], sinonimos: ['chikungunya', 'arbovirose', 'febre e dor articular', 'artralgia febril'],
  resumo: 'Febre alta + poliartralgia intensa. Fase aguda até 14 dias: dipirona/paracetamol; evitar AINE e AAS até excluir dengue. Notificar.',
  secoes: [
    { titulo: 'Grupos de risco / internar', destaque: true, itens: ['Gestante (risco de transmissão perinatal), > 65 anos, &lt; 2 anos, comorbidades descompensadas', 'Sinais de gravidade: alteração neurológica (encefalite, Guillain-Barré), dispneia, dor torácica, sangramento, oligúria, hipotensão, vômitos persistentes'] },
    { titulo: 'Diagnóstico diferencial', itens: ['Dengue (sempre avaliar sinais de alarme e hematócrito), zika, malária, leptospirose, febre reumática, artrite séptica'] },
  ],
  prescricao: [
    () => '<b>Dipirona</b> 1 g VO de 6/6 h e/ou <b>Paracetamol</b> 500–750 mg de 6/6 h (máx. 3–4 g/dia), intercalados se dor moderada',
    () => 'Dor intensa: associar <b>Tramadol</b> 50–100 mg de 6/6 h ou codeína 30 mg de 6/6 h',
    () => 'Não usar AINE nem AAS na fase aguda (até excluir dengue); corticoide não indicado na fase aguda',
    () => 'Hidratação oral 2–3 L/dia; compressas frias nas articulações',
  ],
  presc: p => [
    B.dieta('oral livre, conforme aceitação; estimular líquidos'),
    B.acesso(),
    '<b>SF 0,9%</b> 1.000 mL EV em 24 h se desidratação ou intolerância oral',
    semDip(p) ? '<b>Paracetamol</b> 750 mg VO de 6/6 h, fixo (máx. 3 g/dia)' : '<b>Dipirona</b> 500 mg/mL: 1 g (2 mL) EV/VO de 6/6 h, fixo',
    '<b>Paracetamol</b> 750 mg VO de 6/6 h, intercalado com a dipirona a cada 3 h, se dor moderada',
    '<b>Tramadol</b> 50–100 mg EV/VO de 6/6 h, se dor intensa (EVA ≥ 7)',
    '<b>Ondansetrona</b> 4 mg EV de 8/8 h, se náuseas',
    '<b>Não usar</b> AINE, AAS ou corticoide na fase aguda',
    B.sv('6/6 h', 'sinais de alarme de dengue, hipotensão, alteração neurológica, sangramento ou oligúria'),
    B.exames('hemograma (diferencial com dengue), função renal e hepática; sorologia/RT-PCR para chikungunya e dengue'),
    B.cuidados('repouso relativo, compressas frias nas articulações, evitar imobilização prolongada, repelente/mosquiteiro'),
    '<b>Notificação compulsória</b>',
  ],
  fontes: ['Ministério da Saúde. Chikungunya: manejo clínico, 2017 (fluxogramas atualizados)'],
};

const dengue = {
  id: 'dengue', nome: 'Dengue com sinais de alarme (grupo C/D)', sistema: 'infecto', gravidade: 'vermelho',
  siglas: ['DENV'], sinonimos: ['dengue', 'dengue grave', 'arbovirose', 'plaquetopenia febre', 'choque da dengue', 'grupo c', 'grupo d'],
  resumo: 'Grupo C (sinais de alarme): SF 10 mL/kg na 1ª hora e 10 mL/kg/h na 2ª, reavaliar com hematócrito em 2 h. Grupo D (choque): 20 mL/kg em 20 min, até 3 vezes. Manutenção 25 mL/kg em 6 h e depois em 8 h.',
  secoes: [
    { titulo: 'Sinais de alarme (grupo C)', destaque: true, itens: ['Dor abdominal intensa e contínua', 'Vômitos persistentes', 'Acúmulo de líquidos (ascite, derrame pleural ou pericárdico)', 'Hipotensão postural ou lipotimia', 'Hepatomegalia > 2 cm', 'Sangramento de mucosa', 'Letargia ou irritabilidade', 'Aumento progressivo do hematócrito'] },
    { titulo: 'Grupo D (dengue grave)', itens: ['Choque (taquicardia, extremidades frias, TEC > 2 s, pulso fraco, PA convergente ≤ 20 mmHg, hipotensão tardia)', 'Sangramento grave', 'Comprometimento grave de órgão'] },
    { titulo: 'Não fazer', itens: ['AINE, AAS, injeções IM', 'Transfusão de plaquetas profilática (só sangramento persistente não controlado após corrigir choque e coagulopatia)'] },
  ],
  prescricao: [
    p => `<b>Grupo C:</b> SF 0,9% 10 mL/kg (${doseKg(p, 10, 'mL')}) na 1ª hora; 10 mL/kg/h na 2ª hora até o hematócrito (em até 2 h); repetir até 3 vezes se sem melhora`,
    p => `<b>Grupo D:</b> SF 0,9% 20 mL/kg (${doseKg(p, 20, 'mL')}) em até 20 min; repetir até 3 vezes; reavaliar a cada 15–30 min`,
    p => `<b>Manutenção:</b> 25 mL/kg (${doseKg(p, 25, 'mL')}) em 6 h; se melhora, 25 mL/kg em 8 h`,
    p => `Hematócrito subindo ou choque persistente: albumina 0,5–1 g/kg (${doseKg(p, 0.5, 'g')}–${doseKg(p, 1, 'g')})`,
  ],
  presc: p => {
    const w = peso(p);
    return [
      B.dieta('oral conforme aceitação; dieta zero se choque ou vômitos persistentes'),
      B.acesso('Dois acessos venosos periféricos calibrosos'),
      `<b>Expansão (grupo C):</b> SF 0,9% 10 mL/kg (${doseKg(p, 10, 'mL')}) EV na 1ª hora; depois 10 mL/kg/h (${mlhKgH(p, 10, 1)}) na 2ª hora até o hematócrito. Reavaliação clínica em 1 h; repetir a fase até 3 vezes`,
      `<b>Choque (grupo D):</b> SF 0,9% 20 mL/kg (${doseKg(p, 20, 'mL')}) EV em até 20 min; repetir até 3 vezes; reavaliar a cada 15–30 min`,
      `<b>Manutenção (após melhora):</b> SF 0,9% 25 mL/kg (${doseKg(p, 25, 'mL')}) em 6 h (${w > 0 ? `<b class="calc">${fmt(25 * w / 6, 0)} mL/h</b>` : 'informe o peso'}); se melhora, 25 mL/kg em 8 h (${w > 0 ? `<b class="calc">${fmt(25 * w / 8, 0)} mL/h</b>` : 'informe o peso'})`,
      `<b>Albumina</b> 0,5–1 g/kg (${doseKg(p, 0.5, 'g')}–${doseKg(p, 1, 'g')}) se hematócrito subindo ou choque persistente após expansões (solução a 5%: 25 mL de albumina 20% + 75 mL de SF)`,
      semDip(p) ? '<b>Paracetamol</b> 750 mg VO de 6/6 h, se dor ou febre (máx. 3 g/dia)' : '<b>Dipirona</b> 500 mg/mL: 1 g (2 mL) EV de 6/6 h, se dor ou febre',
      '<b>Bromoprida</b> 10 mg EV de 8/8 h, se náuseas ou vômitos',
      '<b>Não usar</b> AINE, AAS, anticoagulantes nem injeções IM',
      '<b>Hematócrito</b> de 2/2 h na fase de expansão e de 4/4–6/6 h na manutenção; hemograma, albumina, transaminases e função renal diários',
      B.sv('1/1 h na expansão; depois de 4/4 h (PA, FC, perfusão, diurese)', 'PAS &lt; 90 mmHg, PA convergente ≤ 20 mmHg, TEC > 2 s, diurese &lt; 1 mL/kg/h ou sangramento'),
      B.balanco('Diurese horária (meta ≥ 1 mL/kg/h)'),
      B.cuidados('repouso no leito, prevenção de quedas, evitar procedimentos invasivos desnecessários'),
      '<b>Reduzir/suspender</b> o volume quando: fim do extravasamento, PA e perfusão normais, hematócrito em queda sem sangramento, diurese normal',
      '<b>Notificação compulsória</b> (imediata se grave)',
    ];
  },
  fontes: ['Ministério da Saúde. Dengue: diagnóstico e manejo clínico — adulto e criança, 6ª ed., 2024; fluxograma de manejo clínico'],
};

const diverticulite = {
  id: 'diverticulite', nome: 'Diverticulite aguda', sistema: 'gastro', gravidade: 'amarelo',
  siglas: [], sinonimos: ['diverticulo', 'dor em fossa iliaca esquerda', 'abscesso diverticular'],
  resumo: 'TC confirma e estratifica (Hinchey). Não complicada em imunocompetente pode ser tratada sem antibiótico; complicada: ATB, abscesso > 3–4 cm drenagem percutânea, peritonite = cirurgia.',
  secoes: [
    { titulo: 'Classificação (TC / Hinchey modificada)', itens: ['Não complicada: espessamento e densificação', 'Ib/II: abscesso pericólico ou pélvico (> 3–4 cm: drenagem percutânea)', 'III/IV: peritonite purulenta/fecal → cirurgia de urgência'] },
    { titulo: 'Antibiótico indicado se', itens: ['Complicada, imunossupressão, sepse, comorbidade grave, idoso frágil, PCR > 140, febre/leucocitose importantes, intolerância oral'] },
  ],
  prescricao: [
    () => 'Não complicada sem fator de risco: analgesia, dieta líquida e reavaliação (ATB seletivo)',
    () => 'VO: Amoxicilina-clavulanato 875/125 mg de 12/12 h por 4–7 dias',
    () => 'EV: Ceftriaxona 2 g/dia + Metronidazol 500 mg de 8/8 h',
  ],
  presc: p => [
    B.dieta('líquida sem resíduos; progredir com a melhora. Dieta zero se complicada ou com indicação cirúrgica'),
    B.acesso(),
    '<b>SF 0,9%</b> 1.500–2.000 mL EV em 24 h, ajustar conforme aceitação',
    '<b>Ceftriaxona</b> 2 g EV 1x/dia + <b>Metronidazol</b> 500 mg EV de 8/8 h (complicada ou com fator de risco). Alternativa: Amoxicilina-clavulanato 1 g/200 mg EV de 8/8 h. Grave: Pip-tazo 4,5 g de 6/6 h',
    semDip(p) ? '<b>Paracetamol</b> 1 g EV de 6/6 h, se dor ou febre' : '<b>Dipirona</b> 500 mg/mL: 1 g (2 mL) EV de 6/6 h, se dor ou febre',
    '<b>Escopolamina</b> 20 mg EV de 8/8 h, se cólica',
    '<b>Ondansetrona</b> 4 mg EV de 8/8 h, se náuseas ou vômitos',
    B.tev(p),
    B.hgt(),
    B.sv('6/6 h', SV_PADRAO + ', piora da dor ou sinais de peritonite'),
    B.exames('hemograma, PCR, função renal, eletrólitos; TC de abdome com contraste'),
    '<b>Cirurgia geral</b> se abscesso, perfuração, obstrução ou falha em 48–72 h; colonoscopia 6–8 semanas após (complicada ou sem colonoscopia recente)',
    B.cuidados('cabeceira elevada a 30°, controle de evacuações'),
  ],
  fontes: ['Peery AF et al. AGA Clinical Practice Update on Acute Diverticulitis, 2021', 'Hall J et al. ASCRS Clinical Practice Guidelines for Left-sided Colonic Diverticulitis, 2020', 'Daniels L et al. DIABOLO trial. Br J Surg 2017'],
};

const dorToracica = {
  id: 'dor-toracica', nome: 'Dor torácica em investigação', sistema: 'cardio', gravidade: 'amarelo',
  siglas: ['DT'], sinonimos: ['dor no peito', 'precordialgia', 'protocolo dor toracica', 'troponina'],
  resumo: 'ECG em até 10 min; troponina de alta sensibilidade 0/1–3 h; HEART para estratificar. Pensar nas 5 fatais: SCA, dissecção de aorta, TEP, pneumotórax hipertensivo, tamponamento (e ruptura de esôfago).',
  secoes: [
    { titulo: 'Primeiros 10 minutos', destaque: true, itens: ['ECG de 12 derivações (repetir se dor recorrente); se supra de ST ou equivalente → <a href="#/d/sca">SCA</a>', 'PA nos dois braços, pulsos, ausculta (sopro de IAo, atrito), sinais de TVP', 'Monitor, oximetria, acesso venoso'] },
    { titulo: 'Estratificação', itens: ['<a href="#/c/score-heart">HEART</a> ≤ 3 + troponinas negativas: baixo risco (alta com seguimento)', 'Suspeita de dissecção: <a href="#/c/score-add-rs">ADD-RS</a>; de TEP: <a href="#/c/score-wells-tep">Wells</a>/<a href="#/c/score-perc">PERC</a>'] },
  ],
  prescricao: [
    () => 'Suspeita de SCA (sem contraindicação, sem suspeita de dissecção): <b>AAS</b> 200–300 mg VO mastigado',
    () => 'Dor anginosa persistente com PAS > 90 e sem uso de iPDE5: <b>Isossorbida</b> 5 mg SL (até 3 doses)',
    () => 'Troponina na chegada e em 1–3 h (conforme o ensaio)',
  ],
  presc: p => [
    B.dietaZero('até a estratificação; depois, dieta oral livre'),
    B.acesso(),
    '<b>AAS</b> 100 mg: 200–300 mg VO mastigado na admissão se suspeita de SCA (sem alergia, sangramento ativo ou suspeita de dissecção)',
    '<b>Dinitrato de isossorbida</b> 5 mg SL se dor anginosa, PAS > 90 mmHg e sem uso de inibidor de PDE-5 (até 3 doses com 5 min)',
    semDip(p) ? '<b>Paracetamol</b> 1 g VO, se dor não anginosa' : '<b>Dipirona</b> 500 mg/mL: 1 g (2 mL) EV, se dor não anginosa',
    '<b>Ondansetrona</b> 4 mg EV de 8/8 h, se náuseas ou vômitos',
    '<b>Oxigênio</b> apenas se SatO₂ &lt; 90%',
    B.monitor('e oximetria até a estratificação'),
    '<b>ECG</b> seriado (na chegada, com nova dor e com a 2ª troponina)',
    B.exames('troponina de alta sensibilidade 0 e 1–3 h, RX de tórax, hemograma, função renal, eletrólitos; D-dímero se suspeita de TEP de baixa probabilidade'),
    B.sv('2/2 h e PA nos dois braços na admissão', 'nova dor, alteração do ECG, PAS &lt; 90 mmHg ou arritmia'),
    B.cuidados('repouso no leito até a estratificação'),
  ],
  fontes: ['Gulati M et al. 2021 AHA/ACC Chest Pain Guideline', 'Byrne RA et al. 2023 ESC Guidelines for ACS', 'Backus BE et al. HEART score. Int J Cardiol 2013'],
};

const hiperglic = {
  id: 'hiperglicemia-hosp', nome: 'Hiperglicemia intra-hospitalar', sistema: 'endo', gravidade: 'verde',
  siglas: ['HGT'], sinonimos: ['insulina basal bolus', 'diabetes internado', 'controle glicemico', 'esquema de insulina', 'glicemia alta internado'],
  resumo: 'Meta 140–180 mg/dL. Basal-bolus (ou basal + correção) em vez de "escala" isolada. Dose total 0,3–0,5 UI/kg/dia; 0,2–0,3 se idoso, DRC ou baixa ingestão. Suspender metformina/iSGLT2 na internação aguda.',
  secoes: [
    { titulo: 'Critério de início', itens: ['2 glicemias > 180 mg/dL', 'Glicemia > 180 com HbA1c > 6,5% ou diabetes conhecido'] },
    { titulo: 'Divisão da dose total diária (DTD)', itens: ['Comendo bem: 50% basal (NPH em 2–3 doses ou glargina 1x) + 50% prandial (regular/ultrarrápida dividida nas 3 refeições)', 'Jejum ou baixa ingestão: só basal (50% da DTD) + correção', 'Usuário prévio de insulina: 80% da dose domiciliar'] },
    { titulo: 'Atenção', itens: ['CAD euglicêmica com iSGLT2 (suspender)', 'Corticoide: hiperglicemia vespertina (NPH pela manhã)', 'Hipoglicemia &lt; 70: glicose 50% 40 mL EV (sem VO) e reduzir a dose em 10–20%'] },
  ],
  prescricao: [
    p => { const w = peso(p), id = idade(p), cl = clcr(p); const fr = (id >= 70 || (cl != null && cl < 60)) ? 0.25 : 0.4; return `DTD sugerida: <b>${w > 0 ? fmt(fr * w, 0) + ' UI/dia' : fr + ' UI/kg/dia'}</b> (${fr === 0.25 ? '0,2–0,3 UI/kg: idoso ou DRC' : '0,4 UI/kg'})`; },
    () => 'Metade como basal, metade como prandial; correção conforme glicemia',
  ],
  presc: p => {
    const w = peso(p), id = idade(p), cl = clcr(p);
    const fr = (id >= 70 || (cl != null && cl < 60)) ? 0.25 : 0.4;
    const dtd = w > 0 ? fr * w : null;
    const basal = dtd ? Math.round(dtd / 2) : null;
    const pra = dtd ? Math.max(Math.round(dtd / 2 / 3), 1) : null;
    return [
      B.dieta('para diabético, fracionada, com horários fixos'),
      dtd ? `<b>Dose total diária:</b> ${fmt(dtd, 0)} UI (${fmt(fr, 2)} UI/kg${fr < 0.3 ? ', reduzida por idade/função renal' : ''})` : '<b>Dose total diária:</b> 0,3–0,5 UI/kg (0,2–0,3 se idoso, DRC ou baixa ingestão) — informe o peso',
      basal ? `<b>Insulina NPH</b> ${Math.round(basal * 2 / 3)} UI SC antes do café e ${Math.round(basal / 3)} UI SC às 22 h (ou glargina ${basal} UI SC 1x/dia)` : '<b>Insulina basal</b> (NPH 2/3 manhã + 1/3 noite, ou glargina 1x/dia) = 50% da dose total',
      pra ? `<b>Insulina regular</b> ${pra} UI SC 30 min antes do café, almoço e jantar (suspender a dose da refeição não feita)` : '<b>Insulina prandial</b> (regular) = 50% da dose total, dividida nas 3 refeições',
      '<b>Correção</b> (regular SC junto da prandial): 141–180: +1 UI · 181–220: +2 UI · 221–260: +3 UI · 261–300: +4 UI · 301–350: +5 UI · > 350: +6 UI e comunicar',
      '<b>Glicemia capilar</b> antes das refeições e às 22 h (de 6/6 h se jejum/dieta enteral contínua)',
      '<b>Hipoglicemia &lt; 70 mg/dL:</b> consciente, 15 g de carboidrato VO; sem VO, glicose 50% 40 mL EV; repetir HGT em 15 min e comunicar plantonista',
      '<b>Suspender</b> metformina (contraste, LRA, choque) e iSGLT2 durante a internação aguda',
      B.sv('6/6 h', 'glicemia &lt; 70 ou > 300 mg/dL, rebaixamento ou sudorese'),
      B.exames('HbA1c (se não houver nos últimos 3 meses), função renal, eletrólitos'),
      B.cuidados('ajustar a dose diariamente: se glicemias > 180, aumentar 10–20%; se &lt; 100, reduzir 10–20%'),
    ];
  },
  fontes: ['American Diabetes Association. Standards of Care in Diabetes 2025 — Diabetes Care in the Hospital', 'Umpierrez GE et al. RABBIT 2 trial. Diabetes Care 2007', 'Sociedade Brasileira de Diabetes. Diretriz 2024: manejo da hiperglicemia hospitalar'],
};

export const CONDUTAS_D = [colica, falciforme, chik, dengue, diverticulite, dorToracica, hiperglic];
