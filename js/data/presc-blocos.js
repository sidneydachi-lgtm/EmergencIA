// EmergêncIA — blocos comuns das prescrições hospitalares
// Cada bloco recebe a ficha do paciente (p) e devolve HTML confiável.
import { peso, idade, fmt, clcr, num } from './helpers.js';

const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const alergico = (p, ...termos) => termos.some(t => norm(p.alergias).includes(norm(t)));

export const SV_PADRAO = 'PAS &lt; 90 mmHg, FC > 120 bpm, SatO₂ &lt; 92%, Tax ≥ 37,8 °C ou alteração do nível de consciência';

export const B = {
  dieta: txt => `<b>Dieta</b> ${txt}`,
  dietaZero: (txt = '') => `<b>Dieta zero</b>${txt ? ' ' + txt : ''}`,
  acesso: (txt = 'Acesso venoso periférico salinizado') => `<b>${txt}</b>`,
  monitor: (extra = '') => `<b>Monitorização</b> cardíaca contínua e oximetria de pulso${extra ? ' ' + extra : ''}`,
  o2: (alvo = '≥ 94%') => `<b>O₂</b> por cateter nasal ou máscara, se necessário, para SatO₂ ${alvo}`,

  // Analgesia/antitérmico com checagem de alergia à dipirona
  dor: (p, { vo = false } = {}) => alergico(p, 'dipirona', 'metamizol', 'novalgina')
    ? '<b>Paracetamol</b> 750 mg VO de 6/6 h, se dor ou febre <span class="tag-max">alergia a dipirona registrada</span>'
    : vo ? '<b>Dipirona</b> 500 mg/mL: 1 g (40 gotas) VO de 6/6 h, se dor ou febre'
      : '<b>Dipirona</b> 500 mg/mL: 1 g (2 mL) EV de 6/6 h, se dor ou febre',
  paracetamol: () => '<b>Paracetamol</b> 750 mg VO de 6/6 h, se dor ou febre (máx. 4 g/dia; 2 g/dia se hepatopatia)',
  nausea: () => '<b>Ondansetrona</b> 4 mg EV de 8/8 h, se náuseas ou vômitos',
  ibp: (motivo = '') => `<b>Omeprazol</b> 40 mg EV 1x/dia, em jejum${motivo ? ' (' + motivo + ')' : ''}`,

  // Profilaxia de TEV ajustada à função renal e ao peso
  tev: (p, { obs = '' } = {}) => {
    const cl = clcr(p), w = peso(p);
    if (cl != null && cl < 30) return `<b>Profilaxia de TEV:</b> Heparina não fracionada 5.000 UI SC de 12/12 h (8/8 h se alto risco) <span class="tag-max">ClCr ${fmt(cl, 0)}</span>${obs ? '. ' + obs : ''}`;
    return `<b>Profilaxia de TEV:</b> Enoxaparina 40 mg SC 1x/dia${w >= 120 ? ' (peso ≥ 120 kg: considerar 40 mg de 12/12 h)' : ''}${cl == null ? '. Se ClCr &lt; 30: HNF 5.000 UI SC de 12/12 h' : ''}. Não usar se sangramento ativo ou plaquetas &lt; 50 mil${obs ? '. ' + obs : ''}`;
  },
  tevMecanica: (motivo = '') => `<b>Profilaxia de TEV mecânica</b> (compressão pneumática intermitente)${motivo ? '; ' + motivo : ''}`,

  // Glicemia capilar com escala de insulina regular
  hgt: (freq = '6/6 h', meta = '') => `<b>Glicemia capilar</b> de ${freq}${meta ? ' (meta ' + meta + ')' : ''} + Insulina regular SC conforme glicemia: 181–200: 2 UI · 201–250: 4 UI · 251–300: 6 UI · 301–350: 8 UI · 351–400: 10 UI · > 400: 12 UI e comunicar plantonista · &lt; 70: glicose 50% 40 mL EV e comunicar plantonista. <i>Escala de exemplo: ajustar à sensibilidade do paciente</i>`,

  sv: (freq = '6/6 h', alertas = SV_PADRAO) => `<b>Sinais vitais</b> de ${freq}. Comunicar plantonista se ${alertas}`,
  balanco: (extra = '') => `<b>Balanço hídrico</b>, controle de diurese e peso diário${extra ? '. ' + extra : ''}`,
  cuidados: txt => `<b>Cuidados gerais:</b> ${txt}`,
  fisio: (txt = 'motora') => `<b>Fisioterapia</b> ${txt}`,
  exames: txt => `<b>Exames:</b> ${txt}`,
  quedas: () => '<b>Cuidados gerais:</b> cabeceira elevada a 30°, grades elevadas, prevenção de quedas e de lesão por pressão',
};

// mL/h para infusão em mcg/kg/min (conc em mcg/mL)
export function mlhKgMin(p, dose, conc) {
  const w = peso(p);
  return w > 0 ? fmt(dose * w * 60 / conc, 1) + ' mL/h' : 'informe o peso';
}
// mL/h para infusão em unidade/kg/h (conc em unidade/mL)
export function mlhKgH(p, dose, conc) {
  const w = peso(p);
  return w > 0 ? fmt(dose * w / conc, 1) + ' mL/h' : 'informe o peso';
}
export function doseKg(p, d, un, { max = null, casas = 0 } = {}) {
  const w = peso(p);
  if (!(w > 0)) return `${fmt(d, 2)} ${un}/kg (informe o peso)`;
  let v = d * w; const lim = max != null && v > max; if (lim) v = max;
  return `${fmt(v, casas)} ${un}${lim ? ' (dose máx.)' : ''}`;
}
export { peso, idade, fmt, clcr, num };
