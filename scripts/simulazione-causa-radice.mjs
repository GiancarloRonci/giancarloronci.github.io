// Simulazione citata nell'articolo su correlazione e causa radice (progetto Telecom AI, parte 5).
// Dati sintetici: 9.632 celle, 14 per nodo di aggregazione, 86 nodi per router, 8 router, un core.
// Si guasta un elemento, si osservano le celle degradate e tre regole provano a dire quale elemento è.
// Nel caso "disturbato" una cella guasta su dieci non viene rilevata, alcune celle sane risultano degradate
// per altri motivi, e una parte delle righe della mappa indica il nodo sbagliato.
// Si lancia con `node scripts/simulazione-causa-radice.mjs`.
const PER_NODE = 14, NODES_PER_ROUTER = 86, ROUTERS = 8;
const NODES = NODES_PER_ROUTER * ROUTERS, CELLS = NODES * PER_NODE, TRIALS = 1000;
const CORE = NODES + ROUTERS; // candidati: 0..NODES-1 nodi, poi i router, infine il core

// Valori usati dalla regola "bilancio": volutamente diversi da quelli con cui si generano i dati
const ASSUMED_HIT = 0.8, ASSUMED_NOISE = 0.01;

const SCENARIOS = [
  { name: 'nodo, dati perfetti', fault: 'node', hit: 1, noise: 0, wrongMap: 0 },
  { name: 'nodo, dati disturbati', fault: 'node', hit: 0.9, noise: 0.002, wrongMap: 0.02 },
  { name: 'nodo, mappa al 10% errata', fault: 'node', hit: 0.9, noise: 0.002, wrongMap: 0.1 },
  { name: 'nodo, colpita solo metà delle celle', fault: 'node', hit: 0.45, noise: 0.002, wrongMap: 0.02 },
  { name: 'router, dati disturbati', fault: 'router', hit: 0.9, noise: 0.002, wrongMap: 0.02 },
];

// Generatore pseudo-casuale con seme (mulberry32), per risultati ripetibili
let state = 1;
const random = () => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (n) => Math.floor(random() * n);
const routerOf = (node) => NODES + Math.floor(node / NODES_PER_ROUTER);

// Candidato con il punteggio più alto; a parità vince quello che serve meno celle
function best(candidates, score, served) {
  let winner = -1, top = -Infinity;
  for (const c of candidates) {
    const s = score(c);
    if (s > top + 1e-9 || (Math.abs(s - top) <= 1e-9 && served[c] < served[winner])) [winner, top] = [c, s];
  }
  return winner;
}

const RULES = {
  'spiega tutte le celle': (c, d, n, total) => (d[c] === total ? 1 : 0),
  'quota più alta': (c, d, n) => (d[c] >= 5 ? d[c] / n[c] : 0),
  bilancio: (c, d, n, total) =>
    d[c] * Math.log(ASSUMED_HIT) +
    (n[c] - d[c]) * Math.log(1 - ASSUMED_HIT) +
    (total - d[c]) * Math.log(ASSUMED_NOISE) +
    (CELLS - n[c] - (total - d[c])) * Math.log(1 - ASSUMED_NOISE),
};

console.log(`${CELLS} celle, ${TRIALS} guasti per scenario: percentuale di volte in cui l'elemento indicato è quello giusto`);
for (const sc of SCENARIOS) {
  const right = Object.fromEntries(Object.keys(RULES).map((r) => [r, 0]));
  for (let trial = 0; trial < TRIALS; trial++) {
    const target = sc.fault === 'node' ? pick(NODES) : NODES + pick(ROUTERS);
    const degraded = new Int32Array(CORE + 1), served = new Int32Array(CORE + 1);
    let total = 0;
    for (let cell = 0; cell < CELLS; cell++) {
      const real = Math.floor(cell / PER_NODE);
      const affected = real === target || routerOf(real) === target;
      const isDegraded = random() < (affected ? sc.hit : sc.noise);
      const mapped = random() < sc.wrongMap ? pick(NODES) : real; // ciò che dice l'inventario
      for (const element of [mapped, routerOf(mapped), CORE]) {
        served[element]++;
        degraded[element] += isDegraded;
      }
      total += isDegraded;
    }
    const candidates = [...served.keys()].filter((c) => degraded[c] > 0);
    for (const [name, rule] of Object.entries(RULES))
      right[name] += best(candidates, (c) => rule(c, degraded, served, total), served) === target;
  }
  console.log(`\n${sc.name}`);
  for (const [name, n] of Object.entries(right)) console.log(`  ${name.padEnd(24)} ${((100 * n) / TRIALS).toFixed(1)}%`);
}
