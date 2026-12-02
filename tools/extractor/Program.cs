using AssetsTools.NET;
using AssetsTools.NET.Extra;
using System.Text.Json;
using System.Text.Json.Nodes;

// Extractor multi-entrada: MonoBehaviours -> JSON  |  TextAssets -> archivos .txt
// Uso: extractor <path> <managedDir> <classdata.tpk> <outJson|outDir> [--textassets]
var bundlePath = args[0];
var managedDir = args[1];
var classTpk   = args[2];
var outJson    = args[3];
var textAssetMode = args.Length > 4 && args[4] == "--textassets";

var am = new AssetsManager();
am.LoadClassPackage(classTpk);
var cdb = am.LoadClassDatabaseFromPackage("2022.3.4f1");
Console.WriteLine($"ClassDatabase cargada: {(cdb != null)}");
var gen = new MonoCecilTempGenerator(managedDir);
am.MonoTempGenerator = gen;
am.UseMonoTemplateFieldCache = true;

// Recolecta TODOS los assets files del contenedor (un bundle puede traer varios)
var bun = am.LoadBundleFile(bundlePath, true);
var insts = new List<(string name, AssetsFileInstance inst)>();
if (bun != null && bun.file != null)
{
    foreach (var dir in bun.file.BlockAndDirInfo.DirectoryInfos)
        insts.Add((dir.Name, am.LoadAssetsFileFromBundle(bun, dir.Name, false)));
}
else
{
    insts.Add((System.IO.Path.GetFileName(bundlePath), am.LoadAssetsFile(bundlePath, false)));
}
Console.WriteLine($"Entradas en el contenedor: {insts.Count}");

if (textAssetMode)
{
    int total = 0;
    foreach (var (entryName, inst) in insts)
    {
        if (inst?.file == null) { Console.WriteLine($"  [{entryName}] (saltada: sin assets file)"); continue; }
        var tas = inst.file.GetAssetsOfType(AssetClassID.TextAsset);
        if (tas.Count == 0) continue;
        Console.WriteLine($"  [{entryName}] TextAssets: {tas.Count}");
        var dir = System.IO.Path.Combine(outJson, entryName.Replace('/', '_'));
        Directory.CreateDirectory(dir);
        foreach (var info in tas)
        {
            try
            {
                var bf = am.GetBaseField(inst, info, AssetReadFlags.None);
                var name = bf["m_Name"].Value.AsString;
                byte[] bytes = bf["m_Script"].Value?.AsByteArray;
                if (bytes == null || bytes.Length == 0)
                {
                    // Datos streameados en .resource externo
                    var sd = bf["m_StreamData"];
                    if (sd == null || sd.Children.Count == 0) { Console.WriteLine($"    {name}: VACÍO"); continue; }
                    ulong offset = Convert.ToUInt64(sd["offset"].ToString());
                    long size = Convert.ToInt64(sd["size"].ToString());
                    var resPath = sd["path"].Value.AsString;
                    var fullRes = System.IO.Path.Combine(System.IO.Path.GetDirectoryName(bundlePath), resPath);
                    using var fs = new FileStream(fullRes, FileMode.Open, FileAccess.Read, FileShare.Read);
                    fs.Seek((long)offset, SeekOrigin.Begin);
                    bytes = new byte[size];
                    int read = 0; while (read < size) read += fs.Read(bytes, read, (int)size - read);
                    Console.WriteLine($"    (stream: {resPath}+{offset}, {size}B)");
                }
                var safe = string.Concat((name ?? "unnamed").Split(System.IO.Path.GetInvalidFileNameChars()));
                File.WriteAllBytes(System.IO.Path.Combine(dir, safe + ".txt"), bytes);
                Console.WriteLine($"    {safe} ({bytes.Length} bytes)");
                total++;
            }
            catch (Exception ex) { Console.WriteLine($"    ERROR pathId={info.PathId}: {ex}"); }
        }
    }
    Console.WriteLine($"Total TextAssets extraídos: {total}");
    return;
}

// Modo MonoBehaviour (por defecto)
var results = new List<JsonObject>();
var errors = 0;
foreach (var (entryName, inst) in insts)
{
    if (inst?.file == null) continue;
    var file = inst.file;
    Console.WriteLine($"[{entryName}] tipos: " + string.Join(", ", file.AssetInfos.GroupBy(i => ((AssetClassID)i.TypeId).ToString()).Select(g => $"{g.Key}:{g.Count()}")));
    foreach (var info in file.GetAssetsOfType(AssetClassID.MonoBehaviour))
    {
        try
        {
            var bf = am.GetBaseField(inst, info, AssetReadFlags.None);
            var fields = ToJson(bf);
            var node = new JsonObject { ["pathId"] = info.PathId.ToString(), ["type"] = bf.TemplateField.Name, ["fields"] = fields };
            results.Add(node);
        }
        catch (Exception ex)
        {
            errors++;
            results.Add(new JsonObject { ["pathId"] = info.PathId.ToString(), ["error"] = ex.GetType().Name + ": " + ex.Message });
        }
    }
}

File.WriteAllText(outJson, JsonSerializer.Serialize(results, new JsonSerializerOptions { WriteIndented = false, Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping }));
Console.WriteLine($"OK: {results.Count - errors} MonoBehaviours exportados, {errors} errores -> {outJson}");

string SafeFields(AssetsFileInstance inst, AssetFileInfo info)
{
    try
    {
        var bf = am.GetBaseField(inst, info, AssetReadFlags.None);
        return string.Join(",", bf.Children.Select(c => c.TemplateField.Name + ":" + (c.Value == null ? "null" : c.Value.ValueType.ToString())));
    }
    catch (Exception e) { return "<" + e.Message + ">"; }
}

static JsonNode ToJson(AssetTypeValueField f)
{
    if (f.TemplateField.IsArray)
    {
        var arr = new JsonArray();
        for (int i = 1; i < f.Children.Count; i++) // child[0] = size
            arr.Add(ToJson(f.Children[i]));
        return arr;
    }

    var vt = f.Value?.ValueType ?? AssetValueType.None;
    if (f.Children.Count > 0 && (vt == AssetValueType.None || vt == AssetValueType.ManagedReferencesRegistry))
    {
        var obj = new JsonObject();
        foreach (var c in f.Children)
            obj[c.TemplateField.Name] = ToJson(c);
        return obj;
    }

    return vt switch
    {
        AssetValueType.Bool   => JsonValue.Create(f.Value.AsBool),
        AssetValueType.Int8   => JsonValue.Create(f.Value.AsSByte),
        AssetValueType.UInt8  => JsonValue.Create(f.Value.AsByte),
        AssetValueType.Int16  => JsonValue.Create(f.Value.AsShort),
        AssetValueType.UInt16 => JsonValue.Create(f.Value.AsUShort),
        AssetValueType.Int32  => JsonValue.Create(f.Value.AsInt),
        AssetValueType.UInt32 => JsonValue.Create(f.Value.AsUInt),
        AssetValueType.Int64  => JsonValue.Create(f.Value.AsLong.ToString()),
        AssetValueType.UInt64 => JsonValue.Create(f.Value.AsULong.ToString()),
        AssetValueType.Float  => JsonValue.Create(f.Value.AsFloat),
        AssetValueType.Double => JsonValue.Create(f.Value.AsDouble),
        AssetValueType.String => JsonValue.Create(f.Value.AsString),
        AssetValueType.ByteArray => JsonValue.Create(Convert.ToBase64String(f.Value.AsByteArray)),
        _ => JsonValue.Create((string)null)
    };
}
