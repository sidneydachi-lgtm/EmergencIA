// EmergêncIA — "Perguntar ao Claude" (abre o app/site do Claude com a pergunta pronta)
// Sem API: nada é enviado por este app. Nunca incluir nome ou dados que identifiquem o paciente.
import { paciente, num, fmt, clcr, resumo } from './patient.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MODELOS = [
  { t: 'Conduta e prescrição', p: 'Paciente no PS com [diagnóstico/suspeita]. Qual a conduta inicial e a prescrição completa (dieta, hidratação, medicações com doses, sintomáticos, cuidados e monitorização)?' },
  { t: 'Discutir um caso', p: 'Caso: [idade, sexo, queixa, tempo de evolução, comorbidades, sinais vitais, exame físico, exames]. Quais os diagnósticos diferenciais, o que não posso deixar passar e qual a conduta inicial?' },
  { t: 'Conferir uma dose', p: 'Quero conferir: [medicação], [dose], [via], [diluição/velocidade]. Está correto para este paciente? Há ajuste renal, interação ou contraindicação?' },
  { t: 'Interpretar exame', p: 'Vou descrever/anexar um exame (sem dados do paciente): [ECG, RX, gasometria, laboratório, TC]. Interprete de forma sistemática e diga o que muda na conduta. Vou confirmar com o laudo.' },
  { t: 'Gasometria', p: 'Gasometria: pH [ ], pCO₂ [ ], HCO₃ [ ], BE [ ], Na [ ], Cl [ ], albumina [ ], lactato [ ]. Qual o distúrbio primário, a compensação esperada, o ânion gap e as causas prováveis?' },
  { t: 'Internar ou dar alta?', p: 'Paciente com [quadro], [evolução no PS], [exames]. Há critérios de internação, observação ou alta segura? Que orientações e sinais de alarme devo passar?' },
];

function contextoPaciente() {
  const p = paciente.get();
  const partes = [];
  if (num(p.idade)) partes.push(`${fmt(num(p.idade), 0)} anos`);
  if (p.sexo) partes.push(p.sexo === 'M' ? 'sexo masculino' : 'sexo feminino');
  if (num(p.peso)) partes.push(`${fmt(num(p.peso))} kg`);
  if (num(p.altura)) partes.push(`${fmt(num(p.altura), 0)} cm`);
  if (num(p.cr)) partes.push(`creatinina ${fmt(num(p.cr), 2)} mg/dL`);
  const c = clcr(p);
  if (c) partes.push(`ClCr (Cockcroft-Gault) ${fmt(c, 0)} mL/min`);
  if (p.gestante) partes.push('gestante');
  if (p.alergias) partes.push(`alergias: ${p.alergias}`);
  return partes.length ? `Dados do paciente: ${partes.join(', ')}.` : '';
}

export function montarPrompt(pergunta, { incluirPaciente = true } = {}) {
  const ctx = incluirPaciente ? contextoPaciente() : '';
  return 'Sou médico residente de clínica médica, de plantão no pronto-socorro. Responda de forma prática e objetiva, com doses e diluições quando couber, e cite as diretrizes relevantes.\n\n'
    + (ctx ? ctx + '\n\n' : '') + pergunta.trim();
}

export function abrirClaude(texto) {
  const url = 'https://claude.ai/new' + (texto ? '?q=' + encodeURIComponent(texto) : '');
  window.open(url, '_blank', 'noopener');
}

async function copiar(t) { try { await navigator.clipboard.writeText(t); } catch {} }

// pre: texto inicial; tema: nome do diagnóstico/calculadora em contexto
export function viewClaude(main, { pre = '', tema = '' } = {}, toast = () => {}) {
  const temPac = !!resumo();
  const inicial = pre || (tema ? `Tema: ${tema}.\nDúvida: ` : '');
  main.innerHTML = `<a class="voltar" href="javascript:history.back()">‹ Voltar</a>
    <h1>💬 Perguntar ao Claude</h1>
    <section class="sec">
      <h2>Modelos prontos</h2>
      <div class="chips">${MODELOS.map((m, i) => `<button class="chip-sel" data-m="${i}">${esc(m.t)}</button>`).join('')}</div>
      <h2>Sua pergunta</h2>
      <textarea id="cl-perg" class="cl-txt" placeholder="Escreva sua dúvida ou o caso (sem nome do paciente)…">${esc(inicial)}</textarea>
      <label class="chk-l"><input type="checkbox" id="cl-pac" ${temPac ? 'checked' : 'disabled'}> Incluir os dados da ficha do paciente${temPac ? ` <span class="sub">(${esc(resumo())})</span>` : ' <span class="sub">(ficha vazia)</span>'}</label>
      <h2>Imagem (opcional)</h2>
      <input id="cl-img" type="file" accept="image/*" class="cl-file">
      <img id="cl-prev" class="cl-prev" hidden alt="Pré-visualização">
      <div class="alerta-dose">⚠ Não inclua nome, prontuário, data de nascimento nem rosto do paciente (LGPD). Confira a imagem antes de enviar.</div>
      <button class="btn-calc cl-enviar" id="cl-enviar">💬 Enviar ao Claude</button>
      <p class="sub">Sem imagem: abre o Claude com a pergunta já escrita. Com imagem: abre o menu de compartilhar (escolha o Claude); se não der, o texto é copiado para você colar.</p>
    </section>`;

  const perg = main.querySelector('#cl-perg'), img = main.querySelector('#cl-img'), prev = main.querySelector('#cl-prev');
  main.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
    const m = MODELOS[+b.dataset.m];
    perg.value = perg.value.trim() ? perg.value.trim() + '\n\n' + m.p : m.p;
    perg.focus();
  }));
  img.addEventListener('change', () => {
    const f = img.files[0];
    if (f) { prev.src = URL.createObjectURL(f); prev.hidden = false; } else prev.hidden = true;
  });
  main.querySelector('#cl-enviar').addEventListener('click', async () => {
    const f = img.files[0];
    if (!perg.value.trim() && !f) { toast('Escreva a pergunta ou anexe uma imagem'); return; }
    const texto = montarPrompt(perg.value, { incluirPaciente: main.querySelector('#cl-pac').checked });
    if (f) {
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        try { await copiar(texto); await navigator.share({ files: [f], text: texto, title: 'EmergêncIA' }); return; }
        catch (err) { if (err && err.name === 'AbortError') return; }
      }
      await copiar(texto);
      toast('Texto copiado. No Claude, anexe a imagem e cole o texto.');
      setTimeout(() => abrirClaude(''), 900);
      return;
    }
    abrirClaude(texto);
  });
}
