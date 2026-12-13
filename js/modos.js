// EmergêncIA — Fase 7: modos guiados (etapas, checklist com horário, registro de controle, histórico)
import { paciente, num, fmt, clcr, resumo } from './patient.js';
import { pcrTimer } from './fluxo.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = (x, p) => (typeof x === 'function' ? x(p) : x);
const hhmm = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dur = ms => { const m = Math.floor(ms / 60000); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
const pesoP = p => num(p.peso);
const mlh = (p, dose, conc) => (pesoP(p) > 0 ? `<b class="calc">${fmt(dose * pesoP(p) / conc, 1)} mL/h</b>` : '<span class="falta">informe o peso</span>');
const vol = (p, mlkg) => (pesoP(p) > 0 ? `<b class="calc">${fmt(mlkg * pesoP(p), 0)} mL</b>` : '<span class="falta">informe o peso</span>');
const sub = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// ============================================================
// CAD
// ============================================================
const cad = {
  id: 'cad', nome: 'Cetoacidose diabética', curto: 'CAD', icone: '🩸', diag: 'cad',
  etapas: [
    { id: 'diag', titulo: 'Diagnóstico', itens: [
      ['c-glic', 'Glicemia ≥ 200 mg/dL <i>ou</i> diabetes conhecido (CAD euglicêmica com iSGLT2!)'],
      ['c-ceto', 'Cetonemia ≥ 3 mmol/L <i>ou</i> cetonúria ≥ 2+'],
      ['c-acid', 'pH &lt; 7,3 <i>e/ou</i> HCO₃ &lt; 18 mEq/L'],
    ], info: () => `<table class="tab"><tr><th></th><th>Leve</th><th>Moderada</th><th>Grave</th></tr>
      <tr><td>pH</td><td>7,25–7,30</td><td>7,00–7,24</td><td>&lt; 7,00</td></tr>
      <tr><td>HCO₃</td><td>15–18</td><td>10–14</td><td>&lt; 10</td></tr>
      <tr><td>Consciência</td><td>Alerta</td><td>Sonolento</td><td>Estupor/coma</td></tr></table>
      <p class="sub">Grave: sala vermelha/UTI. Atalhos: <a href="#/c/calc-gaso">gasometria</a> · <a href="#/c/calc-na-glic">Na corrigido</a></p>` },
    { id: 'exames', titulo: 'Exames', itens: [
      ['e-gaso', 'Gasometria venosa + lactato'], ['e-ele', 'Na, K, Cl, Mg, fósforo'], ['e-ceto', 'Cetonemia (β-hidroxibutirato)'],
      ['e-renal', 'Ureia, creatinina, glicemia sérica'], ['e-hemo', 'Hemograma'], ['e-ecg', 'ECG (efeito do K)'],
      ['e-causa', 'Buscar precipitante: EAS, urocultura, RX de tórax, culturas se febre, troponina, lipase, β-hCG'],
    ] },
    { id: 'vol', titulo: 'Volume e K', itens: [
      ['v-sf', p => `SF 0,9% 15–20 mL/kg na 1ª hora (${vol(p, 15)}–${vol(p, 20)})`],
      ['v-k', 'K dosado antes da insulina'],
      ['v-kcl', 'KCl prescrito conforme o K (regra abaixo)'],
      ['v-manut', 'Manutenção 250–500 mL/h (NaCl 0,45% se Na corrigido normal/alto)'],
    ], info: () => `<ul><li><b>K &lt; 3,5:</b> não iniciar insulina; repor 10–20 mEq/h até K ≥ 3,5</li>
      <li><b>K 3,5–5,0:</b> 20–30 mEq de KCl em cada litro de soro (meta K 4–5)</li>
      <li><b>K > 5,0:</b> não repor; dosar de 2/2 h</li></ul><p class="sub">KCl 19,1%: 1 mL ≈ 2,5 mEq · máx. 10 mEq/h em veia periférica</p>` },
    { id: 'ins', titulo: 'Insulina', itens: [
      ['i-k', 'K ≥ 3,5 confirmado'],
      ['i-bic', p => `Insulina regular 100 UI + SF 100 mL (1 UI/mL) em BIC 0,1 UI/kg/h = ${mlh(p, 0.1, 1)}`],
      ['i-hgt', 'Glicemia capilar de 1/1 h'],
    ], info: p => `<ul><li>Bolus de 0,1 UI/kg EV é opcional (dispensável com 0,14 UI/kg/h)</li>
      <li>Meta: queda de glicemia 50–75 mg/dL/h; se cair menos que 50, aumentar a BIC em 1 UI/h (com K ok)</li>
      <li>Glicemia &lt; 250: reduzir para 0,05 UI/kg/h (${mlh(p, 0.05, 1)}) e associar SG 5% 150–250 mL/h</li>
      <li>CAD leve, sem instabilidade: alternativa com análogo rápido SC 0,1–0,2 UI/kg de 1/1–2/2 h</li></ul>` },
    { id: 'ctrl', titulo: 'Controle', registro: {
      campos: [['glic', 'Glicemia', 'mg/dL'], ['k', 'K', 'mEq/L'], ['ph', 'pH', ''], ['hco3', 'HCO₃', 'mEq/L'], ['na', 'Na', 'mEq/L'], ['cl', 'Cl', 'mEq/L'], ['ceto', 'Cetonemia', 'mmol/L']],
      avaliar(v, p, regs) {
        const r = [];
        if (v.k != null) {
          if (v.k < 3.5) r.push(['grave', 'K &lt; 3,5: <b>pausar a insulina</b> e repor KCl 10–20 mEq/h']);
          else if (v.k <= 5) r.push(['', 'K 3,5–5,0: manter 20–30 mEq de KCl por litro de soro']);
          else r.push(['', 'K > 5,0: sem KCl; redosar em 2 h']);
        }
        const ant = [...regs].reverse().find(x => x.v.glic != null);
        if (v.glic != null) {
          if (v.glic < 70) r.push(['grave', 'Hipoglicemia: glicose 50% 40 mL EV, reduzir a insulina e aumentar o SG']);
          else if (v.glic < 250) r.push(['atenc', `Glicemia &lt; 250: insulina 0,05 UI/kg/h (${sub(mlh(p, 0.05, 1))}) + SG 5% 150–250 mL/h; manter 150–200 até resolver`]);
          const h = ant ? (Date.now() - ant.t) / 3600000 : 0;
          if (ant && h >= 0.5) {
            const q = (ant.v.glic - v.glic) / h;
            r.push([q > 100 ? 'atenc' : '', `Queda da glicemia: ${fmt(q, 0)} mg/dL/h${q < 50 && v.glic >= 250 ? ' → abaixo da meta: aumentar a insulina em 1 UI/h (se K ≥ 3,5) e checar volume/acesso' : q > 100 ? ' → rápida demais: reduzir a insulina' : ''}`]);
          }
        }
        if (v.na != null && v.cl != null && v.hco3 != null) r.push(['', `Ânion gap: ${fmt(v.na - v.cl - v.hco3, 0)} (fecha quando ≤ 12)`]);
        if (v.na != null && v.glic != null) r.push(['', `Na corrigido (Hillier): ${fmt(v.na + 2.4 * Math.max(v.glic - 100, 0) / 100, 0)} mEq/L`]);
        const resolvida = (v.ceto != null ? v.ceto < 0.6 : true) && ((v.ph != null && v.ph >= 7.3) || (v.hco3 != null && v.hco3 >= 18)) && (v.ph != null || v.hco3 != null);
        if (resolvida) r.push(['ok', 'Critérios de resolução atingidos: ir para a etapa Resolução']);
        return r;
      },
    }, info: () => '<p class="sub">Registre de 1/1 h a glicemia e de 2/2–4/4 h os eletrólitos e a gasometria. Cada registro fica no histórico com o horário.</p>' },
    { id: 'res', titulo: 'Resolução', itens: [
      ['r-crit', 'Resolução: cetonemia &lt; 0,6 mmol/L <i>e</i> pH ≥ 7,3 ou HCO₃ ≥ 18'],
      ['r-oral', 'Aceitando dieta oral'],
      ['r-basal', p => `Insulina basal SC 1–2 h antes de desligar a BIC (dose domiciliar ou 0,2–0,3 UI/kg/dia${pesoP(p) > 0 ? ` = ${fmt(0.2 * pesoP(p), 0)}–${fmt(0.3 * pesoP(p), 0)} UI` : ''})`],
      ['r-bic', 'BIC desligada após a sobreposição'],
      ['r-edu', 'Precipitante tratado; orientar e ajustar o esquema na alta'],
    ] },
  ],
};

// ============================================================
// SEPSE
// ============================================================
const sepse = {
  id: 'sepse', nome: 'Sepse e choque séptico', curto: 'Sepse', icone: '🦠', diag: 'sepse',
  etapas: [
    { id: 'tri', titulo: 'Triagem', itens: [
      ['t-inf', 'Suspeita de infecção'],
      ['t-qsofa', 'qSOFA ≥ 2 (FR ≥ 22, PAS ≤ 100, alteração mental) ou NEWS2 ≥ 5'],
      ['t-disf', 'Disfunção orgânica (SOFA ≥ 2: hipotensão, oligúria, ↑Cr, plaquetas, bilirrubina, P/F, Glasgow)'],
      ['t-sala', 'Paciente na sala de emergência e monitorizado'],
    ], info: () => '<p class="sub">Atalhos: <a href="#/c/score-qsofa">qSOFA</a> · <a href="#/c/score-news2">NEWS2</a> · <a href="#/c/score-sofa">SOFA</a> · <a href="#/c/score-sirs">SIRS</a></p>' },
    { id: 'h1', titulo: '1ª hora', itens: [
      ['h-lac', 'Lactato colhido'], ['h-hemoc', '2 pares de hemoculturas (antes do ATB, sem atrasá-lo)'],
      ['h-atb', 'Antibiótico de amplo espectro administrado'],
      ['h-vol', p => `Cristaloide 30 mL/kg (${vol(p, 30)}) se PAS &lt; 90/PAM &lt; 65 ou lactato ≥ 4`],
      ['h-vaso', 'Vasopressor se PAM &lt; 65 durante/após o volume'],
    ], info: () => '<p class="sub">Choque provável: ATB em até 1 h. Sepse possível sem choque: investigar por até 3 h antes do ATB.</p>' },
    { id: 'atb', titulo: 'ATB', itens: [['a-foco', 'Foco provável definido'], ['a-ccih', 'Esquema conforme a flora local (CCIH)'], ['a-renal', 'Doses ajustadas à função renal (manter a 1ª dose cheia)']],
      info: () => `<ul>
        <li><b>Comunitária sem foco:</b> ceftriaxona 2 g/dia + azitromicina 500 mg/dia (± vancomicina se risco de MRSA)</li>
        <li><b>Pulmonar comunitária:</b> ceftriaxona 2 g/dia + azitromicina 500 mg/dia</li>
        <li><b>Urinária:</b> ceftriaxona 2 g/dia; risco de ESBL: ertapenem/meropenem</li>
        <li><b>Abdominal:</b> ceftriaxona 2 g/dia + metronidazol 500 mg 8/8 h, ou piperacilina-tazobactam 4,5 g 6/6 h</li>
        <li><b>Pele/partes moles:</b> oxacilina 2 g 4/4 h ou cefazolina; necrotizante: + clindamicina e cirurgia</li>
        <li><b>Hospitalar/multirresistente:</b> meropenem 1 g 8/8 h (ou pip-tazo) + vancomicina 25 mg/kg ataque</li>
        <li><b>Meníngea:</b> ver <a href="#/d/meningite">meningite</a> · <b>Neutropênico:</b> ver <a href="#/d/neutropenia">neutropenia febril</a></li></ul>` },
    { id: 'vaso', titulo: 'Vaso', itens: [
      ['va-nora', p => `Noradrenalina 16 mg/250 mL (64 mcg/mL): 0,1 mcg/kg/min = ${pesoP(p) > 0 ? `<b class="calc">${fmt(0.1 * pesoP(p) * 60 / 64, 1)} mL/h</b>` : '<span class="falta">informe o peso</span>'} · meta PAM ≥ 65`],
      ['va-acesso', 'Acesso central e PA invasiva (não atrasar a nora: pode iniciar em periférico calibroso)'],
      ['va-vaso', 'Nora ≥ 0,25 mcg/kg/min: vasopressina 0,03 UI/min'],
      ['va-hc', 'Nora ≥ 0,25 mcg/kg/min: hidrocortisona 50 mg 6/6 h'],
      ['va-dobuta', 'Disfunção miocárdica com hipoperfusão: dobutamina 2,5–20 mcg/kg/min'],
    ], info: () => '<p class="sub"><a href="#/c/calc-bic">Calculadora de drogas vasoativas</a> · <a href="#/c/calc-infusao">conversor</a></p>' },
    { id: 'metas', titulo: 'Metas', registro: {
      campos: [['pam', 'PAM', 'mmHg'], ['fc', 'FC', 'bpm'], ['lac', 'Lactato', 'mmol/L'], ['diu', 'Diurese', 'mL/kg/h'], ['tec', 'Enchimento capilar', 's'], ['nora', 'Nora', 'mcg/kg/min']],
      avaliar(v, p, regs) {
        const r = [];
        if (v.pam != null) r.push(v.pam < 65 ? ['grave', 'PAM &lt; 65: avaliar fluido-responsividade e titular o vasopressor'] : ['ok', 'PAM ≥ 65']);
        const lac0 = regs.find(x => x.v.lac != null)?.v.lac;
        if (v.lac != null) {
          if (lac0 != null && lac0 > 0 && regs.length) { const q = (lac0 - v.lac) / lac0 * 100; r.push([q >= 10 ? 'ok' : 'atenc', `Clareamento do lactato: ${fmt(q, 0)}% em relação ao inicial${q < 10 ? ' (inadequado: reavaliar perfusão e foco)' : ''}`]); }
          r.push(v.lac > 2 ? ['atenc', 'Lactato > 2: repetir em 2–4 h'] : ['ok', 'Lactato normalizado']);
        }
        if (v.diu != null) r.push(v.diu < 0.5 ? ['atenc', 'Diurese &lt; 0,5 mL/kg/h'] : ['ok', 'Diurese adequada']);
        if (v.tec != null) r.push(v.tec > 3 ? ['atenc', 'Enchimento capilar > 3 s: hipoperfusão'] : ['ok', 'Enchimento capilar normal']);
        if (v.nora != null && v.nora >= 0.25) r.push(['atenc', 'Nora ≥ 0,25: associar vasopressina e hidrocortisona']);
        return r;
      },
    }, itens: [['m-foco', 'Controle do foco em até 6–12 h (drenagem, retirada de cateter, cirurgia)'], ['m-descal', 'Reavaliar o ATB em 48–72 h com culturas (descalonar)'], ['m-uti', 'Vaga de UTI solicitada se choque']] },
  ],
};

export const MODOS = [cad, sepse];
export const modoPorId = Object.fromEntries(MODOS.map(m => [m.id, m]));

// ---------- Estado persistente ----------
const chave = id => 'emergencia.modo.' + id;
const ler = id => { try { return JSON.parse(localStorage.getItem(chave(id))); } catch { return null; } };
const gravar = (id, st) => { try { localStorage.setItem(chave(id), JSON.stringify(st)); } catch {} };
const novo = () => ({ inicio: Date.now(), etapa: 0, feitos: {}, regs: [] });
export const modoAberto = id => { const s = ler(id); return s && s.inicio ? s : null; };

export function viewModo(main, id, { toast }) {
  if (id === 'pcr') return viewModoPcr(main, { toast });
  const m = modoPorId[id];
  if (!m) { location.hash = '#/'; return; }
  let st = ler(id) || novo();
  let aba = 'exec';
  const salvar = () => gravar(id, st);

  const textoItem = (it, p) => sub(val(it[1], p));
  const historico = p => {
    const ev = [];
    m.etapas.forEach(e => (e.itens || []).forEach(it => { if (st.feitos[it[0]]) ev.push({ t: st.feitos[it[0]], txt: `${e.titulo}: ${textoItem(it, p)}` }); }));
    st.regs.forEach(r => ev.push({ t: r.t, txt: 'Controle: ' + r.desc }));
    return ev.sort((a, b) => a.t - b.t);
  };

  const desenhar = () => {
    const p = paciente.get();
    const e = m.etapas[st.etapa];
    const feitosEt = et => (et.itens || []).filter(it => st.feitos[it[0]]).length;
    main.innerHTML = `<a class="voltar" href="#/">‹ Início</a>
      <div class="modo-cab"><h1>${m.icone} ${esc(m.nome)}</h1>
        <div class="modo-meta"><span>Aberto há <b id="m-aberto">${dur(Date.now() - st.inicio)}</b></span><span>início ${hhmm(st.inicio)}</span>
        ${resumo(p) ? `<a href="#/paciente">${esc(resumo(p))}</a>` : '<a href="#/paciente" class="falta">informar peso ›</a>'}</div></div>
      <div class="stepper">${m.etapas.map((et, i) => {
        const tot = (et.itens || []).length, f = feitosEt(et);
        return `<button class="st ${i === st.etapa ? 'on' : ''} ${tot && f === tot ? 'ok' : ''}" data-et="${i}"><span class="st-n">${tot && f === tot ? '✓' : i + 1}</span>${esc(et.titulo)}</button>`;
      }).join('')}</div>
      <div class="abas"><button class="aba ${aba === 'exec' ? 'on' : ''}" data-aba="exec">▶ Executar</button><button class="aba ${aba === 'hist' ? 'on' : ''}" data-aba="hist">🕘 Histórico</button>
        <a class="aba" href="#/d/${m.diag}">📖 Teoria</a></div>
      <div id="m-corpo">${aba === 'exec' ? corpoEtapa(e, p) : corpoHist(p)}</div>
      <div class="modo-nav">
        <button class="btn-sec" data-nav="-1" ${st.etapa === 0 ? 'disabled' : ''}>‹ Anterior</button>
        <button class="btn-pri" data-nav="1" ${st.etapa === m.etapas.length - 1 ? 'disabled' : ''}>Próxima ›</button></div>
      <div class="presc-botoes"><button class="btn-sec" data-acao="copiar">⧉ Copiar resumo do atendimento</button>
        <button class="btn-sec" data-acao="encerrar">⏹ Encerrar e limpar</button></div>`;
    main.querySelector('.st.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  };

  const corpoEtapa = (e, p) => `
    ${e.itens ? `<section class="sec"><h2>${esc(e.titulo)}</h2><div class="chk-lista">${e.itens.map(it => `
      <label class="chk-m ${st.feitos[it[0]] ? 'on' : ''}"><input type="checkbox" data-it="${it[0]}" ${st.feitos[it[0]] ? 'checked' : ''}>
        <span>${val(it[1], p)}</span>${st.feitos[it[0]] ? `<small>${hhmm(st.feitos[it[0]])}</small>` : ''}</label>`).join('')}</div></section>` : ''}
    ${e.registro ? `<section class="sec"><h2>Novo registro</h2><div class="calc-campos">${e.registro.campos.map(([cid, r, u]) => `<label>${r}<span class="u">${u}</span><input data-rg="${cid}" inputmode="decimal"></label>`).join('')}</div>
      <button class="btn-pri" data-acao="registrar" style="width:100%">+ Registrar (${hhmm(Date.now())})</button></section>
      ${st.regs.length ? `<section class="sec"><h2>Registros</h2>${[...st.regs].reverse().map((r, i) => `<div class="reg"><div class="reg-cab"><b>${hhmm(r.t)}</b> <span>${esc(r.desc)}</span>
        <button class="pi-b" data-rmreg="${st.regs.length - 1 - i}" aria-label="apagar">✕</button></div>
        ${r.av.map(([cls, t]) => `<div class="reg-av ${cls}">${t}</div>`).join('')}</div>`).join('')}</section>` : ''}` : ''}
    ${e.info ? `<section class="sec info-et">${val(e.info, p)}</section>` : ''}`;

  const corpoHist = p => {
    const ev = historico(p);
    return `<section class="sec">${ev.length ? ev.map(x => `<div class="ev"><span>${hhmm(x.t)} · +${dur(x.t - st.inicio)}</span>${esc(x.txt)}</div>`).join('') : '<p class="sub">Nada registrado ainda. Marque os itens na aba Executar.</p>'}</section>`;
  };

  main.onclick = ev => {
    const t = ev.target;
    const et = t.closest('[data-et]'); if (et) { st.etapa = +et.dataset.et; aba = 'exec'; if (ler(id)) salvar(); desenhar(); return; }
    const ab = t.closest('button[data-aba]'); if (ab) { aba = ab.dataset.aba; desenhar(); return; }
    const nv = t.closest('[data-nav]'); if (nv) { st.etapa = Math.min(Math.max(st.etapa + +nv.dataset.nav, 0), m.etapas.length - 1); if (ler(id)) salvar(); desenhar(); window.scrollTo(0, 0); return; }
    const rm = t.closest('[data-rmreg]'); if (rm) { st.regs.splice(+rm.dataset.rmreg, 1); salvar(); desenhar(); return; }
    const ac = t.closest('[data-acao]')?.dataset.acao;
    if (ac === 'registrar') {
      const e = m.etapas[st.etapa]; const v = {};
      main.querySelectorAll('[data-rg]').forEach(i => { v[i.dataset.rg] = num(i.value); });
      const preench = e.registro.campos.filter(([cid]) => v[cid] != null);
      if (!preench.length) { toast('Preencha ao menos um campo'); return; }
      const av = e.registro.avaliar(v, paciente.get(), st.regs);
      st.regs.push({ t: Date.now(), v, desc: preench.map(([cid, r, u]) => `${r} ${fmt(v[cid], 2)}${u ? ' ' + u : ''}`).join(' · '), av });
      salvar(); desenhar(); toast('Registrado');
    } else if (ac === 'copiar') {
      const p = paciente.get();
      const txt = `${m.nome}: atendimento iniciado às ${hhmm(st.inicio)}${resumo(p) ? ` (${resumo(p)})` : ''}\n` + historico(p).map(x => `${hhmm(x.t)} - ${x.txt}`).join('\n');
      navigator.clipboard?.writeText(txt).then(() => toast('Resumo copiado'), () => toast('Não foi possível copiar'));
    } else if (ac === 'encerrar') {
      const b = t.closest('[data-acao]');
      if (!b.dataset.armado) { b.dataset.armado = 1; b.textContent = 'Toque de novo para apagar tudo'; setTimeout(() => { if (b.isConnected) { b.textContent = '⏹ Encerrar e limpar'; delete b.dataset.armado; } }, 3000); return; }
      localStorage.removeItem(chave(id)); st = novo(); desenhar(); toast('Atendimento encerrado');
    }
  };
  main.onchange = ev => {
    const i = ev.target.closest('[data-it]'); if (!i) return;
    if (i.checked) st.feitos[i.dataset.it] = Date.now(); else delete st.feitos[i.dataset.it];
    salvar(); desenhar();
  };
  desenhar();
  const iv = setInterval(() => { const a = document.getElementById('m-aberto'); if (a) a.textContent = dur(Date.now() - st.inicio); }, 20000);
  const off = paciente.onChange(() => { if (!main.querySelector('input[data-rg]:focus')) desenhar(); });
  return () => { clearInterval(iv); off(); main.onclick = null; main.onchange = null; };
}

// ============================================================
// MODO PCR
// ============================================================
const KEY_PCR = 'emergencia.pcr';
const HT = ['Hipovolemia', 'Hipóxia', 'H⁺ (acidose)', 'Hipo/hipercalemia', 'Hipotermia', 'Tensão no tórax (pneumotórax)', 'Tamponamento cardíaco', 'Toxinas', 'Trombose pulmonar (TEP)', 'Trombose coronária (IAM)'];

function proximaAcao(ritmo, s) {
  if (!s || !s.inicio) return ['', 'Toque em <b>Iniciar PCR</b> no cronômetro. RCP de alta qualidade, pás, acesso IV/IO.'];
  const agora = Date.now();
  const nAmio = (s.eventos || []).filter(e => /Antiarrítmico/.test(e.txt)).length;
  const desdeAdr = s.adrena ? agora - s.adrena : null;
  const adrDevida = s.nAdrena > 0 && desdeAdr >= 180000;
  if (s.eventos?.some(e => /^RCE/.test(e.txt))) return ['ok', 'RCE: seguir os <a href="#/d/pcr?aba=presc">cuidados pós-PCR</a> (PAM ≥ 65, SatO₂ 92–98%, ECG 12 derivações, controle de temperatura).'];
  if (ritmo === 'chocavel') {
    if (s.choques < 1) return ['grave', '⚡ <b>Choque</b> (bifásico 120–200 J ou máx.) e RCP imediata por 2 min'];
    if (s.choques >= 2 && s.nAdrena === 0) return ['grave', '💉 <b>Adrenalina 1 mg IV/IO</b> agora (após o 2º choque); repetir a cada 3–5 min'];
    if (s.choques >= 3 && nAmio === 0) return ['grave', '💊 <b>Amiodarona 300 mg IV/IO</b> em bolus (ou lidocaína 1–1,5 mg/kg)'];
    if (s.choques >= 4 && nAmio === 1) return ['atenc', '💊 <b>Amiodarona 150 mg</b> (2ª dose) ou lidocaína 0,5–0,75 mg/kg'];
    if (adrDevida) return ['grave', `💉 <b>Adrenalina</b> devida (${Math.floor(desdeAdr / 60000)} min desde a última)`];
    return ['', 'RCP 2 min → checar ritmo → choque se chocável. Considerar via aérea avançada e capnografia.'];
  }
  if (s.nAdrena === 0) return ['grave', '💉 <b>Adrenalina 1 mg IV/IO o quanto antes</b>'];
  if (adrDevida) return ['grave', `💉 <b>Adrenalina</b> devida (${Math.floor(desdeAdr / 60000)} min desde a última)`];
  return ['', 'RCP 2 min → checar ritmo (se virar chocável, choque). Buscar causas reversíveis (5H/5T) e fazer USG à beira do leito.'];
}

function viewModoPcr(main, { toast }) {
  let estado = ler('pcr') || {};
  const desenhar = () => {
    main.innerHTML = `<a class="voltar" href="#/">‹ Início</a>
      <div class="modo-pcr"><h1>⚡ Modo PCR</h1>
      ${!estado.ritmo ? `<p class="sub">Qual o ritmo inicial?</p>
        <div class="ritmos"><button class="ritmo verm" data-r="chocavel"><b>FV / TV sem pulso</b><span>chocável</span></button>
        <button class="ritmo" data-r="nao"><b>Assistolia / AESP</b><span>não chocável</span></button></div>` : `
        <div class="pcr-ritmo">Ritmo inicial: <b>${estado.ritmo === 'chocavel' ? 'FV/TV sem pulso' : 'Assistolia/AESP'}</b>
          <button class="btn-mini sec" data-troca="1">trocar</button></div>
        <div id="pcr-prox" class="pcr-prox"></div>
        <div id="pcr-host"></div>
        <section class="sec"><h2>5H e 5T</h2><div class="chk-lista">${HT.map((h, i) => `<label class="chk-m ${estado.ht?.[i] ? 'on' : ''}"><input type="checkbox" data-ht="${i}" ${estado.ht?.[i] ? 'checked' : ''}><span>${h}</span></label>`).join('')}</div></section>
        <section class="sec"><h2>Doses</h2><ul><li>Adrenalina 1 mg IV/IO a cada 3–5 min</li><li>Amiodarona 300 mg → 150 mg · lidocaína 1–1,5 → 0,5–0,75 mg/kg</li>
          <li>Hipercalemia: gluconato de Ca 10% 30 mL · bicarbonato 1 mEq/kg · TEP: alteplase 50 mg em bolus (manter RCP 60–90 min)</li></ul>
          <p class="sub"><a href="#/d/pcr">Fluxograma completo e teoria ›</a></p></section>`}
      </div>`;
    if (estado.ritmo) {
      offT = pcrTimer(main.querySelector('#pcr-host'));
      tick();
    }
  };
  let offT = null;
  const tick = () => {
    const el = main.querySelector('#pcr-prox'); if (!el) return;
    let s; try { s = JSON.parse(sessionStorage.getItem(KEY_PCR)); } catch {}
    const [cls, t] = proximaAcao(estado.ritmo, s);
    el.className = 'pcr-prox ' + cls; el.innerHTML = `<span>Próxima ação</span>${t}`;
  };
  main.onclick = ev => {
    const r = ev.target.closest('[data-r]');
    if (r) { estado.ritmo = r.dataset.r; gravar('pcr', estado); desenhar(); return; }
    if (ev.target.closest('[data-troca]')) { estado.ritmo = null; gravar('pcr', estado); offT && offT(); desenhar(); return; }
    setTimeout(tick, 50);
  };
  main.onchange = ev => {
    const h = ev.target.closest('[data-ht]'); if (!h) return;
    estado.ht = estado.ht || {}; estado.ht[h.dataset.ht] = h.checked; gravar('pcr', estado);
    h.closest('label').classList.toggle('on', h.checked);
  };
  desenhar();
  const iv = setInterval(tick, 5000);
  return () => { clearInterval(iv); offT && offT(); main.onclick = null; main.onchange = null; };
}
