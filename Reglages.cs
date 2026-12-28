namespace Stardex;

/// <summary>Une demande refusée, avec la phrase à montrer au joueur. {0} marque la place d'une valeur : la page traduit la phrase, puis les y met.</summary>
sealed class Refus(string modele, params string[] valeurs) : Exception(modele)
{
    public string[] Valeurs => valeurs;
}

/// <summary>Le dossier de Stardex : préférences, place de la fenêtre, demandes des autres outils. Rien n'est écrit dans la partie ni dans les mods.</summary>
static class Reglages
{
    public static string Dossier { get; } = Environment.GetEnvironmentVariable("STARDEX_ESSAI_DOSSIER") is { Length: > 0 } e ? e : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Stardex");
    static string Demande => Path.Combine(Dossier, "demande.txt");
    static FileStream? seul;

    public static string Lire(string nom) { try { return File.ReadAllText(Path.Combine(Dossier, nom + ".txt")).Trim(); } catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return ""; } }
    public static void Ecrire(string nom, string valeur) { Directory.CreateDirectory(Dossier); File.WriteAllText(Path.Combine(Dossier, nom + ".txt"), valeur); }

    /// <summary>Vrai pour le premier Stardex ouvert. Les suivants lui passent leur page, puis s'arrêtent.</summary>
    public static bool Premier()
    {
        try { Directory.CreateDirectory(Dossier); seul = new FileStream(Path.Combine(Dossier, "ouvert"), FileMode.OpenOrCreate, FileAccess.ReadWrite, FileShare.None); try { File.Delete(Demande); } catch (IOException) { } return true; }
        catch (UnauthorizedAccessException) { return true; } // dossier protégé : tant pis pour la liaison, l'outil doit s'ouvrir
        catch (IOException) { return false; }
    }
    public static void Demander(string page)
    {
        string f = Demande + "." + Environment.ProcessId; File.WriteAllText(f, page); File.Move(f, Demande, true);
    }
    /// <summary>La page demandée par un autre outil, une seule fois. Vide : ramener seulement la fenêtre. Nul : rien.</summary>
    public static string? Prendre()
    {
        try { if (!File.Exists(Demande)) return null; string p = File.ReadAllText(Demande).Trim(); File.Delete(Demande); return Page(p); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return null; }
    }
    /// <summary>Une adresse de page de Stardex, ou rien si elle ne ressemble pas à une.</summary>
    public static string Page(string? p) => p != null && System.Text.RegularExpressions.Regex.IsMatch(p, "^[a-z0-9-]{1,40}(/[a-z0-9-]{1,40})?$") ? p : "";
}
