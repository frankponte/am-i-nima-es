// Conteo de entradas y volumen por tabla — sin imprimir contenido.
const fs = require('fs');
const data = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));

let totalEntries = 0, totalChars = 0;
for (const mb of data) {
  const entries = mb.fields.m_TableData?.Array;
  if (!entries) { console.log(`${mb.fields.m_Name}: sin m_TableData reconocible`); continue; }
  let chars = 0;
  const sample = entries[0];
  for (const e of entries) {
    const s = e.m_Localized ?? e.m_LocalizedString ?? '';
    if (typeof s === 'string') chars += s.length;
  }
  totalEntries += entries.length;
  totalChars += chars;
  console.log(`${mb.fields.m_Name}: ${entries.length} entradas, ${chars} caracteres`);
  console.log(`   estructura de entrada: ${JSON.stringify(Object.keys(sample))}`);
}
console.log(`TOTAL: ${totalEntries} entradas, ${totalChars} caracteres (~${Math.round(totalChars/6.5)} palabras aprox.)`);
