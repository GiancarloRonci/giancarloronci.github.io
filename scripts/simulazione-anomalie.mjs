// Simulazione citata nell'articolo sul rilevamento delle anomalie (progetto Telecom AI, parte 4).
// Dati sintetici: 994 celle (71 nodi x 14), 6 settimane, una misura di velocità ogni 5 minuti.
// Le prime 5 settimane sono lo storico, la sesta è la prova. Tre guasti di due ore, uno per nodo:
//   A) giovedì 18:20, velocità -50%   B) giovedì 03:00, -50%   C) giovedì 18:20, -30%
// Si lancia con `node scripts/simulazione-anomalie.mjs`: quattro ripetizioni con semi diversi.
const SEEDS = [1, 2, 3, 4];
const PER_NODE = 14, NODES = 71, CELLS = PER_NODE * NODES;
const DAY = 288, WEEK = DAY * 7, HISTORY = 5 * WEEK, TOTAL = 6 * WEEK, FAULT_LEN = 24;
const FAULTS = [
  { start: 3 * DAY + 220, factor: 0.5 },
  { start: 3 * DAY + 36, factor: 0.5 },
  { start: 3 * DAY + 220, factor: 0.7 },
];
const METHODS = ['soglia fissa 5', 'soglia fissa 15', 'media - 3 dev. std', 'stagionale robusto', 'stagionale + conferma'];

const median = (values) => {
  values.sort((a, b) => a - b);
  const mid = values.length >> 1;
  return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
};

// Generatore pseudo-casuale con seme (mulberry32), per risultati ripetibili
function randomFrom(seed) {
  let s = seed;
  const uniform = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
  return { uniform, normal };
}

const totals = METHODS.map(() => ({ falsePoints: 0, detected: [0, 0, 0], delays: [[], [], []] }));
let healthyPoints = 0;
let falseIncidents = 0;

for (const seed of SEEDS) {
  const { uniform, normal } = randomFrom(seed);
  const confirmedPerNode = new Uint8Array(NODES * WEEK);

  for (let cell = 0; cell < CELLS; cell++) {
    const node = Math.floor(cell / PER_NODE);
    const fault = FAULTS[node];
    const base = 25 + 35 * uniform(); // Mbit/s a rete scarica
    const dip = 0.35 + 0.25 * uniform(); // calo nell'ora di punta
    const speed = new Float64Array(TOTAL);
    let drift = 0;
    for (let t = 0; t < TOTAL; t++) {
      const hour = (t % DAY) / 12;
      const weekend = Math.floor(t / DAY) % 7 > 4 ? 0.8 : 1;
      const load = Math.exp(-((hour - 19.5) ** 2) / 8) + 0.45 * Math.exp(-((hour - 13) ** 2) / 10);
      drift = 0.8 * drift + 0.036 * normal();
      speed[t] = base * (1 - dip * weekend * Math.min(load, 1)) * (1 + drift + 0.05 * normal());
      const start = fault ? HISTORY + fault.start : Infinity;
      if (t >= start && t < start + FAULT_LEN) speed[t] *= fault.factor;
    }

    let mean = 0;
    for (let t = 0; t < HISTORY; t++) mean += speed[t] / HISTORY;
    let variance = 0;
    for (let t = 0; t < HISTORY; t++) variance += (speed[t] - mean) ** 2 / HISTORY;
    const std = Math.sqrt(variance);

    const flags = METHODS.map(() => new Uint8Array(WEEK));
    let previous = false;
    for (let i = 0; i < WEEK; i++) {
      const t = HISTORY + i;
      // stesso giorno e stessa ora delle 5 settimane precedenti, con i 10 minuti prima e dopo
      const similar = [];
      for (let w = 1; w <= 5; w++)
        for (let k = -2; k <= 2; k++) if (t - w * WEEK + k >= 0) similar.push(speed[t - w * WEEK + k]);
      const expected = median(similar);
      const mad = median(similar.map((v) => Math.abs(v - expected)));
      const score = (0.6745 * (speed[t] - expected)) / mad;
      const relevant = score < -3.5 && speed[t] < 0.8 * expected;
      flags[0][i] = speed[t] < 5;
      flags[1][i] = speed[t] < 15;
      flags[2][i] = speed[t] < mean - 3 * std;
      flags[3][i] = score < -3.5;
      flags[4][i] = relevant && previous;
      previous = relevant;
      confirmedPerNode[node * WEEK + i] += flags[4][i];
    }

    if (!fault) healthyPoints += WEEK;
    flags.forEach((series, m) => {
      if (!fault) {
        for (const flag of series) totals[m].falsePoints += flag;
        return;
      }
      const first = series.subarray(fault.start, fault.start + FAULT_LEN).indexOf(1);
      if (first >= 0) {
        totals[m].detected[node]++;
        totals[m].delays[node].push(5 * (first + 1));
      }
    });
  }

  // Incidente: almeno 5 celle dello stesso nodo confermate nello stesso periodo
  for (let node = FAULTS.length; node < NODES; node++) {
    let open = false;
    for (let i = 0; i < WEEK; i++) {
      const on = confirmedPerNode[node * WEEK + i] >= 5;
      if (on && !open) falseIncidents++;
      open = on;
    }
  }
}

const faultyCells = PER_NODE * SEEDS.length;
console.log(`Celle guaste trovate su ${faultyCells} (A | B | C), ritardo mediano in minuti, falsi al giorno su 10.000 celle`);
totals.forEach((total, m) => {
  const delays = total.delays.map((d) => (d.length ? median(d) : '-')).join(' | ');
  const perDay = Math.round((total.falsePoints / healthyPoints) * 10000 * DAY);
  console.log(`${METHODS[m].padEnd(22)} ${total.detected.join(' | ').padEnd(13)} ${delays.padEnd(16)} ${perDay}`);
});
console.log(`Falsi incidenti con almeno 5 celle per nodo: ${falseIncidents}`);
