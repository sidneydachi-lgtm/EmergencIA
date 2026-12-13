// EmergêncIA — motor de fluxogramas interativos
// Nó: { id, t (título), tipo: 'acao'|'pergunta'|'fim', txt: string|fn(p)|array, op: [{ r, ir, cor }], ir, alerta }
import { paciente } from './patient.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = (x, p) => (typeof x === 'function' ? x(p) : x);

function corpo(n, p) {
  const t = val(n.txt, p);
  if (Array.isArray(t)) return `<ul>${t.map(i => `<li>${val(i, p)}</li>`).join('')}</ul>`;
  return t ? `<p>${t}</p>` : '';
}

export function renderFluxo(el, fluxo) {
  const nos = Object.fromEntries(fluxo.nos.map(n => [n.id, n]));
  // caminho: [{ id, escolha }]
  let caminho = [{ id: fluxo.nos[0].id, escolha: null }];

  el.innerHTML = `<div class="fluxo">
    ${fluxo.widget === 'pcr' ? '<div id="pcr-w"></div>' : ''}
    <div class="fluxo-hist"></div><div class="fluxo-atual"></div>
    <div class="fluxo-ctrl"><button class="btn-sec2" data-acao="voltar">‹ Voltar um passo</button><button class="btn-sec2" data-acao="reiniciar">Reiniciar fluxo</button></div>
  </div>`;
  const hist = el.querySelector('.fluxo-hist'), atual = el.querySelector('.fluxo-atual');

  const desenhar = () => {
    const p = paciente.get();
    hist.innerHTML = caminho.slice(0, -1).map((c, i) => {
      const n = nos[c.id];
      return `<button class="passo" data-i="${i}"><span class="passo-n">${i + 1}</span><span class="passo-t">${esc(n.t)}</span>${c.escolha ? `<span class="passo-e">${esc(c.escolha)}</span>` : ''}</button>`;
    }).join('');
    const n = nos[caminho.at(-1).id];
    const botoes = n.tipo === 'pergunta'
      ? n.op.map((o, i) => `<button class="op ${o.cor || ''}" data-op="${i}">${esc(o.r)}</button>`).join('')
      : n.tipo === 'fim'
        ? (n.op || []).map((o, i) => `<button class="op" data-op="${i}">${esc(o.r)}</button>`).join('')
        : `<button class="op prox" data-prox="1">${esc(n.botao || 'Feito · próximo ›')}</button>`;
    atual.innerHTML = `<div class="no no-${n.tipo}">
      <div class="no-tipo">${n.tipo === 'pergunta' ? 'Decisão' : n.tipo === 'fim' ? 'Conduta final' : `Passo ${caminho.length}`}</div>
      <h3>${esc(n.t)}</h3>
      ${n.alerta ? `<div class="alerta-dose">${val(n.alerta, p)}</div>` : ''}
      <div class="no-corpo">${corpo(n, p)}</div>
      <div class="ops">${botoes}</div></div>`;
    atual.querySelectorAll('[data-op]').forEach(b => b.addEventListener('click', () => {
      const o = n.op[+b.dataset.op];
      caminho.at(-1).escolha = o.r;
      caminho.push({ id: o.ir, escolha: null });
      desenhar(); rolar();
    }));
    atual.querySelector('[data-prox]')?.addEventListener('click', () => {
      caminho.push({ id: n.ir, escolha: null });
      desenhar(); rolar();
    });
    hist.querySelectorAll('.passo').forEach(b => b.addEventListener('click', () => {
      caminho = caminho.slice(0, +b.dataset.i + 1);
      caminho.at(-1).escolha = null;
      desenhar();
    }));
    el.querySelector('[data-acao=voltar]').disabled = caminho.length < 2;
  };
  const rolar = () => atual.scrollIntoView({ behavior: 'smooth', block: 'start' });

  el.querySelector('[data-acao=voltar]').addEventListener('click', () => {
    if (caminho.length > 1) { caminho.pop(); caminho.at(-1).escolha = null; desenhar(); }
  });
  el.querySelector('[data-acao=reiniciar]').addEventListener('click', () => { caminho = [{ id: fluxo.nos[0].id, escolha: null }]; desenhar(); });

  desenhar();
  let offTimer = null;
  if (fluxo.widget === 'pcr') offTimer = pcrTimer(el.querySelector('#pcr-w'));
  const offPac = paciente.onChange(desenhar);
  return () => { offPac(); offTimer && offTimer(); };
}

// ---------- Cronômetro da PCR ----------
const KEY_PCR = 'emergencia.pcr';
const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export function pcrTimer(el) {
  let st;
  try { st = JSON.parse(sessionStorage.getItem(KEY_PCR)); } catch {}
  st = st || { inicio: null, ciclo: null, adrena: null, eventos: [], choques: 0, nAdrena: 0, nCiclos: 0 };
  const salvar = () => { try { sessionStorage.setItem(KEY_PCR, JSON.stringify(st)); } catch {} };
  const evento = txt => { st.eventos.unshift({ t: Date.now(), txt }); salvar(); desenhar(); };

  el.innerHTML = `<div class="pcr">
    <div class="pcr-topo"><div><span class="pcr-r">Tempo de PCR</span><b id="pcr-tot">--:--</b></div>
      <div><span class="pcr-r">Ciclo (2 min)</span><b id="pcr-ciclo">--:--</b></div>
      <div><span class="pcr-r">Desde a adrenalina</span><b id="pcr-adr">--:--</b></div></div>
    <div class="pcr-bts">
      <button data-b="inicio" class="pcr-b verm">Iniciar PCR</button>
      <button data-b="ciclo" class="pcr-b">Novo ciclo</button>
      <button data-b="adrena" class="pcr-b">💉 Adrenalina</button>
      <button data-b="choque" class="pcr-b">⚡ Choque</button>
      <button data-b="amio" class="pcr-b">Antiarrítmico</button>
      <button data-b="rce" class="pcr-b verde">RCE</button>
    </div>
    <details class="pcr-log"><summary>Registro (<span id="pcr-n">0</span>)</summary><div id="pcr-ev"></div>
      <div class="pcr-bts2"><button data-b="copiar" class="btn-mini">Copiar registro</button><button data-b="zerar" class="btn-sec2">Zerar</button></div></details>
  </div>`;
  const $ = s => el.querySelector(s);

  function desenhar() {
    const agora = Date.now();
    $('#pcr-tot').textContent = st.inicio ? mmss(agora - st.inicio) : '--:--';
    if (st.ciclo) {
      const rest = 120000 - (agora - st.ciclo);
      $('#pcr-ciclo').textContent = rest > 0 ? mmss(rest) : 'CHECAR RITMO';
      $('#pcr-ciclo').classList.toggle('pisca', rest <= 10000);
    } else $('#pcr-ciclo').textContent = '--:--';
    if (st.adrena) {
      const d = agora - st.adrena;
      $('#pcr-adr').textContent = mmss(d);
      $('#pcr-adr').classList.toggle('pisca', d >= 180000);
    } else $('#pcr-adr').textContent = '--:--';
    $('#pcr-n').textContent = st.eventos.length;
    $('#pcr-ev').innerHTML = st.eventos.map(e => `<div class="ev"><span>${hora(e.t)}${st.inicio ? ` · ${mmss(e.t - st.inicio)}` : ''}</span>${esc(e.txt)}</div>`).join('') || '<p class="sub">Sem eventos.</p>';
    $('[data-b=inicio]').textContent = st.inicio ? 'PCR em curso' : 'Iniciar PCR';
  }

  el.addEventListener('click', e => {
    const b = e.target.closest('[data-b]')?.dataset.b;
    if (!b) return;
    const agora = Date.now();
    if (b === 'inicio' && !st.inicio) { st.inicio = agora; st.ciclo = agora; st.nCiclos = 1; evento('Início da PCR · RCP iniciada'); }
    else if (b === 'ciclo') { if (!st.inicio) st.inicio = agora; st.ciclo = agora; st.nCiclos++; evento(`Ciclo ${st.nCiclos} de RCP`); }
    else if (b === 'adrena') { st.adrena = agora; st.nAdrena++; evento(`Adrenalina 1 mg IV/IO (dose ${st.nAdrena})`); }
    else if (b === 'choque') { st.choques++; evento(`Choque ${st.choques}`); }
    else if (b === 'amio') { evento('Antiarrítmico (amiodarona/lidocaína)'); }
    else if (b === 'rce') { evento('RCE: retorno da circulação espontânea'); st.ciclo = null; }
    else if (b === 'copiar') {
      const txt = 'Registro de PCR\n' + [...st.eventos].reverse().map(x => `${hora(x.t)}${st.inicio ? ` (${mmss(x.t - st.inicio)})` : ''} - ${x.txt}`).join('\n');
      navigator.clipboard?.writeText(txt);
    }
    else if (b === 'zerar') { if (confirm('Zerar o cronômetro e o registro?')) { st = { inicio: null, ciclo: null, adrena: null, eventos: [], choques: 0, nAdrena: 0, nCiclos: 0 }; salvar(); } }
    salvar(); desenhar();
    if (navigator.vibrate && ['adrena', 'choque', 'ciclo'].includes(b)) navigator.vibrate(40);
  });

  let avisou = false;
  const iv = setInterval(() => {
    desenhar();
    if (st.ciclo && Date.now() - st.ciclo >= 120000 && !avisou) { avisou = true; navigator.vibrate?.([200, 100, 200]); }
    if (st.ciclo && Date.now() - st.ciclo < 120000) avisou = false;
  }, 500);
  desenhar();
  return () => clearInterval(iv);
}
