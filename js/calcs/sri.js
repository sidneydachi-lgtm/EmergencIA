// Intubação em sequência rápida — doses por peso
import { paciente, pesoIdeal, imc } from '../patient.js';
import { campoPeso, ligarPeso, esc, num, fmt } from './ui.js';

// pesoBase: 'real' ou 'ideal' (usado no obeso, IMC ≥ 30, quando há altura e sexo)
export const SRI_DROGAS = [
  { grupo: 'Pré-tratamento (opcional)', itens: [
    { nome: 'Fentanil', conc: 50, concUn: 'mcg/mL', apres: '50 mcg/mL', doseKg: [1, 3], un: 'mcg', pesoBase: 'ideal',
      obs: 'Atenua a resposta simpática (útil em HIC, dissecção, SCA). Evitar ou reduzir no choque' },
    { nome: 'Lidocaína 2% sem vasoconstritor', conc: 20, concUn: 'mg/mL', apres: '20 mg/mL', doseKg: [1.5], un: 'mg', pesoBase: 'real',
      obs: 'Benefício incerto (HIC, broncoespasmo). Opcional' },
  ]},
  { grupo: 'Indução (escolha um)', itens: [
    { nome: 'Etomidato', conc: 2, concUn: 'mg/mL', apres: '2 mg/mL (ampola de 10 mL)', doseKg: [0.3], un: 'mg', pesoBase: 'ideal',
      obs: 'Estabilidade hemodinâmica. Supressão adrenal transitória (dose única)' },
    { nome: 'Cetamina', conc: 50, concUn: 'mg/mL', apres: '50 mg/mL', doseKg: [1, 2], un: 'mg', pesoBase: 'ideal',
      obs: 'Choque, broncoespasmo. No choque grave, reduzir para 0,5–1 mg/kg' },
    { nome: 'Propofol 1%', conc: 10, concUn: 'mg/mL', apres: '10 mg/mL', doseKg: [1, 2.5], un: 'mg', pesoBase: 'ideal',
      obs: 'Paciente estável, estado de mal epiléptico. Hipotensão importante: evitar no choque' },
    { nome: 'Midazolam', conc: 5, concUn: 'mg/mL', apres: '5 mg/mL', doseKg: [0.1, 0.3], un: 'mg', pesoBase: 'ideal',
      obs: 'Alternativa: início mais lento e hipotensão' },
  ]},
  { grupo: 'Bloqueador neuromuscular (escolha um)', itens: [
    { nome: 'Rocurônio', conc: 10, concUn: 'mg/mL', apres: '10 mg/mL (frasco de 50 mg/5 mL)', doseKg: [1.2], un: 'mg', pesoBase: 'ideal',
      obs: 'Início em 45–60 s; duração de 40–60 min. Revertido pelo sugamadex' },
    { nome: 'Succinilcolina', conc: 10, concUn: 'mg/mL', apres: '100 mg pó + 10 mL AD = 10 mg/mL', doseKg: [1.5], un: 'mg', pesoBase: 'real',
      obs: '<b>Contraindicada</b>: hipercalemia, queimado/trauma/AVC/imobilização há mais de 24–72 h, rabdomiólise, doença neuromuscular, história de hipertermia maligna' },
  ]},
  { grupo: 'Resgate', itens: [
    { nome: 'Sugamadex (reversão imediata do rocurônio)', conc: 100, concUn: 'mg/mL', apres: '100 mg/mL', doseKg: [16], un: 'mg', pesoBase: 'real',
      obs: 'Cenário "não intubo, não oxigeno" após rocurônio' },
  ]},
];

export function calcItem(it, pesoReal, pi, usarIdeal) {
  const base = usarIdeal && it.pesoBase === 'ideal' ? pi : pesoReal;
  if (!(base > 0)) return null;
  const doses = it.doseKg.map(k => k * base);
  const vols = doses.map(d => d / it.conc);
  return { base, doses, vols, ideal: usarIdeal && it.pesoBase === 'ideal' };
}

export const calc = {
  id: 'calc-sri',
  tipo: 'calc',
  nome: 'Sequência rápida de intubação (doses por peso)',
  siglas: ['SRI', 'IOT', 'ISR'],
  sinonimos: ['intubacao', 'intubar', 'via aerea', 'inducao', 'etomidato', 'cetamina', 'propofol', 'rocuronio', 'succinilcolina', 'suxametonio', 'sugamadex', 'bloqueador neuromuscular'],
  descricao: 'Pré-tratamento, indução, bloqueio neuromuscular e resgate',
  render(el) {
    el.innerHTML = `<h1>Sequência rápida de intubação</h1>${campoPeso()}<div id="sri-dyn"></div>`;
    ligarPeso(el);
    const atualizar = () => {
      const p = paciente.get();
      const peso = num(p.peso), pi = pesoIdeal(p), i = imc(p);
      const usarIdeal = i >= 30 && pi > 0;
      const tubo = p.sexo === 'F' ? 'TOT 7,0–7,5 · fixar em ~21 cm na rima labial' : p.sexo === 'M' ? 'TOT 7,5–8,0 · fixar em ~23 cm na rima labial' : 'Mulher: TOT 7,0–7,5 (~21 cm) · Homem: TOT 7,5–8,0 (~23 cm)';
      el.querySelector('#sri-dyn').innerHTML = `
        ${!(peso > 0) ? '<div class="sem-peso">Informe o peso para calcular doses e volumes.</div>' : ''}
        ${usarIdeal ? `<div class="alergia-box">Obesidade (IMC ${fmt(i)}): doses marcadas com <b>PI</b> usam o peso ideal (${fmt(pi)} kg); as demais, o peso real.</div>` : ''}
        ${p.alergias ? `<div class="alergia-box">⚠ Alergias: <b>${esc(p.alergias)}</b></div>` : ''}
        <section class="sec destaque"><h2>Antes de induzir</h2><ul>
          <li>Pré-oxigenar por 3–5 min (máscara com reservatório ou VNI), cabeceira a 20–30°, cateter nasal de alto fluxo para oxigenação apneica</li>
          <li>Otimizar a hemodinâmica: volume e/ou noradrenalina antes da indução se PAS &lt; 90 ou índice de choque &gt; 0,9</li>
          <li>Material: aspirador, bougie, videolaringoscópio, dispositivo supraglótico, kit de cricotireoidostomia, capnografia</li>
          <li>${tubo}</li>
        </ul></section>
        ${SRI_DROGAS.map(g => `<section class="sec"><h2>${esc(g.grupo)}</h2>${g.itens.map(it => {
          const r = calcItem(it, peso, pi, usarIdeal);
          const doseTxt = it.doseKg.map(k => fmt(k, 2)).join('–') + ` ${it.un}/kg`;
          const tot = r ? r.doses.map(d => fmt(d, 0)).join('–') + ` ${it.un}` : '<span class="falta">informe o peso</span>';
          const vol = r ? r.vols.map(v => fmt(v, 1)).join('–') + ' mL' : '';
          return `<div class="droga">
            <div class="droga-l"><b>${esc(it.nome)}</b>${r?.ideal ? ' <span class="sigla">PI</span>' : ''}<span class="sub"> ${doseTxt} · ${esc(it.apres)}</span></div>
            <div class="droga-r"><b class="calc">${tot}</b>${vol ? `<span class="vol">${vol}</span>` : ''}</div>
            <div class="obs-d">${it.obs}</div></div>`;
        }).join('')}</section>`).join('')}
        <section class="sec"><h2>Após a intubação</h2><ul>
          <li>Confirmar com capnografia (onda sustentada) + ausculta; RX de tórax</li>
          <li>Iniciar analgossedação logo: <a href="#/c/calc-bic/fenta">fentanil</a>, <a href="#/c/calc-bic/mida">midazolam</a>, <a href="#/c/calc-bic/propofol">propofol</a> ou <a href="#/c/calc-bic/keta">cetamina</a> em BIC</li>
          <li>Hipotensão pós-IOT: volume, <a href="#/c/calc-bic/adrena">adrenalina push-dose</a> ou <a href="#/c/calc-bic/nora">noradrenalina</a></li>
          <li>Ventilação protetora: VC 6–8 mL/kg de peso ideal${pi ? ` (<b class="calc">${fmt(pi * 6, 0)}–${fmt(pi * 8, 0)} mL</b>)` : ' (informe altura e sexo na ficha)'}, PEEP 5+, FR 14–18, FiO₂ para SatO₂ 92–96%</li>
        </ul></section>
        <details class="fontes"><summary>Fontes</summary><ul>
          <li>Walls RM. Manual of Emergency Airway Management, 6ª ed.</li>
          <li>Medicina de Emergência: abordagem prática, HC-FMUSP, 18ª ed. · Protocolo de SRI MedRoute (Drive)</li>
        </ul></details>`;
    };
    atualizar();
    return paciente.onChange(atualizar);
  },
};
