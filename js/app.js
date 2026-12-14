// EmergêncIA — app principal (roteador e telas)
import { DIAGNOSTICOS, porId } from './data/diagnosticos.js';
import { SISTEMAS } from './data/sistemas.js';
import { CALCS, SCORES, SCORES_DO_DIAG, calcPorId } from './calcs/index.js';
import { buildIndex, search, norm } from './search.js';
import { DROGAS, ALIAS_DROGA } from './calcs/bic.js';
import { renderFluxo } from './fluxo.js';
import { viewClaude } from './claude.js';
import { renderPresc, viewModelos } from './presc.js';
import { MODOS, viewModo, modoAberto } from './modos.js';
import { PROCS, procPorId, viewProc } from './procs.js';
import { ANTIBIOTICOS, atbPorId } from './data/antibioticos.js';
import { viewAtbLista, viewAtb } from './atb.js';
import { paciente, num, fmt, clcr, pesoIdeal, imc, resumo, temPeso } from './patient.js';

const $ = (sel, el = document) => el.querySelector(sel);
const main = $('#main');
const qInput = $('#q');

// ---------- Persistência simples ----------
const store = {
  get(k, def) { try { return JSON.parse(localStorage.getItem('emergencia.' + k)) ?? def; } catch { return def; } },
  set(k, v) { try { localStorage.setItem('emergencia.' + k, JSON.stringify(v)); } catch {} },
};
let favoritos = store.get('favoritos', []);
let recentes = store.get('recentes', []);
let meusSinonimos = store.get('sinonimos', {});
const TODOS = [...DIAGNOSTICOS, ...CALCS, ...SCORES, ...PROCS, ...ANTIBIOTICOS.map(a => ({ ...a, siglas: [], sinonimos: [a.marcas.replace(/®/g, ''), a.classe, 'antibiotico'] }))];
const porQualquer = id => porId[id] || calcPorId[id] || procPorId[id] || atbPorId[id];
const reindex = () => buildIndex(TODOS, meusSinonimos);
let index = reindex();

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = (item, p) => (typeof item === 'function' ? item(p) : item);
const sistemaNome = id => SISTEMAS.find(s => s.id === id)?.nome || '';

// ---------- Barra do paciente (cabeçalho) ----------
function renderPacientePill() {
  const r = resumo();
  const pill = $('#pac-pill');
  pill.textContent = r || 'Paciente: informar dados';
  pill.classList.toggle('vazio', !r);
}
paciente.onChange(renderPacientePill);

// ---------- Busca ----------
function itemLista(d, extra = '') {
  const breve = d.status === 'em-breve';
  const isCalc = d.tipo === 'calc', isProc = d.tipo === 'proced', isAtb = d.tipo === 'atb';
  const href = isCalc ? `#/c/${d.id}` : isProc ? `#/p/${d.id}` : isAtb ? `#/a/${d.id}` : `#/d/${d.id}`;
  const fav = favoritos.includes(d.id);
  return `<a class="item ${breve ? 'breve' : ''} ${isCalc ? 'item-calc' : ''}" href="${href}">
    <span class="item-nome">${esc(d.nome)}${extra}</span>
    <span class="item-meta">${(d.siglas || []).slice(0, 4).map(s => `<span class="sigla">${esc(s)}</span>`).join('')}
    ${isCalc ? `<span class="tag-calc">${d.grupo === 'score' ? 'score' : 'calculadora'}</span>` : ''}${isProc ? '<span class="tag-calc">procedimento</span>' : ''}${isAtb ? '<span class="tag-calc">antibiótico</span>' : ''}${d.fluxo ? '<span class="tag-fluxo">fluxograma</span>' : ''}${d.presc ? '<span class="tag-presc">prescrição</span>' : ''}
    ${breve ? (d.calcLink ? '<span class="tag-calc">calculadora pronta</span>' : '<span class="tag-breve">em breve</span>') : ''}</span>
    <span class="item-fav ${fav ? 'on' : ''}" data-favi="${d.id}" role="button" aria-label="Favoritar">${fav ? '★' : '☆'}</span>
  </a>`;
}

// Estrela nos cards (qualquer lista)
main.addEventListener('click', e => {
  const st = e.target.closest('[data-favi]');
  if (!st) return;
  e.preventDefault(); e.stopPropagation();
  const id = st.dataset.favi;
  favoritos = favoritos.includes(id) ? favoritos.filter(x => x !== id) : [id, ...favoritos];
  store.set('favoritos', favoritos);
  const on = favoritos.includes(id);
  main.querySelectorAll(`[data-favi="${id}"]`).forEach(x => { x.classList.toggle('on', on); x.textContent = on ? '★' : '☆'; });
  toast(on ? 'Adicionado aos favoritos' : 'Removido dos favoritos');
}, true);

function renderBusca(q) {
  const res = search(index, q);
  if (!res.length) {
    main.innerHTML = `<div class="vazio-busca"><p>Nada encontrado para <b>${esc(q)}</b>.</p>
      <p class="sub">Tente a sigla (ex.: CAD, EAP, PCR) ou parte do nome.</p>
      <a class="btn-calc" href="#/claude?q=${encodeURIComponent(q)}">💬 Perguntar ao Claude</a></div>`;
    return;
  }
  main.innerHTML = `<div class="lista">${res.map(r => {
    const via = r.via && r.via !== r.d.nome ? ` <span class="via">· ${esc(r.via)}</span>` : '';
    let html = itemLista(r.d, via);
    if (r.d.id === 'calc-bic' && r.via) {
      const nv = norm(r.via);
      const dr = DROGAS.find(x => norm(x.nome) === nv) || DROGAS.find(x => x.id === ALIAS_DROGA[nv]);
      if (dr) html = html.replace('href="#/c/calc-bic"', `href="#/c/calc-bic/${dr.id}"`);
    }
    return html;
  }).join('')}</div>`;
}

let tBusca;
qInput.addEventListener('input', () => {
  clearTimeout(tBusca);
  tBusca = setTimeout(() => {
    const q = qInput.value.trim();
    $('#q-limpar').hidden = !q;
    if (q) renderBusca(q); else route();
  }, 60);
});
qInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const first = $('.lista .item', main);
    if (first) location.hash = first.getAttribute('href');
  } else if (e.key === 'Escape') { limparBusca(); }
});
$('#q-limpar').addEventListener('click', () => { limparBusca(); qInput.focus(); });
function limparBusca() { qInput.value = ''; $('#q-limpar').hidden = true; route(); }

// ---------- Telas ----------
const URGENCIAS = [
  { href: '#/m/pcr', ic: '⚡', t: 'Modo PCR', modo: 'pcr', verm: true },
  { href: '#/m/sepse', ic: '🦠', t: 'Sepse', modo: 'sepse' },
  { href: '#/m/cad', ic: '🩸', t: 'CAD', modo: 'cad' },
  { href: '#/d/anafilaxia', ic: '💉', t: 'Anafilaxia' },
  { href: '#/c/calc-sri', ic: '🫁', t: 'IOT / SRI' },
  { href: '#/d/avci', ic: '🧠', t: 'AVC' },
  { href: '#/c/calc-bic', ic: '💧', t: 'Vasoativas' },
];
const doEsp = id => ({
  diag: DIAGNOSTICOS.filter(d => d.sistema === id),
  scores: SCORES.filter(x => x.esp === id),
  calcs: CALCS.filter(x => x.esp === id),
  procs: PROCS.filter(x => x.esp === id),
});

function viewHome() {
  const publico = store.get('publico', 'adulto');
  const aba = store.get('abaHome', 'conteudo');
  const seg = `<div class="seg pub" id="pub"><button data-pub="adulto" class="${publico === 'adulto' ? 'on' : ''}">🧑 Adulto</button><button data-pub="ped" class="${publico === 'ped' ? 'on' : ''}">🧒 Pediatria</button></div>`;
  if (publico === 'ped') {
    main.innerHTML = seg + '<div id="ped-host"></div>' + `<h2>Scores úteis na pediatria</h2><div class="lista">${['score-glasgow', 'score-centor'].map(id => itemLista(calcPorId[id])).join('')}</div>`;
    calcPorId['calc-ped'].render($('#ped-host'));
    ligarPub();
    return;
  }
  const prontos = DIAGNOSTICOS.filter(d => d.status !== 'em-breve').length;
  const urg = URGENCIAS.map(u => {
    const ab = u.modo && (u.modo === 'pcr' ? sessionStorageGet('emergencia.pcr')?.inicio : modoAberto(u.modo)?.inicio);
    return `<a class="urg ${u.verm ? 'verm' : ''} ${ab ? 'ativo' : ''}" href="${u.href}"><span class="urg-ic">${u.ic}</span><span>${u.t}</span>${ab ? `<small>em curso · ${Math.floor((Date.now() - ab) / 60000)} min</small>` : ''}</a>`;
  }).join('');
  const conteudo = () => SISTEMAS.map(s => {
    const g = doEsp(s.id);
    const n = g.diag.length + g.scores.length + g.calcs.length + g.procs.length;
    if (!n) return '';
    const sub = (t, l) => l.length ? `<h3 class="esp-sub">${t} <span>${l.length}</span></h3><div class="lista ${vista === 'grade' ? 'lista-grade' : ''}">${l.map(x => itemLista(x)).join('')}</div>` : '';
    return `<details class="esp" data-esp="${s.id}" ${abertos.includes(s.id) ? 'open' : ''}><summary><span class="sis-ic">${s.icone}</span><span class="esp-n">${esc(s.nome)}</span><span class="sis-n">${n}</span></summary>
      ${sub('Condutas', g.diag)}${sub('Scores', g.scores)}${sub('Calculadoras', g.calcs)}${sub('Procedimentos', g.procs)}</details>`;
  }).join('');
  const plantao = () => {
    const favs = favoritos.map(porQualquer).filter(Boolean);
    const recs = recentes.map(porQualquer).filter(Boolean).slice(0, 8);
    const em = MODOS.filter(m => modoAberto(m.id));
    let nMod = 0; try { nMod = Object.keys(JSON.parse(localStorage.getItem('emergencia.modelos')) || {}).length; } catch {}
    let nSol = 0; try { nSol = (JSON.parse(localStorage.getItem('emergencia.solucoes')) || []).length; } catch {}
    return `${em.length ? `<h2>Atendimentos em curso</h2><div class="lista">${em.map(m => `<a class="item" href="#/m/${m.id}"><span class="item-nome">${m.icone} ${esc(m.nome)}</span><span class="item-meta"><span class="tag-calc">aberto há ${Math.floor((Date.now() - modoAberto(m.id).inicio) / 60000)} min</span></span></a>`).join('')}</div>` : ''}
      <h2>★ Favoritos</h2>${favs.length ? `<div class="lista">${favs.map(d => itemLista(d)).join('')}</div>` : '<p class="sub">Toque na ☆ de qualquer conduta, score, calculadora ou procedimento para fixá-lo aqui.</p>'}
      ${recs.length ? `<h2>Recentes</h2><div class="lista">${recs.map(d => itemLista(d)).join('')}</div>` : ''}
      <h2>Meus itens</h2><div class="grade"><a class="sis" href="#/modelos"><span class="sis-ic">💾</span><span>Meus modelos de prescrição</span><span class="sis-n">${nMod}</span></a>
        <a class="sis" href="#/c/calc-infusao"><span class="sis-ic">🧪</span><span>Minhas soluções</span><span class="sis-n">${nSol}</span></a></div>`;
  };
  let vista = store.get('vista', 'lista');
  let abertos = store.get('espAbertos', []);
  main.innerHTML = `${seg}
    <h2 class="urg-t">Central de urgências</h2>
    <div class="urgs">${urg}</div>
    ${cardPaciente()}
    <a class="btn-claude" href="#/claude">💬 Perguntar ao Claude <span class="sub">caso, dose, exame, conduta</span></a>
    <div class="abas home-abas"><button class="aba ${aba === 'conteudo' ? 'on' : ''}" data-ha="conteudo">📚 Conteúdo</button><button class="aba ${aba === 'plantao' ? 'on' : ''}" data-ha="plantao">🩺 Meu plantão</button></div>
    <div id="home-corpo">${aba === 'conteudo' ? `<div class="atalhos"><a href="#/calcs">🧮 Calculadoras ${CALCS.length}</a><a href="#/scores">📊 Scores ${SCORES.length}</a><a href="#/procs">🛠️ Procedimentos ${PROCS.length}</a><a href="#/fluxos">🔀 Fluxogramas ${DIAGNOSTICOS.filter(d => d.fluxo).length}</a><a href="#/atb">💊 Antibióticos ${ANTIBIOTICOS.length}</a><a href="#/atb?aba=foco">🎯 ATB por foco</a></div>
      <div class="esp-ctrl"><span class="sub">Por especialidade</span><button class="btn-mini sec" id="vista">${vista === 'grade' ? '☰ Lista' : '▦ Grade'}</button></div>${conteudo()}` : plantao()}</div>
    <p class="rodape">${prontos} condutas · ${DIAGNOSTICOS.filter(d => d.presc).length} prescrições · ${DIAGNOSTICOS.filter(d => d.fluxo).length} fluxogramas · ${CALCS.length} calculadoras · ${SCORES.length} scores · ${PROCS.length} procedimentos · <a href="#/sobre">Sobre e avisos</a></p>`;
  ligarPub();
  main.querySelectorAll('[data-ha]').forEach(b => b.addEventListener('click', () => { store.set('abaHome', b.dataset.ha); viewHome(); }));
  $('#vista')?.addEventListener('click', () => { store.set('vista', vista === 'grade' ? 'lista' : 'grade'); viewHome(); });
  main.querySelectorAll('details.esp').forEach(d => d.addEventListener('toggle', () => {
    abertos = d.open ? [...new Set([...abertos, d.dataset.esp])] : abertos.filter(x => x !== d.dataset.esp);
    store.set('espAbertos', abertos);
  }));
}
function sessionStorageGet(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }
function ligarPub() {
  main.querySelectorAll('[data-pub]').forEach(b => b.addEventListener('click', () => { store.set('publico', b.dataset.pub); viewHome(); }));
}

function viewLista(titulo, itens, { grupos = true } = {}) {
  const fil = store.get('filtroEsp', '');
  const esps = SISTEMAS.filter(s => itens.some(x => (x.esp || x.sistema) === s.id));
  const vis = fil ? itens.filter(x => (x.esp || x.sistema) === fil) : itens;
  main.innerHTML = `<a class="voltar" href="#/">‹ Início</a><h1>${titulo}</h1>
    <div class="chips-esp"><button class="chip-sel ${!fil ? 'on' : ''}" data-f="">Todas</button>${esps.map(s => `<button class="chip-sel ${fil === s.id ? 'on' : ''}" data-f="${s.id}">${s.icone} ${esc(s.nome)}</button>`).join('')}</div>
    ${grupos ? SISTEMAS.map(s => { const l = vis.filter(x => (x.esp || x.sistema) === s.id); return l.length ? `<h2>${s.icone} ${esc(s.nome)}</h2><div class="lista">${l.sort((a, b) => a.nome.localeCompare(b.nome)).map(x => itemLista(x)).join('')}</div>` : ''; }).join('')
      : `<div class="lista">${vis.map(x => itemLista(x)).join('')}</div>`}`;
  main.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { store.set('filtroEsp', b.dataset.f); viewLista(titulo, itens, { grupos }); }));
}

function cardPaciente() {
  const p = paciente.get();
  const r = resumo(p);
  return `<a class="card-pac ${r ? '' : 'vazio'}" href="#/paciente">
    <span class="card-pac-t">Paciente atual</span>
    <span class="card-pac-r">${r ? esc(r) : 'Toque para informar peso, idade e outros dados. As doses são calculadas a partir deles.'}</span>
    ${p.alergias ? `<span class="alergia">⚠ Alergias: ${esc(p.alergias)}</span>` : ''}
  </a>`;
}

function viewSistema(id) {
  const s = SISTEMAS.find(x => x.id === id);
  if (!s) return viewHome();
  const g = doEsp(id);
  g.diag.sort((a, b) => (a.status === 'em-breve') - (b.status === 'em-breve') || a.nome.localeCompare(b.nome));
  const bloco = (t, l) => l.length ? `<h2>${t}</h2><div class="lista">${l.map(d => itemLista(d)).join('')}</div>` : '';
  main.innerHTML = `<a class="voltar" href="#/">‹ Início</a>
    <h1>${s.icone} ${esc(s.nome)}</h1>
    ${id === 'infecto' ? `<div class="atalhos"><a href="#/atb">💊 Antibióticos por droga</a><a href="#/atb?aba=foco">🎯 Antibióticos por foco</a></div>` : ''}
    ${bloco('Condutas', g.diag)}${bloco('Scores', g.scores)}${bloco('Calculadoras', g.calcs)}${bloco('Procedimentos', g.procs)}`;
}

function viewPaciente() {
  const p = paciente.get();
  main.innerHTML = `<a class="voltar" href="javascript:history.back()">‹ Voltar</a>
    <h1>Ficha do paciente</h1>
    <form id="f-pac" class="form" autocomplete="off">
      <label>Peso (kg)<input name="peso" inputmode="decimal" value="${esc(p.peso ?? '')}" placeholder="ex.: 70"></label>
      <label>Idade (anos)<input name="idade" inputmode="decimal" value="${esc(p.idade ?? '')}"></label>
      <label>Sexo
        <div class="seg" role="radiogroup">
          <button type="button" data-sexo="M" class="${p.sexo === 'M' ? 'on' : ''}">Masculino</button>
          <button type="button" data-sexo="F" class="${p.sexo === 'F' ? 'on' : ''}">Feminino</button>
        </div>
      </label>
      <label>Altura (cm)<input name="altura" inputmode="decimal" value="${esc(p.altura ?? '')}"></label>
      <label>Creatinina (mg/dL)<input name="cr" inputmode="decimal" value="${esc(p.cr ?? '')}"></label>
      <label class="chk"><input type="checkbox" name="gestante" ${p.gestante ? 'checked' : ''}> Gestante</label>
      <label class="full">Alergias<input name="alergias" value="${esc(p.alergias)}" placeholder="ex.: dipirona, penicilina"></label>
    </form>
    <div id="derivados" class="derivados"></div>
    <button id="limpar-pac" class="btn-sec">Novo paciente (limpar ficha)</button>`;

  const f = $('#f-pac');
  const salvar = () => {
    const fd = new FormData(f);
    paciente.set({
      peso: fd.get('peso').trim() || null, idade: fd.get('idade').trim() || null,
      altura: fd.get('altura').trim() || null, cr: fd.get('cr').trim() || null,
      gestante: fd.get('gestante') === 'on', alergias: fd.get('alergias').trim(),
    });
    renderDerivados();
  };
  f.addEventListener('input', salvar);
  f.addEventListener('submit', e => e.preventDefault());
  f.querySelectorAll('[data-sexo]').forEach(b => b.addEventListener('click', () => {
    const novo = paciente.get().sexo === b.dataset.sexo ? '' : b.dataset.sexo;
    paciente.set({ sexo: novo });
    f.querySelectorAll('[data-sexo]').forEach(x => x.classList.toggle('on', x.dataset.sexo === novo));
    renderDerivados();
  }));
  $('#limpar-pac').addEventListener('click', () => { if (confirmar('Limpar a ficha do paciente?')) { paciente.limpar(); viewPaciente(); } });
  renderDerivados();
}

function confirmar(msg) {
  // window.confirm funciona bem em PWA; mantido simples
  return window.confirm(msg);
}

function renderDerivados() {
  const p = paciente.get();
  const linhas = [];
  const c = clcr(p);
  if (c) linhas.push(['ClCr (Cockcroft-Gault)', `${fmt(c, 0)} mL/min`, c < 30 ? 'grave' : c < 60 ? 'atenc' : '']);
  else linhas.push(['ClCr (Cockcroft-Gault)', 'precisa de peso, idade, sexo e creatinina', 'falta']);
  const pi = pesoIdeal(p);
  if (pi) linhas.push(['Peso ideal (Devine)', `${fmt(pi)} kg`, '']);
  const i = imc(p);
  if (i) linhas.push(['IMC', `${fmt(i)} kg/m²`, i >= 30 ? 'atenc' : '']);
  $('#derivados').innerHTML = linhas.map(([a, b, cls]) => `<div class="der ${cls}"><span>${a}</span><b>${b}</b></div>`).join('');
}

function viewDiagnostico(id, aba) {
  const d = porId[id];
  if (!d) return viewHome();
  recentes = [id, ...recentes.filter(x => x !== id)].slice(0, 12);
  store.set('recentes', recentes);
  const fav = favoritos.includes(id);
  const cab = `<a class="voltar" href="javascript:history.back()">‹ Voltar</a>
    <div class="d-cab">
      <h1>${esc(d.nome)}</h1>
      <button id="fav" class="fav ${fav ? 'on' : ''}" aria-label="Favoritar">${fav ? '★' : '☆'}</button>
    </div>
    <div class="d-meta">${(d.siglas || []).map(s => `<span class="sigla">${esc(s)}</span>`).join('')}
      <span class="sis-tag">${esc(sistemaNome(d.sistema))}</span>
      ${d.gravidade === 'vermelho' ? '<span class="grav">sala vermelha</span>' : ''}</div>`;

  if (d.status === 'em-breve') {
    main.innerHTML = cab + `${d.calcLink ? `<a class="btn-calc" href="#/c/${d.calcLink}">🧮 Abrir ${esc(calcPorId[d.calcLink].nome)}</a>` : ''}
      <div class="breve-box">Conduta em construção. Este diagnóstico já está catalogado para a busca e o conteúdo completo entra nas próximas fases.</div>
      ${blocoSinonimos(d)}`;
    ligarComuns(d);
    return;
  }

  main.innerHTML = cab + `
    <p class="resumo">${d.resumo}</p>
    <a class="btn-claude mini" href="#/claude?ctx=${d.id}">💬 Perguntar ao Claude sobre este caso</a>
    ${d.calcLink ? `<a class="btn-calc" href="#/c/${d.calcLink}">🧮 Abrir ${esc(calcPorId[d.calcLink].nome)}</a>` : ''}
    ${SCORES_DO_DIAG[d.id] ? `<div class="sc-links">${SCORES_DO_DIAG[d.id].map(id => `<a class="chip-sel" href="#/c/${id}">📊 ${esc(calcPorId[id].nome)}</a>`).join('')}</div>` : ''}
    <div class="peso-rapido">
      <label>Peso <input id="peso-rapido" inputmode="decimal" value="${esc(paciente.get().peso ?? '')}" placeholder="kg"> kg</label>
      <a href="#/paciente">ficha completa ›</a>
    </div>
    ${d.presc ? `<div class="abas" role="tablist">
      <button class="aba" data-aba="conduta" role="tab">📋 Conduta</button>
      <button class="aba" data-aba="presc" role="tab">💊 Prescrição</button></div>` : ''}
    <div id="aba-conduta">
    ${d.fluxo ? '<div id="fluxo-host"></div>' : ''}
    <div id="dyn"></div>
    ${(d.calc || []).map(blocoCalc).join('')}
    <div id="dyn2"></div>
    </div>
    ${d.presc ? '<div id="aba-presc" hidden></div>' : ''}
    ${blocoSinonimos(d)}
    ${d.fontes?.length ? `<details class="fontes"><summary>Fontes</summary><ul>${d.fontes.map(f => `<li>${esc(f)}</li>`).join('')}</ul></details>` : ''}
    <p class="aviso">Ferramenta de apoio. Confira doses, diluições e contraindicações antes de prescrever.</p>`;

  const renderDyn = () => {
    const p = paciente.get();
    const sec = s => `<section class="sec ${s.destaque ? 'destaque' : ''}"><h2>${esc(s.titulo)}</h2><ul>${s.itens.map(i => `<li>${val(i, p)}</li>`).join('')}</ul></section>`;
    $('#dyn').innerHTML =
      (p.alergias ? `<div class="alergia-box">⚠ Alergias registradas: <b>${esc(p.alergias)}</b></div>` : '') +
      (!temPeso(p) && !d.fluxo ? '<div class="sem-peso">Informe o peso para ver as doses calculadas.</div>' : '') +
      (d.secoes || []).map(sec).join('') +
      (d.prescricao?.length ? `<section class="sec presc"><div class="presc-cab"><h2>${d.presc ? 'Conduta imediata' : 'Prescrição sugerida'}</h2><button id="copiar" class="btn-mini">Copiar</button></div>
        <ol>${d.prescricao.map(i => `<li>${val(i, p)}</li>`).join('')}</ol></section>` : '');
    $('#dyn2').innerHTML = (d.secoesFinais || []).map(sec).join('');
    $('#copiar')?.addEventListener('click', () => copiarPrescricao(d));
  };
  renderDyn();
  const off = paciente.onChange(renderDyn);
  const offFluxo = d.fluxo ? renderFluxo($('#fluxo-host'), d.fluxo) : null;
  let offPresc = null;
  if (d.presc) {
    const mostrar = qual => {
      main.querySelectorAll('.aba').forEach(b => b.classList.toggle('on', b.dataset.aba === qual));
      $('#aba-conduta').hidden = qual !== 'conduta';
      $('#aba-presc').hidden = qual !== 'presc';
      if (qual === 'presc' && !offPresc) offPresc = renderPresc($('#aba-presc'), d, { toast });
    };
    main.querySelectorAll('.aba').forEach(b => b.addEventListener('click', () => mostrar(b.dataset.aba)));
    mostrar(aba === 'presc' ? 'presc' : 'conduta');
  }
  limpezaTela = () => { off(); offFluxo && offFluxo(); offPresc && offPresc(); };

  $('#peso-rapido').addEventListener('input', e => paciente.set({ peso: e.target.value.trim() || null }));
  main.querySelectorAll('.calc-box').forEach(ligarCalc(d));
  ligarComuns(d);
}

function blocoCalc(c) {
  return `<section class="sec calc-box" data-calc="${c.id}"><h2>${esc(c.titulo)}</h2>
    <div class="calc-campos">${c.campos.map(f => `<label>${esc(f.label)}<span class="u">${esc(f.unid)}</span><input data-f="${f.id}" inputmode="decimal"></label>`).join('')}</div>
    <div class="calc-res"></div></section>`;
}

function ligarCalc(d) {
  return box => {
    const c = d.calc.find(x => x.id === box.dataset.calc);
    const upd = () => {
      const v = {};
      box.querySelectorAll('[data-f]').forEach(i => { v[i.dataset.f] = num(i.value); });
      const res = c.resultado(v, paciente.get());
      box.querySelector('.calc-res').innerHTML = res.map(([a, b, obs]) =>
        `<div class="der"><span>${a}</span><b>${b}</b></div>${obs ? `<div class="obs">${obs}</div>` : ''}`).join('');
    };
    box.addEventListener('input', upd);
  };
}

function blocoSinonimos(d) {
  const meus = meusSinonimos[d.id] || [];
  return `<details class="meus-sin"><summary>Meus termos de busca (${meus.length})</summary>
    <p class="sub">Acrescente siglas ou apelidos que você usa no plantão para achar este diagnóstico.</p>
    <div class="chips">${meus.map((t, i) => `<span class="chip">${esc(t)} <button data-rm="${i}" aria-label="remover">×</button></span>`).join('')}</div>
    <form id="f-sin" class="linha"><input id="novo-sin" placeholder="ex.: cetoácida"><button class="btn-mini">Adicionar</button></form>
  </details>`;
}

function ligarComuns(d) {
  $('#fav')?.addEventListener('click', e => {
    favoritos = favoritos.includes(d.id) ? favoritos.filter(x => x !== d.id) : [d.id, ...favoritos];
    store.set('favoritos', favoritos);
    const on = favoritos.includes(d.id);
    e.currentTarget.classList.toggle('on', on);
    e.currentTarget.textContent = on ? '★' : '☆';
  });
  const salvarSin = lista => {
    meusSinonimos = { ...meusSinonimos, [d.id]: lista };
    store.set('sinonimos', meusSinonimos);
    index = reindex();
    const det = $('.meus-sin');
    det.outerHTML = blocoSinonimos(d);
    $('.meus-sin').open = true;
    ligarComuns(d);
  };
  $('#f-sin')?.addEventListener('submit', e => {
    e.preventDefault();
    const t = $('#novo-sin').value.trim();
    if (t) salvarSin([...(meusSinonimos[d.id] || []), t]);
  });
  main.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => {
    const l = [...(meusSinonimos[d.id] || [])]; l.splice(+b.dataset.rm, 1); salvarSin(l);
  }));
}

function copiarPrescricao(d) {
  const tmp = document.createElement('div');
  const p = paciente.get();
  const linhas = d.prescricao.map((i, n) => { tmp.innerHTML = val(i, p); return `${n + 1}. ${tmp.textContent.trim()}`; });
  const txt = `${d.nome}${resumo(p) ? ` (${resumo(p)})` : ''}\n` + linhas.join('\n');
  navigator.clipboard?.writeText(txt).then(() => toast('Prescrição copiada'), () => toast('Não foi possível copiar'));
}

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  setTimeout(() => t.classList.remove('on'), 1800);
}

function viewCalc(id, arg) {
  const c = calcPorId[id];
  if (!c) return viewHome();
  recentes = [id, ...recentes.filter(x => x !== id)].slice(0, 12);
  store.set('recentes', recentes);
  main.innerHTML = `<a class="voltar" href="javascript:history.back()">‹ Voltar</a><div id="calc-host"></div>
    <a class="btn-claude mini" href="#/claude?ctx=${id}">💬 Perguntar ao Claude sobre isto</a>`;
  const off = c.render($('#calc-host'), arg);
  if (typeof off === 'function') limpezaTela = off;
}

function viewScores() { viewLista('📊 Scores clínicos', SCORES); }

function viewSobre() {
  main.innerHTML = `<a class="voltar" href="#/">‹ Início</a><h1>Sobre o EmergêncIA</h1>
    <section class="sec"><ul>
      <li>App pessoal de apoio ao plantão: condutas, prescrições, fluxogramas e calculadoras.</li>
      <li>As doses são calculadas a partir da ficha do paciente, que fica só neste aparelho e não é enviada a nenhum servidor.</li>
      <li>Cada conduta traz as fontes usadas. Confira sempre antes de prescrever: a responsabilidade é do médico assistente.</li>
      <li>Funciona offline depois do primeiro acesso.</li>
    </ul></section>
    <p class="rodape">Versão ${window.APP_VERSION || ''}</p>`;
}

// ---------- Roteador ----------
let limpezaTela = null;
function route() {
  if (limpezaTela) { limpezaTela(); limpezaTela = null; }
  if (qInput.value.trim()) { qInput.value = ''; $('#q-limpar').hidden = true; }
  const [hashPath, qs] = (location.hash || '#/').split('?');
  const params = new URLSearchParams(qs || '');
  const [, rota, arg, arg2] = hashPath.split('/');
  window.scrollTo(0, 0);
  if (rota === 'd') viewDiagnostico(arg, params.get('aba'));
  else if (rota === 's') viewSistema(arg);
  else if (rota === 'c') viewCalc(arg, arg2);
  else if (rota === 'scores') viewScores();
  else if (rota === 'claude') {
    const ctx = params.get('ctx');
    const tema = ctx ? (porId[ctx]?.nome || calcPorId[ctx]?.nome || '') : '';
    viewClaude(main, { pre: params.get('q') || '', tema }, toast);
  }
  else if (rota === 'paciente') viewPaciente();
  else if (rota === 'sobre') viewSobre();
  else if (rota === 'modelos') viewModelos(main, porId);
  else if (rota === 'calcs') viewLista('🧮 Calculadoras', CALCS);
  else if (rota === 'procs') viewLista('🛠️ Procedimentos', PROCS, { grupos: false });
  else if (rota === 'fluxos') viewLista('🔀 Fluxogramas', DIAGNOSTICOS.filter(d => d.fluxo).map(d => ({ ...d, esp: d.sistema })));
  else if (rota === 'atb') viewAtbLista(main, { aba: params.get('aba') || 'drogas' });
  else if (rota === 'a') {
    recentes = [arg, ...recentes.filter(x => x !== arg)].slice(0, 12); store.set('recentes', recentes);
    const off = viewAtb(main, arg, { toast }); if (typeof off === 'function') limpezaTela = off;
  }
  else if (rota === 'm') { const off = viewModo(main, arg, { toast }); if (typeof off === 'function') limpezaTela = off; }
  else if (rota === 'p') {
    recentes = [arg, ...recentes.filter(x => x !== arg)].slice(0, 12); store.set('recentes', recentes);
    const off = viewProc(main, arg, { toast }); if (typeof off === 'function') limpezaTela = off;
  }
  else viewHome();
}
window.addEventListener('hashchange', route);
// Barra inferior: destaca a aba atual
function marcarNav() {
  const r = (location.hash.split('?')[0].split('/')[1]) || '';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === r || (a.dataset.r === '' && !['scores', 'calcs', 'claude', 'paciente'].includes(r))));
}
window.addEventListener('hashchange', marcarNav);
$('#pac-pill').addEventListener('click', () => { location.hash = '#/paciente'; });
$('#logo').addEventListener('click', () => { location.hash = '#/'; });

renderPacientePill();
route();
marcarNav();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
