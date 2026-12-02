// Combina shared keys + EN + JA en una lista de trabajo. Sin imprimir contenido.
const fs = require('fs');
const load = f => JSON.parse(fs.readFileSync('extracted/' + f, 'utf8'));

// 1) Claves desde SharedTableData: colección -> {id -> key}
const shared = load('shared.json');
const keyMaps = {};
let maxId = 0;
for (const mb of shared) {
  const col = (mb.fields.m_Name || '').replace(' Shared Data', '');
  keyMaps[col] = {};
  for (const e of (mb.fields.m_Entries?.Array || [])) {
    keyMaps[col][String(e.m_Id)] = e.m_Key;
    if (Math.abs(e.m_Id) > maxId) maxId = Math.abs(e.m_Id);
  }
}

// 2) Valores por tabla
const tableVals = (arr, sfx) => {
  const out = {};
  for (const m of arr) {
    const name = m.fields?.m_Name;
    if (!name || !name.endsWith('_' + sfx)) continue;
    const col = name.slice(0, -(sfx.length + 1));
    out[col] = {};
    for (const e of m.fields.m_TableData.Array) {
      out[col][String(e.m_Id)] = e.m_Localized ?? '';
      if (Math.abs(e.m_Id) > maxId) maxId = Math.abs(e.m_Id);
    }
  }
  return out;
};
const en = tableVals(load('stringtable_en.json'), 'en');
const ja = tableVals(load('stringtable_ja.json'), 'ja');

// 3) Merge por colección: universo = ids de EN (fuente primaria)
const worklist = [];
const collisions = {};
for (const col of Object.keys(en)) {
  for (const [id, enText] of Object.entries(en[col])) {
    worklist.push({ table: col, id, key: keyMaps[col]?.[id] ?? null, en: enText, ja: ja[col]?.[id] ?? null });
    const k = col + '::' + enText;
    collisions[k] = (collisions[k] || 0) + 1;
  }
}
const dupes = Object.entries(collisions).filter(([, c]) => c > 1);

fs.mkdirSync('work', { recursive: true });
fs.writeFileSync('work/worklist.json', JSON.stringify(worklist));
console.log(`entradas totales: ${worklist.length}`);
console.log(`max |m_Id|: ${maxId} (seguro < 2^53: ${maxId < Number.MAX_SAFE_INTEGER})`);
for (const col of Object.keys(en)) {
  const n = en[col] ? Object.keys(en[col]).length : 0;
  const withJa = worklist.filter(w => w.table === col && w.ja).length;
  const withKey = worklist.filter(w => w.table === col && w.key).length;
  console.log(`  ${col}: ${n} entradas | con JA: ${withJa} | con key: ${withKey}`);
}
console.log(`colisiones (mismo texto EN repetido en una tabla): ${dupes.length}`);
dupes.slice(0, 10).forEach(([k, c]) => console.log(`   x${c} [${k.split('::')[0]}] len=${k.split('::')[1].length}`));
