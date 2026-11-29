// EmergêncIA — busca por diagnóstico, sigla e sinônimos
// Ignora acentos/maiúsculas e tolera pequenos erros de digitação.

const STOP = new Set(['de', 'do', 'da', 'dos', 'das', 'e', 'em', 'no', 'na', 'a', 'o', 'por', 'com']);

export function norm(s) {
  return String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokens(s) {
  return norm(s).split(' ').filter(t => t && !STOP.has(t));
}

// Distância de edição (com transposição), interrompe cedo acima de `max`
export function dist(a, b, max = 2) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const m = a.length, n = b.length;
  let prev2 = null, prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, prev2[j - 2] + 1);
      }
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[n];
}

function tolerance(len) {
  if (len >= 8) return 2;
  if (len >= 4) return 1;
  return 0;
}

// Uma palavra da busca casa com uma palavra do termo?
function wordMatch(q, w) {
  if (w.startsWith(q)) return 1;                       // prefixo: "cetoa" -> "cetoacidose"
  const tol = tolerance(q.length);
  if (tol === 0) return 0;
  if (dist(q, w, tol) <= tol) return 0.85;             // erro de digitação
  if (w.length > q.length && dist(q, w.slice(0, q.length), tol) <= tol) return 0.75; // prefixo com erro
  return 0;
}

export function buildIndex(items, userSyn = {}) {
  return items.map(d => {
    const termos = [d.nome, ...(d.sinonimos || []), ...(userSyn[d.id] || [])];
    return {
      d,
      siglas: (d.siglas || []).map(norm),
      termos: termos.map(t => ({ raw: t, n: norm(t), w: tokens(t) })),
    };
  });
}

function scoreEntry(e, nq, qt) {
  let best = 0, via = null;
  const hit = (s, label) => { if (s > best) { best = s; via = label; } };

  for (let i = 0; i < e.siglas.length; i++) {
    const s = e.siglas[i], raw = e.d.siglas[i];
    if (s === nq) hit(100, raw);
    else if (nq.length >= 2 && s.startsWith(nq)) hit(80, raw);
  }
  for (const t of e.termos) {
    if (t.n === nq) hit(96, t.raw);
    else if (t.n.startsWith(nq)) hit(88, t.raw);
    else if (nq.length >= 3 && t.n.includes(nq)) hit(72, t.raw);
    if (!qt.length || !t.w.length) continue;
    // todas as palavras da busca precisam casar com alguma palavra do termo
    let sum = 0, ok = true;
    for (const q of qt) {
      let m = 0;
      for (const w of t.w) { m = Math.max(m, wordMatch(q, w)); if (m === 1) break; }
      if (!m) { ok = false; break; }
      sum += m;
    }
    if (ok) hit(40 + 30 * (sum / qt.length) + 5 * (qt.length / t.w.length), t.raw);
  }
  return { score: best, via };
}

export function search(index, query, limit = 30) {
  const nq = norm(query);
  if (!nq) return [];
  const qt = tokens(query);
  const out = [];
  for (const e of index) {
    const { score, via } = scoreEntry(e, nq, qt);
    if (score > 0) out.push({ d: e.d, score, via });
  }
  out.sort((a, b) => b.score - a.score || (a.d.status === 'em-breve') - (b.d.status === 'em-breve') || a.d.nome.localeCompare(b.d.nome));
  return out.slice(0, limit);
}
