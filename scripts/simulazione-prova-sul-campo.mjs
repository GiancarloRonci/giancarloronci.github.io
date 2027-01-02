// Simulazione per l'articolo "Risultati attesi e lezioni apprese".
// Domanda: se il sistema dimezza davvero il tempo di diagnosi, una prova sul campo se ne accorge?
//
// Dati sintetici. Ogni incidente dura: diagnosi + riparazione.
//   diagnosi:    media 45 minuti, deviazione standard 36 (variabilità moderata)
//   riparazione: media 100 minuti, deviazione standard 250 (pochi incidenti lunghissimi)
// Metà degli incidenti riceve l'aiuto del sistema, che dimezza la sola diagnosi.
// Si ripete la prova molte volte e si conta quante volte la media va nella direzione sbagliata.
//
// Uso: node scripts/simulazione-prova-sul-campo.mjs

const PROVE = 20000;

// Generatore con seme fisso: stessi risultati a ogni esecuzione.
let seme = 20270102;
function caso() {
  seme = (seme + 0x6d2b79f5) | 0;
  let t = Math.imul(seme ^ (seme >>> 15), 1 | seme);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const normale = () => Math.sqrt(-2 * Math.log(1 - caso())) * Math.cos(2 * Math.PI * caso());

// Distribuzione log-normale con media e deviazione standard assegnate.
function lognormale(media, dev) {
  const s2 = Math.log(1 + (dev / media) ** 2);
  const mu = Math.log(media) - s2 / 2;
  return () => Math.exp(mu + Math.sqrt(s2) * normale());
}
const diagnosi = lognormale(45, 36);
const riparazione = lognormale(100, 250);

function prova(perGruppo, fattore) {
  let dSenza = 0, dCon = 0, tSenza = 0, tCon = 0;
  for (let i = 0; i < perGruppo; i++) {
    const a = diagnosi(), b = diagnosi() * fattore;
    dSenza += a; dCon += b;
    tSenza += a + riparazione(); tCon += b + riparazione();
  }
  return { diagnosi: (dSenza - dCon) / perGruppo, totale: (tSenza - tCon) / perGruppo };
}

for (const fattore of [0.5, 1]) {
  console.log(fattore === 0.5 ? '\nIl sistema dimezza la diagnosi' : '\nIl sistema non serve a nulla');
  for (const n of [25, 50, 100, 200, 500]) {
    let peggioTot = 0, peggioDia = 0, falsoTot = 0, falsoDia = 0;
    for (let p = 0; p < PROVE; p++) {
      const r = prova(n, fattore);
      if (r.totale <= 0) peggioTot++;
      if (r.diagnosi <= 0) peggioDia++;
      if (r.totale >= 20) falsoTot++;
      if (r.diagnosi >= 20) falsoDia++;
    }
    const pc = (x) => ((100 * x) / PROVE).toFixed(1).padStart(5) + '%';
    console.log(`${String(n).padStart(4)} incidenti per gruppo | sembra inutile o dannoso: totale ${pc(peggioTot)}, diagnosi ${pc(peggioDia)} | migliora di almeno 20 min: totale ${pc(falsoTot)}, diagnosi ${pc(falsoDia)}`);
  }
}
