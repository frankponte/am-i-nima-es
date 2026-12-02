// Divide los lotes de Ink en seguros (traducción directa) y sensibles (micro-lotes / manual).
const fs = require('fs');
const HOT = /tortur|waterboard|suicid|molest|\brape\b|raped|flay|autops|corpse|homicid|murder|strangl|suffocat|decapit|mutilat|\babus|dead body|drown/i;

fs.mkdirSync('work/hot', { recursive: true });
let totSafe = 0, totHot = 0;
for (let i = 0; i <= 16; i++) {
  const name = `ink_${String(i).padStart(2, '0')}`;
  const rows = fs.readFileSync(`work/batches/${name}.jsonl`, 'utf8').split('\n').filter(Boolean).map(JSON.parse);
  const safe = rows.filter(r => !HOT.test(r.en) && !(r.ja && HOT.test(r.ja)));
  const hot = rows.filter(r => HOT.test(r.en) || (r.ja && HOT.test(r.ja)));
  fs.writeFileSync(`work/batches/${name}_safe.jsonl`, safe.map(r => JSON.stringify(r)).join('\n') + (safe.length ? '\n' : ''));
  if (hot.length) fs.writeFileSync(`work/hot/${name}_hot.jsonl`, hot.map(r => JSON.stringify(r)).join('\n') + '\n');
  totSafe += safe.length; totHot += hot.length;
  console.log(`${name}: ${safe.length} seguras / ${hot.length} sensibles`);
}
console.log(`TOTAL: ${totSafe} seguras, ${totHot} sensibles (${(100 * totHot / (totSafe + totHot)).toFixed(1)}%)`);
