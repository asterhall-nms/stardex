using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;

namespace Stardex;

/// <summary>
/// La liaison avec Starwright et Startuner. Au démarrage, chaque outil note où il se trouve dans un petit fichier d'un dossier commun ;
/// les autres n'ont plus qu'à le lire. Les fichiers portent le rôle des outils, pas leur nom ni celui de leur programme, qui peuvent changer.
/// </summary>
static class Liaison
{
    const string Moi = "companion.txt";
    static readonly Dictionary<string, string> Noms = new() { ["save-editor"] = "Starwright", ["mod-settings"] = "Startuner" };
    static readonly Dictionary<string, DateTime> lances = [];

    /// <summary>Commun aux trois outils : ne pas le renommer. Hors de Windows, seulement pour les essais.</summary>
    static string? Dossier => OperatingSystem.IsWindows() ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "NMS Tools") : Environment.GetEnvironmentVariable("STARDEX_ESSAI_LIAISON");

    public static void Noter()
    {
        if (Dossier is not { Length: > 0 } d || Environment.ProcessPath is not { } moi) return;
        try { Directory.CreateDirectory(d); File.WriteAllText(Path.Combine(d, Moi), moi); } catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
    }

    /// <summary>Le programme d'un autre outil, s'il est toujours là où il l'a noté.</summary>
    static string? Trouver(string role)
    {
        try
        {
            if (Dossier is not { Length: > 0 } d || Path.Combine(d, role + ".txt") is var f && !File.Exists(f)) return null;
            string exe = File.ReadAllText(f, Encoding.UTF8).Trim();
            return Path.IsPathFullyQualified(exe) && exe.EndsWith(".exe", StringComparison.OrdinalIgnoreCase) && File.Exists(exe) ? exe : null;
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return null; }
    }

    /// <summary>Vrai si cet outil est sur ce PC.</summary>
    public static bool Present(string role) => Noms.ContainsKey(role) && Trouver(role) != null;

    /// <summary>Ramène l'outil devant s'il est ouvert, le lance sinon. Rend « devant », « lance » ou « absent ».</summary>
    public static string Ouvrir(string role)
    {
        if (!Noms.TryGetValue(role, out var nom)) throw new Refus("Outil inconnu.");
        if (Trouver(role) is not { } exe) return "absent";
        if (OperatingSystem.IsWindows() && Montrer(exe)) return "devant";
        if (DateTime.UtcNow - lances.GetValueOrDefault(role) < TimeSpan.FromSeconds(8)) return "lance"; // il est en train de s'ouvrir
        var p = new ProcessStartInfo(exe) { UseShellExecute = false, WorkingDirectory = Path.GetDirectoryName(exe)! };
        foreach (var k in p.Environment.Keys.Where(k => k.StartsWith("STARDEX_", StringComparison.OrdinalIgnoreCase)).ToList()) p.Environment.Remove(k); // nos variables de redémarrage ne le regardent pas
        try { Process.Start(p)?.Dispose(); } catch (System.ComponentModel.Win32Exception e) { throw new Refus("Windows n'a pas pu ouvrir " + nom + ". (" + e.Message + ")"); }
        lances[role] = DateTime.UtcNow; return "lance";
    }

    static bool Montrer(string exe)
    {
        bool trouve = false;
        foreach (var p in Process.GetProcessesByName(Path.GetFileNameWithoutExtension(exe)))
            using (p)
                try
                {
                    if (trouve || p.MainWindowHandle is var h && h == 0 || !string.Equals(p.MainModule?.FileName, exe, StringComparison.OrdinalIgnoreCase)) continue;
                    if (IsIconic(h)) ShowWindowAsync(h, 9);
                    SetForegroundWindow(h); trouve = true;
                }
                catch (Exception e) when (e is System.ComponentModel.Win32Exception or InvalidOperationException) { } // fermé entre-temps
        return trouve;
    }
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr h, int c);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
}
