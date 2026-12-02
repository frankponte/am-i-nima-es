# ESTADO DEL PROYECTO — Am I Nima ES-localization

## Build objetivo
- Steam appid **3224600**, buildid **27003538**, depot 3224601 manifest 6773587085361300936
- Unity **2022.3.4f1**, **Mono**, **x64**
- Path: `C:\Program Files (x86)\Steam\steamapps\common\Am I Nima`
- Locales oficiales: **en, ja** (Unity Localization + Addressables). Sin español.

## Herramientas (en `tools\`)
| Herramienta | Versión | SHA-256 |
|---|---|---|
| UABEA | v8 | 0623AB1DC099A6397C3A7E72782B91405E60B286C6825FB6FA21E553FF2EA580 |
| AssetRipper | 2.0.0 | 9A7EF0E7C5C3EA5B90B4E6D855E2D98D5F7EC8C3F9E26FCCBC194C6A7B01BAF7 |
| .NET SDK portable | 8.0.428 | instalado vía dot.net/v1/dotnet-install.ps1 |
| BepInEx win-x64 | 5.4.23.6 | 6C57A714A892EFB4E9E1FEF63D608A3391F30EC984031C465404E4EE381A0755 |
| XUnity.AutoTranslator-BepInEx | 5.6.3.1 | 6C3FF03AAFE9708F25C2115C0C04C255B6A9D88E716896AE7BACB590A8777609 |

## Extracción (`extracted\`) — OK
- `stringtable_en.json`: Ink 1953 + UI 78 + Keywords 382 = **2413 entradas**
- `stringtable_ja.json`: JA parcial (1868/74/381) — referencia de contexto
- `shared.json`: claves por colección | `locales.json`: en+ja
- ⚠️ IDs son Int64 → siempre como **strings** en JSON (precisión)
- Extractor propio: `tools\extractor` (AssetsTools.NET de UABEA)

## Traducción (`work\`)
- `worklist.json`: fuente combinada EN+JA+keys
- `batches/`: ui(78), keywords(382), ink_00..16 (17 lotes)
- `es/ui.jsonl`: ✅ 78/78
- `es/keywords.jsonl`: ⏸ pendiente (consentimiento spoilers leves)
- `es/ink_*.jsonl`: ⏸ pendiente (consentimiento spoilers historia)
- `glossary.md`: decisiones y glosario

## Inyección — Opción A ✅ PoC FUNCIONAL (2026-11-30)
- INSTALADO en game dir. Ruta activa de traducción: {raíz juego}TranslationesText- Config offline: Endpoint vacío, Language=es, FromLanguage=en
- VERIFICADO: menú principal + menú de pausa en español (ver out/menu_es_final.png)
- Fuente TMP cubre ñ/tildes/¿¡ ✅
- Pendiente: 'Resume' añadido manualmente (no está en tablas); verificar diálogo+puzzle de palabras in-game
- Rollback: ver MANIFEST_ROLLBACK.md
