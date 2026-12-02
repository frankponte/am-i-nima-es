// Divide la worklist en lotes JSONL preservando el orden de tabla (≈orden narrativo).
const fs = require('fs');
const wl = JSON.parse(fs.readFileSync('work/worklist.json', 'utf8'));
fs.mkdirSync('work/batches', { recursive: true });
fs.mkdirSync('work/es', { recursive: true });

const writeJsonl = (name, rows) => {
  fs.writeFileSync(`work/batches/${name}.jsonl`, rows.map(r => JSON.stringify(r)).join('\n'));
  console.log(`${name}.jsonl: ${rows.length} entradas`);
};

writeJsonl('ui', wl.filter(w => w.table === 'UI'));
writeJsonl('keywords', wl.filter(w => w.table === 'Keywords'));

const ink = wl.filter(w => w.table === 'Ink');
const CHUNK = 120;
for (let i = 0; i < ink.length; i += CHUNK)
  writeJsonl(`ink_${String(i / CHUNK).padStart(2, '0')}`, ink.slice(i, i + CHUNK));
