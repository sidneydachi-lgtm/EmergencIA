// EmergêncIA — Fase 4B: condutas completas (bloco B)
// HTML confiável. Use &lt; para "menor que" dentro do texto.
import { FALTA, peso, idade, fmt, clcr, kg, faixaKg, c, bic, link } from './helpers.js';

const USP = 'Medicina de Emergência: abordagem prática, HC-FMUSP, 18ª ed. (Drive)';
const CIATOX = 'CIATox / Disque-Intoxicação: 0800 722 6001 (24 h)';

// ============================================================ NEURO
const avch = {
  id: 'avch', gravidade: 'vermelho',
  resumo: 'Controlar a PA (alvo ~140), reverter a anticoagulação e avaliar a neurocirurgia. Evitar a expansão do hematoma nas primeiras horas.',
  secoes: [
    { titulo: 'Avaliação', itens: [
      'TC sem contraste (volume pelo ABC/2), angio-TC se jovem, sem HAS, local atípico ou "spot sign"',
      'Escore ICH: Glasgow (3–4: 2 pts; 5–12: 1), volume ≥ 30 mL (1), inundação ventricular (1), infratentorial (1), idade ≥ 80 (1)',
      'Coagulograma, plaquetas, uso de anticoagulante/antiagregante (horário da última dose), função renal',
    ] },
  ],
  prescricao: [
    () => '<b>PAS 150–220</b>: baixar para <b>~140 mmHg</b> (faixa 130–150) em até 1 h, de forma suave e sustentada. Evitar PAS &lt; 130 e quedas > 70 mmHg',
    () => `Anti-hipertensivo titulável: metoprolol 5 mg IV a cada 5 min (até 15 mg), esmolol, ou ${bic('nipride', 'nitroprussiato')}`,
    p => `<b>Varfarina</b>: vitamina K 10 mg IV + complexo protrombínico de 4 fatores (INR 2–4: 25 UI/kg = ${kg(p, 25, 'UI')}; 4–6: 35 UI/kg; > 6: 50 UI/kg), ou plasma 10–15 mL/kg se não houver CCP`,
    p => `<b>Dabigatrana</b>: idarucizumabe 5 g IV · <b>rivaroxabana/apixabana</b>: andexanet (se disponível) ou CCP 50 UI/kg = ${kg(p, 50, 'UI')}`,
    () => '<b>Heparina não fracionada</b>: protamina 1 mg para cada 100 UI recebidas nas últimas 2–3 h (máx. 50 mg) · <b>antiagregante</b>: não transfundir plaquetas de rotina (pior desfecho), exceto se houver cirurgia',
    () => 'Cabeceira a 30°, glicemia 140–180, normotermia, Na normal, anticonvulsivante só se houver crise, compressão pneumática intermitente',
    () => '<b>Neurocirurgia</b>: hematoma cerebelar > 3 cm ou com compressão de tronco/hidrocefalia (cirurgia), hidrocefalia (DVE), hematoma lobar com deterioração',
  ],
  fontes: ['Greenberg SM et al. 2022 AHA/ASA Guideline for the management of spontaneous intracerebral hemorrhage. Stroke 2022', USP],
};

const hsa = {
  id: 'hsa', gravidade: 'vermelho',
  resumo: 'Cefaleia súbita e intensa ("a pior da vida"). TC sem contraste; se negativa após 6 h, punção lombar. Nimodipino e tratamento precoce do aneurisma.',
  secoes: [
    { titulo: 'Diagnóstico', itens: [
      'Regra de Ottawa: idade ≥ 40, cervicalgia/rigidez, perda de consciência, início durante esforço, pico instantâneo (thunderclap), limitação da flexão cervical',
      '<b>TC sem contraste</b>: sensibilidade próxima de 100% nas primeiras 6 h. Negativa após 6 h: <b>punção lombar</b> (xantocromia, hemácias que não clareiam). Depois, angio-TC',
      'Gravidade: Hunt-Hess ou WFNS · imagem: Fisher modificada (risco de vasoespasmo)',
    ] },
  ],
  prescricao: [
    () => 'Repouso, cabeceira a 30°, analgesia (paracetamol, opioide; evitar AINE), antiemético, laxativo',
    () => '<b>PAS &lt; 160 mmHg</b> até o tratamento do aneurisma (metoprolol, esmolol ou nitroprussiato)',
    () => '<b>Nimodipino 60 mg VO/SNE de 4/4 h por 21 dias</b> (reduzir para 30 mg 2/2 h se houver hipotensão)',
    () => 'Tratamento do aneurisma (endovascular ou cirúrgico) o mais cedo possível, idealmente em até 24 h: contato com a neurocirurgia',
    () => 'Euvolemia (SF 0,9%), Na e osmolalidade diários (SIADH ou cerebropatia perdedora de sal), glicemia 140–180, normotermia',
    () => 'Hidrocefalia aguda: derivação ventricular externa · crise convulsiva: levetiracetam',
    () => 'Reverter anticoagulação, se houver (ver ' + link('avch', 'AVC hemorrágico') + ')',
  ],
  fontes: ['Hoh BL et al. 2023 AHA/ASA Guideline for the management of aneurysmal subarachnoid hemorrhage. Stroke 2023', 'Perry JJ et al. Ottawa SAH Rule. JAMA 2013', USP],
};

const cefaleia = {
  id: 'cefaleia', gravidade: 'amarelo',
  resumo: 'Primeiro, procurar sinais de alarme. Na enxaqueca: analgésico/AINE + antiemético IV, triptano se não houver contraindicação, dexametasona contra a recorrência.',
  secoes: [
    { titulo: 'Sinais de alarme (SNOOP4)', destaque: true, itens: [
      '<b>S</b>istêmicos (febre, perda de peso, câncer, HIV, imunossupressão) · <b>N</b>eurológicos (déficit, confusão, convulsão, papiledema) · <b>O</b>nset súbito (thunderclap) · <b>O</b>lder (início após os 50)',
      '<b>P</b>adrão novo ou mudança, posicional, precipitada por Valsalva, progressiva, na gestação/puerpério',
      'Com sinal de alarme: TC (± punção lombar, angio-TC/venografia) · ' + link('hsa', 'HSA') + ' · ' + link('meningite', 'meningite'),
    ] },
  ],
  prescricao: [
    () => '<b>Enxaqueca</b>: dipirona 1 g IV <i>e/ou</i> cetoprofeno 100 mg IV (ou cetorolaco 30 mg IV)',
    () => '+ <b>metoclopramida 10 mg IV</b> (antiemético e analgésico; acatisia: difenidramina 25 mg IV) <i>ou</i> clorpromazina 0,1 mg/kg IV (máx. 25 mg), com hidratação (hipotensão)',
    () => 'Sem resposta e sem contraindicação (coronariopatia, HAS não controlada, AVC, gestação): <b>sumatriptana 6 mg SC</b>',
    () => '<b>Dexametasona 10 mg IV</b> reduz a recorrência em 72 h',
    () => 'Estado de mal enxaquecoso (> 72 h): os anteriores + hidratação; considerar bloqueio do nervo occipital maior; evitar opioides',
    () => '<b>Cefaleia em salvas</b>: O₂ 100% a 12–15 L/min por máscara não reinalante por 15 min; sumatriptana 6 mg SC',
    () => '<b>Tensional</b>: dipirona, paracetamol ou AINE VO',
    () => 'Alta: evitar o uso excessivo de analgésicos (> 10–15 dias/mês); encaminhar para profilaxia se as crises forem frequentes',
  ],
  fontes: ['Orr SL et al. Canadian Headache Society guideline for acute treatment of migraine in the ED. Headache 2016', 'Do TP et al. Red and orange flags for secondary headaches (SNOOP4). Neurology 2019', USP],
};

const vertigem = {
  id: 'vertigem', gravidade: 'amarelo',
  resumo: 'Separar periférica de central. Vertigem contínua com nistagmo: HINTS. Episódica posicional: Dix-Hallpike e manobra de Epley.',
  secoes: [
    { titulo: 'Síndrome vestibular aguda contínua: HINTS', destaque: true, itens: [
      'Use só se houver vertigem contínua <b>com nistagmo</b> espontâneo',
      'Padrão <b>periférico</b> (neurite): head impulse <u>alterado</u> (sacada corretiva) + nistagmo unidirecional horizontal + skew test normal',
      'Qualquer achado central: head impulse <u>normal</u>, nistagmo que muda de direção ou vertical, skew presente, ou ataxia de marcha importante, surdez súbita → <b>AVC de fossa posterior</b> até prova em contrário (RM; a TC tem baixa sensibilidade)',
    ] },
    { titulo: 'Episódica e posicional (VPPB)', itens: [
      'Crises de segundos ao mudar a posição da cabeça; <b>Dix-Hallpike</b> positivo (nistagmo torcional para cima, com latência e fatigável)',
      'Tratamento: <b>manobra de Epley</b> no lado afetado (repetir se necessário). Não precisa de medicação de rotina',
    ] },
  ],
  prescricao: [
    () => 'Sintomáticos por curto prazo (≤ 48–72 h): dimenidrinato 50 mg IV (ou 30 mg + piridoxina) ou VO; meclizina 25 mg VO 8/8 h',
    () => 'Náusea: ondansetrona 4–8 mg IV/VO ou metoclopramida 10 mg IV',
    () => 'Benzodiazepínico em dose baixa (diazepam 5 mg) só se houver ansiedade/sintoma intenso',
    () => 'Neurite vestibular: considerar prednisona 50–60 mg/dia por 5–10 dias nos primeiros 3 dias; reabilitação vestibular precoce',
    () => 'Evitar supressores vestibulares prolongados (atrasam a compensação)',
  ],
  fontes: ['Kattah JC et al. HINTS to diagnose stroke in the acute vestibular syndrome. Stroke 2009', 'Edlow JA et al. Guidelines for reasonable and appropriate care in the ED (GRACE-3): acute dizziness and vertigo. Acad Emerg Med 2023', USP],
};

const rnc = {
  id: 'rnc', gravidade: 'vermelho',
  resumo: 'ABCDE, glicemia já, proteger a via aérea, procurar causas reversíveis (tóxicas, metabólicas, infecciosas, estruturais) e sinais de herniação.',
  calc: [{
    id: 'glasgow', titulo: 'Escala de coma de Glasgow (com pupilas)',
    campos: [
      { id: 'ao', label: 'Abertura ocular (1–4)', unid: 'pts' }, { id: 'rv', label: 'Resposta verbal (1–5)', unid: 'pts' },
      { id: 'rm', label: 'Resposta motora (1–6)', unid: 'pts' }, { id: 'pup', label: 'Pupilas sem reação (0–2)', unid: 'nº' },
    ],
    resultado(v) {
      if (v.ao == null || v.rv == null || v.rm == null) return [['Glasgow', 'preencha AO, RV e RM', '']];
      const g = Math.min(4, v.ao) + Math.min(5, v.rv) + Math.min(6, v.rm);
      const out = [['Glasgow', `${g} de 15`, g <= 8 ? 'Grave (≤ 8): considerar IOT para proteger a via aérea' : g <= 12 ? 'Moderado (9–12)' : 'Leve (13–15)']];
      if (v.pup != null) out.push(['Glasgow-P', `${g - Math.min(2, v.pup)}`, 'Subtrai 1 ou 2 pelas pupilas não reativas']);
      return out;
    },
  }],
  secoes: [
    { titulo: 'Guia da escala', itens: [
      '<b>AO</b>: 4 espontânea · 3 ao som · 2 à pressão · 1 ausente',
      '<b>RV</b>: 5 orientada · 4 confusa · 3 palavras · 2 sons · 1 ausente',
      '<b>RM</b>: 6 obedece · 5 localiza · 4 flexão normal · 3 flexão anormal (decorticação) · 2 extensão (descerebração) · 1 ausente',
    ] },
  ],
  prescricao: [
    () => 'ABCDE, monitorização, O₂ se SatO₂ &lt; 94%; <b>IOT se Glasgow ≤ 8</b> sem proteção de via aérea, ou insuficiência respiratória',
    () => '<b>Glicemia capilar</b>: hipoglicemia → tiamina 100 mg IV + glicose 50% 50 mL',
    () => 'Suspeita de opioide (miose, bradipneia): naloxona 0,04–0,4 mg IV titulada · ' + link('intox-bzd-opio', 'intoxicação por opioide'),
    () => 'Exames: gasometria, eletrólitos (Na, Ca), ureia, creatinina, função hepática, amônia, hemograma, CPK, toxicológico, etanol, TSH, culturas se febre',
    () => '<b>TC de crânio</b>; punção lombar se febre/meningismo (ATB empírico antes, sem atrasar) · EEG se não houver causa clara (estado de mal não convulsivo)',
    p => `<b>Sinais de herniação</b> (anisocoria, Cushing, postura anormal): cabeceira a 30°, hiperventilação breve (PaCO₂ 30–35) como ponte, <b>manitol 20% 1 g/kg</b> = ${kg(p, 1, 'g')} (${peso(p) > 0 ? c(5 * peso(p), 'mL') : '5 mL/kg'}) IV em 15–20 min <i>ou</i> NaCl 3% 250 mL IV em 15 min; neurocirurgia`,
  ],
  fontes: ['Teasdale G et al. The Glasgow Coma Scale at 40 years (GCS-Pupils). J Neurosurg 2018', USP],
};

const meningite = {
  id: 'meningite', gravidade: 'vermelho',
  resumo: 'Não atrasar o antibiótico: hemoculturas, dexametasona e ceftriaxona antes da TC/punção quando estas forem demorar.',
  secoes: [
    { titulo: 'Suspeita e punção lombar', itens: [
      'Febre, cefaleia, rigidez de nuca, alteração mental (a tríade completa aparece em menos da metade); petéquias sugerem meningococo',
      '<b>TC antes da punção</b> se: imunossupressão, doença prévia do SNC, convulsão nova, papiledema, déficit focal, Glasgow &lt; 10. Nesses casos, <u>colher hemoculturas e iniciar o tratamento antes da TC</u>',
      'LCR bacteriano: pressão alta, celularidade alta com predomínio de neutrófilos, glicose &lt; 40 (ou razão LCR/sérica &lt; 0,4), proteína alta. Gram, cultura, látex/PCR',
    ] },
  ],
  prescricao: [
    () => '<b>Dexametasona 10 mg IV 6/6 h por 4 dias</b>, iniciar 15–20 min antes ou junto com a 1ª dose do ATB (manter se pneumococo)',
    () => '<b>Ceftriaxona 2 g IV de 12/12 h</b>',
    () => '+ <b>ampicilina 2 g IV de 4/4 h</b> se > 50 anos, gestante, etilista, imunossuprimido (cobertura de Listeria)',
    p => `+ <b>vancomicina</b> 15–20 mg/kg IV 8–12/12 h (= ${faixaKg(p, 15, 20, 'mg', { max: 2000 })}) se houver risco de pneumococo resistente, pós-neurocirurgia ou TCE penetrante`,
    p => `Suspeita de encefalite herpética (alteração de comportamento, convulsão, lobo temporal): <b>aciclovir 10 mg/kg IV 8/8 h</b> = ${kg(p, 10, 'mg')} (ajustar à função renal)`,
    () => 'Isolamento respiratório para gotículas nas primeiras 24 h de ATB · <b>notificação compulsória imediata</b>',
    () => 'Quimioprofilaxia de contatos próximos (meningococo/Haemophilus): rifampicina 600 mg VO 12/12 h por 2 dias, ou ciprofloxacino 500 mg VO dose única, ou ceftriaxona 250 mg IM dose única',
  ],
  fontes: ['van de Beek D et al. ESCMID guideline: diagnosis and treatment of acute bacterial meningitis. Clin Microbiol Infect 2016', 'Ministério da Saúde: Guia de Vigilância em Saúde (meningites)', USP],
};

// ============================================================ CARDIO
const dissecacao = {
  id: 'dissecacao', gravidade: 'vermelho',
  resumo: 'Dor torácica/dorsal súbita e lancinante. Controlar FC e PA (betabloqueador primeiro), analgesia, angio-TC e cirurgia se tipo A.',
  secoes: [
    { titulo: 'Suspeita (ADD-RS)', itens: [
      'Condições de alto risco: Marfan/conectivopatia, história familiar, valvopatia aórtica, aneurisma ou manipulação aórtica recente',
      'Dor de alto risco: súbita, intensa, "rasgando", migratória · exame de alto risco: déficit de pulso ou de PA entre os braços (> 20 mmHg), déficit neurológico com dor, sopro de insuficiência aórtica novo, hipotensão/choque',
      'RX com alargamento de mediastino; ECG pode mostrar IAM (inferior: coronária direita). <b>Angio-TC de aorta</b> (ou ETE/POCUS se instável)',
      'Stanford A (ascendente): cirurgia de emergência · B: tratamento clínico (endovascular se complicada)',
    ] },
  ],
  prescricao: [
    () => '<b>Meta: FC &lt; 60 e PAS &lt; 120 em até 20 min</b>',
    p => `<b>Esmolol</b>: ataque 500 mcg/kg = ${kg(p, 0.5, 'mg')} IV em 1 min, depois 50–200 mcg/kg/min = ${peso(p) > 0 ? c(50 * peso(p) * 60 / 10000, 'mL/h', 1) + '–' + c(200 * peso(p) * 60 / 10000, 'mL/h', 1) : FALTA} (10 mg/mL) · ou metoprolol 5 mg IV a cada 5 min (até 15 mg)`,
    () => `Se a PAS continuar acima da meta com a FC controlada: ${bic('nipride', 'nitroprussiato')} (nunca antes do betabloqueador: taquicardia reflexa)`,
    () => 'Contraindicação a betabloqueador (asma grave, bradicardia): diltiazem/verapamil IV',
    () => '<b>Analgesia com opioide</b> (morfina 2–4 mg IV, fentanil 25–50 mcg IV)',
    () => '<b>Não</b> anticoagular nem trombolisar. Hipotensão: pensar em tamponamento, ruptura, insuficiência aórtica aguda → cirurgia',
    () => 'Tipagem e reserva de sangue; contato com a cirurgia cardiovascular',
  ],
  fontes: ['Isselbacher EM et al. 2022 ACC/AHA Guideline for the diagnosis and management of aortic disease. Circulation 2022', USP],
};

const tamponamento = {
  id: 'tamponamento', gravidade: 'vermelho',
  resumo: 'Choque obstrutivo por derrame pericárdico. POCUS confirma; volume como ponte e pericardiocentese guiada por ultrassom.',
  secoes: [
    { titulo: 'Diagnóstico', itens: [
      'Tríade de Beck (hipotensão, turgência jugular, abafamento de bulhas), taquicardia, pulso paradoxal > 10 mmHg, baixa voltagem/alternância elétrica no ECG',
      '<b>POCUS</b>: derrame pericárdico com colapso diastólico de VD (e sistólico de AD) e VCI pletórica sem variação respiratória',
      'Causas: neoplasia, uremia, pericardite, pós-IAM (ruptura), dissecção de aorta, trauma, pós-procedimento',
    ] },
  ],
  prescricao: [
    () => 'Volume como ponte: cristaloide 500 mL IV (melhora o enchimento do VD)',
    () => 'Evitar diurético, vasodilatador e, se possível, IOT e ventilação com pressão positiva (podem precipitar PCR). Se a IOT for inevitável: indução com cetamina, volume e vasopressor prontos',
    () => '<b>Pericardiocentese guiada por ultrassom</b> (via subxifoide ou apical/paraesternal, onde o derrame for maior), com monitorização; deixar um cateter para drenagem',
    () => 'Trauma ou dissecção de aorta: <b>não</b> puncionar como tratamento definitivo → toracotomia/janela pericárdica',
    () => 'Enviar o líquido para bioquímica, citologia, cultura e ADA; tratar a causa',
  ],
  fontes: ['Adler Y et al. 2015 ESC Guidelines for the diagnosis and management of pericardial diseases. Eur Heart J', USP],
};

const pnx = {
  id: 'pnx', gravidade: 'vermelho',
  resumo: 'Hipertensivo: descompressão imediata, sem esperar imagem. Espontâneo: conduta pelo tamanho, sintomas e se é primário ou secundário.',
  secoes: [
    { titulo: 'Hipertensivo (diagnóstico clínico)', destaque: true, itens: [
      'Dispneia grave, hipotensão, hipoxemia, MV abolido, desvio de traqueia (tardio), turgência jugular; frequente no paciente em ventilação com pressão positiva',
      '<b>Descompressão imediata</b> com cateter 14G (≥ 5 cm, ou 8 cm em obeso) no <b>4º–5º espaço intercostal, linha axilar anterior/média</b> (ou 2º EIC, linha hemiclavicular), seguida de dreno de tórax',
    ] },
  ],
  prescricao: [
    () => 'O₂ (acelera a reabsorção do ar), analgesia, RX de tórax ou POCUS (ausência de deslizamento pleural, ponto pulmonar)',
    () => '<b>Primário</b> (sem doença pulmonar), pequeno e pouco sintomático: observação por 4–6 h com RX de controle; alta com retorno se estável',
    () => 'Primário, grande ou sintomático: <b>aspiração por agulha</b> ou dreno fino (≤ 14 F); falha: dreno',
    () => '<b>Secundário</b> (DPOC, fibrose, etc.): dreno de tórax na maioria dos casos e internação',
    () => 'Drenagem: dreno no "triângulo de segurança" (5º EIC, entre as linhas axilares anterior e média), conectado a selo d\'água; RX de controle',
    () => 'Trauma: dreno 28–32 F se houver hemotórax associado',
    () => 'Encaminhar à cirurgia torácica: recidiva, fístula persistente (> 3–5 dias), bilateral, ocupações de risco',
  ],
  fontes: ['Roberts ME et al. British Thoracic Society Guideline for pleural disease, 2023', 'ATLS, 10ª ed.', USP],
};

const cardioversao = {
  id: 'cardioversao', gravidade: 'vermelho',
  resumo: 'Desfibrilação (não sincronizada) para FV/TV sem pulso. Cardioversão sincronizada para taquiarritmia instável com pulso, sob sedação.',
  secoes: [
    { titulo: 'Cargas (bifásico)', destaque: true, itens: [
      '<b>FV/TV sem pulso</b>: desfibrilação 120–200 J (ou carga máxima), monofásico 360 J · ' + link('pcr', 'fluxograma de PCR'),
      '<b>QRS estreito regular</b> (TSV, flutter): sincronizado 50–100 J',
      '<b>QRS estreito irregular</b> (FA): sincronizado 120–200 J',
      '<b>QRS largo regular</b> (TV monomórfica com pulso): sincronizado 100 J',
      '<b>QRS largo irregular / TV polimórfica</b>: desfibrilação (não sincronizar)',
      'Sem resposta: aumentar a carga progressivamente',
    ] },
  ],
  prescricao: [
    () => 'Monitorização, O₂, acesso venoso, material de via aérea e aspiração; jejum se eletivo',
    () => 'Pás: anterolateral (infraclavicular direita + ápice) ou anteroposterior; afastar marcapasso/CDI ≥ 8 cm',
    p => `Sedação: <b>etomidato 0,1–0,15 mg/kg</b> = ${faixaKg(p, 0.1, 0.15, 'mg', { casas: 1 })} IV, ou <b>propofol 0,5–1 mg/kg</b> = ${faixaKg(p, 0.5, 1, 'mg')} IV (cuidado com hipotensão)`,
    p => `ou midazolam 0,05–0,1 mg/kg (${faixaKg(p, 0.05, 0.1, 'mg', { casas: 1 })}) + fentanil 0,5–1 mcg/kg (${faixaKg(p, 0.5, 1, 'mcg')})`,
    () => 'Ativar o modo <b>SINCRONIZADO</b> e conferir a marcação sobre o QRS (reativar após cada choque em alguns aparelhos)',
    () => 'Anunciar "afastar" e verificar que ninguém toca no paciente nem na maca; O₂ afastado',
    () => 'Após: ECG, sinais vitais até recuperar a consciência. FA > 48 h: anticoagulação por 3 semanas antes (ou ETE) e 4 semanas depois · ' + link('fa', 'FA'),
  ],
  fontes: ['American Heart Association ACLS (2020/2023/2025): electrical therapies', USP],
};

// ============================================================ ENDÓCRINO
const criseAdrenal = {
  id: 'crise-adrenal', gravidade: 'vermelho',
  resumo: 'Choque refratário, hiponatremia, hipercalemia, hipoglicemia ou usuário de corticoide em estresse. Hidrocortisona 100 mg IV imediata, sem esperar exames.',
  secoes: [
    { titulo: 'Quando suspeitar', itens: [
      'Insuficiência adrenal conhecida ou uso crônico de corticoide (≥ 5 mg/dia de prednisona por > 3–4 semanas) com doença aguda, cirurgia, vômitos ou suspensão',
      'Hipotensão/choque refratário a volume e vasopressor, dor abdominal, vômitos, febre, confusão',
      'Laboratório: hiponatremia, hipercalemia (primária), hipoglicemia, eosinofilia',
    ] },
  ],
  prescricao: [
    () => 'Colher cortisol e ACTH, se possível, <b>sem atrasar o tratamento</b>',
    () => '<b>Hidrocortisona 100 mg IV em bolus</b>, depois 200 mg/24 h (50 mg IV 6/6 h ou infusão contínua)',
    () => '<b>SF 0,9% 1.000 mL na 1ª hora</b>, depois conforme a volemia; glicose se hipoglicemia (SG 5% na manutenção)',
    () => 'Tratar o fator desencadeante (infecção é o mais comum)',
    () => 'Melhora: reduzir a hidrocortisona em 1–3 dias até a dose de manutenção; fludrocortisona 0,1 mg/dia na primária quando a hidrocortisona ficar &lt; 50 mg/dia',
    () => 'Alta: orientar a dobrar a dose em doença febril (regras de dia doente), cartão de identificação, kit de hidrocortisona injetável',
  ],
  fontes: ['Bornstein SR et al. Diagnosis and treatment of primary adrenal insufficiency: Endocrine Society guideline. JCEM 2016', 'Arlt W et al. Society for Endocrinology: emergency management of acute adrenal insufficiency, 2016'],
};

const tireo = {
  id: 'tireo', gravidade: 'vermelho',
  resumo: 'Crise tireotóxica: betabloqueador, tionamida, iodo (após 1 h) e hidrocortisona. Coma mixedematoso: hidrocortisona antes da levotiroxina e suporte.',
  secoes: [
    { titulo: 'Crise tireotóxica', itens: [
      'Tireotoxicose + disfunção orgânica: febre alta, taquicardia/FA, IC, agitação/delirium, vômitos, diarreia, icterícia. Escore de Burch-Wartofsky ≥ 45 sugere crise',
      'Gatilhos: infecção, cirurgia, parto, iodo (contraste, amiodarona), suspensão de antitireoidiano',
    ] },
  ],
  prescricao: [
    () => '<b>Propranolol 60–80 mg VO/SNE de 4/4 h</b> (ou esmolol IV se instável; cautela na IC descompensada)',
    () => '<b>Propiltiouracil</b> 500–1.000 mg de ataque, depois 250 mg de 4/4 h (bloqueia também a conversão de T4 em T3) · ou <b>metimazol</b> 20 mg de 6/6 h',
    () => '<b>Iodo</b> ≥ 1 h após a tionamida: solução de Lugol 8–10 gotas de 6/6 h (ou iodeto de potássio saturado 5 gotas 6/6 h)',
    () => '<b>Hidrocortisona 100 mg IV de 8/8 h</b>',
    () => 'Resfriamento, paracetamol (evitar AAS: libera T4), hidratação, UTI; tratar o gatilho',
    () => '<b>Coma mixedematoso</b> (hipotermia, rebaixamento, hiponatremia, hipoventilação): hidrocortisona 100 mg IV 8/8 h <u>antes</u> da levotiroxina',
    () => 'Levotiroxina: 200–400 mcg IV de ataque, depois 50–100 mcg/dia. Sem a forma IV (comum no Brasil): 300–500 mcg via SNE de ataque, depois 50–100 mcg/dia. Doses menores em idoso/coronariopata',
    () => 'Coma mixedematoso: aquecimento passivo, suporte ventilatório (hipercapnia), corrigir hiponatremia e hipoglicemia, buscar infecção',
  ],
  fontes: ['Ross DS et al. 2016 ATA Guidelines for hyperthyroidism and other causes of thyrotoxicosis. Thyroid 2016', 'Jonklaas J et al. ATA Guidelines for the treatment of hypothyroidism. Thyroid 2014'],
};

// ============================================================ RENAL E ELETRÓLITOS
const hipocalemia = {
  id: 'hipocalemia', gravidade: 'amarelo',
  resumo: 'K &lt; 3,5 mEq/L. Repor por VO sempre que possível; IV se K &lt; 3,0, sintomas ou alteração de ECG. Corrigir o magnésio junto.',
  secoes: [
    { titulo: 'Avaliação', itens: [
      'ECG: onda U, achatamento de T, infra de ST, QT longo, arritmias (risco maior com digoxina ou cardiopatia)',
      'Sintomas: fraqueza, câimbras, íleo, paralisia, rabdomiólise',
      'Causas: perdas GI (vômitos, diarreia), diuréticos, hiperaldosteronismo, insulina/β2-agonista (desvio), hipomagnesemia, baixa ingestão',
    ] },
  ],
  prescricao: [
    () => 'Leve (3,0–3,4) e assintomática: KCl VO 40–100 mEq/dia divididos',
    () => 'K &lt; 3,0, sintomas ou ECG alterado: KCl IV, até 10 mEq/h em veia periférica (20 mEq/h em acesso central com monitorização)',
    () => 'Diluir em SF 0,9% (não em soro glicosado). Nunca em bolus',
    () => 'Repor magnésio se baixo: MgSO₄ 2 g IV em 1 h',
    () => 'Use a calculadora para a prescrição pronta com a velocidade e a via adequadas',
  ],
  fontes: ['Kardalas E et al. Hypokalemia: a clinical update. Endocr Connect 2018', USP],
};

const hiponatremia = {
  id: 'hiponatremia', gravidade: 'amarelo',
  resumo: 'A urgência é definida pelos sintomas. Graves: NaCl 3% em bolus. Sempre respeitar o limite de correção (8–10 mEq/L em 24 h).',
  secoes: [
    { titulo: 'Raciocínio diagnóstico', itens: [
      '1. Osmolalidade sérica: normal/alta → pseudo-hiponatremia ou hiperglicemia (corrigir Na pela glicose)',
      '2. Osmolalidade urinária &lt; 100: polidipsia primária, baixa ingestão de solutos (cerveja, "chá com torradas")',
      '3. Volemia e Na urinário: <b>hipovolêmica</b> (Na urinário &lt; 30: perdas extrarrenais; > 30: diuréticos, perda renal) · <b>euvolêmica</b> (SIADH, hipotireoidismo, insuficiência adrenal) · <b>hipervolêmica</b> (IC, cirrose, síndrome nefrótica, DRC)',
      'Sintomas graves (convulsão, coma, vômitos, insuficiência respiratória) = emergência, independentemente do valor',
    ] },
  ],
  prescricao: [
    () => '<b>Sintomas graves</b>: NaCl 3% 150 mL IV em 20 min, repetir até 2× (meta: +5 mEq/L)',
    () => 'Hipovolêmica: SF 0,9% · SIADH: restrição hídrica (&lt; 800–1.000 mL/dia), sal, ureia · hipervolêmica: restrição hídrica e diurético de alça',
    () => 'Limite: 10 mEq/L em 24 h (8 se alto risco de desmielinização). Dosar Na a cada 2–4 h no início',
    () => 'Correção excessiva: SG 5% ± desmopressina 2 mcg IV',
    () => 'Use a calculadora de sódio (Adrogué-Madias, volumes e vazões)',
  ],
  fontes: ['Spasovski G et al. Clinical practice guideline on hyponatraemia. Eur J Endocrinol 2014', 'Verbalis JG et al. Am J Med 2013'],
};

const hipernatremia = {
  id: 'hipernatremia', gravidade: 'amarelo',
  resumo: 'Déficit de água livre. Repor água (preferir via enteral) sem baixar o Na mais que 10 mEq/L em 24 h na forma crônica.',
  secoes: [
    { titulo: 'Causas', itens: [
      'Perda de água sem acesso à reposição (idoso acamado, demência, intubado), febre, perdas GI, diurese osmótica (hiperglicemia), diabetes insipidus (central ou nefrogênico)',
      'Sintomas: sede, confusão, letargia, convulsões, coma; hemorragia intracraniana se aguda e grave',
    ] },
  ],
  prescricao: [
    () => 'Hipovolemia com instabilidade: primeiro SF 0,9% até restaurar a perfusão',
    () => 'Depois, água livre: VO/SNE (preferível) ou SG 5% / SF 0,45% IV, somando as perdas contínuas',
    () => 'Velocidade: crônica até 10 mEq/L em 24 h; aguda (&lt; 48 h) até 1 mEq/L/h. Dosar Na a cada 4–6 h',
    () => 'Diabetes insipidus central: desmopressina',
    () => 'Use a calculadora de sódio (déficit de água livre e vazões)',
  ],
  fontes: ['Adrogué HJ, Madias NE. Hypernatremia. N Engl J Med 2000', USP],
};

const calcioMg = {
  id: 'calcio-mg', gravidade: 'amarelo',
  resumo: 'Hipocalcemia sintomática: gluconato de cálcio IV e corrigir o Mg. Hipercalcemia grave: SF 0,9%, bisfosfonato e calcitonina.',
  calc: [{
    id: 'ca-corr', titulo: 'Cálcio corrigido pela albumina',
    campos: [{ id: 'ca', label: 'Cálcio total', unid: 'mg/dL' }, { id: 'alb', label: 'Albumina', unid: 'g/dL' }],
    resultado(v) {
      if (v.ca == null || v.alb == null) return [];
      const cc = v.ca + 0.8 * (4 - v.alb);
      return [['Cálcio corrigido', `${fmt(cc, 1)} mg/dL`, cc < 8.5 ? 'Hipocalcemia (confirmar com cálcio iônico)' : cc > 10.5 ? (cc >= 14 ? 'Hipercalcemia grave (≥ 14)' : 'Hipercalcemia') : 'Normal']];
    },
  }],
  secoes: [
    { titulo: 'Hipocalcemia', itens: ['Parestesias periorais, câimbras, Chvostek/Trousseau, tetania, laringoespasmo, convulsões, QT longo', 'Causas: pós-tireoidectomia/paratireoidectomia, hipomagnesemia, deficiência de vitamina D, pancreatite, transfusão maciça, DRC'] },
    { titulo: 'Hipercalcemia', itens: ['Poliúria, desidratação, náuseas, constipação, confusão, encurtamento do QT', 'Causas: hiperparatireoidismo, neoplasia (90% dos casos juntos), granulomatosas, vitamina D, imobilização, tiazídico, lítio'] },
  ],
  prescricao: [
    () => '<b>Hipocalcemia sintomática</b>: gluconato de cálcio 10% 10–20 mL em SG 5% 50–100 mL IV em 10–20 min (repetir se necessário)',
    p => `Manutenção: gluconato de cálcio 10% 100 mL (≈ 930 mg de cálcio elementar) em SG 5% 1.000 mL; iniciar a 50 mL/h (≈ 0,5–1,5 mg/kg/h de cálcio elementar${peso(p) > 0 ? ` = ${c(0.5 * peso(p), 'mg/h')}–${c(1.5 * peso(p), 'mg/h')}` : ''}), titular pelo cálcio iônico a cada 4–6 h`,
    () => 'Corrigir o <b>magnésio</b> antes ou junto (sem isso o cálcio não sobe) · iniciar cálcio VO + calcitriol se a causa persistir',
    () => '<b>Hipercalcemia grave</b> (≥ 14 ou sintomática): SF 0,9% 200–300 mL/h (meta de diurese 100–150 mL/h), com cautela em IC/DRC',
    () => '<b>Ácido zoledrônico 4 mg IV em 15 min</b> (efeito em 2–4 dias; ajustar se ClCr &lt; 60) <i>ou</i> pamidronato 60–90 mg IV em 2–4 h',
    p => `<b>Calcitonina 4 UI/kg</b> = ${kg(p, 4, 'UI')} SC/IM de 12/12 h por até 48 h (efeito rápido e transitório) · furosemida só se houver hipervolemia · corticoide nas granulomatosas/linfoma · diálise se refratária ou insuficiência renal grave`,
    () => '<b>Hipomagnesemia</b>: MgSO₄ 2 g IV em 1 h (em 10–15 min se arritmia/torsades), depois 4–6 g/24 h se grave · <b>hipermagnesemia</b>: gluconato de cálcio 10% 10–20 mL IV, diurese, diálise',
  ],
  fontes: ['Cooper MS, Gittoes NJ. Diagnosis and management of hypocalcaemia. BMJ 2008', 'Walsh J et al. Society for Endocrinology: emergency management of acute hypercalcaemia, 2016', USP],
};

const lra = {
  id: 'lra', gravidade: 'amarelo',
  resumo: 'Estadiar pelo KDIGO, separar pré-renal, renal e pós-renal, retirar nefrotóxicos e reconhecer as indicações de diálise de urgência.',
  calc: [{
    id: 'kdigo', titulo: 'Estágio KDIGO pela creatinina',
    campos: [{ id: 'base', label: 'Creatinina basal', unid: 'mg/dL' }, { id: 'atual', label: 'Creatinina atual', unid: 'mg/dL' }],
    resultado(v) {
      if (v.base == null || v.atual == null || !(v.base > 0)) return [];
      const r = v.atual / v.base, d = v.atual - v.base;
      const est = (r >= 3 || v.atual >= 4) ? 3 : r >= 2 ? 2 : (r >= 1.5 || d >= 0.3) ? 1 : 0;
      return [['Relação atual/basal', `${fmt(r, 2)}×`, ''], ['Estágio', est ? `KDIGO ${est}` : 'Sem critério pela creatinina', est === 3 ? 'Inclui também: diálise iniciada' : '']];
    },
  }],
  secoes: [
    { titulo: 'Definição (KDIGO)', itens: [
      'Creatinina ↑ ≥ 0,3 mg/dL em 48 h, ou ≥ 1,5× a basal em 7 dias, ou diurese &lt; 0,5 mL/kg/h por 6 h',
      'Estágio 1: 1,5–1,9× · 2: 2,0–2,9× · 3: ≥ 3×, creatinina ≥ 4, diálise, ou anúria por 12 h',
    ] },
    { titulo: 'Diálise de urgência (AEIOU)', destaque: true, itens: [
      '<b>A</b>cidose metabólica grave refratária · <b>E</b>letrólitos: hipercalemia refratária · <b>I</b>ntoxicação dialisável (lítio, metanol, etilenoglicol, salicilato) · <b>O</b>verload: hipervolemia/EAP refratário a diurético · <b>U</b>remia: pericardite, encefalopatia, sangramento',
    ] },
  ],
  prescricao: [
    () => 'Avaliar a volemia; sondagem vesical/US de vias urinárias (descartar obstrução: desobstruir)',
    () => 'Exames: eletrólitos, gasometria, EAS (cilindros, proteinúria, hematúria), Na e creatinina urinários (FENa &lt; 1%: pré-renal; sem diurético), CPK, US renal',
    p => `Hipovolemia: cristaloide em alíquotas de 250–500 mL com reavaliação · meta de diurese ≥ 0,5 mL/kg/h = ${kg(p, 0.5, 'mL/h')}`,
    () => 'Suspender nefrotóxicos: AINE, IECA/BRA (temporariamente), aminoglicosídeo, contraste, metformina; ajustar todas as doses à função renal',
    () => 'Hipervolêmico com diurese: furosemida 40–80 mg IV (teste de estresse: 1–1,5 mg/kg; diurese &lt; 200 mL em 2 h prediz progressão)',
    () => 'Glomerulonefrite rapidamente progressiva (hematúria dismórfica, cilindros hemáticos), vasculite, microangiopatia: nefrologia urgente',
    () => 'Tratar a hipercalemia · ' + link('hipercalemia', 'hipercalemia'),
  ],
  fontes: ['KDIGO Clinical Practice Guideline for Acute Kidney Injury, 2012 (e atualização 2025/2026)', USP],
};

// ============================================================ GASTRO
const hdb = {
  id: 'hdb', gravidade: 'amarelo',
  resumo: 'A maioria para sozinha. Ressuscitar, excluir HDA se houver instabilidade, angio-TC no sangramento ativo instável e colonoscopia após preparo.',
  secoes: [
    { titulo: 'Avaliação', itens: [
      'Hematoquezia/enterorragia; causas: diverticular, angiodisplasia, colite isquêmica, pós-polipectomia, neoplasia, hemorroidas',
      '<b>Instabilidade + sangramento volumoso</b>: 10–15% são HDA → endoscopia alta primeiro (ureia elevada sugere HDA)',
      'Escore de Oakland ≤ 8: baixo risco, possível alta com colonoscopia ambulatorial',
    ] },
  ],
  prescricao: [
    () => '2 acessos calibrosos, cristaloide, tipagem; transfusão restritiva (Hb &lt; 7; &lt; 8 se doença cardiovascular)',
    () => 'Instável com sangramento ativo: <b>angio-TC</b> → embolização por radiologia intervencionista; cirurgia se falhar',
    () => 'Estável: <b>colonoscopia em até 24 h</b> após preparo intestinal (4–6 L de polietilenoglicol, por SNE se necessário)',
    () => 'Reverter anticoagulação nos sangramentos graves (ver ' + link('hda', 'HDA') + '); suspender AINE',
    () => 'Anorretal (hemorroidas, fissura): anuscopia; tratamento local',
  ],
  fontes: ['Oakland K et al. Diagnosis and management of acute lower GI bleeding: BSG guidelines. Gut 2019', 'Sengupta N et al. ACG Clinical Guideline: acute lower GI bleeding, 2023'],
};

const pancreatite = {
  id: 'pancreatite', gravidade: 'amarelo',
  resumo: 'Diagnóstico com 2 de 3 critérios. Hidratação moderada guiada por metas, analgesia, dieta precoce e tratamento da causa (biliar/hipertrigliceridemia).',
  secoes: [
    { titulo: 'Diagnóstico e gravidade', itens: [
      '2 de 3: dor epigástrica típica (em faixa) · lipase (ou amilase) ≥ 3× o limite superior · imagem compatível',
      'TC com contraste só se houver dúvida diagnóstica ou após 72 h sem melhora (necrose)',
      'Gravidade (Atlanta revisada): leve (sem falência orgânica) · moderada (falência transitória &lt; 48 h ou complicação local) · grave (falência persistente > 48 h). BISAP ≥ 3 = maior mortalidade',
      'Causa: US de abdome (cálculo), triglicérides, cálcio, álcool, medicamentos, pós-CPRE',
    ] },
  ],
  prescricao: [
    p => `<b>Ringer lactato</b>: bolus de 10 mL/kg (${kg(p, 10, 'mL')}) só se houver hipovolemia, depois <b>1,5 mL/kg/h</b> = ${kg(p, 1.5, 'mL/h')}; reavaliar a cada 3–6 h (evitar hidratação agressiva: estudo WATERFALL)`,
    () => 'Analgesia: dipirona 1 g IV 6/6 h + opioide (morfina, tramadol) conforme a dor',
    () => 'Antiemético; <b>dieta oral precoce</b> (em 24–48 h, conforme a tolerância), sem esperar a normalização da lipase. Enteral (SNE/SNJ) se não tolerar; evitar NPT',
    () => 'Antibiótico <u>não</u> profilático; só se houver infecção documentada (necrose infectada, colangite)',
    () => '<b>Colangite ou obstrução biliar persistente</b>: CPRE em até 24 h · biliar leve: colecistectomia na mesma internação',
    () => 'Hipertrigliceridemia (> 1.000 mg/dL): insulina em BIC com glicose; plasmaférese em casos selecionados',
  ],
  fontes: ['de-Madaria E et al. Aggressive or moderate fluid resuscitation in acute pancreatitis (WATERFALL). N Engl J Med 2022', 'Tenner S et al. ACG Guideline: management of acute pancreatitis, 2024'],
};

const enceHep = {
  id: 'ence-hep', gravidade: 'amarelo',
  resumo: 'Diagnóstico clínico em cirrótico. Procurar e tratar o fator precipitante; lactulose até 2–3 evacuações pastosas por dia.',
  secoes: [
    { titulo: 'Graus (West Haven)', itens: [
      'I: alteração de atenção, ciclo sono-vigília · II: letargia, desorientação, asterixis · III: sonolência, confusão grave · IV: coma',
      'Amônia sérica não é necessária para o diagnóstico (um valor normal ajuda a afastar)',
    ] },
    { titulo: 'Precipitantes (procurar sempre)', itens: ['Infecção (PBE: paracentese diagnóstica!), HDA, constipação, diurético/hipocalemia/alcalose, hiponatremia, desidratação, sedativos/opioides, insuficiência renal, TIPS'] },
  ],
  prescricao: [
    () => '<b>Lactulose 20–30 mL VO de 1/1–2/2 h até evacuar</b>, depois ajustar (geralmente 15–30 mL 2–4×/dia) para 2–3 evacuações pastosas/dia',
    () => 'Sem via oral: lactulose por SNE ou enema (300 mL de lactulose em 700 mL de água, retido por 30–60 min, 6/6 h)',
    () => '<b>Rifaximina 550 mg VO 12/12 h</b> como adjuvante (sobretudo em recorrência)',
    () => 'Grau III–IV: proteger a via aérea (IOT se Glasgow ≤ 8), cabeceira elevada, UTI',
    () => 'Corrigir K, Na e volemia; suspender sedativos; evitar benzodiazepínicos',
    () => 'Dieta: não restringir proteína (1,2–1,5 g/kg/dia); refeição noturna leve',
  ],
  fontes: ['Vilstrup H et al. Hepatic encephalopathy in chronic liver disease: AASLD/EASL Practice Guideline. Hepatology 2014', 'EASL Clinical Practice Guidelines on hepatic encephalopathy, 2022'],
};

// ============================================================ INFECTO
const itu = {
  id: 'itu', gravidade: 'amarelo',
  resumo: 'Cistite não complicada: tratamento curto VO. Pielonefrite: urocultura e ATB por 7 dias (quinolona) ou ceftriaxona se grave/internada.',
  secoes: [
    { titulo: 'Classificação', itens: [
      '<b>Cistite não complicada</b>: mulher não gestante, sem alteração do trato urinário: disúria, polaciúria, urgência, sem febre',
      '<b>Pielonefrite</b>: febre, dor lombar, Giordano, náuseas · <b>complicada</b>: homem, gestante, sonda, obstrução, cálculo, imunossupressão, DRC, procedimento urológico',
      'Bacteriúria assintomática: tratar só gestante e antes de procedimento urológico com sangramento de mucosa',
    ] },
  ],
  prescricao: [
    () => '<b>Cistite</b>: nitrofurantoína 100 mg VO 6/6 h por 5 dias <i>ou</i> fosfomicina 3 g VO dose única <i>ou</i> SMX-TMP 800/160 mg 12/12 h por 3 dias (se resistência local &lt; 20%)',
    () => '<b>Pielonefrite ambulatorial</b>: ciprofloxacino 500 mg VO 12/12 h por 7 dias (ou levofloxacino 750 mg/dia por 5 dias), com uma dose inicial de ceftriaxona 1 g IV/IM se a resistência local for alta',
    () => '<b>Pielonefrite internada</b>: ceftriaxona 1–2 g IV/dia, completar 7–14 dias (VO conforme a cultura)',
    () => 'Sepse/risco de ESBL (ATB recente, internação, sonda): meropenem 1 g IV 8/8 h (ou ertapenem 1 g/dia) · piperacilina-tazobactam 4,5 g 6/6 h · ' + link('sepse', 'sepse'),
    () => '<b>Gestante</b>: cefalexina 500 mg VO 6/6 h por 7 dias, amoxicilina-clavulanato, nitrofurantoína (evitar no 3º trimestre a termo) ou fosfomicina · pielonefrite na gestação: internar e ceftriaxona',
    () => '<b>Homem</b>: tratar como complicada (7 dias; 14 se não melhora rápida); prostatite: quinolona por 2–4 semanas',
    () => 'Urocultura antes do ATB (exceto cistite não complicada típica) · US se suspeita de obstrução, sem melhora em 48–72 h ou recorrência',
  ],
  fontes: ['Gupta K et al. IDSA/ESCMID guideline: acute uncomplicated cystitis and pyelonephritis in women. Clin Infect Dis 2011 (atualização IDSA 2025)', 'Ministério da Saúde/ANVISA: resistência antimicrobiana local'],
};

const neutropenia = {
  id: 'neutropenia', gravidade: 'vermelho',
  resumo: 'Febre + neutrófilos &lt; 500 é emergência: culturas e betalactâmico antipseudomonas em até 60 min.',
  secoes: [
    { titulo: 'Definição e risco', itens: [
      'Temperatura ≥ 38,3 °C uma vez ou ≥ 38 °C por 1 h + neutrófilos &lt; 500/mm³ (ou &lt; 1.000 com queda prevista para &lt; 500 em 48 h)',
      'Escore MASCC ≥ 21: baixo risco (pode ser considerado tratamento VO/ambulatorial selecionado)',
      'Exame cuidadoso de pele, cateter, boca, períneo (sem toque retal); RX de tórax',
    ] },
  ],
  prescricao: [
    () => 'Hemoculturas: 2 pares (periférica + cada lúmen do cateter), urocultura, culturas dirigidas',
    () => '<b>Cefepima 2 g IV de 8/8 h</b> em até 60 min · alternativas: piperacilina-tazobactam 4,5 g IV 6/6 h, ou meropenem 1 g IV 8/8 h (sepse grave, colonização por ESBL)',
    p => `+ <b>vancomicina</b> (ataque 25 mg/kg = ${kg(p, 25, 'mg', { max: 3000 })}) se instabilidade hemodinâmica, infecção de cateter ou pele, pneumonia, colonização por MRSA ou mucosite grave com profilaxia por quinolona`,
    () => 'Baixo risco, ambulatorial (selecionados, com acesso rápido ao hospital): ciprofloxacino 500 mg VO 12/12 h + amoxicilina-clavulanato 875/125 mg 12/12 h',
    () => 'Febre persistente por 4–7 dias apesar do ATB: investigar fungo (TC de tórax, galactomanana) e considerar antifúngico empírico',
    () => 'Isolamento protetor; sem toque retal; avaliar fator estimulador de colônias com a oncologia',
  ],
  fontes: ['Freifeld AG et al. IDSA Clinical practice guideline for antimicrobial use in neutropenic patients with cancer. Clin Infect Dis 2011', 'Taplitz RA et al. ASCO/IDSA Outpatient management of fever and neutropenia, 2018'],
};

// ============================================================ TÓXICO / ALERGIA
const angioedema = {
  id: 'angioedema', gravidade: 'vermelho',
  resumo: 'Via aérea primeiro. Diferenciar o histaminérgico (com urticária: trata como alergia/anafilaxia) do bradicinérgico (IECA, hereditário: não responde a adrenalina e corticoide).',
  secoes: [
    { titulo: 'Diferenciação', itens: [
      '<b>Histaminérgico</b>: com urticária/prurido, gatilho alérgico; responde a anti-H1, corticoide e adrenalina',
      '<b>Bradicinérgico</b>: sem urticária, edema de lábio/língua/face/intestino; uso de <b>IECA</b> (a qualquer momento), angioedema hereditário (história familiar, crises recorrentes, C4 baixo)',
      'Sinais de alarme: estridor, voz alterada, disfagia, sialorreia, edema de língua/assoalho da boca',
    ] },
  ],
  prescricao: [
    () => 'Avaliar a via aérea precocemente (nasofibroscopia); material de via aérea difícil e cricotireoidostomia prontos; IOT acordado por fibroscopia pelo mais experiente se houver progressão',
    () => '<b>Histaminérgico</b>: anti-H1, corticoide; adrenalina IM se houver sinais sistêmicos/via aérea · ' + link('anafilaxia', 'anafilaxia'),
    () => '<b>Por IECA</b>: suspender o IECA definitivamente (BRA com cautela); adrenalina, anti-H1 e corticoide podem ser tentados, mas costumam falhar',
    () => 'Bradicinérgico grave: <b>icatibanto 30 mg SC</b> (repetir em 6 h se necessário), se disponível',
    p => `Angioedema hereditário: <b>concentrado de inibidor de C1 esterase 20 UI/kg</b> = ${kg(p, 20, 'UI')} IV · sem acesso a esses: plasma fresco congelado 2 unidades (10 mL/kg)`,
    () => 'Observar por pelo menos 6–12 h (24 h se houve acometimento de via aérea)',
  ],
  fontes: ['Maurer M et al. WAO/EAACI guideline for the management of hereditary angioedema, 2021', 'Long BJ et al. Evaluation and management of angioedema in the ED. West J Emerg Med 2019'],
};

const intox = {
  id: 'intox', gravidade: 'vermelho',
  resumo: 'ABCDE e suporte primeiro. Reconhecer a toxíndrome, descontaminar quando indicado, usar o antídoto certo e ligar para o CIATox.',
  secoes: [
    { titulo: 'Toxíndromes', itens: [
      '<b>Simpatomimética</b> (cocaína, anfetaminas): taquicardia, HAS, hipertermia, midríase, sudorese, agitação',
      '<b>Anticolinérgica</b> (tricíclicos, anti-histamínicos): taquicardia, hipertermia, midríase, pele seca e vermelha, retenção urinária, delirium',
      '<b>Colinérgica</b> (organofosforados, carbamatos): miose, sialorreia, broncorreia, bradicardia, diarreia, fasciculações',
      '<b>Opioide</b>: miose, bradipneia, coma · <b>sedativo-hipnótica</b>: coma com sinais vitais mais preservados',
      '<b>Serotoninérgica</b>: clônus (induzível/ocular), hiperreflexia, hipertermia, agitação, diarreia',
    ] },
    { titulo: 'Antídotos principais', destaque: true, itens: [
      'Paracetamol → N-acetilcisteína · opioide → naloxona · BZD → flumazenil (raramente) · organofosforado → atropina ± pralidoxima',
      'Betabloqueador → glucagon, insulina em dose alta · bloqueador de canal de cálcio → cálcio IV, insulina em dose alta · digoxina → anticorpo antidigoxina',
      'Tricíclico (QRS > 100 ms) → bicarbonato de sódio 8,4% 1–2 mEq/kg em bolus · metanol/etilenoglicol → fomepizol ou etanol + hemodiálise',
      'Cianeto (fumaça) → hidroxocobalamina 5 g IV · metemoglobinemia → azul de metileno 1–2 mg/kg · monóxido de carbono → O₂ 100% (hiperbárica se grave)',
      'Isoniazida → piridoxina · ferro → deferoxamina · heparina → protamina · varfarina → vitamina K (+ CCP se sangramento) · lítio, salicilato → hemodiálise',
    ] },
  ],
  prescricao: [
    () => 'ABCDE, monitorização, glicemia capilar, ECG (QRS, QT), temperatura',
    () => 'Exames: eletrólitos, gasometria (ânion gap e gap osmolar), função renal/hepática, CPK, <b>paracetamol e salicilato séricos</b> (coingestão silenciosa), etanol, β-hCG',
    p => `<b>Carvão ativado 1 g/kg</b> = ${kg(p, 1, 'g', { max: 50 })} (máx. 50 g) VO/SNG, até 1 h após a ingestão de substância adsorvível, com via aérea protegida. <u>Não</u> usar em: cáusticos, hidrocarbonetos, álcoois, ferro, lítio, rebaixamento sem IOT`,
    () => 'Lavagem gástrica raramente indicada; irrigação intestinal total em pacotes de droga, ferro ou liberação prolongada (com toxicologista)',
    () => 'Convulsão tóxica: benzodiazepínico · hipertermia/agitação simpatomimética: benzodiazepínico e resfriamento',
    () => 'Ligar para o <b>CIATox 0800 722 6001</b> · notificação compulsória · avaliação psiquiátrica se intencional',
  ],
  fontes: ['Goldfrank\'s Toxicologic Emergencies, 11ª ed.', CIATOX, USP],
};

const intoxParacetamol = {
  id: 'intox-paracetamol', gravidade: 'vermelho',
  resumo: 'Dose tóxica ≥ 150 mg/kg. Nível sérico com 4 h no nomograma; N-acetilcisteína IV muito eficaz se iniciada em até 8–10 h.',
  secoes: [
    { titulo: 'Avaliação', itens: [
      'Dose potencialmente tóxica: ≥ 150 mg/kg (ou ≥ 7,5–10 g) em 24 h; risco maior em etilista, desnutrido, indutor enzimático',
      'Paracetamol sérico <b>4 h após a ingestão</b> (ou assim que possível depois disso) → nomograma de Rumack-Matthew (linha de tratamento: 150 mcg/mL em 4 h)',
      'TGO/TGP, INR, creatinina, glicemia, gasometria (lactato)',
    ] },
    { titulo: 'Indicações de N-acetilcisteína', destaque: true, itens: [
      'Nível acima da linha de tratamento',
      'Ingestão ≥ 150 mg/kg e nível indisponível até 8 h após a ingestão',
      'Horário desconhecido, ingestão escalonada ou > 24 h com nível detectável ou transaminases elevadas',
    ] },
  ],
  prescricao: [
    p => `Carvão ativado 1 g/kg = ${kg(p, 1, 'g', { max: 50 })} se ingestão há &lt; 1–2 h e via aérea protegida`,
    p => { const w = peso(p); if (!(w > 0)) return `<b>NAC IV (esquema de 21 h)</b>: 150 mg/kg em 1 h, 50 mg/kg em 4 h, 100 mg/kg em 16 h · ${FALTA}`; const wc = Math.min(w, 100); return `<b>NAC IV (21 h)</b>${w > 100 ? ' <span class="tag-max">peso limitado a 100 kg</span>' : ''}: 1ª bolsa ${c(150 * wc, 'mg')} em SG 5% 200 mL em 1 h → 2ª ${c(50 * wc, 'mg')} em SG 5% 500 mL em 4 h → 3ª ${c(100 * wc, 'mg')} em SG 5% 1.000 mL em 16 h`; },
    p => { const w = peso(p); if (!(w > 0)) return 'Alternativa (2 bolsas, SNAP): 200 mg/kg em 4 h + 100 mg/kg em 16 h, com menos reações'; const wc = Math.min(w, 100); return `Alternativa (2 bolsas): ${c(200 * wc, 'mg')} em 4 h + ${c(100 * wc, 'mg')} em 16 h (menos reações anafilactoides)`; },
    p => `NAC VO (se IV indisponível): 140 mg/kg = ${kg(p, 140, 'mg')}, depois 70 mg/kg (${kg(p, 70, 'mg')}) de 4/4 h por 17 doses`,
    () => 'Reação anafilactoide (rubor, urticária, broncoespasmo): pausar, anti-H1, reiniciar mais devagar. Não é alergia verdadeira',
    () => 'Ao fim: repetir paracetamol e TGP/INR. Manter NAC se TGP subindo, INR > 2 ou paracetamol detectável · insuficiência hepática: centro de transplante (critérios do King\'s College)',
  ],
  fontes: ['Chiew AL et al. Updated guidelines for the management of paracetamol poisoning in Australia and New Zealand. Med J Aust 2020', 'Dart RC et al. Management of acetaminophen poisoning in the US and Canada: a consensus statement. JAMA Netw Open 2023', CIATOX],
};

const intoxOrgano = {
  id: 'intox-organofosforado', gravidade: 'vermelho',
  resumo: 'Síndrome colinérgica: descontaminar com EPI, atropina em doses dobradas até secar as secreções, suporte ventilatório. Pralidoxima no organofosforado.',
  secoes: [
    { titulo: 'Reconhecimento', itens: [
      'Muscarínico: miose, sialorreia, lacrimejamento, <b>broncorreia e broncoespasmo</b>, bradicardia, vômitos, diarreia, incontinência',
      'Nicotínico: fasciculações, fraqueza, paralisia (inclusive respiratória), taquicardia, HAS · SNC: confusão, convulsões, coma',
      '"Chumbinho" no Brasil geralmente é <b>carbamato</b> (aldicarbe): quadro semelhante, mais curto; pralidoxima não indicada',
      'Colinesterase eritrocitária/plasmática baixa confirma (não esperar o resultado)',
    ] },
  ],
  prescricao: [
    () => 'Equipe com EPI; retirar as roupas e lavar a pele com água e sabão; O₂, aspiração; IOT se insuficiência respiratória (<u>evitar succinilcolina</u>: usar rocurônio)',
    () => '<b>Atropina 1–2 mg IV</b> (2–5 mg se grave), <b>dobrar a dose a cada 5 min</b> até a atropinização: ausculta pulmonar limpa, FC > 80, PAS > 80, pupilas sem miose puntiforme, pele seca. A taquicardia não contraindica',
    () => 'Manutenção: infusão de 10–20% da dose total de atropina usada na atropinização, por hora; ajustar conforme as secreções e sinais de intoxicação atropínica (delirium, hipertermia, íleo)',
    p => `<b>Organofosforado</b>: pralidoxima 30 mg/kg = ${kg(p, 30, 'mg', { max: 2000 })} IV em 30 min, depois 8–10 mg/kg/h (${faixaKg(p, 8, 10, 'mg/h')}). Não substitui a atropina`,
    () => 'Convulsão: diazepam 10 mg IV (repetir) · monitorizar por 24–48 h (síndrome intermediária: fraqueza proximal e respiratória em 1–4 dias)',
    () => 'Carvão ativado só se ingestão recente e via aérea protegida · CIATox 0800 722 6001 · notificação compulsória',
  ],
  fontes: ['Eddleston M et al. Management of acute organophosphorus pesticide poisoning. Lancet 2008', 'Ministério da Saúde: Diretrizes para o diagnóstico e tratamento de intoxicações por agrotóxicos', CIATOX],
};

// ============================================================ PROCEDIMENTOS
const sri = {
  id: 'sri', gravidade: 'vermelho',
  resumo: 'Preparar, pré-oxigenar, otimizar a hemodinâmica, induzir e paralisar quase simultaneamente, confirmar com capnografia e sedar.',
  secoes: [
    { titulo: 'Indicações', itens: [
      'Falha em manter ou proteger a via aérea (Glasgow ≤ 8, vômitos, sangramento), falha de oxigenação/ventilação, curso clínico previsto (deterioração, transporte)',
    ] },
    { titulo: 'Os 7 Ps', destaque: true, itens: [
      '<b>Preparação</b> (material, plano B e C, via aérea difícil: LEMON) · <b>Pré-oxigenação</b> 3–5 min · <b>Pré-tratamento/otimização</b> (volume, vasopressor, push-dose)',
      '<b>Paralisia com indução</b> · <b>Posicionamento</b> (rampa, orelha-esterno) · <b>Passagem</b> do tubo com confirmação (capnografia) · <b>Pós-intubação</b> (sedação, ventilação, RX)',
    ] },
  ],
  prescricao: [
    () => 'Doses e volumes por peso de cada droga na calculadora de SRI (botão acima)',
    () => 'Indutor: etomidato 0,3 mg/kg ou cetamina 1–2 mg/kg (instáveis) · propofol 1–2,5 mg/kg (estáveis)',
    () => 'Bloqueador: rocurônio 1,2 mg/kg ou succinilcolina 1,5 mg/kg (conferir as contraindicações)',
    () => 'Falha: máscara laríngea/supraglótico, ventilar e chamar ajuda; "não intubo, não oxigeno" → cricotireoidostomia',
  ],
  fontes: ['Walls RM. Manual of Emergency Airway Management, 6ª ed.', 'Difficult Airway Society guidelines', USP],
};

const sedacao = {
  id: 'sedacao', gravidade: 'amarelo',
  resumo: 'Analgesia primeiro (analgossedação), sedação leve com meta de RASS 0 a −2, reavaliar diariamente e monitorar delirium.',
  secoes: [
    { titulo: 'RASS', itens: [
      '+4 combativo · +3 muito agitado · +2 agitado · +1 inquieto · <b>0 alerta e calmo</b> · −1 sonolento · −2 sedação leve · −3 moderada · −4 profunda · −5 sem resposta',
      'Meta usual: RASS 0 a −2. Sedação profunda (−4/−5) só se houver indicação: SDRA grave com assincronia, bloqueio neuromuscular, HIC, estado de mal',
    ] },
  ],
  prescricao: [
    () => '<b>Analgesia</b>: fentanil 0,5–3 mcg/kg/h (bolus de 0,5–1 mcg/kg se houver dor)',
    () => '<b>Sedação</b>: propofol 0,3–4 mg/kg/h (preferível ao midazolam) ou dexmedetomidina 0,2–1,4 mcg/kg/h (sedação leve); midazolam 0,02–0,2 mg/kg/h se necessário',
    () => 'Cetamina 0,1–0,3 mg/kg/h como adjuvante analgésico (poupa opioide, útil no broncoespasmo)',
    () => 'Despertar diário com teste de respiração espontânea; CAM-ICU para delirium; mobilização precoce',
    () => 'Use a calculadora de BIC para converter dose ↔ mL/h',
  ],
  fontes: ['Devlin JW et al. Clinical practice guidelines for PADIS (pain, agitation/sedation, delirium, immobility, sleep) in adult ICU patients. Crit Care Med 2018'],
};

export const CONDUTAS_B = [avch, hsa, cefaleia, vertigem, rnc, meningite, dissecacao, tamponamento, pnx, cardioversao,
  criseAdrenal, tireo, hipocalemia, hiponatremia, hipernatremia, calcioMg, lra, hdb, pancreatite, enceHep, itu, neutropenia,
  angioedema, intox, intoxParacetamol, intoxOrgano, sri, sedacao];
