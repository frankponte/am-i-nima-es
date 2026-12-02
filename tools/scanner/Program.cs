using Mono.Cecil;
using Mono.Cecil.Cil;

// Escaneo de Assembly-CSharp: tipos y métodos relacionados con texto/diálogo, y qué métodos TMP llaman.
var asmPath = args[0];
var asm = AssemblyDefinition.ReadAssembly(asmPath);

var interesting = new[] { "printer", "dialog", "typewriter", "textanimator", "textplayer", "ink", "speech", "subtitle", "message" };

Console.WriteLine("=== Tipos candidatos ===");
foreach (var mod in asm.Modules)
foreach (var t in mod.Types)
{
    var n = (t.Namespace + "." + t.Name).ToLower();
    if (interesting.Any(k => n.Contains(k)))
        Console.WriteLine($"{t.FullName}  (métodos: {t.Methods.Count})");
}

Console.WriteLine("=== Llamadas a TMP SetText / set_text / SetCharArray por tipo ===");
foreach (var mod in asm.Modules)
foreach (var t in mod.Types)
foreach (var m in t.Methods)
{
    if (!m.HasBody) continue;
    var callsTMP = new HashSet<string>();
    foreach (var ins in m.Body.Instructions)
    {
        if (ins.OpCode == OpCodes.Call || ins.OpCode == OpCodes.Callvirt)
        {
            var mr = ins.Operand as MethodReference;
            if (mr == null) continue;
            var decl = mr.DeclaringType.FullName;
            if (decl.StartsWith("TMPro.") && (mr.Name.Contains("SetText") || mr.Name.Contains("set_text") || mr.Name.Contains("SetCharArray")))
                callsTMP.Add(mr.Name);
        }
    }
    if (callsTMP.Count > 0)
        Console.WriteLine($"{t.FullName} -> {string.Join(",", callsTMP)}");
}
