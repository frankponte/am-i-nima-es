# Am I Nima — Herramientas de localización al español

Herramientas open source (MIT) para extraer, traducir e inyectar texto en la versión de
Steam de **Am I Nima** (Unity 2022.3.4f1, Mono, x64). Creadas para una traducción
española completa asistida por LLM.

> ⚖️ **Este repo solo contiene código y documentación.** Ningún texto, asset ni dato
> del juego se incluye ni debe subirse (ver `data/README.md`). El juego es © HO! Games.

## Qué hace

1. **Extrae** las tablas de Unity Localization (Addressables) y el archivo de historia
   Ink compilado (`inkVersion 21`) directamente de los bundles del juego — sin
   modificarlos, todo en modo lectura.
2. **Construye listas de trabajo** bilingües (EN + JA de referencia) para traducción
   contextual con LLM (triangulación EN→JA→ES para desambiguar homónimos).
3. **Empaqueta** el resultado como diccionario offline para
   [XUnity.AutoTranslator](https://github.com/bbepis/XUnity.AutoTranslator)
   (sobre [BepInEx 5](https://github.com/BepInEx/BepInEx), x64) — sin servicios externos.

## Estructura

```
tools/
├── extractor/     # C# + AssetsTools.NET: dump de MonoBehaviours y TextAssets de bundles UnityFS
├── scanner/       # C# + Mono.Cecil: análisis estático del pipeline de texto del juego
├── scripts/       # Node.js: worklist, lotes, split seguro/sensible, empaquetado XUnity
└── capture.ps1    # captura de ventana del juego (verificación visual headless)
docs/
├── STATUS.md          # estado del proyecto y hallazgos técnicos
├── TECHNICAL.md       # arquitectura del juego y decisiones de diseño
└── MANIFEST_ROLLBACK.md  # qué se instala en el juego y cómo revertirlo
```

## Dependencias (no incluidas — descargar de repos oficiales)

| Herramienta | Versión verificada | SHA-256 del zip |
|---|---|---|
| [UABEA](https://github.com/nesrak1/UABEA) | v8 | `0623AB1D…2EA580` |
| [BepInEx](https://github.com/BepInEx/BepInEx) win-x64 | 5.4.23.6 | `6C57A714…1A0755` |
| [XUnity.AutoTranslator](https://github.com/bbepis/XUnity.AutoTranslator) BepInEx | 5.6.3.1 | `6C3FF03A…777609` |
| [.NET SDK](https://dot.net/) | 8.0.428 | via `dotnet-install.ps1` oficial |

Copia `AssetsTools.NET.dll`, `AssetsTools.NET.MonoCecil.dll` y `Mono.Cecil.dll` de
UABEA a `tools/_libs/` para compilar los proyectos C#.

## Uso rápido

```bash
# 1. Extraer tablas de localización (solo lectura)
dotnet tools/extractor/extractor.dll "<game>_Data/StreamingAssets/aa/.../localization-string-tables-english(en)_assets_all.bundle" "<game>_Data/Managed" tools/_libs/classdata.tpk data/extracted/stringtable_en.json

# 2. Construir lista de trabajo y lotes
node tools/scripts/build_worklist.js && node tools/scripts/make_batches.js

# 3. (traducción con LLM — el contenido queda en data/work, privado)

# 4. Empaquetar diccionario para XUnity
node tools/scripts/package.js
```

## Aviso legal

Proyecto de fans sin afiliación con HO! Games. No distribuyas traducciones
completas del guion sin permiso del desarrollador. Uso bajo tu propia
responsabilidad; haz backup y consulta `docs/MANIFEST_ROLLBACK.md`.
