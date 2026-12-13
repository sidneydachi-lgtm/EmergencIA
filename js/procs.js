// EmergêncIA — Fase 8: checklists de procedimentos com descrição copiável para o prontuário
import { paciente, num, fmt, resumo } from './patient.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sub = s => String(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const pesoP = () => num(paciente.get().peso);
const lido = () => { const w = pesoP(); return w > 0 ? ` (máx. sem vaso ${fmt(4.5 * w, 0)} mg = ${fmt(4.5 * w / 10, 0)} mL de lidocaína 1% / ${fmt(4.5 * w / 20, 1)} mL de 2%)` : ' (máx. 4,5 mg/kg sem vasoconstritor)'; };

const P = (id, nome, extra) => ({ id: 'proc-' + id, tipo: 'proced', esp: 'proc', nome, ...extra });

export const PROCS = [
  P('iot', 'Intubação orotraqueal (checklist)', {
    siglas: ['IOT', 'TOT'], sinonimos: ['intubacao', 'checklist intubacao', 'via aerea', 'sequencia rapida checklist'],
    indic: ['Falha em proteger a via aérea (Glasgow ≤ 8, sem reflexo de proteção)', 'Falha de oxigenação/ventilação apesar de O₂/VNI', 'Curso clínico previsto (choque, agitação grave, transporte)'],
    contra: ['Relativas: via aérea difícil prevista sem plano de resgate → considerar intubação acordado; fazer cricotireoidostomia se não intubo/não oxigeno'],
    material: ['Monitor, oxímetro, capnografia', 'Aspirador ligado (Yankauer)', 'Bolsa-válvula-máscara com O₂ e PEEP valve', 'Laringoscópio testado (2 lâminas) e videolaringoscópio', 'TOT 7,0–8,0 (mulher) e 7,5–8,5 (homem) + um menor, fio-guia, bougie, seringa 10 mL', 'Dispositivo supraglótico e kit de cricotireoidostomia', 'Drogas aspiradas e rotuladas; vasopressor pronto', 'Ventilador montado e testado'],
    passos: ['Checar e verbalizar o plano A/B/C/D (equipe com papéis definidos)', 'Avaliar via aérea (LEMON) e otimizar hemodinâmica (volume/vasopressor se PAS &lt; 90 ou IC > 0,9)', 'Pré-oxigenação 3–5 min (máscara não reinalante 15 L/min + cateter nasal 15 L/min, ou VNI); meta SatO₂ > 94%', 'Posição: rampa (meato auditivo no nível do esterno), cabeceira 20–30°', 'Indução + bloqueador neuromuscular em sequência (ver calculadora SRI)', 'Laringoscopia, passagem do tubo pelas cordas (bougie se necessário)', 'Insuflar o balonete (20–30 cmH₂O)', 'Confirmar com capnografia (curva sustentada), ausculta, expansão; anotar a rima labial', 'Fixar o tubo; sedoanalgesia contínua já iniciada', 'Parâmetros iniciais do ventilador (VC 6–8 mL/kg de peso predito, PEEP 5, FiO₂ 100% e reduzir)', 'RX de tórax e gasometria em 30 min'],
    compl: ['Intubação esofágica (sem curva de EtCO₂: retirar)', 'Intubação seletiva (auscultar, recuar o tubo)', 'Hipotensão pós-IOT, dessaturação, aspiração, broncoespasmo, trauma dentário'],
    campos: [['tubo', 'Número do TOT', '7,5'], ['rima', 'Rima labial (cm)', '22'], ['tent', 'Tentativas', '1'], ['cl', 'Cormack-Lehane', 'II'], ['drogas', 'Drogas e doses', 'etomidato 20 mg + rocurônio 80 mg']],
    descricao: v => `Procedimento: intubação orotraqueal em sequência rápida. Pré-oxigenação adequada. Drogas: ${v.drogas || '___'}. Laringoscopia ${v.cl ? `com visualização Cormack-Lehane ${v.cl}` : ''}, ${v.tent || '1'} tentativa(s). Passado TOT nº ${v.tubo || '___'} com balonete, fixado na rima labial a ${v.rima || '___'} cm. Posição confirmada por capnografia, ausculta simétrica e expansibilidade torácica. Intercorrências: ${v.inter || 'nenhuma'}.`,
    fonte: 'Driver BE et al. Airway management in the ED. NEJM 2024 (revisão); Difficult Airway Society guidelines 2015',
  }),
  P('drenagem', 'Drenagem torácica (checklist)', {
    siglas: ['DT'], sinonimos: ['dreno de torax', 'toracostomia', 'pneumotorax drenagem', 'hemotorax', 'empiema'],
    indic: ['Pneumotórax hipertensivo (após descompressão), grande ou em ventilação mecânica', 'Hemotórax', 'Empiema/derrame parapneumônico complicado', 'Quilotórax e derrame volumoso recidivante'],
    contra: ['Relativas: coagulopatia (corrigir se possível), aderências pleurais, pulmão aderido à parede; diagnóstico duvidoso de bolha × pneumotórax (TC)'],
    material: ['Dreno 28–32 Fr (hemotórax no trauma) ou 14–20 Fr / pigtail (pneumotórax, derrame)', 'Kit de pequena cirurgia: pinças Kelly, bisturi, fio 0 ou 1-0 mononylon', 'Lidocaína 1–2%, gaze, clorexidina, campos estéreis', 'Selo d\'água montado com 500 mL de SF (haste 2 cm submersa)'],
    passos: ['Consentimento, monitorização, analgesia/sedação leve', 'Posição: decúbito dorsal, braço atrás da cabeça', 'Local: 4º–5º espaço intercostal, entre as linhas axilares anterior e média (triângulo de segurança); confirmar com USG', 'Antissepsia e campos estéreis', p => 'Anestesia de pele, subcutâneo, periósteo e pleura com lidocaína' + lido(), 'Incisão de 2–3 cm paralela à costela, dissecção romba sobre a borda superior da costela inferior', 'Perfurar a pleura com a pinça, exploração digital (excluir aderências)', 'Introduzir o dreno em direção posterossuperior (pneumotórax) ou posteroinferior (líquido)', 'Conectar ao selo d\'água; verificar oscilação e borbulhamento', 'Fixar com ponto e curativo oclusivo', 'RX de tórax de controle'],
    compl: ['Mau posicionamento (subcutâneo, fissura, intra-abdominal)', 'Lesão de pulmão, vaso intercostal, fígado/baço', 'Edema de reexpansão (drenar &lt; 1,5 L de uma vez em derrame)', 'Enfisema subcutâneo, infecção'],
    campos: [['lado', 'Lado', 'direito'], ['ei', 'Espaço intercostal', '5º EIC, linha axilar média'], ['fr', 'Calibre do dreno (Fr)', '28'], ['aspecto', 'Aspecto/volume drenado', 'ar, oscilação presente'], ['fix', 'Fixado em (cm)', '12']],
    descricao: v => `Procedimento: drenagem torácica ${v.lado || '___'}. Antissepsia com clorexidina, campos estéreis, anestesia local com lidocaína. Incisão no ${v.ei || '___'}, dissecção romba sobre a borda superior da costela, abertura da pleura e exploração digital. Introduzido dreno tubular ${v.fr || '___'} Fr, fixado a ${v.fix || '___'} cm, conectado a selo d'água. Saída de ${v.aspecto || '___'}. Curativo oclusivo. RX de controle solicitado. Intercorrências: ${v.inter || 'nenhuma'}.`,
    fonte: 'Havelock T et al. BTS pleural procedures guideline. Thorax 2010; ATLS 10ª ed.',
  }),
  P('toracocentese', 'Toracocentese (checklist)', {
    siglas: [], sinonimos: ['puncao pleural', 'derrame pleural puncao', 'toracocentese de alivio', 'toracocentese diagnostica'],
    indic: ['Derrame pleural novo sem causa definida (diagnóstica)', 'Derrame volumoso com dispneia (alívio)', 'Suspeita de infecção pleural'],
    contra: ['Relativas: INR > 2 ou plaquetas &lt; 50 mil (individualizar com USG), pele infectada no local, VM com PEEP alta, derrame muito pequeno (&lt; 1 cm na USG)'],
    material: ['USG', 'Kit: cateter sobre agulha 14–18G ou kit de toracocentese, seringas 20 mL, torneira de 3 vias, equipo e frasco', 'Lidocaína 1–2%, clorexidina, campos, curativo', 'Tubos: bioquímica, citologia, cultura (frascos de hemocultura), pH em seringa de gasometria'],
    passos: ['Consentimento; checar coagulação e lateralidade', 'Paciente sentado, inclinado para a frente sobre a mesa', 'USG: marcar o ponto (maior coluna de líquido, abaixo da ponta da escápula, 1–2 EIC abaixo do nível)', 'Antissepsia e campos', p => 'Anestesia até a pleura (aspirar líquido confirma a profundidade)' + lido(), 'Puncionar rente à borda superior da costela inferior, aspirando', 'Diagnóstica: colher 50–60 mL e distribuir nos tubos', 'Alívio: drenar até 1–1,5 L; parar se tosse, dor torácica ou dispneia', 'Retirar na expiração e fazer curativo', 'RX ou USG pós-procedimento se ar aspirado, sintomas ou VM'],
    compl: ['Pneumotórax', 'Hemotórax (lesão de vaso intercostal)', 'Edema de reexpansão', 'Reação vasovagal', 'Lesão de fígado/baço (punção baixa)'],
    campos: [['lado', 'Lado', 'direito'], ['local', 'Local', 'linha escapular, 8º EIC'], ['vol', 'Volume retirado (mL)', '800'], ['aspecto', 'Aspecto', 'citrino']],
    descricao: v => `Procedimento: toracocentese ${v.lado || '___'} guiada por USG. Paciente sentado, antissepsia com clorexidina, anestesia local com lidocaína. Punção em ${v.local || '___'}, na borda superior da costela. Retirados ${v.vol || '___'} mL de líquido de aspecto ${v.aspecto || '___'}. Material enviado para análise (bioquímica, citologia, cultura, pH). Curativo oclusivo. Intercorrências: ${v.inter || 'nenhuma'}.`,
    fonte: 'Havelock T et al. BTS pleural procedures guideline. Thorax 2010; Roberts ME et al. BTS Guideline for pleural disease 2023',
  }),
  P('paracentese', 'Paracentese (checklist)', {
    siglas: [], sinonimos: ['puncao abdominal', 'ascite puncao', 'paracentese de alivio', 'paracentese diagnostica', 'pbe'],
    indic: ['Ascite nova', 'Cirrótico com ascite internado ou com piora (febre, dor, encefalopatia, LRA): excluir PBE', 'Ascite tensa ou refratária (alívio)'],
    contra: ['CIVD clinicamente evidente ou fibrinólise primária', 'Relativas: alças distendidas, gestação, cicatrizes no local (usar USG). INR e plaquetas baixos isolados NÃO contraindicam'],
    material: ['USG', 'Agulha/cateter 16–18G (Jelco) ou agulha de paracentese, seringas 20 mL, equipo e frasco a vácuo', 'Lidocaína, clorexidina, campos', 'Frascos de hemocultura (10 mL em cada, à beira do leito), tubos de citologia/bioquímica', 'Albumina 20% se alívio > 5 L'],
    passos: ['Esvaziar a bexiga; decúbito dorsal', 'Local: quadrante inferior esquerdo, 2 dedos medial e cefálico à espinha ilíaca anterossuperior (lateral aos vasos epigástricos); confirmar com USG', 'Antissepsia e campos', p => 'Anestesia local' + lido(), 'Técnica em Z (tracionar a pele 2 cm) e avançar aspirando', 'Diagnóstica: celularidade com diferencial, albumina (GASA), proteína total, glicose, LDH, Gram e cultura em frascos de hemocultura', 'Alívio: drenar o volume desejado', p => { const w = pesoP(); return `Retirada > 5 L: albumina 6–8 g por litro retirado${w > 0 ? '' : ''} (ex.: 8 L → 48–64 g = 240–320 mL de albumina 20%)`; }, 'Retirar a agulha e fazer curativo compressivo'],
    compl: ['Vazamento persistente de líquido (técnica em Z previne)', 'Hematoma de parede, sangramento intra-abdominal (raro)', 'Perfuração de alça', 'Disfunção circulatória pós-paracentese (albumina previne)'],
    campos: [['local', 'Local', 'FIE'], ['vol', 'Volume retirado (mL)', '6000'], ['aspecto', 'Aspecto', 'citrino'], ['alb', 'Albumina reposta', '40 g']],
    descricao: v => `Procedimento: paracentese guiada por USG. Antissepsia, anestesia local com lidocaína, técnica em Z, punção em ${v.local || '___'}. Retirados ${v.vol || '___'} mL de líquido ${v.aspecto || '___'}. Material enviado para celularidade, bioquímica (albumina para GASA, proteína total), Gram e cultura em frascos de hemocultura. ${v.alb ? `Reposição de albumina: ${v.alb}.` : ''} Curativo compressivo. Intercorrências: ${v.inter || 'nenhuma'}.`,
    fonte: 'Biggins SW et al. AASLD Practice Guidance on ascites, 2021; Runyon BA. Paracentesis (técnica)',
  }),
  P('cvc', 'Acesso venoso central guiado por USG (checklist)', {
    siglas: ['CVC', 'AVC central'], sinonimos: ['acesso central', 'cateter venoso central', 'puncao de jugular', 'subclavia', 'femoral', 'intracath'],
    indic: ['Drogas vasoativas, soluções irritantes/hipertônicas, NPT', 'Acesso periférico impossível', 'Hemodiálise (cateter de duplo lúmen), monitorização de PVC/SvcO₂'],
    contra: ['Infecção ou trombose no local', 'Relativas: coagulopatia grave (preferir jugular ou femoral, compressíveis), pneumotórax contralateral (na subclávia, puncionar do mesmo lado)'],
    material: ['USG com probe linear e capa estéril', 'Kit de CVC (duplo ou triplo lúmen), agulha, fio-guia, dilatador, bisturi', 'Paramentação completa: gorro, máscara, avental e luvas estéreis, campo grande', 'Clorexidina alcoólica, lidocaína, SF para preencher as vias, fio de sutura, curativo transparente'],
    passos: ['Checklist de barreira máxima (bundle de ICS): higiene das mãos, paramentação, clorexidina, campo amplo', 'Escolha do sítio: jugular interna D (1ª opção com USG), subclávia (menor infecção), femoral (emergência/PCR)', 'Trendelenburg (jugular/subclávia)', 'USG: identificar veia (compressível) × artéria (pulsátil, não compressível)', p => 'Anestesia local' + lido(), 'Punção em tempo real sob USG, aspirando (sangue escuro, não pulsátil)', 'Passar o fio-guia (monitor: atenção a arritmias), confirmar o fio na veia pela USG', 'Pequena incisão, dilatar, passar o cateter sobre o fio (nunca soltar o fio)', 'Retirar o fio, aspirar e lavar todas as vias', p => 'Fixar: jugular D ~13–15 cm, jugular E ~16–18 cm, subclávia D ~15–17 cm' + (num(paciente.get().altura) > 0 ? ` (estimativa pela altura: altura/10 = ${fmt(num(paciente.get().altura) / 10, 0)} cm na jugular D)` : ''), 'Curativo transparente; RX de tórax (ponta na junção cavoatrial; excluir pneumotórax)'],
    compl: ['Punção arterial (não dilatar; comprimir)', 'Pneumotórax (subclávia > jugular)', 'Arritmia (fio-guia profundo)', 'Embolia gasosa, perda do fio-guia', 'Infecção e trombose (tardias)'],
    campos: [['sitio', 'Sítio', 'veia jugular interna direita'], ['cat', 'Cateter', 'triplo lúmen 7 Fr'], ['fix', 'Fixado em (cm)', '15'], ['tent', 'Punções', '1']],
    descricao: v => `Procedimento: passagem de cateter venoso central em ${v.sitio || '___'}, guiada por USG em tempo real, com técnica de Seldinger e barreira máxima (gorro, máscara, avental, luvas e campo estéreis, antissepsia com clorexidina alcoólica). Anestesia local com lidocaína. ${v.tent || '1'} punção(ões). Inserido cateter ${v.cat || '___'}, fixado a ${v.fix || '___'} cm. Todas as vias com refluxo e lavadas. Curativo transparente. RX de tórax solicitado. Intercorrências: ${v.inter || 'nenhuma'}.`,
    fonte: 'Frykholm P et al. Clinical guidelines on central venous catheterisation. Acta Anaesthesiol Scand 2014; Brass P et al. Cochrane 2015 (USG)',
  }),
  P('puncao-lombar', 'Punção lombar (checklist)', {
    siglas: ['PL', 'LCR'], sinonimos: ['puncao lombar', 'liquor', 'raquicentese', 'meningite puncao'],
    indic: ['Suspeita de meningite/encefalite', 'Suspeita de HSA com TC normal (> 6 h)', 'Outras: Guillain-Barré, hipertensão intracraniana idiopática, carcinomatose'],
    contra: ['TC antes se: imunossupressão, lesão de SNC prévia, convulsão nova (&lt; 1 semana), papiledema, rebaixamento, déficit focal', 'Infecção no local, instabilidade hemodinâmica/respiratória', 'Coagulopatia: plaquetas &lt; 40–50 mil, INR > 1,5, anticoagulação plena (suspender conforme a droga)'],
    material: ['Agulha de raqui 20–22G (atraumática se possível)', 'Manômetro, 4 tubos estéreis numerados', 'Lidocaína, clorexidina, campos, luvas estéreis, curativo'],
    passos: ['Não atrasar antibiótico + dexametasona na suspeita de meningite bacteriana', 'Decúbito lateral (para medir a pressão), joelhos ao peito, ou sentado', 'Localizar L3-L4/L4-L5 (linha entre as cristas ilíacas = L4)', 'Antissepsia e campos', p => 'Anestesia local' + lido(), 'Agulha com bisel paralelo às fibras longitudinais, direção ao umbigo', 'Retirar o mandril e aguardar o LCR; medir a pressão de abertura (normal 10–20 cmH₂O, decúbito lateral)', 'Colher 3–4 tubos (8–15 mL): celularidade (tubos 1 e 4 se suspeita de HSA), bioquímica (glicose com glicemia simultânea, proteína), Gram/cultura, PCR/látex', 'Recolocar o mandril antes de retirar a agulha; curativo'],
    compl: ['Cefaleia pós-punção (agulha atraumática reduz)', 'Punção traumática', 'Herniação (raro, se triagem de TC indicada e feita)', 'Hematoma espinhal (coagulopatia), infecção'],
    campos: [['nivel', 'Nível', 'L4-L5'], ['pa', 'Pressão de abertura (cmH₂O)', '18'], ['aspecto', 'Aspecto do LCR', 'límpido e incolor'], ['tent', 'Tentativas', '1']],
    descricao: v => `Procedimento: punção lombar em decúbito lateral, nível ${v.nivel || '___'}. Antissepsia com clorexidina, campos estéreis, anestesia local com lidocaína. ${v.tent || '1'} tentativa(s). Pressão de abertura ${v.pa || '___'} cmH₂O. LCR de aspecto ${v.aspecto || '___'}, colhidos tubos para celularidade, bioquímica, Gram, cultura e PCR. Curativo. Intercorrências: ${v.inter || 'nenhuma'}.`,
    fonte: 'Engelborghs S et al. Consensus guidelines for lumbar puncture. Alzheimers Dement 2017; van de Beek D et al. ESCMID guideline: acute bacterial meningitis. Clin Microbiol Infect 2016',
  }),
];
export const procPorId = Object.fromEntries(PROCS.map(p => [p.id, p]));

export function viewProc(main, id, { toast }) {
  const pr = procPorId[id];
  if (!pr) { location.hash = '#/'; return; }
  const chave = 'emergencia.proc.' + id;
  let st; try { st = JSON.parse(sessionStorage.getItem(chave)); } catch {}
  st = st || { feitos: {}, v: {} };
  const salvar = () => { try { sessionStorage.setItem(chave, JSON.stringify(st)); } catch {} };
  const val = x => (typeof x === 'function' ? x(paciente.get()) : x);
  const ul = (t, l, cls = '') => `<section class="sec ${cls}"><h2>${t}</h2><ul>${l.map(i => `<li>${val(i)}</li>`).join('')}</ul></section>`;
  const desenhar = () => {
    const feitos = pr.passos.filter((_, i) => st.feitos[i]).length;
    main.innerHTML = `<a class="voltar" href="javascript:history.back()">‹ Voltar</a>
      <h1>🛠️ ${esc(pr.nome.replace(' (checklist)', ''))}</h1>
      ${ul('Indicações', pr.indic)}${ul('Contraindicações', pr.contra, 'destaque')}
      <details class="sec det-mat"><summary><h2 style="display:inline">Material</h2></summary><ul>${pr.material.map(m => `<li>${m}</li>`).join('')}</ul></details>
      <section class="sec"><h2>Passo a passo <span class="sub">(${feitos}/${pr.passos.length})</span></h2><div class="chk-lista">
        ${pr.passos.map((ps, i) => `<label class="chk-m ${st.feitos[i] ? 'on' : ''}"><input type="checkbox" data-ps="${i}" ${st.feitos[i] ? 'checked' : ''}><span>${val(ps)}</span></label>`).join('')}</div>
        <button class="btn-mini sec" data-zerar="1">Desmarcar tudo</button></section>
      ${ul('Complicações', pr.compl)}
      <section class="sec"><h2>Descrição para o prontuário</h2><div class="calc-campos">
        ${pr.campos.map(([cid, r, ph]) => `<label>${r}<input data-v="${cid}" value="${esc(st.v[cid] || '')}" placeholder="${esc(ph)}"></label>`).join('')}
        <label class="largo">Intercorrências<input data-v="inter" value="${esc(st.v.inter || '')}" placeholder="nenhuma"></label></div>
        <div class="desc-proc" id="pr-desc"></div>
        <button class="btn-pri" data-copiar="1" style="width:100%;margin-top:8px">⧉ Copiar descrição</button></section>
      <p class="aviso">${esc(pr.fonte)}</p>`;
    atualizarDesc();
  };
  const atualizarDesc = () => { const d = main.querySelector('#pr-desc'); if (d) d.textContent = pr.descricao(st.v); };
  main.oninput = e => { const i = e.target.closest('[data-v]'); if (!i) return; st.v[i.dataset.v] = i.value.trim(); salvar(); atualizarDesc(); };
  main.onchange = e => { const c = e.target.closest('[data-ps]'); if (!c) return; st.feitos[c.dataset.ps] = c.checked; salvar(); c.closest('label').classList.toggle('on', c.checked);
    main.querySelector('h2 .sub').textContent = `(${pr.passos.filter((_, i) => st.feitos[i]).length}/${pr.passos.length})`; };
  main.onclick = e => {
    if (e.target.closest('[data-zerar]')) { st.feitos = {}; salvar(); desenhar(); }
    if (e.target.closest('[data-copiar]')) {
      const r = resumo(paciente.get());
      navigator.clipboard?.writeText(pr.descricao(st.v)).then(() => toast('Descrição copiada'), () => toast('Não foi possível copiar'));
    }
  };
  desenhar();
  return () => { main.oninput = null; main.onchange = null; main.onclick = null; };
}
