// EmergêncIA — módulo de pediatria (doses por peso, via aérea, PCR, hidratação)
// Ficha própria (não mistura com a ficha do adulto). Fora do período neonatal.
import { esc, num, fmt } from './ui.js';

const KEY = 'emergencia.ped';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

// Peso estimado (APLS)
export function pesoEstimado(anos) {
  if (anos == null || anos < 0) return null;
  if (anos < 1) return 0.5 * (anos * 12) + 4;
  if (anos <= 5) return 2 * anos + 8;
  if (anos <= 12) return 3 * anos + 7;
  return null;
}

export function sinaisVitais(anos) {
  if (anos < 1) return { fc: '110–160', fr: '30–40', pas: '70–90' };
  if (anos < 2) return { fc: '100–150', fr: '25–35', pas: '80–95' };
  if (anos < 5) return { fc: '95–140', fr: '25–30', pas: '80–100' };
  if (anos <= 12) return { fc: '80–120', fr: '20–25', pas: '90–110' };
  return { fc: '60–100', fr: '15–20', pas: '100–120' };
}

export function pasMinima(anos) {
  if (anos < 1 / 12) return 60;
  if (anos < 1) return 70;
  if (anos <= 10) return 70 + 2 * Math.floor(anos);
  return 90;
}

export function tot(anos) {
  if (anos < 1) return { cuff: '3,0–3,5', sem: '3,5', dist: anos < 0.5 ? '9–10' : '10–11' };
  if (anos < 2) return { cuff: '3,5–4,0', sem: '4,0', dist: '11–12' };
  const faixa = v => { const lo = Math.floor(v * 2) / 2, hi = Math.ceil(v * 2) / 2; return lo === hi ? fmt(lo, 1) : `${fmt(lo, 1)}–${fmt(hi, 1)}`; };
  const c = anos / 4 + 3.5;
  return { cuff: faixa(c), sem: faixa(anos / 4 + 4), dist: fmt(Math.floor(c * 2) / 2 * 3, 0) };
}

export function mascaraLaringea(p) {
  return p < 5 ? '1' : p < 10 ? '1,5' : p < 20 ? '2' : p < 30 ? '2,5' : p < 50 ? '3' : p < 70 ? '4' : '5';
}

export function hollidaySegar(p) {
  const dia = p <= 10 ? 100 * p : p <= 20 ? 1000 + 50 * (p - 10) : 1500 + 20 * (p - 20);
  return { dia: Math.min(dia, 2400), hora: Math.min(dia, 2400) / 24 };
}

// Linha de dose: doseKg pode ser número ou [mín, máx]; conc em unid/mL; gotasMl para gotas
function dose(p, nome, doseKg, un, o = {}) {
  const arr = Array.isArray(doseKg) ? doseKg : [doseKg];
  const tot = arr.map(d => Math.min(d * p, o.max ?? Infinity));
  const lim = arr.some(d => d * p > (o.max ?? Infinity));
  const totTxt = tot.map(t => fmt(t, t < 1 ? 2 : t < 10 ? 1 : 0)).filter((v, i, a) => a.indexOf(v) === i).join('–') + ' ' + un;
  let vol = '';
  if (o.conc) {
    const ml = tot.map(t => t / o.conc);
    vol = ml.map(m => fmt(m, m < 1 ? 2 : 1)).filter((v, i, a) => a.indexOf(v) === i).join('–') + ' mL';
    if (o.gotas) vol += ` = ${ml.map(m => fmt(Math.round(m * o.gotas), 0)).filter((v, i, a) => a.indexOf(v) === i).join('–')} gotas`;
  }
  const dk = arr.map(d => fmt(d, 3)).join('–') + ` ${o.porKgUn || un + '/kg'}`;
  return `<div class="droga">
    <div class="droga-l"><b>${nome}</b><span class="sub"> ${dk}${o.max != null ? ` · máx. ${fmt(o.max, 2)} ${un}` : ''}${o.apres ? ` · ${o.apres}` : ''}</span></div>
    <div class="droga-r"><b class="calc">${totTxt}</b>${lim ? '<span class="tag-max">dose máx.</span>' : ''}${vol ? `<span class="vol">${vol}</span>` : ''}</div>
    ${o.obs ? `<div class="obs-d">${o.obs}</div>` : ''}</div>`;
}
const linha = (a, b, sub = '') => `<div class="der"><span>${a}${sub ? `<br><small class="sub">${sub}</small>` : ''}</span><b>${b}</b></div>`;
const sec = (t, html, aberto = false, cls = '') => `<details class="sec-ped ${cls}" ${aberto ? 'open' : ''}><summary>${t}</summary><div>${html}</div></details>`;

function conteudo(p, anos) {
  const sv = anos != null ? sinaisVitais(anos) : null;
  const t = anos != null ? tot(anos) : null;
  const hs = hollidaySegar(p);
  const menor10 = p < 10;
  return [
    sec('📋 Referências rápidas', `
      ${sv ? linha('FC normal', `${sv.fc} bpm`) + linha('FR normal', `${sv.fr} irpm`) + linha('PAS normal', `${sv.pas} mmHg`) + linha('Hipotensão', `PAS &lt; ${pasMinima(anos)} mmHg`) : '<p class="sub">Informe a idade para ver os sinais vitais de referência.</p>'}
      ${linha('Bolus de volume (SF 0,9% / RL)', `${fmt(10 * p, 0)}–${fmt(20 * p, 0)} mL`, '10–20 mL/kg em 5–20 min; reavaliar (cautela em cardiopatia/desnutrição)')}
      ${linha('Glicose (hipoglicemia)', `SG 10% ${fmt(2 * p, 0)}–${fmt(5 * p, 0)} mL`, '2–5 mL/kg (0,2–0,5 g/kg) IV; glicemia em 15 min')}
      ${linha('Concentrado de hemácias', `${fmt(10 * p, 0)}–${fmt(15 * p, 0)} mL`, '10–15 mL/kg')}
      ${linha('Manutenção (Holliday-Segar)', `${fmt(hs.hora, 0)} mL/h`, `${fmt(hs.dia, 0)} mL/dia · solução isotônica com glicose`)}
      ${linha('Diurese mínima', `${fmt(p, 0)}–${fmt(2 * p, 0)} mL/h`, '1–2 mL/kg/h')}`, true),

    sec('🫁 Via aérea e equipamentos', `
      ${t ? linha('TOT com cuff (DI)', `${t.cuff} mm`) + linha('TOT sem cuff (DI)', `${t.sem} mm`) + linha('Fixação na rima labial', `~${t.dist} cm`, '≈ 3 × DI do tubo') : '<p class="sub">Informe a idade para o tamanho do tubo.</p>'}
      ${t ? linha('Lâmina', anos < 1 ? 'Miller 0–1' : anos < 2 ? 'Miller 1' : anos <= 8 ? 'Macintosh 2' : 'Macintosh 2–3') : ''}
      ${linha('Máscara laríngea', `nº ${mascaraLaringea(p)}`)}
      ${linha('Volume corrente', `${fmt(6 * p, 0)}–${fmt(8 * p, 0)} mL`, '6–8 mL/kg')}`),

    sec('❤️ PCR e arritmias (PALS)', `
      ${dose(p, 'Adrenalina IV/IO', 0.01, 'mg', { max: 1, conc: 0.1, apres: '1 mL (1 mg) + 9 mL SF = 0,1 mg/mL', obs: 'A cada 3–5 min. Via cânula traqueal: 0,1 mg/kg (solução 1 mg/mL)' })}
      ${linha('Desfibrilação (FV/TV sem pulso)', `${fmt(2 * p, 0)} J → ${fmt(4 * p, 0)} J`, `2 J/kg, depois 4 J/kg; seguintes ≥ 4 J/kg (máx. 10 J/kg ou ${fmt(Math.min(10 * p, 200), 0)} J)`)}
      ${linha('Cardioversão sincronizada', `${fmt(0.5 * p, 1)}–${fmt(p, 0)} J → ${fmt(2 * p, 0)} J`, '0,5–1 J/kg, depois 2 J/kg')}
      ${dose(p, 'Amiodarona', 5, 'mg', { max: 300, conc: 50, apres: '50 mg/mL', obs: 'PCR: bolus; com pulso: em 20–60 min. Até 3 doses (15 mg/kg)' })}
      ${dose(p, 'Lidocaína', 1, 'mg', { max: 100, conc: 20, apres: '2% = 20 mg/mL' })}
      ${dose(p, 'Adenosina (1ª dose)', 0.1, 'mg', { max: 6, conc: 3, apres: '3 mg/mL', obs: 'Bolus rápido + flush. 2ª dose: 0,2 mg/kg (máx. 12 mg)' })}
      ${dose(p, 'Adenosina (2ª dose)', 0.2, 'mg', { max: 12, conc: 3, apres: '3 mg/mL' })}
      ${dose(p, 'Atropina (bradicardia vagal/BAV)', 0.02, 'mg', { max: 0.5, conc: 0.25, apres: '0,25 mg/mL', obs: 'Bradicardia por hipóxia: oxigenar/ventilar primeiro; adrenalina se FC &lt; 60 com má perfusão' })}
      ${dose(p, 'Bicarbonato de sódio 8,4%', 1, 'mEq', { conc: 1, apres: '1 mEq/mL (diluir 1:1 em lactente)', obs: 'Hipercalemia, intoxicação por tricíclico; não de rotina' })}
      ${dose(p, 'Gluconato de cálcio 10%', 60, 'mg', { max: 3000, conc: 100, apres: '100 mg/mL', obs: 'Hipocalcemia, hipercalemia, intoxicação por BCC' })}
      ${dose(p, 'Naloxona', 0.1, 'mg', { max: 2, conc: 0.4, apres: '0,4 mg/mL', obs: 'Reversão completa (intoxicação). Para depressão respiratória iatrogênica: 0,001–0,005 mg/kg' })}`),

    sec('💉 Intubação em sequência rápida', `
      ${dose(p, 'Atropina (pré, opcional)', 0.02, 'mg', { max: 0.5, conc: 0.25, apres: '0,25 mg/mL', obs: 'Considerar em &lt; 1 ano, bradicardia ou uso de succinilcolina' })}
      ${dose(p, 'Fentanil', [1, 2], 'mcg', { conc: 50, apres: '50 mcg/mL' })}
      ${dose(p, 'Cetamina', [1, 2], 'mg', { conc: 50, apres: '50 mg/mL', obs: 'Instáveis, broncoespasmo' })}
      ${dose(p, 'Etomidato', 0.3, 'mg', { conc: 2, apres: '2 mg/mL', obs: 'Evitar no choque séptico se houver alternativa' })}
      ${dose(p, 'Midazolam', [0.1, 0.2], 'mg', { max: 10, conc: 5, apres: '5 mg/mL' })}
      ${dose(p, 'Propofol 1%', [1, 2], 'mg', { conc: 10, apres: '10 mg/mL', obs: 'Estáveis; hipotensão' })}
      ${dose(p, 'Rocurônio', 1.2, 'mg', { conc: 10, apres: '10 mg/mL' })}
      ${dose(p, 'Succinilcolina', menor10 ? 2 : 1.5, 'mg', { conc: 10, apres: '100 mg + 10 mL = 10 mg/mL', obs: `${menor10 ? '2 mg/kg em &lt; 10 kg' : '1,5 mg/kg'} · contraindicada: hipercalemia, miopatias, queimado/imobilizado > 24–72 h` })}
      ${dose(p, 'Sugamadex (resgate)', 16, 'mg', { conc: 100, apres: '100 mg/mL' })}
      <p class="sub">Pós-IOT: fentanil 1–4 mcg/kg/h + midazolam 0,05–0,2 mg/kg/h (ou cetamina 0,5–2 mg/kg/h).</p>`),

    sec('⚡ Crise convulsiva / estado de mal', `
      <p class="sub"><b>0–5 min</b>: ABC, O₂, glicemia. <b>5 min</b>: benzodiazepínico (até 2 doses). <b>20 min</b>: 2ª linha. <b>40 min</b>: refratário → IOT + infusão.</p>
      ${dose(p, 'Midazolam IM', 0.2, 'mg', { max: 10, conc: 5, apres: '5 mg/mL', obs: 'Sem acesso venoso' })}
      ${dose(p, 'Midazolam intranasal/bucal', [0.2, 0.3], 'mg', { max: 10, conc: 5, apres: '5 mg/mL (atomizador; metade em cada narina)' })}
      ${dose(p, 'Diazepam IV', 0.3, 'mg', { max: 10, conc: 5, apres: '5 mg/mL', obs: 'Lento (2–5 min). Pode repetir 1× em 5–10 min' })}
      ${dose(p, 'Diazepam retal', 0.5, 'mg', { max: 20, conc: 5, apres: 'ampola 5 mg/mL via retal' })}
      ${dose(p, 'Levetiracetam (2ª linha)', 60, 'mg', { max: 4500, conc: 100, apres: '100 mg/mL', obs: 'Em 10–15 min' })}
      ${dose(p, 'Fenitoína (2ª linha)', 20, 'mg', { max: 1500, conc: 50, apres: '50 mg/mL', obs: `Em SF 0,9%, até 1 mg/kg/min (≥ ${fmt(Math.min(20 * p, 1500) / Math.min(p, 50), 0)} min); monitorizar` })}
      ${dose(p, 'Fenobarbital (2ª linha)', 20, 'mg', { max: 1000, conc: 100, apres: '100 mg/mL', obs: 'Em 10–20 min; depressão respiratória. Preferido no lactente pequeno' })}
      ${dose(p, 'Valproato (2ª linha)', 40, 'mg', { max: 3000, obs: 'Evitar &lt; 2 anos, hepatopatia, doença mitocondrial' })}`),

    sec('🐝 Anafilaxia', `
      ${dose(p, 'Adrenalina IM (coxa)', 0.01, 'mg', { max: 0.5, conc: 1, apres: '1 mg/mL', obs: 'Repetir a cada 5–15 min. Autoinjetor: 0,15 mg (7,5–25 kg) / 0,3 mg (≥ 25 kg)' })}
      ${linha('SF 0,9% em bolus', `${fmt(20 * p, 0)} mL`, '20 mL/kg se hipotensão; repetir conforme resposta')}
      ${dose(p, 'Difenidramina IV', 1, 'mg', { max: 50, conc: 50, apres: '50 mg/mL', obs: 'Adjuvante (sintomas cutâneos)' })}
      ${dose(p, 'Metilprednisolona IV', [1, 2], 'mg', { max: 125, obs: 'Adjuvante, sem efeito agudo' })}
      <p class="sub">Refratária: adrenalina em infusão 0,05–1 mcg/kg/min; via aérea pelo mais experiente.</p>`),

    sec('🌬️ Respiratório', `
      <p class="sub"><b>Asma</b> — alvo SatO₂ 94–98%; repetir broncodilatador a cada 20 min na 1ª hora.</p>
      ${linha('Salbutamol spray 100 mcg (espaçador)', p < 20 ? '2–6 jatos' : '4–10 jatos', 'a cada 20 min × 3')}
      ${linha('Nebulização: fenoterol (Berotec)', `${fmt(Math.min(Math.max(Math.round(p / 3), 1), 10), 0)} gotas`, '1 gota/3 kg (máx. 10) em SF 0,9% 3–5 mL')}
      ${linha('+ ipratrópio (Atrovent) na crise moderada/grave', anos != null && anos < 5 ? '10 gotas' : '20 gotas', '&lt; 5 anos: 10 gotas · ≥ 5 anos: 20 gotas (250 mcg)')}
      ${dose(p, 'Prednisolona VO', [1, 2], 'mg', { max: 40, conc: 3, apres: '3 mg/mL', obs: '1×/dia por 3–5 dias' })}
      ${dose(p, 'Sulfato de magnésio IV (grave)', 50, 'mg', { max: 2000, conc: 500, apres: 'MgSO₄ 50% = 500 mg/mL, diluir', obs: 'Em 20 min' })}
      <p class="sub"><b>Crupe</b></p>
      ${dose(p, 'Dexametasona VO/IM', [0.15, 0.6], 'mg', { max: 10, conc: 4, apres: 'injetável 4 mg/mL (pode ser dada VO)', obs: '0,15 mg/kg no leve; 0,6 mg/kg no moderado/grave' })}
      ${dose(p, 'Adrenalina nebulizada', 0.5, 'mL', { max: 5, porKgUn: 'mL/kg', apres: 'ampola 1 mg/mL, completar com SF até 5 mL', obs: 'Estridor em repouso; observar 2–4 h (rebote)' })}
      <p class="sub"><b>Bronquiolite</b>: suporte (aspiração nasal, hidratação, O₂ se SatO₂ &lt; 90–92%); broncodilatador e corticoide não são rotina; cateter nasal de alto fluxo/CPAP se desconforto importante.</p>`),

    sec('🌡️ Analgesia, antitérmicos e antieméticos', `
      ${dose(p, 'Paracetamol gotas', [10, 15], 'mg', { max: 1000, conc: 200, gotas: 20, apres: '200 mg/mL (1 gota = 10 mg)', obs: '6/6 h; máx. 75 mg/kg/dia' })}
      ${dose(p, 'Dipirona gotas', 20, 'mg', { max: 1000, conc: 500, gotas: 20, apres: '500 mg/mL (1 gota = 25 mg)', obs: '6/6 h; evitar &lt; 3 meses ou &lt; 5 kg' })}
      ${dose(p, 'Dipirona IV', 20, 'mg', { max: 1000, conc: 500, apres: '500 mg/mL' })}
      ${dose(p, 'Ibuprofeno gotas', [5, 10], 'mg', { max: 400, conc: 100, gotas: 10, apres: '100 mg/mL (1 gota = 10 mg)', obs: '6–8/8 h; > 6 meses; evitar desidratação/varicela' })}
      ${dose(p, 'Morfina IV', 0.1, 'mg', { max: 5, obs: 'Dor intensa; titular 0,05 mg/kg' })}
      ${dose(p, 'Fentanil intranasal', 1.5, 'mcg', { max: 100, conc: 50, apres: '50 mcg/mL (atomizador)' })}
      ${dose(p, 'Ondansetrona VO/IV', 0.15, 'mg', { max: 8, obs: '> 6 meses' })}`),

    sec('💊 Antibióticos comuns', `
      ${dose(p, 'Amoxicilina (dose diária)', [50, 90], 'mg/dia', { max: 3000, porKgUn: 'mg/kg/dia', conc: 50, apres: '250 mg/5 mL = 50 mg/mL', obs: `Dividir 8/8 h (50) ou 12/12 h (alta dose, OMA/PAC): ${fmt(Math.min(50 * p, 3000) / 3 / 50, 1)} mL 8/8 h · ${fmt(Math.min(90 * p, 3000) / 2 / 50, 1)} mL 12/12 h` })}
      ${dose(p, 'Amoxicilina-clavulanato (dose diária)', 50, 'mg/dia', { max: 1750, porKgUn: 'mg/kg/dia de amoxicilina', conc: 50, apres: '250+62,5 mg/5 mL', obs: `${fmt(Math.min(50 * p, 1750) / 3 / 50, 1)} mL de 8/8 h` })}
      ${dose(p, 'Azitromicina', 10, 'mg/dia', { max: 500, porKgUn: 'mg/kg/dia', conc: 40, apres: '200 mg/5 mL = 40 mg/mL', obs: '1×/dia por 3 dias (ou 10 mg/kg no 1º dia + 5 mg/kg do 2º ao 5º)' })}
      ${dose(p, 'Cefalexina (dose diária)', [50, 100], 'mg/dia', { max: 4000, porKgUn: 'mg/kg/dia', conc: 50, apres: '250 mg/5 mL', obs: `Dividir 6/6 h: ${fmt(Math.min(50 * p, 4000) / 4 / 50, 1)}–${fmt(Math.min(100 * p, 4000) / 4 / 50, 1)} mL por dose` })}
      ${dose(p, 'Ceftriaxona', [50, 100], 'mg/dia', { max: 4000, porKgUn: 'mg/kg/dia', obs: '1×/dia (máx. 2 g/dose); meningite: 100 mg/kg/dia divididos 12/12 h (máx. 4 g/dia)' })}
      ${linha('Penicilina benzatina (faringite)', p < 27 ? '600.000 UI IM' : '1.200.000 UI IM', 'dose única · &lt; 27 kg: 600.000 UI · ≥ 27 kg: 1.200.000 UI')}
      ${linha('Oseltamivir (influenza)', anos != null && anos < 1 ? `${fmt(3 * p, 0)} mg 12/12 h` : p <= 15 ? '30 mg 12/12 h' : p <= 23 ? '45 mg 12/12 h' : p <= 40 ? '60 mg 12/12 h' : '75 mg 12/12 h', 'por 5 dias · &lt; 1 ano: 3 mg/kg/dose')}`),

    sec('💧 Desidratação (Ministério da Saúde)', `
      ${linha('Plano A (sem desidratação)', anos != null && anos < 1 ? '50–100 mL' : anos != null && anos <= 10 ? '100–200 mL' : 'à vontade', 'SRO após cada evacuação/vômito, em casa')}
      ${linha('Plano B (desidratação, aceita VO)', `${fmt(50 * p, 0)}–${fmt(100 * p, 0)} mL de SRO`, '50–100 mL/kg em 4–6 h, em pequenos volumes frequentes; reavaliar')}
      ${anos != null && anos < 1
        ? linha('Plano C (grave), &lt; 1 ano', `${fmt(30 * p, 0)} mL em 1 h → ${fmt(70 * p, 0)} mL em 5 h`, 'SF 0,9% ou RL: 30 mL/kg, depois 70 mL/kg')
        : linha('Plano C (grave), ≥ 1 ano', `${fmt(30 * p, 0)} mL em 30 min → ${fmt(70 * p, 0)} mL em 2h30`, 'SF 0,9% ou RL: 30 mL/kg, depois 70 mL/kg')}
      <p class="sub">Choque: bolus de 20 mL/kg (${fmt(20 * p, 0)} mL), repetir. Reavaliar a cada etapa; iniciar SRO assim que a criança aceitar.</p>`),

    sec('🩸 CAD pediátrica', `
      ${linha('Expansão inicial', `${fmt(10 * p, 0)} mL de SF 0,9%`, '10 mL/kg em 1 h (20 mL/kg só se choque). Reposição lenta do déficit em 24–48 h')}
      ${linha('Insulina regular em BIC', `${fmt(0.05 * p, 2)}–${fmt(0.1 * p, 2)} UI/h`, '0,05–0,1 UI/kg/h, iniciar 1–2 h após o início da hidratação, <b>sem bolus</b>. K deve estar ≥ 3,5')}
      ${linha('Edema cerebral (cefaleia, bradicardia, rebaixamento)', `NaCl 3% ${fmt(2.5 * p, 0)}–${fmt(5 * p, 0)} mL`, 'em 10–15 min · ou manitol 0,5–1 g/kg (' + fmt(2.5 * p, 0) + '–' + fmt(5 * p, 0) + ' mL de manitol 20%)')}
      <p class="sub">Bicarbonato não é indicado de rotina (associado a edema cerebral).</p>`),
  ].join('');
}

export const calc = {
  id: 'calc-ped',
  tipo: 'calc',
  nome: 'Pediatria: doses e referências por peso',
  siglas: ['PED', 'PALS'],
  sinonimos: ['pediatria', 'crianca', 'lactente', 'dose pediatrica', 'broselow', 'peso estimado', 'crupe', 'bronquiolite', 'desidratacao', 'plano c',
    'holliday segar', 'febre crianca', 'convulsao febril', 'tubo pediatrico', 'pcr pediatrica', 'anafilaxia crianca', 'asma crianca', 'cad pediatrica'],
  descricao: 'Ficha pediátrica com peso estimado; PCR, SRI, convulsão, respiratório, analgesia, ATB e hidratação',
  render(el) {
    const st = { idade: '', unidade: 'anos', peso: '', ...load() };
    el.innerHTML = `<h1>🧒 Pediatria</h1>
      <section class="sec ped-ficha">
        <div class="calc-campos">
          <label>Idade<input id="pd-idade" inputmode="decimal" value="${esc(st.idade)}"></label>
          <label>Unidade<div class="seg" id="pd-un"><button data-u="meses" class="${st.unidade === 'meses' ? 'on' : ''}">meses</button><button data-u="anos" class="${st.unidade === 'anos' ? 'on' : ''}">anos</button></div></label>
          <label>Peso real<span class="u">kg</span><input id="pd-peso" inputmode="decimal" value="${esc(st.peso)}" placeholder="se souber"></label>
          <div id="pd-est" class="pd-est"></div>
        </div>
        <button class="btn-sec2" id="pd-limpar">Nova criança</button>
      </section>
      <div id="pd-res"></div>
      <p class="aviso">Fora do período neonatal. Confira apresentações e concentrações do seu serviço. Doses limitadas à dose máxima do adulto.</p>`;
    const $ = s => el.querySelector(s);
    const atualizar = () => {
      st.idade = $('#pd-idade').value.trim(); st.peso = $('#pd-peso').value.trim(); save(st);
      const id = num(st.idade);
      const anos = id == null ? null : st.unidade === 'meses' ? id / 12 : id;
      const est = anos != null ? pesoEstimado(anos) : null;
      const real = num(st.peso);
      $('#pd-est').innerHTML = est ? `Peso estimado (APLS): <b>${fmt(est, 1)} kg</b>` : anos != null && anos > 12 ? 'Acima de 12 anos: usar o peso real' : '';
      const p = real > 0 ? real : est;
      if (!(p > 0)) { $('#pd-res').innerHTML = '<div class="sem-peso">Informe a idade (para o peso estimado) ou o peso real.</div>'; return; }
      $('#pd-res').innerHTML = `<div class="pd-peso">Calculando com <b>${fmt(p, 1)} kg</b> ${real > 0 ? '(peso real)' : '(peso estimado pela idade)'}${anos != null ? ` · ${anos < 1 ? fmt(anos * 12, 0) + ' meses' : fmt(anos, 1) + ' anos'}` : ''}</div>` + conteudo(p, anos);
    };
    $('#pd-idade').addEventListener('input', atualizar);
    $('#pd-peso').addEventListener('input', atualizar);
    el.querySelectorAll('#pd-un button').forEach(b => b.addEventListener('click', e => {
      e.preventDefault(); st.unidade = b.dataset.u;
      el.querySelectorAll('#pd-un button').forEach(x => x.classList.toggle('on', x === b)); atualizar();
    }));
    $('#pd-limpar').addEventListener('click', () => { $('#pd-idade').value = ''; $('#pd-peso').value = ''; atualizar(); });
    atualizar();
  },
};
