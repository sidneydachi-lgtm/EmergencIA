// EmergêncIA — ficha do paciente e funções de cálculo de dose
const KEY = 'emergencia.paciente';

const VAZIO = { peso: null, idade: null, sexo: '', altura: null, cr: null, gestante: false, alergias: '' };

function load() {
  try { return { ...VAZIO, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; }
  catch { return { ...VAZIO }; }
}

let state = load();
const listeners = new Set();

export const paciente = {
  get: () => ({ ...state }),
  set(patch) {
    state = { ...state, ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
    listeners.forEach(fn => fn(state));
  },
  limpar() { this.set({ ...VAZIO }); },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

// ---------- Números derivados ----------
export function num(v) {
  const n = parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

export function temPeso(p = state) { return num(p.peso) > 0; }

// Cockcroft-Gault (mL/min) — usa peso real
export function clcr(p = state) {
  const peso = num(p.peso), idade = num(p.idade), cr = num(p.cr);
  if (!(peso > 0 && idade > 0 && cr > 0) || !p.sexo) return null;
  let v = ((140 - idade) * peso) / (72 * cr);
  if (p.sexo === 'F') v *= 0.85;
  return v;
}

// Peso ideal (Devine) — kg
export function pesoIdeal(p = state) {
  const alt = num(p.altura);
  if (!(alt > 0) || !p.sexo) return null;
  const base = p.sexo === 'M' ? 50 : 45.5;
  return base + 0.91 * (alt - 152.4);
}

export function imc(p = state) {
  const peso = num(p.peso), alt = num(p.altura);
  if (!(peso > 0 && alt > 0)) return null;
  return peso / Math.pow(alt / 100, 2);
}

export function fmt(n, casas = 1) {
  if (n == null || !Number.isFinite(n)) return '—';
  const r = Math.round(n * Math.pow(10, casas)) / Math.pow(10, casas);
  return r.toLocaleString('pt-BR', { maximumFractionDigits: casas });
}

// ---------- Helpers de dose ----------
// Dose por kg com teto opcional. Retorna { valor, limitado }
export function porKg(doseKg, { max = null, p = state } = {}) {
  const peso = num(p.peso);
  if (!(peso > 0)) return null;
  let v = doseKg * peso, limitado = false;
  if (max != null && v > max) { v = max; limitado = true; }
  return { valor: v, limitado };
}

// Infusão contínua: dose em mcg/kg/min -> mL/h, dada concentração em mcg/mL
export function mlhPorMcgKgMin(dose, concMcgMl, p = state) {
  const peso = num(p.peso);
  if (!(peso > 0)) return null;
  return (dose * peso * 60) / concMcgMl;
}

// Infusão contínua: dose em mcg/min -> mL/h
export function mlhPorMcgMin(dose, concMcgMl) {
  return (dose * 60) / concMcgMl;
}

// Infusão em unidades/kg/h -> mL/h, dada concentração em U/mL
export function mlhPorUKgH(dose, concUMl, p = state) {
  const peso = num(p.peso);
  if (!(peso > 0)) return null;
  return (dose * peso) / concUMl;
}

export function resumo(p = state) {
  const partes = [];
  if (temPeso(p)) partes.push(`${fmt(num(p.peso))} kg`);
  if (num(p.idade)) partes.push(`${fmt(num(p.idade), 0)} anos`);
  if (p.sexo) partes.push(p.sexo === 'M' ? 'masc.' : 'fem.');
  if (p.gestante) partes.push('gestante');
  const c = clcr(p);
  if (c) partes.push(`ClCr ${fmt(c, 0)}`);
  return partes.join(' · ');
}
