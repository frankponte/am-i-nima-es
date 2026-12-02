// Rellena es=en para nombres propios/franquicia y genera la lista de pendientes manuales.
const fs = require('fs');
const kw = JSON.parse(fs.readFileSync('work/worklist.json', 'utf8')).filter(w => w.table === 'Keywords');
const done = new Set(fs.readFileSync('work/es/keywords.jsonl', 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).id));

const MANUAL = new Set(['437440434191','437440434193','437440434230','437440434258','437440434308','437440434335','437440434338','437440434344','437440434480','437440434519']);
const KEPT_KEYS = new Set(['???','NIMA','PEARL','TAMMY','ANNABELLE','TIFFANY','Soft Boy','Greenhouse Guardian','Chestnut Boy','Heirloom Boy']);
const inFranchise = id => id >= '437440434469' && id <= '437440434528';

const fill = [], manual = [];
for (const w of kw) {
  if (done.has(w.id)) continue;
  if (MANUAL.has(w.id)) { manual.push({ id: w.id, key: w.key, en: w.en, ja: w.ja, es: '' }); continue; }
  if (inFranchise(w.id) || KEPT_KEYS.has(w.key)) { fill.push({ id: w.id, es: w.en }); continue; }
}
fs.appendFileSync('work/es/keywords.jsonl', fill.map(f => JSON.stringify(f)).join('\n') + '\n');
fs.mkdirSync('work/manual', { recursive: true });
fs.writeFileSync('work/manual/keywords_pendientes.jsonl', manual.map(m => JSON.stringify(m)).join('\n') + '\n');
console.log(`auto-rellenadas (es=en): ${fill.length} | pendientes manuales: ${manual.length}`);
