// Estructura de shared/locales — solo nombres de tabla, conteos y claves de UI (seguras).
const fs = require('fs');

console.log('===== shared.json =====');
const shared = JSON.parse(fs.readFileSync('extracted/shared.json', 'utf8'));
for (const mb of shared) {
  const f = mb.fields || {};
  const entries = f.m_Entries?.Array;
  console.log(`--- ${f.m_Name ?? '(sin nombre)'} [pathId=${mb.pathId}] campos: ${Object.keys(f).join(',')}`);
  if (entries) {
    console.log(`   m_Entries: ${entries.length} claves`);
    if ((f.m_Name || '').includes('UI')) {
      // Las claves de UI son de menú: seguras de mostrar
      const keys = entries.map(e => e.m_Key).filter(Boolean);
      console.log('   claves UI: ' + keys.slice(0, 40).join(' | '));
    }
  }
}

console.log('===== locales.json =====');
const loc = JSON.parse(fs.readFileSync('extracted/locales.json', 'utf8'));
for (const mb of loc) {
  const f = mb.fields || {};
  console.log(`--- pathId=${mb.pathId} campos: ${Object.keys(f).join(',')}`);
  if (f.m_Identifier) console.log(`   locale code: ${JSON.stringify(f.m_Identifier.m_Code)} name: ${JSON.stringify(f.m_Name)}`);
}

console.log('===== alineación EN vs JA (IDs) =====');
const en = JSON.parse(fs.readFileSync('extracted/stringtable_en.json', 'utf8'));
const ja = JSON.parse(fs.readFileSync('extracted/stringtable_ja.json', 'utf8'));
for (const t of ['Ink', 'UI', 'Keywords']) {
  const e = en.find(m => m.fields?.m_Name === `${t}_en`)?.fields.m_TableData.Array.map(x => x.m_Id).sort((a,b)=>a-b);
  const j = ja.find(m => m.fields?.m_Name === `${t}_ja`)?.fields.m_TableData.Array.map(x => x.m_Id).sort((a,b)=>a-b);
  if (!e || !j) { console.log(`${t}: tabla no encontrada`); continue; }
  const same = e.length === j.length && e.every((v, i) => v === j[i]);
  console.log(`${t}: EN=${e.length} JA=${j.length} ids idénticos=${same}`);
}
