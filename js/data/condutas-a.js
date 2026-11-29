// EmergêncIA — Fase 4A: condutas completas (bloco A)
// HTML confiável. Use &lt; para "menor que" dentro do texto.
import { FALTA, peso, idade, fmt, clcr, kg, faixaKg, c, bic, link } from './helpers.js';

const USP = 'Medicina de Emergência: abordagem prática, HC-FMUSP, 18ª ed. (Drive)';

// ============================================================
const hipercalemia = {
  id: 'hipercalemia',
  gravidade: 'vermelho',
  resumo: 'K > 5,5 mEq/L. Prioridades: ECG, estabilizar a membrana com cálcio, deslocar o K para dentro da célula e removê-lo do corpo.',
  secoes: [
    { titulo: 'Classificação e ECG', itens: [
      'Leve 5,5–5,9 · moderada 6,0–6,4 · <b>grave ≥ 6,5</b> ou qualquer alteração de ECG',
      'ECG: T apiculada → PR longo, P achatada → QRS largo → onda sinusoidal → FV/assistolia (o ECG pode ser normal mesmo com K alto)',
      'Excluir pseudo-hipercalemia (hemólise, garrote prolongado, leucocitose/trombocitose extremas): repetir com gasometria',
    ] },
    { titulo: 'Causas', itens: [
      'Lesão renal aguda/DRC, IECA/BRA, espironolactona, AINE, trimetoprim, heparina, betabloqueador, digoxina',
      'Acidose, CAD, rabdomiólise, lise tumoral, hemólise, sangramento digestivo, insuficiência adrenal',
    ] },
  ],
  prescricao: [
    () => '<b>Monitorização cardíaca contínua</b> e ECG seriado',
    () => '<b>Gluconato de cálcio 10% 30 mL IV em 5–10 min</b> se houver alteração de ECG ou K ≥ 6,5. Repetir em 5–10 min se o ECG persistir alterado (efeito dura 30–60 min). Alternativa em acesso central: cloreto de cálcio 10% 10 mL. Digitalizado: infundir em 20–30 min',
    () => '<b>Insulina regular 10 UI + glicose 50% 50 mL (25 g) IV em 15 min</b> (ou SG 10% 250 mL em 30 min). Se a glicemia for > 250 mg/dL, insulina sem glicose',
    () => 'Glicemia capilar 1/1 h por 6 h (hipoglicemia tardia). Glicemia pré-tratamento &lt; 126 mg/dL: manter SG 10% 50 mL/h por 5 h',
    () => '<b>Salbutamol 10–20 mg por nebulização</b> (solução 5 mg/mL: 2–4 mL em SF 3 mL) em 10 min. Adjuvante: soma ao efeito da insulina',
    () => 'Bicarbonato de sódio 8,4% 100 mL IV em 30 min apenas se houver acidose metabólica (pH &lt; 7,2) com volemia adequada',
    p => `Remover: furosemida 40–80 mg IV se houver diurese e não estiver hipovolêmico · ciclossilicato de zircônio 10 g VO 8/8 h (início em 1 h) <i>ou</i> poliestirenossulfonato de cálcio 30 g VO 8/8 h (lento)`,
    () => '<b>Diálise</b>: refratária, K ≥ 6,5 persistente, LRA oligúrica/DRC terminal, acidose grave, rabdomiólise ou lise tumoral',
    () => 'Suspender IECA/BRA, espironolactona, AINE, suplementos de K e heparina. Dosar K em 1, 2, 4 e 6 h',
  ],
  fontes: ['UK Kidney Association. Clinical Practice Guidelines: Treatment of Acute Hyperkalaemia in Adults, 2023', 'KDIGO Controversies Conference on potassium, 2020', USP],
};

// ============================================================
const hipoglicemia = {
  id: 'hipoglicemia',
  gravidade: 'vermelho',
  resumo: 'Glicemia &lt; 70 mg/dL. Corrigir já: oral se consciente; glicose IV ou glucagon se não. Tiamina antes da glicose no etilista/desnutrido.',
  secoes: [
    { titulo: 'Classificação (ADA)', itens: [
      'Nível 1: 54–69 mg/dL · <b>nível 2: &lt; 54</b> · <b>nível 3</b>: alteração de consciência ou necessidade de ajuda de terceiros, independentemente do valor',
      'Sintomas: tremor, sudorese, palpitação, fome → confusão, convulsão, déficit focal (simula AVC), coma',
    ] },
  ],
  prescricao: [
    () => '<b>Consciente e deglutindo</b>: 15–20 g de carboidrato simples VO (150 mL de suco ou refrigerante comum, 1 colher de sopa de açúcar). Repetir a glicemia em 15 min e repetir até > 70 (regra dos 15)',
    () => 'Etilista, desnutrido, hiperêmese ou bariátrico: <b>tiamina 100 mg IV</b> antes ou junto com a glicose (prevenção de Wernicke)',
    () => '<b>Inconsciente ou sem via oral: glicose 50% 50 mL IV</b> (25 g; ou 30–60 mL), em veia calibrosa, seguida de flush. Glicemia em 15 min e repetir se necessário',
    () => 'Sem acesso venoso: <b>glucagon 1 mg IM ou SC</b> (ou 3 mg intranasal). Pouco eficaz em hepatopatia, etilismo e jejum prolongado',
    () => 'Após recuperar: alimentar e manter SG 10% 80–100 mL/h se a causa persistir (insulina de ação longa, sulfonilureia, insuficiência renal/hepática, sepse)',
    () => 'Glicemia capilar a cada 1–2 h nas primeiras horas',
  ],
  secoesFinais: [
    { titulo: 'Atenção', itens: [
      '<b>Sulfonilureia</b> (glibenclamida, glimepirida): hipoglicemia prolongada e recorrente. Internar e observar por 24 h; refratária: octreotida 50 mcg SC 6/6 h',
      'Insulina de ação longa ou overdose intencional: observação prolongada',
      'Investigar a causa: erro de dose, refeição omitida, exercício, álcool, função renal, sepse, insuficiência adrenal, insulinoma',
      'Alta só após glicemia estável, alimentação e explicação da causa',
    ] },
  ],
  fontes: ['American Diabetes Association. Standards of Care in Diabetes 2025: Glycemic goals and hypoglycemia', 'Diretriz da Sociedade Brasileira de Diabetes 2024', USP],
};

// ============================================================
const ehh = {
  id: 'ehh',
  gravidade: 'vermelho',
  resumo: 'Hiperglicemia extrema + hiperosmolalidade, com pouca cetose. O pilar é o volume; a insulina vem depois e em dose menor.',
  calc: [{
    id: 'ehh-lab', titulo: 'Calculadora: Na corrigido e osmolalidade',
    campos: [{ id: 'glic', label: 'Glicemia', unid: 'mg/dL' }, { id: 'na', label: 'Sódio', unid: 'mEq/L' }],
    resultado(v) {
      const out = [];
      if (v.glic != null && v.na != null) {
        const nc = v.na + 1.6 * Math.max(0, v.glic - 100) / 100;
        const osm = 2 * v.na + v.glic / 18;
        out.push(['Na corrigido', `${fmt(nc)} mEq/L`, nc > 145 ? 'Alto: após a 1ª hora, considerar SF 0,45%' : 'Manter SF 0,9%']);
        out.push(['Osmolalidade efetiva', `${fmt(osm, 0)} mOsm/kg`, osm > 300 ? 'Compatível com EHH (> 300)' : '']);
      }
      return out;
    },
  }],
  secoes: [
    { titulo: 'Diagnóstico (ADA/EASD 2024)', itens: [
      'Glicemia ≥ 600 mg/dL · osmolalidade efetiva > 300 mOsm/kg (ou total > 320)',
      'Sem cetoacidose importante: cetonemia &lt; 3,0 mmol/L, pH ≥ 7,3 e HCO₃ ≥ 15',
      'Quadro misto CAD + EHH é comum: tratar os dois componentes',
      'Típico: idoso, DM2, desidratação grave, rebaixamento de consciência; buscar infecção, IAM, AVC, drogas (corticoide, tiazídico)',
    ] },
  ],
  prescricao: [
    p => `<b>SF 0,9% 1.000–1.500 mL na 1ª hora</b> (15–20 mL/kg = ${faixaKg(p, 15, 20, 'mL')}); depois 250–500 mL/h guiado pelo Na corrigido, pela volemia e pela diurese`,
    () => 'Meta: queda da osmolalidade de 3–8 mOsm/kg/h e da glicemia de 50–75 mg/dL/h. Cuidado com cardiopatas e renais (reavaliar a congestão)',
    () => 'Potássio: mesmas regras da CAD (K &lt; 3,5 → repor antes da insulina; 3,5–5,0 → 20–30 mEq por litro; > 5,0 → não repor)',
    p => `<b>Insulina regular em BIC 0,05 UI/kg/h</b> = <b class="calc">${peso(p) > 0 ? fmt(0.05 * peso(p), 1) + ' mL/h' : 'informe o peso'}</b> (solução 1 UI/mL), iniciar quando a glicemia parar de cair só com o volume (ou antes, se houver cetose importante) · <a href="#/c/calc-bic/insulina">BIC ›</a>`,
    () => 'Glicemia &lt; 300 mg/dL: associar SG 5% e manter a glicemia em 250–300 até a melhora do estado mental e da osmolalidade',
    () => '<b>Profilaxia de TEV</b> (risco trombótico alto), salvo contraindicação',
    () => 'Glicemia capilar 1/1 h · Na, K, osmolalidade a cada 2–4 h · diurese horária',
  ],
  secoesFinais: [
    { titulo: 'Resolução', itens: ['Osmolalidade &lt; 300 mOsm/kg, glicemia &lt; 250, diurese adequada e recuperação do estado mental', 'Transição para insulina SC como na CAD (basal 1–2 h antes de desligar a BIC) · ' + link('cad', 'conduta de CAD')] },
  ],
  fontes: ['Umpierrez GE et al. Hyperglycemic crises in adults with diabetes: a consensus report. Diabetes Care 2024;47:1257–1275', USP],
};

// ============================================================
const asma = {
  id: 'asma',
  gravidade: 'vermelho',
  resumo: 'Broncodilatador de curta ação repetido, corticoide sistêmico precoce e O₂ com alvo de 93–95%. Reavaliar a cada 20–60 min.',
  secoes: [
    { titulo: 'Gravidade (GINA)', destaque: true, itens: [
      '<b>Leve/moderada</b>: fala frases, prefere sentar, FR aumentada, FC 100–120, SatO₂ 90–95%, PFE > 50%',
      '<b>Grave</b>: fala palavras, curvado para frente, agitado, FR > 30, uso de musculatura acessória, FC > 120, SatO₂ &lt; 90%, PFE ≤ 50%',
      '<b>Ameaça à vida</b>: sonolência, confusão, tórax silencioso, bradicardia, cianose, hipercapnia (PaCO₂ normal ou alta em crise grave é sinal de exaustão)',
    ] },
  ],
  prescricao: [
    () => 'O₂ por cateter ou máscara com alvo de <b>SatO₂ 93–95%</b>',
    () => '<b>Salbutamol spray 100 mcg: 4–10 jatos com espaçador a cada 20 min na 1ª hora</b>; depois conforme a resposta',
    () => 'ou nebulização com O₂ 6–8 L/min: salbutamol 5 mg (1 mL = 20 gotas da solução 5 mg/mL) <i>ou</i> fenoterol 10 gotas, em SF 0,9% 3–5 mL, a cada 20 min ×3',
    () => 'Crise grave: associar <b>brometo de ipratrópio</b> 500 mcg (40 gotas da solução 0,25 mg/mL) na nebulização, ou 4–8 jatos de 20 mcg, a cada 20 min ×3',
    p => `<b>Corticoide sistêmico na 1ª hora</b>: prednisona 40–50 mg VO (equivalente: prednisolona) <i>ou</i> metilprednisolona 40–80 mg IV / hidrocortisona 200 mg IV se não puder deglutir`,
    () => 'Grave ou sem resposta após 1 h: <b>sulfato de magnésio 2 g IV em 20 min</b> (MgSO₄ 50% 4 mL em SF 0,9% 100 mL)',
    () => 'Evitar sedativos. Não usar aminofilina de rotina',
    () => 'Reavaliar em 1 h: sintomas, FR, SatO₂, PFE (meta > 60–80% do previsto)',
  ],
  secoesFinais: [
    { titulo: 'Falência respiratória e IOT', itens: [
      'Sinais: rebaixamento, exaustão, tórax silencioso, PaCO₂ em ascensão → UTI',
      'IOT pelo mais experiente: indução com <b>cetamina</b> (broncodilatadora) · <a href="#/c/calc-sri">SRI ›</a>',
      'Ventilação: FR baixa (10–12), VC 6–8 mL/kg, tempo expiratório longo (I:E 1:4–1:5), tolerar hipercapnia; atenção a auto-PEEP e pneumotórax',
    ] },
    { titulo: 'Alta', itens: [
      'Critérios: melhora sustentada por 1 h após o último broncodilatador, PFE > 60–80%, SatO₂ > 94% em ar ambiente',
      'Prednisona 40–50 mg/dia por 5–7 dias · iniciar ou intensificar corticoide inalatório (preferir budesonida-formoterol como manutenção e resgate) · revisar a técnica inalatória · retorno em 2–7 dias',
    ] },
  ],
  fontes: ['Global Initiative for Asthma (GINA) 2024: management of exacerbations', 'Sociedade Brasileira de Pneumologia e Tisiologia: Recomendações para o manejo da asma 2020', USP],
};

// ============================================================
const dpoc = {
  id: 'dpoc',
  gravidade: 'amarelo',
  resumo: 'Broncodilatador, corticoide por 5 dias, antibiótico se escarro purulento, O₂ controlado (88–92%) e VNI na acidose respiratória.',
  secoes: [
    { titulo: 'Avaliação', itens: [
      'Piora aguda de dispneia, tosse e/ou escarro. Diferenciais: pneumonia, TEP, IC, pneumotórax, SCA, arritmia',
      'Gasometria arterial (pH e PaCO₂), RX de tórax, ECG, hemograma, BNP/troponina conforme suspeita',
    ] },
  ],
  prescricao: [
    () => 'O₂ controlado com alvo de <b>SatO₂ 88–92%</b> (cateter 1–2 L/min ou máscara de Venturi 24–28%). Gasometria 30–60 min após o início',
    () => '<b>Salbutamol</b> 4–8 jatos de 100 mcg com espaçador (ou nebulização com 5 mg, 20 gotas) <b>+ ipratrópio</b> 4–8 jatos de 20 mcg (ou 500 mcg, 40 gotas) a cada 1 h nas primeiras 2–3 h, depois a cada 4–6 h. Nebulizar com ar comprimido se houver hipercapnia',
    () => '<b>Prednisona 40 mg VO 1×/dia por 5 dias</b> (ou metilprednisolona 40 mg IV se não puder deglutir)',
    () => '<b>Antibiótico</b> se escarro purulento + aumento da dispneia e/ou do volume do escarro, ou em VNI/VM: amoxicilina-clavulanato 875/125 mg VO 12/12 h <i>ou</i> azitromicina 500 mg/dia por 3 dias <i>ou</i> doxiciclina 100 mg 12/12 h, por 5 dias',
    () => 'Risco de Pseudomonas (uso recente de ATB, internações frequentes, VEF₁ &lt; 30%, colonização): levofloxacino 750 mg/dia ou cefepima 2 g IV 8/8 h',
    () => 'Profilaxia de TEV se internado',
  ],
  secoesFinais: [
    { titulo: 'VNI e IOT', destaque: true, itens: [
      '<b>VNI indicada</b>: pH ≤ 7,35 com PaCO₂ ≥ 45 mmHg, ou dispneia grave com fadiga',
      'BiPAP: iniciar com IPAP 10–12 / EPAP 4–5 cmH₂O, subir IPAP de 2 em 2 até 15–20 conforme o conforto e a PaCO₂. Gasometria em 1–2 h',
      'IOT: falha da VNI (piora do pH/PaCO₂ em 1–2 h), rebaixamento, instabilidade hemodinâmica, incapacidade de proteger a via aérea',
    ] },
    { titulo: 'Alta', itens: ['Estável há 12–24 h, uso de broncodilatador a cada 4 h ou mais, SatO₂ adequada', 'Revisar a técnica inalatória e a terapia de manutenção (LAMA/LABA ± CI), vacinas, cessação do tabagismo, reabilitação; retorno em 1–4 semanas'] },
  ],
  fontes: ['Global Initiative for Chronic Obstructive Lung Disease (GOLD) 2025 Report', 'SBPT: Recomendações para o tratamento farmacológico da DPOC 2022', USP],
};

// ============================================================
const tep = {
  id: 'tep',
  gravidade: 'vermelho',
  resumo: 'Estratificar pela hemodinâmica: instável → reperfusão (trombólise); estável → anticoagular e estratificar o risco (sPESI, VD, troponina).',
  calc: [{
    id: 'tep-dd', titulo: 'D-dímero ajustado à idade',
    campos: [{ id: 'idade', label: 'Idade', unid: 'anos' }, { id: 'dd', label: 'D-dímero', unid: 'ng/mL FEU' }],
    resultado(v) {
      if (v.idade == null) return [];
      const corte = v.idade > 50 ? v.idade * 10 : 500;
      const out = [['Corte', `${fmt(corte, 0)} ng/mL`, '']];
      if (v.dd != null) out.push(['Resultado', v.dd < corte ? 'Abaixo do corte' : 'Acima do corte', v.dd < corte ? 'Com probabilidade não alta: TEP excluído' : 'Prosseguir com angio-TC']);
      return out;
    },
  }],
  secoes: [
    { titulo: 'Diagnóstico', itens: [
      'Probabilidade clínica: Wells ou Genebra. Baixa probabilidade: aplicar PERC (se todos negativos, não investigar)',
      'Probabilidade não alta: D-dímero (ajustado à idade, calculadora abaixo); alta: <b>angio-TC</b> direto',
      'Instável sem condição de ir à TC: <b>ecocardiograma/POCUS</b> com VD dilatado já justifica a reperfusão',
      'Contraindicação ao contraste/gestante: cintilografia V/Q ou doppler venoso dos membros inferiores',
    ] },
    { titulo: 'Estratificação de risco (ESC)', destaque: true, itens: [
      '<b>Alto risco</b>: PAS &lt; 90 por > 15 min, vasopressor, choque obstrutivo ou PCR',
      '<b>Intermediário-alto</b>: sPESI ≥ 1 + disfunção de VD (imagem) + troponina elevada',
      '<b>Intermediário-baixo</b>: sPESI ≥ 1 com só um (ou nenhum) desses achados',
      '<b>Baixo</b>: sPESI 0 → considerar alta precoce com anticoagulante oral',
    ] },
  ],
  prescricao: [
    () => 'O₂ se SatO₂ &lt; 90%. Volume com cautela (no máx. 500 mL): VD sobrecarregado piora com excesso de fluido',
    p => `<b>Alto risco: trombólise</b> → alteplase 100 mg IV em 2 h (ou 0,6 mg/kg = ${kg(p, 0.6, 'mg', { max: 50 })}, máx. 50 mg, em 15 min na PCR/peri-PCR). Contraindicação ou falha: embolectomia cirúrgica ou por cateter`,
    p => `<b>Heparina não fracionada</b> (alto risco, pré-trombólise, ClCr &lt; 30 ou possível procedimento): bolus 80 UI/kg = ${kg(p, 80, 'UI')} IV + 18 UI/kg/h = <b class="calc">${peso(p) > 0 ? fmt(18 * peso(p) / 100, 1) + ' mL/h' : 'informe o peso'}</b> (solução de 25.000 UI em 250 mL = 100 UI/mL). Ajustar pelo TTPa (1,5–2,5×) a cada 6 h`,
    p => { const cl = clcr(p); return `<b>Enoxaparina 1 mg/kg SC 12/12 h</b> = ${kg(p, 1, 'mg')}${cl != null && cl < 30 ? ' <span class="tag-max">ClCr &lt; 30: 1 mg/kg 1×/dia ou preferir HNF</span>' : ''} (estável, sem trombólise planejada)`; },
    () => 'Alternativas orais (estável, sem câncer ativo/gestação/SAF): <b>rivaroxabana</b> 15 mg 12/12 h por 21 dias, depois 20 mg/dia · <b>apixabana</b> 10 mg 12/12 h por 7 dias, depois 5 mg 12/12 h',
    () => 'Intermediário-alto: anticoagulação com HNF/enoxaparina e monitorização em UTI por 48–72 h; trombólise de resgate se houver deterioração hemodinâmica',
    () => 'Duração mínima de 3 meses. Provocado por fator transitório: 3 meses; não provocado ou fator persistente: considerar estendida',
  ],
  fontes: ['Konstantinides SV et al. 2019 ESC Guidelines for acute pulmonary embolism. Eur Heart J 2020', 'Diretriz da SBC/SBPT sobre TEP', USP],
};

// ============================================================
const fa = {
  id: 'fa',
  gravidade: 'amarelo',
  resumo: 'Instável → cardioversão elétrica sincronizada. Estável → controle de frequência, decidir sobre o ritmo e anticoagular conforme o risco.',
  secoes: [
    { titulo: 'Instável? (hipotensão, choque, isquemia, EAP, alteração de consciência)', destaque: true, itens: [
      '<b>Cardioversão elétrica sincronizada</b> 120–200 J bifásico (escalonar) sob sedação (etomidato ou propofol em dose baixa)',
      'Heparina (HNF ou enoxaparina) antes ou logo após, se possível',
    ] },
    { titulo: 'Anticoagulação (CHA₂DS₂-VA, ESC 2024)', itens: [
      'IC (1), HAS (1), idade ≥ 75 (2), DM (1), AVC/AIT/embolia prévia (2), doença vascular (1), idade 65–74 (1)',
      '≥ 2: anticoagular (preferir DOAC: apixabana 5 mg 12/12 h, rivaroxabana 20 mg/dia, dabigatrana 150 mg 12/12 h) · 1: considerar',
      'Estenose mitral moderada/grave ou prótese mecânica: varfarina',
    ] },
  ],
  prescricao: [
    () => 'Monitorização, ECG de 12 derivações, eletrólitos (K, Mg), TSH, função renal, troponina se houver dor',
    () => 'Controle de FC (meta inicial &lt; 110 bpm), sem IC com FE reduzida: <b>metoprolol 5 mg IV em 2–5 min</b>, repetir a cada 5 min até 15 mg; depois metoprolol VO 25–50 mg 12/12 h',
    p => `ou diltiazem 0,25 mg/kg IV em 2 min = ${kg(p, 0.25, 'mg')} (repetir 0,35 mg/kg após 15 min), ou verapamil 5 mg IV. Evitar na FE reduzida`,
    () => 'IC/FE reduzida ou hipotensão limítrofe: <b>deslanosídeo 0,4 mg IV</b> (repetir 0,2 mg) e/ou <b>amiodarona</b>',
    p => `<b>Amiodarona</b>: 5 mg/kg = ${kg(p, 5, 'mg', { max: 300 })} em SG 5% 250 mL IV em 30–60 min, depois 900 mg em SG 5% 500 mL em 24 h (≈ 21 mL/h). Pode reverter o ritmo: avaliar o risco embólico antes`,
    () => '<b>Controle de ritmo</b>: FA &lt; 24 h (ou anticoagulada há ≥ 3 semanas, ou ETE sem trombo): cardioversão elétrica ou química (amiodarona; propafenona 450–600 mg VO se não houver cardiopatia estrutural)',
    () => 'FA ≥ 24–48 h ou duração desconhecida, sem anticoagulação: controlar a FC, anticoagular por 3 semanas antes e 4 semanas depois da cardioversão (ou ETE)',
  ],
  secoesFinais: [
    { titulo: 'Armadilhas', itens: [
      '<b>FA pré-excitada</b> (WPW: QRS largo, irregular, muito rápido): <u>não usar</u> betabloqueador, BCC, digoxina, adenosina nem amiodarona → cardioversão elétrica (ou procainamida)',
      'Tratar o gatilho: sepse, hipovolemia, TEP, tireotoxicose, álcool, hipocalemia/hipomagnesemia, pós-operatório',
      'Repor o Mg (MgSO₄ 2 g IV) facilita o controle da FC',
    ] },
  ],
  fontes: ['Van Gelder IC et al. 2024 ESC Guidelines for the management of atrial fibrillation. Eur Heart J 2024', 'Diretriz Brasileira de Fibrilação Atrial, SBC', USP],
};

// ============================================================
const taqui = {
  id: 'taqui',
  gravidade: 'vermelho',
  resumo: 'Instável → cardioversão sincronizada. Estável → QRS estreito ou largo, regular ou irregular, define a conduta.',
  secoes: [
    { titulo: 'Instável? (hipotensão, choque, dor isquêmica, IC aguda, alteração de consciência)', destaque: true, itens: [
      '<b>Cardioversão elétrica sincronizada</b> sob sedação: QRS estreito regular 50–100 J · estreito irregular (FA) 120–200 J · largo regular 100 J (escalonar)',
      'QRS largo irregular (TV polimórfica/FV): <b>desfibrilação</b> (não sincronizar)',
    ] },
  ],
  prescricao: [
    () => '<b>QRS estreito regular (TSV)</b>: manobra vagal (Valsalva modificada: soprar uma seringa de 10 mL por 15 s em posição semissentada e depois deitar com as pernas elevadas)',
    () => '<b>Adenosina 6 mg IV em bolus rápido</b> em veia antecubital + flush imediato de 20 mL de SF e elevação do membro, com registro do ECG. Sem reversão: <b>12 mg</b>, podendo repetir 12 mg. Avisar o paciente sobre o mal-estar transitório. Evitar em asma grave',
    () => 'Recorrência ou falha: verapamil 5 mg IV em 2 min, diltiazem ou metoprolol 5 mg IV',
    () => '<b>QRS largo regular estável (presumir TV)</b>: <b>amiodarona 150 mg IV em 10 min</b>, repetir se necessário, depois 1 mg/min por 6 h (360 mg) e 0,5 mg/min por 18 h. Alternativa: procainamida. Adenosina só se for monomórfica e regular (diagnóstica)',
    () => '<b>TV polimórfica com QT longo (torsades)</b>: sulfato de magnésio 2 g IV em 5–10 min; corrigir o K; suspender drogas que alargam o QT; overdrive (marcapasso/isoproterenol) se recorrente',
    () => 'QRS largo irregular estável: FA com bloqueio de ramo (tratar como FA) ou FA pré-excitada (cardioversão elétrica; não usar bloqueadores do nó AV)',
    () => 'Após a reversão: ECG de 12 derivações (pré-excitação?), eletrólitos, troponina, ecocardiograma conforme o caso',
  ],
  fontes: ['American Heart Association ACLS: algoritmo de taquicardia com pulso (2020/2023/2025)', 'Brugada J et al. 2019 ESC Guidelines for the management of supraventricular tachycardia', USP],
};

// ============================================================
const bradi = {
  id: 'bradi',
  gravidade: 'vermelho',
  resumo: 'Tratar a bradicardia que causa sintomas ou instabilidade: atropina, depois marcapasso transcutâneo ou droga cronotrópica, e buscar a causa.',
  secoes: [
    { titulo: 'Sinais de instabilidade', destaque: true, itens: ['Hipotensão, alteração de consciência, choque, dor torácica isquêmica, IC aguda'] },
    { titulo: 'Causas reversíveis', itens: [
      'IAM inferior, hipercalemia, hipotermia, hipoxemia, hipotireoidismo, HIC (Cushing)',
      'Drogas: betabloqueador (glucagon 3–10 mg IV), bloqueador de canal de cálcio (cálcio IV, insulina em dose alta), digoxina (anticorpo antidigoxina), clonidina, amiodarona',
    ] },
  ],
  prescricao: [
    () => 'Monitorização, O₂ se hipoxêmico, acesso venoso, ECG de 12 derivações',
    () => '<b>Atropina 1 mg IV em bolus</b>, repetir a cada 3–5 min, até 3 mg. Pouco eficaz no BAV de 2º grau Mobitz II, BAVT com QRS largo e no transplantado cardíaco',
    () => 'Sem resposta: <b>marcapasso transcutâneo</b> (FC 60–80, subir a corrente até a captura elétrica e confirmar pelo pulso femoral; sedação e analgesia)',
    p => `ou <b>dopamina</b> 5–20 mcg/kg/min · ${bic('dopa', 'dopamina')}`,
    p => `ou <b>adrenalina</b> 2–10 mcg/min (${peso(p) > 0 ? `≈ ${fmt(2 / peso(p), 3)}–${fmt(10 / peso(p), 2)} mcg/kg/min` : 'informe o peso para converter em mcg/kg/min'}) · ${bic('adrena', 'adrenalina')}`,
    () => 'Tratar a causa reversível (ver acima) e solicitar marcapasso transvenoso/cardiologia se BAV avançado persistente',
  ],
  fontes: ['American Heart Association ACLS: algoritmo de bradicardia com pulso (2020/2023/2025)', 'Kusumoto FM et al. 2018 ACC/AHA/HRS Guideline on bradycardia', USP],
};

// ============================================================
const hda = {
  id: 'hda',
  gravidade: 'vermelho',
  resumo: 'Ressuscitar, estratificar (Glasgow-Blatchford), IBP e endoscopia em até 24 h (12 h no instável). No cirrótico: terlipressina + ceftriaxona.',
  secoes: [
    { titulo: 'Avaliação inicial', itens: [
      'Hematêmese, borra de café, melena (ou hematoquezia volumosa com instabilidade). Sinais de choque, uso de anticoagulante/antiagregante, AINE, cirrose',
      'Hemograma, coagulograma, tipagem, ureia (sobe na HDA), creatinina, função hepática',
      '<b>Glasgow-Blatchford 0–1</b>: baixo risco, possível alta com endoscopia ambulatorial',
    ] },
  ],
  prescricao: [
    () => '2 acessos calibrosos, monitorização, jejum, cabeceira elevada (proteger a via aérea se houver rebaixamento/hematêmese volumosa: IOT)',
    () => 'Cristaloide para restaurar a perfusão, sem excesso. <b>Transfusão restritiva</b>: Hb &lt; 7 g/dL (alvo 7–9); &lt; 8 se doença cardiovascular. Sangramento maciço: protocolo de transfusão',
    () => '<b>Omeprazol 80 mg IV em bolus</b>, depois 40 mg IV 12/12 h (ou 8 mg/h em BIC) até a endoscopia',
    () => 'Eritromicina 250 mg IV 30–120 min antes da endoscopia (melhora a visualização), se não houver contraindicação (QT longo)',
    () => 'Endoscopia em até <b>24 h</b>; em até <b>12 h</b> se instável após a ressuscitação ou suspeita de varizes',
    () => '<b>Suspeita de varizes (cirrótico)</b>: <b>terlipressina 2 mg IV de 4/4 h</b> (1 mg se &lt; 50 kg) até o controle, depois 1 mg 4/4 h por 2–5 dias (ou octreotida 50 mcg em bolus + 50 mcg/h) + <b>ceftriaxona 1 g IV/dia</b> por até 7 dias + ligadura endoscópica',
    () => 'Cirrótico: tratar/prevenir encefalopatia (lactulose); refratário: balão de Sengstaken-Blakemore como ponte, TIPS',
  ],
  secoesFinais: [
    { titulo: 'Anticoagulados e antiagregados', itens: [
      'Varfarina com sangramento grave: vitamina K 10 mg IV + complexo protrombínico (25–50 UI/kg) ou plasma',
      'Dabigatrana: idarucizumabe 5 g IV · anti-Xa: complexo protrombínico (ou andexanet, se disponível)',
      'AAS em prevenção secundária: geralmente manter (ou retomar em até 3–5 dias) após a hemostasia',
    ] },
  ],
  fontes: ['Gralnek IM et al. ESGE Guideline: endoscopic diagnosis and management of nonvariceal upper GI hemorrhage, 2021', 'de Franchis R et al. Baveno VII: renewing consensus in portal hypertension. J Hepatol 2022', USP],
};

// ============================================================
const choque = {
  id: 'choque',
  gravidade: 'vermelho',
  resumo: 'Reconhecer a hipoperfusão, classificar o tipo (POCUS/RUSH) e tratar a causa enquanto restaura a perfusão.',
  secoes: [
    { titulo: 'Reconhecimento', itens: [
      'PAS &lt; 90 ou PAM &lt; 65 (ou queda > 40 mmHg), mas o choque pode existir com PA normal',
      'Hipoperfusão: lactato > 2, TEC > 3 s, livedo, oligúria (&lt; 0,5 mL/kg/h), alteração mental. Índice de choque (FC/PAS) > 0,9',
    ] },
    { titulo: 'Tipos e pistas (POCUS/RUSH)', destaque: true, itens: [
      '<b>Hipovolêmico/hemorrágico</b>: VCI fina e colabável, coração hiperdinâmico; procurar sangramento (FAST)',
      '<b>Distributivo</b> (sepse, anafilaxia, neurogênico): extremidades quentes no início, coração hiperdinâmico',
      '<b>Cardiogênico</b>: VE com contração ruim, linhas B, VCI pletórica, congestão',
      '<b>Obstrutivo</b>: tamponamento (derrame com colapso de VD), pneumotórax hipertensivo (sem deslizamento pleural), TEP (VD dilatado)',
    ] },
  ],
  prescricao: [
    () => 'Monitorização, O₂, 2 acessos calibrosos, lactato, gasometria, hemograma, tipagem, função renal, troponina, culturas se infecção',
    p => `Volume em alíquotas de 500 mL (ou 10–20 mL/kg = ${faixaKg(p, 10, 20, 'mL')}) de cristaloide, reavaliando a responsividade e a congestão a cada alíquota`,
    () => `Persistindo PAM &lt; 65: ${bic('nora', 'noradrenalina')} (pode iniciar em veia periférica)`,
    () => '<b>Hemorrágico</b>: controlar a fonte (compressão, cirurgia, endoscopia), hemoderivados em proporção 1:1:1 se maciço, <b>ácido tranexâmico 1 g IV em 10 min + 1 g em 8 h</b> (trauma em até 3 h), hipotensão permissiva (PAS 80–90, se não houver TCE), evitar hipotermia e hipocalcemia',
    () => `<b>Cardiogênico</b>: noradrenalina para a PA + ${bic('dobuta', 'dobutamina')} para o débito; ECG/troponina (SCA → cateterismo); evitar volume se houver congestão`,
    () => '<b>Obstrutivo</b>: pneumotórax hipertensivo → descompressão com agulha (4º–5º EIC, linha axilar média) e dreno; tamponamento → pericardiocentese; TEP maciço → trombólise · ' + link('tep', 'TEP'),
    () => '<b>Distributivo</b>: ' + link('sepse', 'sepse') + ' · ' + link('anafilaxia', 'anafilaxia') + ' · neurogênico (bradicardia + hipotensão no trauma raquimedular): volume, noradrenalina, atropina',
  ],
  fontes: ['Vincent JL, De Backer D. Circulatory shock. N Engl J Med 2013', 'Evans L et al. Surviving Sepsis Campaign 2021 · CRASH-2 (ácido tranexâmico)', USP],
};

// ============================================================
const pac = {
  id: 'pac',
  gravidade: 'amarelo',
  resumo: 'Confirmar (clínica + imagem), estratificar a gravidade (CURB-65, critérios de PAC grave) e escolher o antibiótico pelo local de tratamento.',
  calc: [{
    id: 'curb', titulo: 'CURB-65',
    campos: [
      { id: 'conf', label: 'Confusão (1 = sim)', unid: '0/1' }, { id: 'ureia', label: 'Ureia', unid: 'mg/dL' },
      { id: 'fr', label: 'FR', unid: 'irpm' }, { id: 'pas', label: 'PAS', unid: 'mmHg' },
      { id: 'pad', label: 'PAD', unid: 'mmHg' }, { id: 'idade', label: 'Idade', unid: 'anos' },
    ],
    resultado(v) {
      const campos = ['conf', 'ureia', 'fr', 'pas', 'pad', 'idade'];
      if (campos.some(k => v[k] == null)) return [['CURB-65', 'preencha todos os campos', '']];
      const pts = (v.conf >= 1 ? 1 : 0) + (v.ureia > 43 ? 1 : 0) + (v.fr >= 30 ? 1 : 0) + (v.pas < 90 || v.pad <= 60 ? 1 : 0) + (v.idade >= 65 ? 1 : 0);
      const rec = pts <= 1 ? 'Baixo risco: tratamento ambulatorial' : pts === 2 ? 'Risco intermediário: considerar internação' : 'Alto risco: internar; 4–5 pontos: avaliar UTI';
      return [['Pontuação', `${pts} de 5`, rec]];
    },
  }],
  secoes: [
    { titulo: 'PAC grave (ATS/IDSA): indicação de UTI', destaque: true, itens: [
      '1 critério maior: choque séptico com vasopressor, ou ventilação mecânica',
      'ou ≥ 3 menores: FR ≥ 30, PaO₂/FiO₂ ≤ 250, infiltrado multilobar, confusão, ureia ≥ 43 mg/dL, leucócitos &lt; 4.000, plaquetas &lt; 100 mil, hipotermia &lt; 36 °C, hipotensão com necessidade de volume agressivo',
    ] },
  ],
  prescricao: [
    () => '<b>Ambulatorial sem comorbidades</b>: amoxicilina 500 mg–1 g VO 8/8 h <i>ou</i> azitromicina 500 mg/dia (3–5 dias) <i>ou</i> claritromicina 500 mg 12/12 h',
    () => '<b>Ambulatorial com comorbidades</b> (DPOC, IC, DM, DRC, hepatopatia, etilismo, ATB nos últimos 3 meses): amoxicilina-clavulanato 875/125 mg 12/12 h + azitromicina 500 mg/dia <i>ou</i> levofloxacino 750 mg/dia',
    () => '<b>Internado (enfermaria)</b>: ceftriaxona 1–2 g IV 1×/dia + azitromicina 500 mg IV/VO 1×/dia (ou claritromicina 500 mg 12/12 h) · alternativa: levofloxacino 750 mg/dia',
    () => '<b>UTI</b>: ceftriaxona 2 g IV/dia + azitromicina 500 mg IV/dia (ou levofloxacino). Risco de Pseudomonas: piperacilina-tazobactam 4,5 g 6/6 h ou cefepima 2 g 8/8 h · MRSA: + vancomicina ou linezolida',
    () => 'PAC grave em UTI: considerar <b>hidrocortisona 200 mg/dia</b> (50 mg 6/6 h) por 4–7 dias (estudo CAPE COD), exceto em influenza, aspergilose ou choque sem resposta a vasopressor',
    () => 'Duração: 5 dias (mínimo), se estável há 48 h. Hemoculturas e escarro nos internados graves; antígenos urinários de pneumococo e Legionella se graves; pesquisa de influenza/COVID na época',
  ],
  fontes: ['Metlay JP et al. ATS/IDSA Guideline: Diagnosis and Treatment of Adults with CAP. Am J Respir Crit Care Med 2019', 'Corrêa RA et al. Recomendações da SBPT para PAC em adultos imunocompetentes, 2018', 'Dequin PF et al. Hydrocortisone in severe CAP (CAPE COD). N Engl J Med 2023'],
};

// ============================================================
const intoxBzdOpio = {
  id: 'intox-bzd-opio',
  gravidade: 'vermelho',
  resumo: 'Suporte ventilatório primeiro. Naloxona titulada no opioide; flumazenil raramente (risco de convulsão).',
  secoes: [
    { titulo: 'Reconhecimento', itens: [
      '<b>Opioide</b>: miose, bradipneia (FR &lt; 12), rebaixamento, hipoxemia',
      '<b>Benzodiazepínico</b>: sonolência, ataxia, disartria; depressão respiratória importante sobretudo com álcool ou opioide associados',
      'Glicemia capilar, ECG (QRS/QT: tricíclicos?), paracetamol sérico (coingestão frequente), CPK',
    ] },
  ],
  prescricao: [
    () => 'Via aérea e ventilação com bolsa-válvula-máscara e O₂ <b>antes</b> do antídoto, se hipoxêmico',
    () => '<b>Naloxona</b> (0,4 mg/mL): diluir 1 ampola em 9 mL de SF (0,04 mg/mL) e fazer <b>0,04–0,4 mg IV a cada 2–3 min</b>, titulando até FR ≥ 12 (não até acordar), até 2 mg (ou mais, para opioides sintéticos potentes). Sem acesso: 0,4–2 mg IM/IN',
    () => 'Usuário crônico de opioide: doses pequenas (0,04 mg) para não precipitar abstinência e agitação',
    () => 'Recorrência (metadona, liberação prolongada): infusão de 2/3 da dose eficaz por hora; observação mínima de 4–6 h (24 h para metadona)',
    () => '<b>Flumazenil</b> 0,2 mg IV, repetir 0,1–0,2 mg a cada minuto até 1 mg: <u>só</u> em reversão de sedação iatrogênica em paciente sem uso crônico de BZD. Contraindicado se uso crônico, epilepsia ou coingestão pró-convulsivante (tricíclico)',
    () => 'Avaliação psiquiátrica se intencional; notificação compulsória de intoxicação exógena',
  ],
  fontes: ['Goldfrank\'s Toxicologic Emergencies, 11ª ed.', 'CIATox / Disque-Intoxicação 0800 722 6001', USP],
};

// ============================================================
const agitacao = {
  id: 'agitacao',
  gravidade: 'amarelo',
  resumo: 'Desescalada verbal primeiro; medicação oral se houver colaboração; IM se houver risco iminente. Sempre investigar causa orgânica.',
  secoes: [
    { titulo: 'Abordagem', itens: [
      'Segurança da equipe; ambiente calmo; comunicação verbal empática, oferecer escolhas',
      'Excluir causa orgânica: hipoglicemia, hipóxia, intoxicação/abstinência, infecção, TCE, AVC, delirium, retenção urinária, dor',
      'Contenção mecânica só como último recurso, com equipe treinada, prescrição, monitorização e reavaliação a cada 15–30 min (CFM 2.057/2013)',
    ] },
  ],
  prescricao: [
    () => '<b>Colaborativo (VO)</b>: haloperidol 5 mg + prometazina 25 mg VO, <i>ou</i> risperidona 2 mg, <i>ou</i> olanzapina 10 mg, <i>ou</i> lorazepam 2 mg / diazepam 10 mg (ansiedade, abstinência)',
    () => '<b>Risco iminente (IM)</b>: <b>haloperidol 5 mg + prometazina 50 mg IM</b> (associação mais estudada; reduz distonia), <i>ou</i> <b>midazolam 5–15 mg IM</b> (mais rápido; monitorar a respiração)',
    () => 'ou olanzapina 10 mg IM (não associar benzodiazepínico parenteral em até 1 h: hipotensão e depressão respiratória)',
    p => `Agitação extrema com risco de vida (delirium hiperativo grave, intoxicação por estimulantes): cetamina 4–5 mg/kg IM = ${faixaKg(p, 4, 5, 'mg')}, com monitorização e preparo para via aérea`,
    () => '<b>Intoxicação alcoólica</b>: preferir haloperidol; <b>abstinência</b>: benzodiazepínico; <b>estimulantes (cocaína)</b>: benzodiazepínico',
    () => '<b>Idoso/delirium</b>: haloperidol 0,5–1 mg (repetir com cautela); evitar benzodiazepínico (exceto abstinência). Parkinson/demência por corpos de Lewy: quetiapina, evitar haloperidol',
    () => 'Após medicar: sinais vitais, SatO₂ e nível de consciência a cada 15 min; ECG se uso repetido de antipsicótico (QT)',
  ],
  fontes: ['Consenso brasileiro sobre o manejo da agitação psicomotora (ABP), 2019', 'TREC Collaborative Group. BMJ 2003 (haloperidol + prometazina)', 'Resolução CFM nº 2.057/2013'],
};

// ============================================================
const abstinencia = {
  id: 'abstinencia',
  gravidade: 'amarelo',
  resumo: 'Tiamina antes da glicose, benzodiazepínico guiado por sintomas (CIWA-Ar) e correção de eletrólitos. Delirium tremens é emergência.',
  secoes: [
    { titulo: 'Quadro e linha do tempo', itens: [
      '6–24 h: tremor, ansiedade, sudorese, taquicardia, insônia · 12–48 h: convulsões · 48–96 h: <b>delirium tremens</b> (confusão, alucinações, hipertermia, instabilidade autonômica)',
      'CIWA-Ar: &lt; 8–10 leve (sem medicação ou sintomática) · 10–15 moderada · > 15 grave',
      'Investigar: hipoglicemia, eletrólitos (Mg, K, P), TCE, infecção, hepatopatia, pancreatite',
    ] },
  ],
  prescricao: [
    () => '<b>Tiamina 100–300 mg IV/IM/dia</b> antes da glicose. Suspeita de Wernicke (confusão, ataxia, oftalmoplegia): <b>500 mg IV 8/8 h por 3 dias</b>',
    () => '<b>Diazepam 10–20 mg VO (ou IV lento)</b> a cada 1 h enquanto CIWA-Ar ≥ 10 (guiado por sintomas)',
    () => 'Hepatopatia grave ou idoso: <b>lorazepam 2–4 mg VO</b> a cada 1–2 h conforme o CIWA-Ar (não depende de metabolização hepática oxidativa)',
    () => '<b>Delirium tremens</b>: diazepam 10–20 mg IV a cada 5–10 min até sedação leve (pode exigir doses altas); UTI. Refratário: fenobarbital 130–260 mg IV (repetir) ou propofol com IOT',
    () => 'Hidratação, glicose (após a tiamina), reposição de Mg, K e P; ácido fólico 5 mg/dia; ambiente calmo e iluminado',
    () => 'Haloperidol só como adjuvante para alucinações após o benzodiazepínico adequado (reduz o limiar convulsivo)',
  ],
  fontes: ['ASAM Clinical Practice Guideline on Alcohol Withdrawal Management, 2020', 'Diretrizes da ABEAD / Associação Brasileira de Psiquiatria', USP],
};

export const CONDUTAS_A = [hipercalemia, hipoglicemia, ehh, asma, dpoc, tep, fa, taqui, bradi, hda, choque, pac, intoxBzdOpio, agitacao, abstinencia];
