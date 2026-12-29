using System.Collections.Concurrent;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.Channels;
using Stardex;

MiseAJour.Reprendre();
string? Option(string n) { int i = Array.IndexOf(args, n); return i >= 0 && i + 1 < args.Length ? args[i + 1] : null; }

// « --page wiki/blocs-logiques » : Starwright et Startuner peuvent ouvrir Stardex sur une page précise. S'il est déjà ouvert, il la reçoit et passe devant.
string page = Reglages.Page(Option("--page"));
if (!Reglages.Premier())
{
    if (OperatingSystem.IsWindows()) AllowSetForegroundWindow(-1);
    try { Reglages.Demander(page); } catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
    return;
}
Liaison.Noter();
string cle = Option("--cle") ?? (Environment.GetEnvironmentVariable("STARDEX_CLE") is { Length: >= 20 } k0 ? k0 : null) ?? Convert.ToHexString(RandomNumberGenerator.GetBytes(24));
string? dossierJeu = Option("--jeu"); var verrou = new object();

// --- Petit serveur, joignable depuis ce PC seulement ---------------------------
var b = WebApplication.CreateSlimBuilder(new WebApplicationOptions { Args = [] });
b.Logging.ClearProviders();
b.WebHost.ConfigureKestrel(k => { k.Listen(System.Net.IPAddress.Loopback, int.Parse(Option("--port") ?? "0")); k.Limits.MaxRequestBodySize = 1 << 16; });
var app = b.Build();
DateTime vu = DateTime.UtcNow; bool propre = false; // propre : Stardex a sa propre fenêtre
var pages = new ConcurrentDictionary<int, Channel<string>>(); int numero = 0;

app.Use(async (x, suite) =>
{
    // Une page web ouverte ailleurs ne doit pas pouvoir parler à Stardex : adresse exacte, et clé secrète pour toute donnée.
    var h = x.Request.Host; vu = DateTime.UtcNow;
    if (h.Host != "127.0.0.1" || h.Port != x.Connection.LocalPort) { x.Response.StatusCode = 403; return; }
    if (x.Request.Path.StartsWithSegments("/api") && !CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes((string?)x.Request.Headers["X-Cle"] ?? ""), Encoding.UTF8.GetBytes(cle))) { x.Response.StatusCode = 403; return; }
    x.Response.Headers.ContentSecurityPolicy = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
    x.Response.Headers.XContentTypeOptions = "nosniff"; x.Response.Headers["Referrer-Policy"] = "no-referrer"; x.Response.Headers.CacheControl = "no-store";
    try { await suite(); }
    catch (Exception e) when (!x.Response.HasStarted)
    {
        x.Response.StatusCode = 409; x.Response.ContentType = "application/json; charset=utf-8";
        var r = e as Refus ?? new Refus("Demande incomprise. ({0})", e.Message);
        await x.Response.WriteAsync("{\"erreur\":" + Texte(r.Message) + ",\"valeurs\":[" + string.Join(",", r.Valeurs.Select(Texte)) + "]}");
    }
});
static string Texte(string s) => "\"" + JsonEncodedText.Encode(s) + "\"";
static string Oui(bool v) => v ? "true" : "false";
static IResult Json(string s) => Results.Text(s, "application/json", Encoding.UTF8);
static async Task<string> Lu(HttpRequest r, string champ) { using var q = await JsonDocument.ParseAsync(r.Body); return q.RootElement.GetProperty(champ).GetString() ?? ""; }

app.MapGet("/api/ici", () => Json($"{{\"actuelle\":\"{MiseAJour.Version}\"}}"));
app.MapGet("/api/etat", () => Json($"{{\"version\":\"{MiseAJour.Version}\",\"theme\":{Texte(Reglages.Lire("theme"))},\"langue\":{Texte(Reglages.Lire("langue"))},\"bandeau\":{Texte(Reglages.Lire("bandeau"))},\"derniere\":{Texte(Reglages.Page(Reglages.Lire("derniere")))},\"outils\":{{\"save-editor\":{Oui(Liaison.Present("save-editor"))},\"mod-settings\":{Oui(Liaison.Present("mod-settings"))}}},\"profil\":{(Liaison.Profil() is { } pr ? $"{{\"pseudo\":{Texte(pr.Pseudo)},\"version\":{pr.Version}}}" : "null")},\"mods\":["
    + string.Join(",", Jeu.Mods(dossierJeu).Select(m => $"{{\"dossier\":{Texte(m.Dossier)},\"nom\":{Texte(m.Nom)},\"actif\":{Oui(m.Actif)}}}")) + "]}"));
// Les fiches que nos mods apportent à Stardex, et leurs images.
app.MapGet("/api/fiches", () => Json("[" + string.Join(",", Jeu.Fiches(dossierJeu).Select(f => $"{{\"dossier\":{Texte(f.Mod.Dossier)},\"actif\":{Oui(f.Mod.Actif)},\"wiki\":{Texte(f.Wiki)},\"infos\":{Texte(f.Infos)}}}")) + "]"));
app.MapGet("/api/fiche-image", (string dossier, string nom) => Jeu.Image(dossierJeu, dossier, nom) is { } i ? Results.Bytes(i, nom.EndsWith(".png") ? "image/png" : "image/webp") : Results.NoContent());
app.MapPost("/api/theme", async (HttpRequest r) =>
{
    string t = await Lu(r, "theme"); if (t is not ("auto" or "clair" or "sombre")) throw new Refus("Thème inconnu.");
    lock (verrou) Reglages.Ecrire("theme", t); return Json("{}");
});
app.MapPost("/api/bandeau", async (HttpRequest r) => { string b = await Lu(r, "bandeau") == "mince" ? "mince" : ""; lock (verrou) Reglages.Ecrire("bandeau", b); return Json("{}"); });
app.MapPost("/api/langue", async (HttpRequest r) =>
{
    string l = await Lu(r, "langue"); if (l != "auto" && !(l.Length == 2 && l.All(char.IsAsciiLetterLower))) throw new Refus("Langue inconnue.");
    lock (verrou) Reglages.Ecrire("langue", l); return Json("{}");
});
app.MapPost("/api/derniere", async (HttpRequest r) => { string p = Reglages.Page(await Lu(r, "page")); lock (verrou) Reglages.Ecrire("derniere", p); return Json("{}"); });
app.MapPost("/api/outil", async (HttpRequest r) => { string o = await Lu(r, "outil"); lock (verrou) return Json("{\"etat\":\"" + Liaison.Ouvrir(o) + "\"}"); });
app.MapGet("/api/avatar", () => Liaison.Avatar() is { } i ? Results.Bytes(i, "image/png") : Results.NoContent());
app.MapPost("/api/profil", () => { lock (verrou) return Json("{\"etat\":\"" + Liaison.Ouvrir("launcher", "profil") + "\"}"); });
app.MapGet("/api/version", async () =>
{
    var m = await MiseAJour.Chercher();
    return Json($"{{\"actuelle\":\"{MiseAJour.Version}\",\"derniere\":\"{m.Version}\",\"nouvelle\":{Oui(m.Nouvelle)},\"notes\":{Texte(m.Notes)}}}");
});
app.MapPost("/api/version", async (HttpContext x) =>
{
    await MiseAJour.Installer(); MiseAJour.Relancer(x.Connection.LocalPort, cle, args, propre);
    _ = Task.Run(async () => { await Task.Delay(700); Environment.Exit(0); }); return Json("{}");
});

// La page garde cette connexion ouverte : elle y reçoit les pages demandées par les autres outils, et Stardex s'arrête quand elle se ferme.
app.MapGet("/api/presence", async (HttpContext x) =>
{
    int n = Interlocked.Increment(ref numero); var c = Channel.CreateUnbounded<string>(); pages[n] = c;
    try
    {
        await x.Response.WriteAsync("\n"); await x.Response.Body.FlushAsync();
        await foreach (var p in c.Reader.ReadAllAsync(x.RequestAborted)) { await x.Response.WriteAsync(p + "\n"); await x.Response.Body.FlushAsync(); }
    }
    catch (OperationCanceledException) { }
    finally { pages.TryRemove(n, out _); vu = DateTime.UtcNow; }
});
_ = Task.Run(async () =>
{
    while (true)
    {
        await Task.Delay(300); if (Reglages.Prendre() is not { } p) continue;
        if (p != "") foreach (var c in pages.Values) c.Writer.TryWrite(p);
#if FENETRE
        if (OperatingSystem.IsWindows()) Fenetre.Devant();
#endif
    }
});

app.MapGet("/{**p}", (string? p) =>
{
    p = string.IsNullOrEmpty(p) ? "index.html" : p; Stream? s = typeof(Jeu).Assembly.GetManifestResourceStream("ui/" + p);
    return s == null ? Results.NotFound() : Results.Stream(s, Path.GetExtension(p) switch { ".html" => "text/html; charset=utf-8", ".js" => "text/javascript; charset=utf-8", ".css" => "text/css; charset=utf-8", ".json" => "application/json; charset=utf-8", ".webp" => "image/webp", ".svg" => "image/svg+xml", ".txt" => "text/plain; charset=utf-8", ".ico" => "image/x-icon", ".woff2" => "font/woff2", _ => "application/octet-stream" });
});

app.Start();
string adresse = app.Urls.First() + "/#" + cle + (page == "" ? "" : "," + page);
bool FenetrePropre()
{
#if FENETRE
    if (!args.Contains("--edge")) propre = Fenetre.Ouvrir(adresse, app.Lifetime.StopApplication);
#endif
    return propre;
}
if (args.Contains("--sans-fenetre")) Console.WriteLine(adresse); else if (!FenetrePropre()) FenetreEdge(adresse);
if (!propre && !args.Contains("--rester")) _ = Task.Run(async () => { while (true) { await Task.Delay(2000); if (pages.IsEmpty && DateTime.UtcNow - vu > TimeSpan.FromSeconds(20)) app.Lifetime.StopApplication(); } });
app.WaitForShutdown();

[DllImport("user32.dll")] static extern bool AllowSetForegroundWindow(int processus);
// Sans WebView2, on passe par Edge : il est présent sur tout Windows récent et sait ouvrir une page dans une fenêtre simple, sans barre d'adresse.
static void FenetreEdge(string url)
{
    foreach (var d in new[] { Environment.SpecialFolder.ProgramFilesX86, Environment.SpecialFolder.ProgramFiles })
    {
        string e = Path.Combine(Environment.GetFolderPath(d), "Microsoft", "Edge", "Application", "msedge.exe");
        if (File.Exists(e)) { Process.Start(new ProcessStartInfo(e) { ArgumentList = { "--app=" + url, "--window-size=1440,960" }, UseShellExecute = false }); return; }
    }
    Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
}
