// Análisis estructural de la tabla de localización — SIN imprimir contenido de historia.
// Solo: nombres de tipo, estructura de campos, conteos, y claves con pinta de UI.
const fs = require('fs');
const data = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));

for (const mb of data) {
  console.log(`--- MonoBehaviour pathId=${mb.pathId} type=${mb.type}`);
  if (mb.error) { console.log('   ERROR: ' + mb.error); continue; }
  const f = mb.fields;
  console.log('   campos: ' + Object.keys(f).join(', '));

  // StringTable: m_TableData (lista de {m_Id, m_Localized, ...}); SharedTableData: m_Entries
  for (const [k, v] of Object.entries(f)) {
    if (Array.isArray(v)) console.log(`   ${k}: array[${v.length}]`);
    else if (v && typeof v === 'object') console.log(`   ${k}: {${Object.keys(v).join(',')}}`);
    else console.log(`   ${k}: ${JSON.stringify(v)?.slice(0, 80)}`);
  }
}
