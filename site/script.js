/* ==========================================================================
   NBA Analytics — Scrollytelling
   Vanilla JS : i18n (FR/EN/DE), IntersectionObserver, SVG/CSS animations
   ========================================================================== */
(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SVGNS = "http://www.w3.org/2000/svg";
  const mk = (tag, attrs, parent) => {
    const el = document.createElementNS(SVGNS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  };
  // Générateur pseudo-aléatoire déterministe (rendu identique à chaque visite)
  const rng = (seed) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* ------------------------------------------------------------------------
     Dictionnaire i18n : clé -> [FR, EN, DE]
     ------------------------------------------------------------------------ */
  const LANGS = ["fr", "en", "de"];
  const LOCALE = { fr: "fr-FR", en: "en-US", de: "de-DE" };

  const D = {
    "meta.title": [
      "NBA Analytics : les tirs à 3 points font-ils gagner des matchs ?",
      "NBA Analytics: do three-pointers actually win games?",
      "NBA Analytics – Gewinnen Dreier wirklich Spiele?"
    ],
    "meta.desc": [
      "Enquête data : les tirs à 3 points, les pertes de balle et l'Offensive Rating décident-ils des matchs NBA ? Portfolio Data & BI (PostgreSQL, Power BI, DAX).",
      "A data investigation: do three-pointers, turnovers and Offensive Rating decide NBA games? Data & BI portfolio (PostgreSQL, Power BI, DAX).",
      "Datenanalyse: Entscheiden Dreier, Ballverluste und Offensive Rating NBA-Spiele? Data- & BI-Portfolio (PostgreSQL, Power BI, DAX)."
    ],
    "nav.story": ["L'enquête", "The story", "Die Story"],
    "nav.sim": ["Simulateur", "Simulator", "Simulator"],
    "nav.report": ["Power BI", "Power BI", "Power BI"],
    "nav.arch": ["Architecture", "Architecture", "Architektur"],
    "nav.menu": ["Basculer le menu", "Toggle menu", "Menü umschalten"],
    "nav.lang": ["Langue", "Language", "Sprache"],
    "intro.tag": [
      "Les tirs à 3 points font-ils gagner des matchs\u00a0?",
      "Do three-pointers actually win games?",
      "Gewinnen Dreier wirklich Spiele?"
    ],
    "intro.skip": ["Passer l'intro", "Skip intro", "Intro überspringen"],

    "hero.pill": ["Projet portfolio", "Portfolio project", "Portfolio-Projekt"],
    "hero.title": [
      "Les tirs à 3 points font-ils <span class=\"grad\">gagner</span> des matchs\u00a0?",
      "Do three-pointers actually <span class=\"grad\">win</span> games?",
      "Gewinnen Dreier wirklich <span class=\"grad\">NBA-Spiele</span>?"
    ],
    "hero.lead": [
      "Une enquête data sur plusieurs saisons NBA : qu'est-ce qui décide vraiment d'un match — le volume à 3 points, la gestion du ballon ou l'Offensive Rating\u00a0?",
      "A data investigation across several NBA seasons: what really decides a game — three-point volume, ball control or Offensive Rating?",
      "Eine datengetriebene Untersuchung über mehrere NBA-Saisons: Welche Kennzahlen entscheiden wirklich über Sieg oder Niederlage – Dreier-Volumen, Ballkontrolle oder Offensive Rating?"
    ],
    "hero.cta.pdf": ["Ouvrir le rapport PDF", "Open the PDF report", "PDF-Bericht öffnen"],
    "hero.cta.pbix": ["Télécharger le .pbix", "Download the .pbix", "Power BI (.pbix) laden"],
    "hero.scroll": ["Défiler pour explorer", "Scroll to explore", "Scrollen zum Entdecken"],
    "m.pages": ["Pages de rapport Power BI", "Power BI report pages", "Power-BI-Berichtsseiten"],
    "m.teams": ["Franchises NBA analysées", "NBA franchises analysed", "Analysierte NBA-Franchises"],
    "m.logic": ["% de logique SQL & DAX descriptive", "% descriptive SQL & DAX logic", "% deskriptive SQL- & DAX-Logik"],

    "story.eyebrow": ["01 / L'enquête", "01 / The story", "01 / Die Story"],
    "story.title": ["Pourquoi les points bruts trompent", "Why raw points are misleading", "Warum rohe Punkte täuschen"],
    "story.p": [
      "Dans la NBA moderne, les équipes tirent plus de paniers à 3 points que jamais. Mais un tempo élevé gonfle artificiellement les points par match. Cette analyse isole les vrais moteurs d'efficacité, à partir de la vue v_team_season dans PostgreSQL.",
      "In the modern NBA, teams shoot more threes than ever. But a fast tempo artificially inflates points per game. This analysis isolates the real efficiency drivers, built on the v_team_season view in PostgreSQL.",
      "In der modernen NBA werfen Teams mehr Dreier als je zuvor. Doch ein hohes Spieltempo bläht die Punkte pro Spiel künstlich auf. Diese Analyse isoliert die echten Effizienz-Treiber auf Basis der View v_team_season in PostgreSQL."
    ],
    "ch.k": ["Chapitre", "Chapter", "Kapitel"],

    "ch1.title": ["Le mythe des points bruts", "The myth of raw points", "Der Mythos der rohen Punkte"],
    "ch1.text": [
      "« Qui marque le plus domine la ligue. » Pas si simple : un rythme (Pace) élevé offre plus de possessions aux deux équipes, sans faire monter automatiquement le taux de victoire. Le tempo seul ne sépare pas les gagnants des perdants.",
      "“Whoever scores the most dominates the league.” Not so fast: a high pace gives both teams more possessions without automatically raising the win rate. Tempo alone doesn't separate winners from losers.",
      "„Wer die meisten Punkte wirft, dominiert die Liga.“ So einfach ist es nicht: Hohes Tempo (Pace) bringt beiden Teams mehr Ballbesitze, ohne die Siegquote automatisch zu erhöhen. Tempo allein trennt Sieger nicht von Verlierern."
    ],
    "ch1.stat": [
      "possessions : l'unité de comparaison équitable",
      "possessions: the fair unit of comparison",
      "Ballbesitze: die faire Vergleichseinheit"
    ],
    "ch2.title": ["Volume et efficacité à 3 points", "Volume and efficiency from three", "Volumen und Effizienz von der Dreierlinie"],
    "ch2.text": [
      "Un tir à 3 points vaut 1,5 fois un tir à 2 points. À 36 % de réussite, il rapporte 1,08 point par tir ; un tir à 2 points à 50 % n'en rapporte que 1,00. Les équipes qui combinent adresse et volume creusent l'écart à chaque possession.",
      "A three is worth 1.5 times a two. At 36% accuracy it yields 1.08 points per shot, while a two at 50% yields only 1.00. Teams that combine accuracy and volume widen the gap on every possession.",
      "Ein Dreier zählt das 1,5-Fache eines Zweiers. Bei 36 % Trefferquote bringt er 1,08 Punkte pro Wurf, ein Zweier bei 50 % nur 1,00. Teams, die Treffsicherheit und Volumen verbinden, bauen Vorsprung pro Ballbesitz auf."
    ],
    "ch2.stat": [
      "points par tir à 3 points, à 36 % de réussite",
      "points per three-point shot at 36% accuracy",
      "Punkte pro Dreierwurf bei 36 % Trefferquote"
    ],
    "ch3.title": ["Chaque perte de balle coûte cher", "Every turnover is expensive", "Jeder Ballverlust kostet"],
    "ch3.text": [
      "Une perte de balle, c'est un tir qui n'aura jamais lieu — et souvent une contre-attaque offerte à l'adversaire. Entre un profil rigoureux (12,2 pertes de balle) et un profil fragile (16,5), une équipe gaspille environ 4 possessions par match.",
      "A turnover is a shot that never happens — and often a free fast break for the opponent. Between a disciplined profile (12.2 turnovers) and a fragile one (16.5), a team wastes roughly 4 possessions per game.",
      "Ein Ballverlust ist ein Wurf, der nie stattfindet – und oft ein geschenkter Konter für den Gegner. Zwischen einem disziplinierten Profil (12,2 Turnover) und einem anfälligen (16,5) verschenkt ein Team rund 4 Ballbesitze pro Spiel."
    ],
    "ch3.stat": [
      "possessions perdues en plus par match (16,5 vs 12,2 TOV)",
      "extra possessions lost per game (16.5 vs 12.2 TOV)",
      "zusätzlich verschenkte Ballbesitze pro Spiel (16,5 vs. 12,2 TOV)"
    ],
    "ch4.title": ["L'Offensive Rating tranche", "Offensive Rating settles it", "Das Offensive Rating entscheidet"],
    "ch4.text": [
      "L'Offensive Rating ramène les points à 100 possessions et démasque les équipes qui ne marquent beaucoup que parce qu'elles jouent vite. Associé à des pertes de balle maîtrisées, il sépare les contenders du bas de tableau.",
      "Offensive Rating normalises points to 100 possessions and exposes teams that only score a lot because they play fast. Paired with controlled turnovers, it separates contenders from the bottom of the table.",
      "Das Offensive Rating normiert Punkte auf 100 Ballbesitze und entlarvt Teams, die nur durch hohes Tempo viele Punkte erzielen. Zusammen mit sauberer Ballkontrolle trennt es Contender vom Tabellenkeller."
    ],
    "ch4.stat": [
      "points d'écart pour 100 possessions entre les profils « Contender » (118,5) et « Peu de 3 pts » (109,0)",
      "points per 100 possessions between the “Contender” (118.5) and “Few threes” (109.0) profiles",
      "Punkte pro 100 Ballbesitze Unterschied zwischen den Profilen „Contender“ (118,5) und „Wenig Dreier“ (109,0)"
    ],

    "sc.note": [
      "Visualisations pédagogiques, valeurs schématiques. Les chiffres réels figurent dans le rapport Power BI.",
      "Educational visuals with schematic values. Real figures are in the Power BI report.",
      "Didaktische Visualisierungen mit schematischen Werten. Die echten Zahlen stehen im Power-BI-Bericht."
    ],
    "sc1.title": ["Tempo vs taux de victoire", "Pace vs win rate", "Tempo vs. Siegquote"],
    "sc1.x": ["Pace (possessions / 48 min) →", "Pace (possessions / 48 min) →", "Pace (Ballbesitze / 48 Min.) →"],
    "sc1.y": ["Win % ↑", "Win % ↑", "Win % ↑"],
    "sc1.myth": ["Ce que prédit le mythe", "What the myth predicts", "Was der Mythos vorhersagt"],
    "sc1.data": ["Lien tempo → victoires : quasi plat", "Pace → wins link: nearly flat", "Zusammenhang Tempo → Siege: kaum vorhanden"],
    "sc2.title": ["Où se prennent les tirs", "Where shots come from", "Woher die Würfe kommen"],
    "sc2.hint": ["Explorez le terrain", "Explore the court", "Erkunde das Spielfeld"],
    "zone.corner": ["Corner à 3 points", "Corner three", "Corner-Dreier"],
    "zone.above": ["3 points (arc)", "Above-the-break three", "Dreier (Bogen)"],
    "zone.mid": ["Mi-distance", "Mid-range", "Mitteldistanz"],
    "zone.paint": ["Raquette", "Paint", "Zone (Paint)"],
    "zone.pts": ["{n} pts", "{n} pts", "{n} Pkt."],
    "sc2.bars": ["Points attendus par tir", "Expected points per shot", "Erwartete Punkte pro Wurf"],
    "sc2.bar3": ["3 pts à 36 %", "Three at 36%", "Dreier bei 36 %"],
    "sc2.bar2": ["2 pts à 50 %", "Two at 50%", "Zweier bei 50 %"],
    "sc3.title": ["Sur 100 possessions", "Per 100 possessions", "Pro 100 Ballbesitze"],
    "sc3.leg1": ["Pertes de balle · profil rigoureux (12,2)", "Turnovers · disciplined profile (12.2)", "Turnover · disziplinierte Teams (12,2)"],
    "sc3.leg2": ["En plus · profil fragile (16,5)", "Extra · fragile profile (16.5)", "Zusätzlich · anfällige Teams (16,5)"],
    "sc3.leg3": ["Possessions normales", "Normal possessions", "Normale Ballbesitze"],
    "sc3.foot": [
      "Chaque point coloré est une possession qui se termine sans tir.",
      "Each coloured dot is a possession that ends without a shot.",
      "Jeder farbige Punkt ist ein Ballbesitz, der ohne Wurf endet."
    ],
    "sc4.title": ["Offensive Rating par profil", "Offensive Rating by profile", "Offensive Rating nach Profil"],
    "sc4.sub": [
      "Points pour 100 possessions · Win % estimé par le simulateur",
      "Points per 100 possessions · win % estimated by the simulator",
      "Punkte pro 100 Ballbesitze · Win % laut Simulator"
    ],
    "sc4.est": ["Win % estimé", "Est. win %", "Gesch. Win %"],

    "sim.eyebrow": ["02 / Expérience interactive", "02 / Interactive experiment", "02 / Interaktives Experiment"],
    "sim.title": ["Simulateur de taux de victoire NBA", "NBA win-rate simulator", "NBA-Siegquoten-Simulator"],
    "sim.p": [
      "Choisissez un profil d'équipe ou ajustez les curseurs pour explorer en direct l'interaction entre réussite à 3 points, volume, pertes de balle et Offensive Rating.",
      "Pick a team profile or move the sliders to explore, live, how three-point accuracy, volume, turnovers and Offensive Rating interact.",
      "Wähle ein Team-Profil oder passe die Regler an, um das Zusammenspiel aus Dreierquote, Dreier-Anteil, Turnovers und Offensive Rating live zu erkunden."
    ],
    "sim.presets": ["Profils d'équipe", "Team profiles", "Team-Archetypen"],
    "pre.contender": ["3&D Contender", "3&D Contender", "3&D-Contender"],
    "pre.volume": ["Gros volume à 3 pts", "High-volume shooter", "High-Volume-Shooter"],
    "pre.sloppy": ["Fragile aux pertes de balle", "Turnover-prone", "Turnover-anfällig"],
    "pre.oldschool": ["Peu de 3 pts", "Few threes", "Wenig Dreier"],
    "sl.3p": ["Réussite à 3 pts (3P %)", "Three-point accuracy (3P %)", "Dreierquote (3P %)"],
    "sl.3par": ["Part des tirs à 3 pts (3PAr)", "Three-point attempt share (3PAr)", "Dreier-Anteil an Würfen (3PAr)"],
    "sl.tov": ["Pertes de balle par match (TOV)", "Turnovers per game (TOV)", "Turnovers pro Spiel (TOV)"],
    "sl.ortg": ["Offensive Rating (pts / 100 poss.)", "Offensive Rating (pts / 100 poss.)", "Offensive Rating (Pkt. / 100 Ballbes.)"],
    "gauge.sub": ["Taux de victoire estimé sur la saison", "Estimated season win rate", "Geschätzte Saison-Siegquote"],
    "sim.record": ["~ {w} V – {l} D", "~ {w} W – {l} L", "~ {w} S – {l} N"],
    "sim.v.top": [
      "Tête de série & avantage du terrain : un Offensive Rating élevé associé à un bon contrôle du ballon.",
      "Top seed & home-court advantage: a strong Offensive Rating paired with clean ball control.",
      "Top-Seed & Playoff-Heimrecht: starkes Offensive Rating kombiniert mit sauberer Ballkontrolle."
    ],
    "sim.v.mid": [
      "Play-in / milieu de tableau : de bonnes bases, mais l'adresse à 3 points ou les pertes de balle freinent l'équipe.",
      "Play-in / mid-table: solid foundations, but either three-point efficiency or turnovers hold the team back.",
      "Play-In / Mittelfeld: Solide Ansätze, aber entweder Dreier-Effizienz oder Turnovers bremsen das Team."
    ],
    "sim.v.low": [
      "Zone loterie : trop de pertes de balle ou une efficacité au tir trop faible tirent l'Offensive Rating vers le bas.",
      "Lottery zone: too many turnovers or weak shooting efficiency drag the Offensive Rating down.",
      "Lottery-Bereich: Zu viele Ballverluste oder schwache Wurf-Effizienz drücken das Offensive Rating."
    ],
    "sim.contrib": [
      "Contribution de chaque levier (points de Win %)",
      "Contribution of each lever (win % points)",
      "Beitrag der einzelnen Hebel (Win-%-Punkte)"
    ],
    "sim.disclaimer": [
      "Pondération descriptive tirée de l'analyse, pas un modèle prédictif.",
      "Descriptive weighting taken from the analysis, not a predictive model.",
      "Deskriptive Gewichtung aus der Analyse, kein Vorhersagemodell."
    ],

    "rep.eyebrow": ["03 / Rapport Power BI", "03 / Power BI report", "03 / Power-BI-Bericht"],
    "rep.title": ["4 pages de rapport interactives", "4 interactive report pages", "4 interaktive Berichtsseiten"],
    "rep.p": [
      "Choisissez une page pour afficher le détail des visuels et des indicateurs. L'aperçu reste volontairement à sa taille native pour garder toute sa netteté.",
      "Pick a page to see its visuals and KPIs. The preview deliberately stays at native size to keep it sharp.",
      "Wähle eine Seite, um Details zu Visuals und Kennzahlen einzublenden. Die Vorschau bleibt bewusst in nativer Größe für maximale Schärfe."
    ],
    "rep.tab1": ["1 · Classement des équipes", "1 · Team ranking", "1 · Team-Ranking"],
    "rep.tab2": ["2 · 3P % vs victoires", "2 · 3P % vs. wins", "2 · 3P-Quote vs. Siege"],
    "rep.tab3": ["3 · Domicile vs extérieur", "3 · Home vs. away", "3 · Heim vs. Auswärts"],
    "rep.tab4": ["4 · Évolution des 3 pts", "4 · Three-point trend", "4 · Dreier-Entwicklung"],
    "rep.step": ["Page {n} sur 4", "Page {n} of 4", "Seite {n} von 4"],
    "rep.p1.title": ["Classement des équipes par taux de victoire", "Team ranking by win rate", "Team-Ranking nach Siegquote"],
    "rep.p1.desc": [
      "Vue saisonnière de toutes les équipes NBA triées par Win %, avec Offensive, Defensive et Net Rating côte à côte.",
      "Season overview of all NBA teams sorted by win %, with Offensive, Defensive and Net Rating side by side.",
      "Saisonale Übersicht aller NBA-Teams, sortiert nach Win % sowie Offensive, Defensive und Net Rating im direkten Vergleich."
    ],
    "rep.p2.title": ["3P % vs victoires (nuage de points)", "3P % vs. wins (scatter plot)", "3P-Quote vs. Siege (Scatter Plot)"],
    "rep.p2.desc": [
      "Nuage de points reliant réussite à 3 points, part des tirs à 3 points et taux de victoire de la saison.",
      "Scatter plot linking three-point accuracy, three-point share and the resulting season win rate.",
      "Streudiagramm zum Zusammenhang zwischen Dreier-Trefferquote, Dreier-Anteil und der resultierenden Saison-Siegquote."
    ],
    "rep.p3.title": ["Bilan à domicile vs à l'extérieur", "Home vs. away record", "Heim- vs. Auswärtsbilanz"],
    "rep.p3.desc": [
      "Performance des équipes devant leur public et en déplacement : taux de victoire et différentiel de points.",
      "Team performance in front of the home crowd versus on the road: win rate and point differential.",
      "Vergleich der Team-Performance vor heimischem Publikum und bei Auswärtsspielen hinsichtlich Siegquote und Punktedifferenz."
    ],
    "rep.p4.title": ["Évolution des 3 points au fil des années", "Three-point trend over the years", "Dreier-Entwicklung über die Jahre"],
    "rep.p4.desc": [
      "Tendance de long terme : volume et réussite à 3 points dans toute la NBA, sur plusieurs saisons.",
      "Long-term trend of three-point volume and accuracy across the NBA over several seasons.",
      "Langzeit-Trendanalyse zur Entwicklung von Dreier-Volumen und Trefferquote in der gesamten NBA über mehrere Spielzeiten."
    ],
    "kpi.win": ["Win %", "Win %", "Win %"],
    "kpi.off": ["Off Rating", "Off Rating", "Off Rating"],
    "kpi.def": ["Def Rating", "Def Rating", "Def Rating"],
    "kpi.net": ["Net Rating", "Net Rating", "Net Rating"],
    "kpi.3p": ["3P %", "3P %", "3P %"],
    "kpi.3par": ["Part des tirs à 3 pts", "Three-point share", "Dreier-Anteil"],
    "kpi.home": ["Win % à domicile", "Home win %", "Home Win %"],
    "kpi.away": ["Win % à l'extérieur", "Away win %", "Away Win %"],
    "kpi.diff": ["Différentiel de points", "Point differential", "Punktedifferenz"],
    "kpi.avg3p": ["3P % moyen", "Avg 3P %", "Ø 3P %"],
    "kpi.avg3par": ["Part à 3 pts moy. / saison", "Avg three-point share / season", "Ø Dreier-Anteil / Saison"],
    "rep.native": ["Taille native 1:1, sans perte de netteté", "Native 1:1 size, no sharpness loss", "Native 1:1-Darstellung, ohne Schärfeverlust"],
    "rep.fallback": ["Fichier d'aperçu attendu :", "Expected preview file:", "Erwartete Vorschau-Datei:"],
    "rep.cta": ["Voir l'export PDF complet →", "View the full PDF export →", "Vollständigen PDF-Export ansehen →"],
    "rep.dl": ["Télécharger le .pbix", "Download the .pbix", "Power BI (.pbix) laden"],

    "arch.eyebrow": ["04 / Ingénierie & modèle de données", "04 / Engineering & data model", "04 / Engineering & Datenmodell"],
    "arch.title": ["Pipeline de bout en bout & schéma PostgreSQL", "End-to-end pipeline & PostgreSQL schema", "End-to-End-Pipeline & PostgreSQL-Schema"],
    "arch.p": [
      "Cinq étapes, de l'API officielle au site en ligne. Continuez à défiler : chaque maillon s'allume à son tour.",
      "Five steps, from the official API to the live site. Keep scrolling: each link lights up in turn.",
      "Fünf Schritte von der offiziellen API bis zur Live-Seite. Beim Scrollen leuchtet jedes Glied nacheinander auf."
    ],
    "arch.n1": ["Statistiques officielles des matchs et des équipes", "Official game & team statistics", "Offizielle Spiel- und Team-Statistiken"],
    "arch.n2": ["Extraction, transformation & validation des données", "Extract, transform & data validation", "Extract, Transform & Datenvalidierung"],
    "arch.n3": ["Tables & vues PostgreSQL", "PostgreSQL tables & views", "PostgreSQL-Tabellen & Views"],
    "arch.n4": ["Power Query & mesures DAX", "Power Query & DAX measures", "Power Query & DAX-Measures"],
    "arch.n5": ["Tests automatiques & déploiement du site", "Automated tests & site deployment", "Automatische Tests & Seiten-Deployment"],
    "db.dim": ["Dimension", "Dimension", "Dimension"],
    "db.fact": ["Table de faits", "Fact table", "Faktentabelle"],
    "db.view": ["Vue SQL", "SQL view", "SQL-View"],

    "foot.text": [
      "Projet portfolio pour des rôles Data & BI • Fichier Power BI : ",
      "Portfolio project for Data & BI roles • Power BI file: ",
      "Portfolio-Projekt für Data- & BI-Rollen • Power-BI-Datei: "
    ],
    "foot.top": ["Retour en haut ↑", "Back to top ↑", "Nach oben ↑"]
  };

  let lang = "en";
  const langListeners = [];

  const t = (key, vars) => {
    const e = D[key];
    let s = e ? (e[LANGS.indexOf(lang)] || e[1]) : key;
    if (vars) for (const k in vars) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  };
  const fmt = (n, d = 0) =>
    n.toLocaleString(LOCALE[lang], { minimumFractionDigits: d, maximumFractionDigits: d });

  function applyLang(next, persist) {
    if (LANGS.indexOf(next) < 0) next = "en";
    lang = next;
    document.documentElement.lang = lang;
    document.title = t("meta.title");
    const meta = $('meta[name="description"]');
    if (meta) meta.setAttribute("content", t("meta.desc"));

    $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(";").forEach((pair) => {
        const [attr, key] = pair.split(":");
        if (attr && key) el.setAttribute(attr.trim(), t(key.trim()));
      });
    });

    const sw = $("#lang");
    sw.style.setProperty("--i", String(LANGS.indexOf(lang)));
    $$("button[data-lang]", sw).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));

    $$(".count").forEach((el) => renderCount(el, el.dataset.cur !== undefined ? +el.dataset.cur : 0));
    langListeners.forEach((fn) => fn());

    if (persist) {
      try { localStorage.setItem("nba-lang", lang); } catch (e) { /* stockage indisponible */ }
    }
  }

  function detectLang() {
    try {
      const saved = localStorage.getItem("nba-lang");
      if (saved && LANGS.indexOf(saved) >= 0) return saved;
    } catch (e) { /* ignore */ }
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    for (const l of list) {
      const code = String(l).slice(0, 2).toLowerCase();
      if (LANGS.indexOf(code) >= 0) return code;
    }
    return "en";
  }

  /* ------------------------------------------------------------------------
     Compteurs animés
     ------------------------------------------------------------------------ */
  function renderCount(el, v) {
    const d = +el.dataset.decimals || 0;
    el.textContent = (el.dataset.prefix || "") + fmt(v, d);
    el.dataset.cur = String(v);
  }
  function runCount(el, dur) {
    cancelAnimationFrame(el._raf);
    const target = +el.dataset.target || 0;
    if (reduceMotion) { renderCount(el, target); return; }
    const t0 = performance.now();
    const tick = (now) => {
      const p = clamp((now - t0) / (dur || 1400), 0, 1);
      renderCount(el, target * (1 - Math.pow(1 - p, 4)));
      if (p < 1) el._raf = requestAnimationFrame(tick);
    };
    el._raf = requestAnimationFrame(tick);
  }
  const runCountsIn = (root) => $$(".count", root).forEach((el) => runCount(el));

  /* ------------------------------------------------------------------------
     Mockup d'écran : fondu enchaîné entre deux <img>, jamais agrandi
     ------------------------------------------------------------------------ */
  function Viewer(root) {
    const imgs = $$("img", root);
    const fb = $(".device-fallback", root);
    const fbPath = $("code", fb);
    const title = $(".device-title", root);
    let front = -1, token = 0, cur = "";

    imgs.forEach((img) => {
      img.addEventListener("error", () => {
        if (+img.dataset.tk === token) { fb.hidden = false; fbPath.textContent = cur; }
      });
    });

    return {
      show(src, alt, ttl) {
        if (ttl) title.textContent = ttl;
        if (src === cur) return;
        cur = src;
        const my = ++token;
        const idx = front < 0 ? 0 : 1 - front;
        const back = imgs[idx];
        back.dataset.tk = String(my);
        back.alt = alt || "";
        const done = () => {
          if (my !== token) return;
          fb.hidden = true;
          back.classList.add("on");
          if (front >= 0) imgs[front].classList.remove("on");
          front = idx;
        };
        back.onload = done;
        if (back.getAttribute("src") === src && back.complete && back.naturalWidth) done();
        else back.src = src;
      }
    };
  }

  /* ------------------------------------------------------------------------
     Données Power BI
     ------------------------------------------------------------------------ */
  const PAGES = [
    { img: "../powerbi/docs/screenshot1-ranking.png", k: "rep.p1", kpis: ["kpi.win", "kpi.off", "kpi.def", "kpi.net"] },
    { img: "../powerbi/docs/screenshot2-scatter.png", k: "rep.p2", kpis: ["kpi.3p", "kpi.win", "kpi.3par"] },
    { img: "../powerbi/docs/screenshot3-homeaway.png", k: "rep.p3", kpis: ["kpi.home", "kpi.away", "kpi.diff"] },
    { img: "../powerbi/docs/screenshot4-trend.png", k: "rep.p4", kpis: ["kpi.avg3p", "kpi.avg3par"] }
  ];
  // Chapitre -> page Power BI affichée dans le mockup du stage
  const CH_PAGE = [3, 1, 2, 0];
  const devTitle = (i) => "NBA_Analytics.pbix · " + (i + 1) + "/4";

  /* ------------------------------------------------------------------------
     Modèle descriptif du simulateur (pondération issue de l'analyse)
     ------------------------------------------------------------------------ */
  const PRESETS = {
    contender: { p3: 38.5, par: 44.0, tov: 12.2, ortg: 118.5 },
    volume: { p3: 36.2, par: 48.5, tov: 13.8, ortg: 115.0 },
    sloppy: { p3: 36.8, par: 39.0, tov: 16.5, ortg: 110.5 },
    oldschool: { p3: 33.4, par: 29.5, tov: 13.5, ortg: 109.0 }
  };
  function model(v) {
    const comps = {
      ortg: (v.ortg - 113.5) * 2.4,
      p3: (v.p3 - 36.0) * 1.6,
      par: (v.par - 38.0) * 0.25,
      tov: -(v.tov - 13.8) * 1.9
    };
    const raw = 50 + comps.ortg + comps.p3 + comps.par + comps.tov;
    return { win: clamp(raw, 18, 82), comps };
  }

  /* ------------------------------------------------------------------------
     Scènes : construction des éléments dynamiques
     ------------------------------------------------------------------------ */
  function buildScatter() {
    const g = $("#scatter-pts");
    const r = rng(42);
    for (let i = 0; i < 30; i++) {
      const x = 76 + r() * 444;
      const y = 168 + (r() - 0.5) * 170 - ((x - 298) / 444) * 10;
      mk("circle", {
        class: "pt" + (r() > 0.82 ? " hot" : ""),
        cx: x.toFixed(1),
        cy: y.toFixed(1),
        r: 6,
        style: "--d:" + Math.round(250 + i * 38)
      }, g);
    }
  }

  function buildCourt() {
    const g = $("#shots");
    const r = rng(7);
    const BX = 250, BY = 367.5;
    let n3 = 0, n2 = 0, guard = 0, i = 0;
    while ((n3 < 30 || n2 < 34) && guard++ < 6000) {
      const x = 14 + r() * 472;
      const y = 112 + r() * 300;
      const d = Math.hypot(x - BX, y - BY);
      let type = 0;
      if (y > 285 && (x <= 24 || x >= 476)) type = 3;
      else if (d >= 246 && y < 414) type = 3;
      else if (d <= 226 && d > 30 && y < 412) type = 2;
      if (type === 3 && n3 < 30) n3++;
      else if (type === 2 && n2 < 34) n2++;
      else continue;
      mk("circle", {
        class: "shot t" + type,
        cx: x.toFixed(1),
        cy: y.toFixed(1),
        r: 4.2,
        style: "--d:" + Math.round(500 + i * 26)
      }, g);
      i++;
    }
  }

  function buildDots() {
    const grid = $("#dots-grid");
    const order = Array.from({ length: 100 }, (_, i) => i);
    const r = rng(11);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const base = new Set(order.slice(0, 12));
    const extra = new Set(order.slice(12, 16));
    const baseList = order.slice(0, 12);
    const extraList = order.slice(12, 16);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 100; i++) {
      const d = document.createElement("i");
      d.className = "dot" + (base.has(i) ? " d-base" : extra.has(i) ? " d-extra" : "");
      const row = Math.floor(i / 10), col = i % 10;
      d.style.setProperty("--d0", String((row + col) * 22));
      if (base.has(i)) d.style.setProperty("--d", String(800 + baseList.indexOf(i) * 90));
      if (extra.has(i)) d.style.setProperty("--d", String(2200 + extraList.indexOf(i) * 220));
      frag.appendChild(d);
    }
    grid.appendChild(frag);
  }

  function buildRank() {
    const host = $("#rank");
    const order = Object.entries(PRESETS).sort((a, b) => b[1].ortg - a[1].ortg);
    host.innerHTML = order.map(([k, p], i) => {
      const w = (((p.ortg - 100) / 25) * 100).toFixed(1);
      const c = i === 0 ? "var(--blue)" : i === order.length - 1 ? "var(--orange)" : "#9a9aa3";
      return '<div class="rank-row" data-ortg="' + p.ortg + '" data-win="' + model(p).win + '">' +
        '<span class="rank-name" data-i18n="pre.' + k + '"></span>' +
        '<span class="rank-val"><b></b><em></em></span>' +
        '<div class="bar" style="--w:' + w + "%;--c:" + c + ";--d:" + (400 + i * 220) + '"></div></div>';
    }).join("");
  }
  function renderRank() {
    $$(".rank-row").forEach((row) => {
      $("b", row).textContent = fmt(+row.dataset.ortg, 1);
      $("em", row).textContent = t("sc4.est") + " " + fmt(+row.dataset.win, 1) + "\u00a0%";
    });
  }

  /* ------------------------------------------------------------------------
     Terrain interactif : survol + rotation automatique des zones
     ------------------------------------------------------------------------ */
  const zones = $$(".zone");
  const readout = $("#court-readout");
  let activeZone = null, courtTimer = null, courtHover = false, zoneIdx = 0;

  function renderReadout() {
    if (!activeZone) { readout.textContent = t("sc2.hint"); return; }
    readout.innerHTML = "<b>" + t("zone." + activeZone.dataset.zone) + "</b> · " + t("zone.pts", { n: activeZone.dataset.pts });
  }
  function setZone(z) {
    activeZone = z;
    zones.forEach((el) => el.classList.toggle("on", el === z));
    renderReadout();
  }
  zones.forEach((z) => {
    z.addEventListener("mouseenter", () => { courtHover = true; setZone(z); });
    z.addEventListener("mouseleave", () => { courtHover = false; });
    z.addEventListener("focus", () => { courtHover = true; setZone(z); });
    z.addEventListener("blur", () => { courtHover = false; });
    z.addEventListener("click", () => setZone(z));
  });
  function courtCycle(on) {
    clearInterval(courtTimer);
    if (!on) { courtHover = false; setZone(null); return; }
    zoneIdx = 0;
    setZone(zones[0]);
    if (reduceMotion) return;
    courtTimer = setInterval(() => {
      if (courtHover) return;
      zoneIdx = (zoneIdx + 1) % zones.length;
      setZone(zones[zoneIdx]);
    }, 1900);
  }

  /* ------------------------------------------------------------------------
     Scrollytelling : chapitres
     ------------------------------------------------------------------------ */
  const scenes = $$(".scene");
  const steps = $$(".step");
  const hudDots = $$("#hud-dots i");
  const hudN = $("#hud-n");
  const stageViewer = Viewer($("#stage-device"));
  let current = -1;

  function setChapter(i, force) {
    if (i === current && !force) return;
    current = i;
    steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
    hudDots.forEach((d, k) => d.classList.toggle("on", k === i));
    hudN.textContent = String(i + 1).padStart(2, "0");

    scenes.forEach((s, k) => {
      const on = k === i;
      s.classList.toggle("is-active", on);
      if (!on) {
        setTimeout(() => { if (!s.classList.contains("is-active")) s.classList.remove("play"); }, 700);
      }
    });
    const sc = scenes[i];
    sc.classList.remove("play");
    void sc.offsetWidth; // relance les transitions CSS
    sc.classList.add("play");

    const p = CH_PAGE[i];
    stageViewer.show(PAGES[p].img, t(PAGES[p].k + ".title"), devTitle(p));
    runCountsIn(steps[i]);
    runCountsIn(sc);
    courtCycle(i === 1);
  }

  let stepIO = null;
  function buildStepObserver() {
    if (stepIO) stepIO.disconnect();
    const mobile = window.matchMedia("(max-width: 900px)").matches;
    const vh = window.innerHeight;
    let top = mobile ? Math.round(60 + Math.max(300, vh * 0.46) + 24) : Math.round(vh * 0.4);
    let bottom = mobile ? Math.round(vh * 0.12) : Math.round(vh * 0.4);
    if (vh - top - bottom < 48) { bottom = Math.max(0, vh - top - 48); }
    stepIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setChapter(+e.target.dataset.step); });
    }, { rootMargin: "-" + top + "px 0px -" + bottom + "px 0px" });
    steps.forEach((s) => stepIO.observe(s));
  }

  /* ------------------------------------------------------------------------
     Simulateur
     ------------------------------------------------------------------------ */
  const sl = {
    p3: $("#sl-3p"), par: $("#sl-3par"), tov: $("#sl-tov"), ortg: $("#sl-ortg")
  };
  const outEl = { p3: $("#out-3p"), par: $("#out-3par"), tov: $("#out-tov"), ortg: $("#out-ortg") };
  const gaugeVal = $("#gauge-val");
  const simPct = $("#sim-winpct");
  const simRecord = $("#sim-record");
  const simVerdict = $("#sim-verdict");
  const contribRows = $$("#contrib .contrib-row");
  let shown = 0, simRaf = 0, simTarget = 0;

  function paintGauge(v) {
    shown = v;
    gaugeVal.style.strokeDashoffset = String(100 - v);
    simPct.textContent = fmt(v, 1) + "\u00a0%";
    const w = Math.round((v / 100) * 82);
    simRecord.textContent = t("sim.record", { w: w, l: 82 - w });
  }

  function renderSim(animate) {
    const v = {
      p3: parseFloat(sl.p3.value), par: parseFloat(sl.par.value),
      tov: parseFloat(sl.tov.value), ortg: parseFloat(sl.ortg.value)
    };
    outEl.p3.textContent = fmt(v.p3, 1) + "\u00a0%";
    outEl.par.textContent = fmt(v.par, 1) + "\u00a0%";
    outEl.tov.textContent = fmt(v.tov, 1);
    outEl.ortg.textContent = fmt(v.ortg, 1);
    Object.values(sl).forEach((s) => {
      s.style.setProperty("--pct", ((s.value - s.min) / (s.max - s.min)) * 100 + "%");
    });

    const m = model(v);
    simTarget = m.win;
    const color = m.win >= 60 ? "#38bdf8" : m.win >= 48 ? "#e4e4e7" : "#f97316";
    gaugeVal.style.stroke = color;
    gaugeVal.style.filter = "drop-shadow(0 0 8px " + color + "88)";
    simVerdict.textContent = t(m.win >= 60 ? "sim.v.top" : m.win >= 48 ? "sim.v.mid" : "sim.v.low");

    contribRows.forEach((row) => {
      const val = m.comps[row.dataset.k];
      const w = Math.min(Math.abs(val) / 16, 1) * 50;
      const bar = $(".contrib-bar i", row);
      bar.style.left = (val >= 0 ? 50 : 50 - w) + "%";
      bar.style.width = w + "%";
      bar.classList.toggle("neg", val < 0);
      $(".contrib-val", row).textContent = (val > 0 ? "+" : val < 0 ? "−" : "") + fmt(Math.abs(val), 1);
    });

    cancelAnimationFrame(simRaf);
    if (!animate || reduceMotion) { paintGauge(m.win); return; }
    const from = shown, t0 = performance.now();
    const tick = (now) => {
      const p = clamp((now - t0) / 650, 0, 1);
      paintGauge(from + (simTarget - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) simRaf = requestAnimationFrame(tick);
    };
    simRaf = requestAnimationFrame(tick);
  }

  function setupSimulator() {
    const buttons = $$(".preset-btn");
    const clearActive = () => buttons.forEach((b) => b.classList.remove("active"));
    Object.values(sl).forEach((s) => s.addEventListener("input", () => { clearActive(); renderSim(true); }));
    buttons.forEach((btn) => btn.addEventListener("click", () => {
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      clearActive();
      btn.classList.add("active");
      sl.p3.value = p.p3; sl.par.value = p.par; sl.tov.value = p.tov; sl.ortg.value = p.ortg;
      renderSim(true);
    }));
    renderSim(false);
    paintGauge(0); // la jauge se remplit à la première apparition de la section
    langListeners.push(() => {
      renderSim(false);
    });
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) { io.disconnect(); renderSim(true); }
    }, { threshold: 0.3 });
    io.observe($("#sim"));
  }

  /* ------------------------------------------------------------------------
     Rapport Power BI (onglets)
     ------------------------------------------------------------------------ */
  function setupReport() {
    const viewer = Viewer($("#report-device"));
    const tabs = $$("#report-tabs .tab-btn");
    let idx = 0;

    function render() {
      const p = PAGES[idx];
      $("#rep-step").textContent = t("rep.step", { n: idx + 1 });
      $("#rep-title").textContent = t(p.k + ".title");
      $("#rep-desc").textContent = t(p.k + ".desc");
      $("#rep-kpis").innerHTML = p.kpis.map((k) => "<span>" + t(k) + "</span>").join("");
    }
    function select(i, focus) {
      idx = (i + tabs.length) % tabs.length;
      tabs.forEach((b, k) => {
        const on = k === idx;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
      });
      if (focus) tabs[idx].focus();
      render();
      viewer.show(PAGES[idx].img, t(PAGES[idx].k + ".title"), devTitle(idx));
    }
    tabs.forEach((b, k) => {
      b.addEventListener("click", () => select(k));
      b.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); select(idx + 1, true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); select(idx - 1, true); }
      });
    });
    langListeners.push(render);
    select(0);
  }

  /* ------------------------------------------------------------------------
     Pipeline animé étape par étape
     ------------------------------------------------------------------------ */
  function setupPipeline() {
    const pipe = $("#pipeline");
    const nodes = $$(".pipe-node", pipe);
    const links = $$(".pipe-link", pipe);
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      nodes.forEach((n, i) => {
        setTimeout(() => {
          n.classList.add("on");
          if (links[i - 1]) links[i - 1].classList.add("on");
        }, reduceMotion ? 0 : i * 750);
      });
    }, { threshold: 0.3 });
    io.observe(pipe);
  }

  /* ------------------------------------------------------------------------
     Tilt 3D, parallaxe, progression
     ------------------------------------------------------------------------ */
  function setupTilt() {
    if (reduceMotion) return;
    $$("[data-tilt]").forEach((el) => {
      let raf = 0;
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        const px = clamp((e.clientX - r.left) / r.width, 0, 1);
        const py = clamp((e.clientY - r.top) / r.height, 0, 1);
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          el.classList.add("tilting");
          el.style.setProperty("--ry", ((px - 0.5) * 16).toFixed(2) + "deg");
          el.style.setProperty("--rx", ((0.5 - py) * 12).toFixed(2) + "deg");
          el.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
          el.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
        });
      });
      el.addEventListener("pointerleave", () => {
        cancelAnimationFrame(raf);
        el.classList.remove("tilting");
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
        el.style.setProperty("--gx", "30%");
        el.style.setProperty("--gy", "0%");
      });
    });
  }

  function setupScroll() {
    const bar = $("#progress-bar");
    const grid = $("#story-grid");
    const par = reduceMotion ? [] : $$("[data-parallax]");
    let ticking = false;

    function storyProgress() {
      const r = grid.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
    }
    function update() {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? clamp(window.scrollY / max, 0, 1) : 0).toFixed(4) + ")";
      for (const el of par) {
        const f = +el.dataset.parallax || 0;
        let v;
        if (el.closest(".stage")) v = (0.5 - storyProgress()) * 2 * f;
        else {
          const r = el.getBoundingClientRect();
          v = clamp(((r.top + r.height / 2) - window.innerHeight / 2) / window.innerHeight, -1, 1) * f;
        }
        el.style.setProperty("--py", v.toFixed(1) + "px");
      }
    }
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function setupScrollSpy() {
    const links = $$(".nav-links a");
    const map = new Map();
    links.forEach((a) => { const s = $(a.getAttribute("href")); if (s) map.set(s, a); });
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a === map.get(e.target)));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, s) => io.observe(s));
  }

  function setupNav() {
    const toggle = $("#nav-toggle");
    const nav = $("#nav-links");
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    $$("a", nav).forEach((a) => a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }));
    $$("#lang button[data-lang]").forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang, true)));
  }

  /* ------------------------------------------------------------------------
     Démarrage du site (après l'intro)
     ------------------------------------------------------------------------ */
  function startSite() {
    document.body.classList.remove("is-intro");

    const rio = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        rio.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$("[data-reveal]").forEach((el) => rio.observe(el));

    const cio = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        runCount(e.target, 1600);
        cio.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    $$(".hero-metrics .count").forEach((el) => cio.observe(el));

    buildStepObserver();
    let rz;
    window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(buildStepObserver, 200); });

    setupPipeline();
    setupScrollSpy();
  }

  function runIntro() {
    const intro = $("#intro");
    if (!intro) { startSite(); return; }
    if (reduceMotion) { intro.remove(); startSite(); return; }
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      intro.classList.add("out");
      setTimeout(() => intro.remove(), 1000);
      startSite();
    };
    setTimeout(end, 2900);
    $("#intro-skip").addEventListener("click", end);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") end();
    }, { once: true });
  }

  /* ------------------------------------------------------------------------
     Initialisation
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    buildScatter();
    buildCourt();
    buildDots();
    buildRank();

    langListeners.push(renderRank, renderReadout);
    setupNav();
    setupSimulator();
    setupReport();
    setupTilt();
    setupScroll();

    applyLang(detectLang(), false);
    renderReadout();
    runIntro();
  });
})();
