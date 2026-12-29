using System.Text.RegularExpressions;

namespace Stardex;

/// <summary>Ce que Stardex lit dans le dossier du jeu installé, sans jamais y écrire.</summary>
static partial class Jeu
{
    /// <summary>Un mod installé : son dossier, le nom que son auteur lui donne, et s'il est activé.</summary>
    public sealed record Mod(string Dossier, string Nom, bool Actif);

    public static List<Mod> Mods(string? dossier)
    {
        try
        {
            if ((dossier ?? Trouver()) is not { } jeu || Path.Combine(jeu, "GAMEDATA", "MODS") is var mods && !Directory.Exists(mods)) return [];
            string f = Path.Combine(jeu, "Binaries", "SETTINGS", "GCMODSETTINGS.MXML"), etat = File.Exists(f) ? File.ReadAllText(f) : "";
            bool tous = !etat.Contains("name=\"DisableAllMods\" value=\"true\"", StringComparison.OrdinalIgnoreCase);
            var coupes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (Match m in Reglage().Matches(etat)) if (m.Groups[2].Value.Equals("false", StringComparison.OrdinalIgnoreCase)) coupes.Add(m.Groups[1].Value);
            return [.. Directory.GetDirectories(mods).Select(d => new Mod(Path.GetFileName(d), Nom(d), tous && !coupes.Contains(Path.GetFileName(d)))).OrderBy(m => m.Dossier, StringComparer.OrdinalIgnoreCase)];
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return []; }
    }
    // Le fichier d'explications que Startuner lit aussi : première ligne « @mod ».
    static string Nom(string d)
    {
        string f = Path.Combine(d, "nmsMCM_infos.txt");
        try { if (File.Exists(f) && new FileInfo(f).Length < 1 << 20) foreach (var l in File.ReadLines(f)) if (l.TrimStart() is var x && x.StartsWith("@mod ", StringComparison.OrdinalIgnoreCase)) return x[5..].Trim(); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
        return "";
    }

    /// <summary>La fiche d'un mod : son nmsMCM_wiki.txt, et les lignes de nmsMCM_infos.txt qui le nomment et le résument.</summary>
    public sealed record Fiche(Mod Mod, string Wiki, string Infos);
    public static List<Fiche> Fiches(string? dossier)
    {
        var l = new List<Fiche>(); if ((dossier ?? Trouver()) is not { } jeu) return l;
        foreach (var m in Mods(jeu))
        {
            string d = Path.Combine(jeu, "GAMEDATA", "MODS", m.Dossier);
            if (Lire(Path.Combine(d, "nmsMCM_wiki.txt"), 1 << 18) is { } wiki) l.Add(new(m, wiki, string.Join('\n', (Lire(Path.Combine(d, "nmsMCM_infos.txt"), 1 << 20) ?? "").Split('\n').Where(x => Resume().IsMatch(x)))));
        }
        return l;
    }
    static string? Lire(string f, int max)
    {
        try { return new FileInfo(f) is { Exists: true } i && i.Length <= max ? File.ReadAllText(f) : null; }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return null; }
    }
    /// <summary>Une image du dossier « wiki » d'un mod installé : webp ou png, 1 Mo au plus. Rien d'autre ne peut être demandé.</summary>
    public static byte[]? Image(string? dossier, string mod, string nom)
    {
        if (!NomImage().IsMatch(nom) || (dossier ?? Trouver()) is not { } jeu || !Mods(jeu).Any(m => m.Dossier == mod)) return null;
        try { var f = new FileInfo(Path.Combine(jeu, "GAMEDATA", "MODS", mod, "wiki", nom)); return f.Exists && f.Length <= 1 << 20 ? File.ReadAllBytes(f.FullName) : null; }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return null; }
    }

    /// <summary>Le dossier du jeu, dans l'une des bibliothèques Steam.</summary>
    static string? Trouver()
    {
        if (!OperatingSystem.IsWindows()) return null;
        var l = new List<string>();
        foreach (var s in new[] { Microsoft.Win32.Registry.GetValue(@"HKEY_CURRENT_USER\Software\Valve\Steam", "SteamPath", null) as string, @"C:\Program Files (x86)\Steam" })
        {
            if (string.IsNullOrEmpty(s)) continue;
            l.Add(s); string v = Path.Combine(s, "steamapps", "libraryfolders.vdf");
            if (File.Exists(v)) foreach (Match m in Bibliotheque().Matches(File.ReadAllText(v))) l.Add(m.Groups[1].Value.Replace(@"\\", @"\"));
        }
        return l.Select(x => Path.Combine(x, "steamapps", "common", "No Man's Sky")).FirstOrDefault(x => Directory.Exists(Path.Combine(x, "GAMEDATA")));
    }

    [GeneratedRegex("<Property name=\"Data\" value=\"GcModSettingsInfo\".*?<Property name=\"Name\" value=\"([^\"]*)\".*?<Property name=\"Enabled\" value=\"(\\w+)\"", RegexOptions.Singleline)] private static partial Regex Reglage();
    [GeneratedRegex(@"^\s*@(mod|about)(\.[a-z]{2})?\s", RegexOptions.IgnoreCase)] private static partial Regex Resume();
    [GeneratedRegex(@"^[A-Za-z0-9_-]{1,60}\.(webp|png)\z")] private static partial Regex NomImage();
    [GeneratedRegex("\"path\"\\s+\"([^\"]+)\"")] private static partial Regex Bibliotheque();
}
