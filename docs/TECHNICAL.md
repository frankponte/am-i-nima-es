# Notas técnicas — arquitectura de Am I Nima (build 27003538)

Verificado localmente (nov 2026), sin modificar el juego.

## Motor
- **Unity 2022.3.4f1**, backend **Mono**, **x64**
  (evidencia: `UnityPlayer.dll` + `_Data/Managed/Assembly-CSharp.dll` +
  `MonoBleedingEdge/EmbedRuntime/mono-2.0-bdwgc.dll`; PE header `0x8664`).
- Middleware: Wwise (audio), **Ink** (narrativa, `Ink-Libraries.dll`),
  TextMeshPro + **Febucci TextAnimator**, framework Naninovel (parcial).

## Las DOS capas de texto

### 1. Unity Localization (Addressables)
`StreamingAssets/aa/…/localization-string-tables-english(en)_assets_all.bundle`
- 3 tablas: `Ink` (1.953 entradas), `UI` (78), `Keywords` (382).
- Locales incluidos: **en, ja**. Sin español.
- Tabla japonesa incompleta (fallback a EN para entradas ausentes).
- Los `m_Id` son **Int64** — cuidado con la precisión en JSON (usar strings).

### 2. Historia Ink compilada
`sharedassets2.assets` → TextAsset `AmINimaAlvin` (~2 MB, `inkVersion 21`).
- Contiene **toda** la narrativa inline (exámenes, días, finales): ~15K cadenas
  `^texto`, de las que ~10,8K son texto real (el resto: comandos Wwise
  `Play_*`, directivas `WordBankLoad`, etiquetas DEBUG, listas de keywords).
- Las líneas llevan tags `id:<clave>` que mapean a la tabla de localización;
  en EN el juego muestra el texto inline del JSON.
- Prefijos de hablante inline: `MOM:`, `YOU:`, `???:`, `PEARL:`…
  (los nombres también existen como keywords localizables).
- Tags de Febucci inline: `<speed=…>`, `<wiggle>`, `<bounce>`, `<shake>`,
  `<blink>` y el tag custom `{voice a=…}`.

## Decisiones de diseño de la traducción

- **Inyección en runtime** (BepInEx + XUnity diccionario offline): cero archivos
  del juego modificados; rollback = borrar archivos añadidos (ver
  `MANIFEST_ROLLBACK.md`).
- **Ruta activa del diccionario**: `<raíz del juego>/Translation/es/Text/`
  (la ruta relativa `[Files] Directory` de XUnity resuelve contra la raíz del
  juego, NO contra `BepInEx/`).
- **Triangulación EN+JA→ES**: la traducción oficial japonesa desambigüa
  homónimos ingleses (p. ej. *Light* 光=luz, no "ligero"; *Present* プレゼント=regalo).
- **Nombres propios sin traducir** (la JA los translitera): Nima, Tomato Boy, etc.
- **Keywords**: en tabla separada → la lógica de puzzles usa IDs, no texto
  mostrado (verificado por estructura; test in-game documentado en STATUS).
- Extracción con IDs como **strings** (Int64 no cabe en float64 de JS).
