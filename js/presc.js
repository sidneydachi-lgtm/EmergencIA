// EmergêncIA — aba "Prescrição": itens editáveis, cópia e "meus modelos"
import { paciente, resumo } from './patient.js';

const CHAVE = 'emergencia.modelos';
export const modelos = {
  todos() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; } },
  get(id) { return this.todos()[id] || null; },
  set(id, itens) { const t = this.todos(); t[id] = { itens, em: new Date().toISOString() }; this._grava(t); },
  del(id) { const t = this.todos(); delete t[id]; this._grava(t); },
  _grava(t) { try { localStorage.setItem(CHAVE, JSON.stringify(t)); } catch {} },
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tmp = document.createElement('div');
export const htmlParaTexto = h => { tmp.innerHTML = h; return tmp.textContent.replace(/\s+/g, ' ').trim(); };

// Cada item interno: { html } (gerado, doses vivas) ou { txt } (editado pelo usuário)
const textoItem = it => (it.txt != null ? it.txt : htmlParaTexto(it.html));
const htmlItem = it => (it.txt != null ? `<span class="editado">${esc(it.txt).replace(/\n/g, '<br>')}</span>` : it.html);

function cabecalho(d, p) {
  const r = resumo(p);
  return `Prescrição: ${d.nome}${r ? ` (${r})` : ''}`;
}

export function renderPresc(host, d, { toast }) {
  let itens = null;     // null = padrão vivo (recalcula com a ficha)
  let doModelo = false; // itens vieram de "meu modelo"

  const carregar = () => {
    const m = modelos.get(d.id);
    if (m) { itens = m.itens.map(txt => ({ txt })); doModelo = true; } else { itens = null; doModelo = false; }
  };
  const atuais = () => itens || d.presc(paciente.get()).map(html => ({ html }));
  const fixar = () => { if (!itens) itens = atuais(); };

  const render = () => {
    const p = paciente.get();
    const lista = atuais();
    const editado = itens && !doModelo;
    host.innerHTML = `
      ${p.alergias ? `<div class="alergia-box">⚠ Alergias registradas: <b>${esc(p.alergias)}</b></div>` : ''}
      ${doModelo ? '<div class="presc-aviso">📌 Usando <b>seu modelo</b> salvo. As doses estão fixas como você salvou (não recalculam pelo peso).</div>'
        : editado ? '<div class="presc-aviso">✏️ Prescrição editada nesta tela. As doses deixam de recalcular; salve como modelo ou restaure o padrão.</div>'
        : '<div class="presc-aviso neutro">Doses calculadas pela ficha do paciente. Toque em ✏️ para ajustar um item.</div>'}
      <div class="presc-topo"><span class="presc-titulo">${esc(cabecalho(d, p))}</span></div>
      <ol class="presc-lista">${lista.map((it, i) => `
        <li data-i="${i}"><div class="pi-txt">${htmlItem(it)}</div>
          <div class="pi-acoes">
            <button class="pi-b" data-a="copiar" aria-label="Copiar item">⧉</button>
            <button class="pi-b" data-a="editar" aria-label="Editar item">✏️</button>
            <button class="pi-b" data-a="remover" aria-label="Remover item">✕</button>
          </div></li>`).join('')}
      </ol>
      <button class="btn-mini presc-add" data-a="add">+ Adicionar item</button>
      <div class="presc-botoes">
        <button class="btn-pri" data-a="copiar-tudo">⧉ Copiar prescrição</button>
        <button class="btn-sec" data-a="salvar">💾 ${doModelo ? 'Atualizar meu modelo' : 'Salvar como meu modelo'}</button>
        ${itens ? '<button class="btn-sec" data-a="restaurar">↺ Restaurar padrão</button>' : ''}
      </div>
      <p class="aviso">Prescrição-modelo para adulto. Ajuste à função renal e hepática, alergias e protocolos da sua instituição.</p>`;
  };

  const editar = li => {
    const i = +li.dataset.i;
    const atual = textoItem(atuais()[i] || { txt: '' });
    li.querySelector('.pi-txt').innerHTML = `<textarea class="pi-edit" rows="4">${esc(atual)}</textarea>
      <div class="pi-edit-b"><button class="btn-mini" data-a="ok">Salvar</button><button class="btn-mini sec" data-a="cancelar">Cancelar</button></div>`;
    const ta = li.querySelector('textarea'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  };

  host.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const li = b.closest('li'); const i = li ? +li.dataset.i : -1;
    switch (b.dataset.a) {
      case 'copiar': copiar(`${textoItem(atuais()[i])}`, 'Item copiado'); break;
      case 'editar': editar(li); break;
      case 'cancelar': render(); break;
      case 'ok': {
        const v = li.querySelector('textarea').value.trim();
        fixar(); if (v) itens[i] = { txt: v }; else itens.splice(i, 1);
        doModelo = false; render(); break;
      }
      case 'remover': fixar(); itens.splice(i, 1); doModelo = false; render(); break;
      case 'add': {
        fixar(); itens.push({ txt: '' }); doModelo = false; render();
        editar(host.querySelector(`li[data-i="${itens.length - 1}"]`)); break;
      }
      case 'copiar-tudo': {
        const p = paciente.get();
        const txt = cabecalho(d, p) + '\n' + atuais().map((it, n) => `${n + 1}. ${textoItem(it)}`).join('\n');
        copiar(txt, 'Prescrição copiada'); break;
      }
      case 'salvar': {
        modelos.set(d.id, atuais().map(textoItem).filter(Boolean));
        carregar(); render(); toast('Modelo salvo. Veja em Meus modelos'); break;
      }
      case 'restaurar': {
        if (doModelo && !confirmar('Apagar seu modelo salvo e voltar ao padrão?')) return;
        if (doModelo) modelos.del(d.id);
        itens = null; doModelo = false; render(); toast('Prescrição padrão restaurada'); break;
      }
    }
  });

  // Confirmação sem diálogo nativo: segundo toque em 3 s
  let armado = 0;
  function confirmar(msg) {
    if (Date.now() - armado < 3000) { armado = 0; return true; }
    armado = Date.now(); toast(msg + ' Toque de novo para confirmar.'); return false;
  }
  function copiar(txt, ok) {
    (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => toast(ok), () => toast('Não foi possível copiar'));
  }

  carregar(); render();
  const off = paciente.onChange(() => { if (!itens) render(); });
  return off;
}

export function viewModelos(main, porId) {
  const desenhar = () => {
    const t = modelos.todos();
    const ids = Object.keys(t).filter(id => porId[id]).sort((a, b) => porId[a].nome.localeCompare(porId[b].nome));
    main.innerHTML = `<a class="voltar" href="javascript:history.back()">‹ Voltar</a>
      <h1>Meus modelos de prescrição</h1>
      <p class="sub">Prescrições que você ajustou e salvou. Ficam só neste aparelho.</p>
      ${ids.length ? `<div class="lista">${ids.map(id => `
        <div class="item modelo-item"><a href="#/d/${id}?aba=presc"><span class="item-nome">${esc(porId[id].nome)}</span>
          <span class="via">${t[id].itens.length} itens · salvo em ${new Date(t[id].em).toLocaleDateString('pt-BR')}</span></a>
          <button class="pi-b" data-del="${id}" aria-label="Apagar modelo">🗑</button></div>`).join('')}</div>`
        : '<div class="breve-box">Nenhum modelo salvo ainda. Abra uma conduta, vá na aba <b>Prescrição</b>, ajuste os itens e toque em <b>Salvar como meu modelo</b>.</div>'}`;
    main.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.armado) { modelos.del(b.dataset.del); desenhar(); }
      else { b.dataset.armado = 1; b.textContent = 'Apagar?'; setTimeout(() => { b.textContent = '🗑'; delete b.dataset.armado; }, 3000); }
    }));
  };
  desenhar();
}
