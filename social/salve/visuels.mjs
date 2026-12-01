// Visuels Salve (posts 1080×1350, stories 1080×1920).
// Charte reprise de l'écran d'ouverture de l'appli : fond bleu nuit, vitrail en longs rayons de lumière
// très colorés séparés par des plombs blancs, le chapelet Salve au centre.
// La couleur liturgique du jour n'est qu'un rappel : liseré, surtitres, pastille.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { laDate } from "./contenus.mjs";

const require = createRequire(import.meta.url);
const ICI = dirname(fileURLToPath(import.meta.url));
const BOUTIQUES = join(ICI, "..", "..", "marque", "boutiques");
const BADGE_APPLE = "data:image/svg+xml;base64," + readFileSync(join(BOUTIQUES, "app-store.svg")).toString("base64");
const BADGE_GOOGLE = "data:image/png;base64," + readFileSync(join(BOUTIQUES, "google-play.png")).toString("base64");

export const NUIT = "#0F1E4D", NUIT_2 = "#16295F", CREME = "#F6F1E7", OR = "#F2B84B", TEXTE = "#DDE3F2", DOUX = "#93A0C6";
// Les verres du vitrail : toutes les couleurs de la liturgie, vives
export const VERRES = ["#2F6BFF", "#7A4DFF", "#FF5FA8", "#FFB23F", "#FF4757", "#1FC07A"];
export const LITURGIE = { vert: "#1FC07A", violet: "#8E6BFF", rose: "#FF7FB8", blanc: "#F6F1E7", rouge: "#FF4F5E", or: "#F2B84B", noir: "#9AA3B8" };
// Accent lisible sur fond nuit pour chaque couleur liturgique (le blanc et l'or passent à l'or)
const ACCENT = { vert: "#3FD892", violet: "#A88CFF", rose: "#FF8EC2", rouge: "#FF6B78", blanc: "#F2B84B", or: "#F2B84B", noir: "#C9CFDD" };
const NOM_COULEUR = { vert: "vert", violet: "violet", rose: "rose", blanc: "blanc", rouge: "rouge", or: "or", noir: "noir" };
// Compatibilité : lancer.mjs lit a.p.fond / a.p.titre / a.p.accent
export const PALETTES = Object.fromEntries(Object.keys(ACCENT).map((k) => [k, { fond: NUIT, fond2: NUIT_2, creme: CREME, titre: "#FFFFFF", texte: TEXTE, doux: DOUX, accent: ACCENT[k], bande: LITURGIE[k] }]));

function polices() {
  const f = (pkg, fichier) => readFileSync(join(dirname(require.resolve(`${pkg}/package.json`)), "files", fichier));
  return [
    { name: "Crimson", weight: 400, style: "normal", data: f("@fontsource/crimson-text", "crimson-text-latin-400-normal.woff") },
    { name: "Crimson", weight: 400, style: "italic", data: f("@fontsource/crimson-text", "crimson-text-latin-400-italic.woff") },
    { name: "Crimson", weight: 600, style: "normal", data: f("@fontsource/crimson-text", "crimson-text-latin-600-normal.woff") },
    { name: "Inter", weight: 400, data: f("@fontsource/inter", "inter-latin-400-normal.woff") },
    { name: "Inter", weight: 500, data: f("@fontsource/inter", "inter-latin-500-normal.woff") },
    { name: "Inter", weight: 600, data: f("@fontsource/inter", "inter-latin-600-normal.woff") },
    { name: "Inter", weight: 700, data: f("@fontsource/inter", "inter-latin-700-normal.woff") },
  ];
}

const h = (type, style = {}, ...enfants) => {
  const plats = enfants.flat().filter((x) => x !== null && x !== false && x !== undefined && x !== "");
  return { type, props: { style: { display: "flex", ...style }, children: plats.length === 1 ? plats[0] : plats } };
};
const img = (src, style) => ({ type: "img", props: { src, style } });
const svgUri = (svg) => "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");

const GRAINS = [[88, 176.28], [56.51, 142.9], [48.54, 97.71], [66.72, 55.58], [105.06, 30.36], [150.94, 30.36], [189.28, 55.58], [207.46, 97.71], [199.49, 142.9], [168, 176.28]];
const logoSvg = (c) => `<g fill="${c}">${GRAINS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17"/>`).join("")}<rect x="120" y="176" width="16" height="70" rx="2.4"/><rect x="106" y="190" width="44" height="16" rx="2.4"/></g>`;
export const LOGO = (c = CREME) => svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 0 216 256">${logoSvg(c)}</svg>`);

/**
 * Vitrail en longs rayons de lumière (comme l'écran d'ouverture de Salve).
 * l×haut : taille de l'image ; (cx, cy) : centre des rayons (peut être hors cadre) ;
 * r0 : rayon du médaillon central (0 = pas de médaillon) ; fondu : les rayons s'éteignent vers l'extérieur.
 */
export function VITRAIL({ l, haut, cx, cy, R = Math.hypot(l, haut), n = 28, r0 = 0, fondu = 0.85, debut = 0, logo = true, decale = 0 }) {
  let rayons = "";
  for (let i = 0; i < n; i++) {
    const a0 = ((-90 + debut + (360 * i) / n) * Math.PI) / 180, a1 = ((-90 + debut + (360 * (i + 1)) / n) * Math.PI) / 180;
    const p = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    // rayons de longueurs inégales : de vrais faisceaux, pas une roue
    const long = R * (i % 3 === 0 ? 1 : i % 3 === 1 ? 0.78 : 0.9);
    rayons += `<path d="M${p(r0 * 0.6, a0)} L${p(long, a0)} L${p(long, a1)} L${p(r0 * 0.6, a1)} Z" fill="${VERRES[(i + decale) % VERRES.length]}"/>`;
  }
  const plombs = Array.from({ length: n }, (_, i) => {
    const a = ((-90 + debut + (360 * i) / n) * Math.PI) / 180;
    return `<line x1="${cx}" y1="${cy}" x2="${(cx + R * Math.cos(a)).toFixed(1)}" y2="${(cy + R * Math.sin(a)).toFixed(1)}"/>`;
  }).join("");
  const anneaux = [0.42, 0.7].map((k) => `<circle cx="${cx}" cy="${cy}" r="${(R * k).toFixed(0)}" fill="none"/>`).join("");
  const medaillon = r0 ? `<circle cx="${cx}" cy="${cy}" r="${r0}" fill="${NUIT}" stroke="#fff" stroke-width="${Math.max(6, r0 * 0.05)}"/>` +
    (logo ? `<g transform="translate(${cx} ${cy + r0 * 0.05}) scale(${(r0 * 1.15) / 216}) translate(-128 -138)">${logoSvg(CREME)}</g>` : "") : "";
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${haut}" viewBox="0 0 ${l} ${haut}">
<defs><radialGradient id="f" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${R}">
<stop offset="0" stop-color="#fff"/><stop offset="${(1 - fondu) * 0.6}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="${1 - fondu}"/></radialGradient>
<mask id="m"><rect width="${l}" height="${haut}" fill="url(#f)"/></mask></defs>
<g mask="url(#m)">${rayons}<g stroke="#fff" stroke-width="7">${plombs}</g><g stroke="#fff" stroke-width="5">${anneaux}</g></g>${medaillon}</svg>`);
}
// Médaillon complet (fin de carrousel, story appli) : la rosace d'ouverture en rond
export function ROSACE(taille = 600) {
  return VITRAIL({ l: taille, haut: taille, cx: taille / 2, cy: taille / 2, R: taille / 2, n: 24, r0: taille * 0.3, fondu: 0 });
}

// Coupe un texte en morceaux d'au plus `max` caractères, en respectant les phrases.
export function decouper(texte, max) {
  const phrases = texte.replace(/\n\n/g, " ¶ ").match(/[^.!?»…¶]+[.!?»…]*\s*|¶\s*/g) || [texte];
  const blocs = [];
  let cur = "";
  for (const ph of phrases) {
    const p = ph.trim() === "¶" ? "\n\n" : ph;
    if ((cur + p).length > max && cur.trim()) { blocs.push(cur.trim()); cur = p.trim() === "" ? "" : p; }
    else cur += p;
  }
  if (cur.trim()) blocs.push(cur.trim());
  return blocs.map((b) => b.replace(/^\s+|\s+$/g, "").replace(/\n{3,}/g, "\n\n"));
}

const dateLongue = (jour) => { const d = laDate(jour); return `${d.nomJour[0].toUpperCase()}${d.nomJour.slice(1)} ${d.num === 1 ? "1er" : d.num} ${d.mois}`; };

export class AtelierSalve {
  constructor() { this.fonts = polices(); this.liturgie("vert"); }
  // Couleur du jour : un rappel (liseré, surtitres, pastille), jamais tout le visuel
  liturgie(couleur) { this.couleur = PALETTES[couleur] ? couleur : "vert"; this.p = PALETTES[this.couleur]; return this; }
  async png(arbre, l = 1080, haut = 1350) {
    const svg = await satori(arbre, { width: l, height: haut, fonts: this.fonts });
    return new Resvg(svg, { fitTo: { mode: "width", value: l } }).render().asPng();
  }

  // ---------- Éléments communs ----------
  marque(taille = 34) {
    return h("div", { alignItems: "center" }, img(LOGO(CREME), { width: taille, height: taille * 256 / 216 }), h("div", { marginLeft: 14, fontFamily: "Crimson", fontWeight: 600, fontSize: taille * 1.2, color: CREME }, "Salve"));
  }
  surtitre(texte, taille = 26) {
    return h("div", { alignItems: "center", fontSize: taille, fontWeight: 700, letterSpacing: 3, color: this.p.accent },
      h("div", { width: taille * 1.3, height: 4, background: this.p.accent, marginRight: 16, borderRadius: 2 }), texte.toUpperCase());
  }
  pastille() {
    return h("div", { alignItems: "center", fontSize: 24, color: DOUX },
      h("div", { width: 20, height: 20, borderRadius: 999, background: this.p.bande, border: "3px solid #fff", marginRight: 12 }), `Couleur liturgique : ${NOM_COULEUR[this.couleur]}`);
  }
  // Toutes les images : fond nuit, liseré de la couleur du jour à gauche, vitrail en décor
  cadre(enfants, { l = 1080, haut = 1350, pad = 84, vitrail = null } = {}) {
    return h("div", { width: l, height: haut, background: NUIT, color: CREME, flexDirection: "column", padding: pad, paddingLeft: pad + 10, position: "relative", fontFamily: "Inter" },
      vitrail ? img(VITRAIL({ l, haut, ...vitrail }), { position: "absolute", left: 0, top: 0, width: l, height: haut }) : null,
      h("div", { position: "absolute", left: 0, top: 0, width: 14, height: haut, background: this.p.bande }),
      ...enfants);
  }
  // Rayons discrets dans le coin haut droit, pour les pages de texte
  coin(l = 1080, haut = 1350) { return { cx: l + 30, cy: -30, R: 330, n: 16, r0: 0, fondu: 1, debut: 90 }; }
  // Fond nuit voilé sous un texte posé sur le vitrail
  voile(enfants, style = {}) { return h("div", { flexDirection: "column", background: "rgba(15,30,77,0.86)", borderRadius: 24, padding: "26px 30px", ...style }, ...enfants); }
  badges(haut = 80) {
    // même hauteur pour les deux badges officiels
    return h("div", { alignItems: "center" },
      img(BADGE_APPLE, { width: (haut * 126.5) / 40, height: haut }),
      h("div", { width: 24 }),
      img(BADGE_GOOGLE, { width: (haut * 646) / 192, height: haut }));
  }
  pied(texte = "salve-rosaire.fr") {
    return h("div", { marginTop: "auto", justifyContent: "space-between", alignItems: "center", fontSize: 24, color: DOUX }, this.marque(26), h("div", {}, texte));
  }
  titre(texte, taille, extra = {}) {
    return h("div", { fontFamily: "Crimson", fontWeight: 600, fontSize: taille, lineHeight: 1.02, color: "#FFFFFF", ...extra }, texte);
  }

  // ---------- Post 1 : Évangile + méditation ----------
  couvertureEvangile(d) {
    const titre = d.homelie?.titre || d.evangile.titre;
    return this.cadre([
      h("div", { justifyContent: "space-between", alignItems: "center" }, this.marque(), h("div", { fontSize: 26, color: DOUX }, dateLongue(d.jour))),
      h("div", { marginTop: 70 }, this.surtitre("L'Évangile du jour")),
      this.titre(titre, titre.length > 60 ? 74 : 92, { marginTop: 22 }),
      h("div", { marginTop: 24, fontFamily: "Crimson", fontStyle: "italic", fontSize: 38, color: TEXTE }, `${d.evangile.intro} · ${d.evangile.ref}`),
      d.homelie?.accroche ? h("div", { marginTop: 28, fontSize: 30, lineHeight: 1.45, color: TEXTE, maxWidth: 860 }, d.homelie.accroche) : null,
      h("div", { marginTop: 34, alignItems: "center" }, this.pastille(), h("div", { marginLeft: 18, fontSize: 24, color: DOUX }, "· " + d.jourLiturgique.replace(/\s*\(.*\)$/, ""))),
    ], { vitrail: { cx: 540, cy: 1350 + 120, R: 720, n: 30, r0: 230, fondu: 0.9 } });
  }
  pageTexte({ surtitre, titre, texte, serif = true, n, total }) {
    return this.cadre([
      h("div", { maxWidth: 760 }, this.surtitre(surtitre, 22)),
      titre ? this.titre(titre, 56, { marginTop: 30, lineHeight: 1.1 }) : null,
      h("div", { marginTop: titre ? 34 : 46, flexDirection: "column" },
        ...texte.split("\n\n").map((p) => h("div", { marginBottom: 22, fontFamily: serif ? "Crimson" : "Inter", fontSize: serif ? (texte.length > 520 ? 39 : 43) : (texte.length > 600 ? 31 : 34), lineHeight: serif ? 1.38 : 1.5, color: serif ? CREME : TEXTE }, p))),
      this.pied(total > 1 ? `${n}/${total} · salve-rosaire.fr` : "salve-rosaire.fr"),
    ], { vitrail: this.coin() });
  }
  priere(d) {
    return this.cadre([
      this.surtitre("Prions"),
      h("div", { marginTop: 70, justifyContent: "center", textAlign: "center", fontFamily: "Crimson", fontStyle: "italic", fontSize: d.homelie.priere.length > 260 ? 50 : 58, lineHeight: 1.3, color: "#fff", padding: "0 20px" }, d.homelie.priere),
      h("div", { marginTop: 30, justifyContent: "center", fontFamily: "Crimson", fontWeight: 600, fontSize: 48, color: this.p.accent }, "Amen."),
    ], { vitrail: { cx: 540, cy: 1350 + 40, R: 620, n: 30, r0: 150, fondu: 0.9 } });
  }
  fin({ ia = true } = {}) {
    return this.cadre([
      h("div", { flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "flex-end", textAlign: "center", paddingBottom: 30 },
        this.titre("Prier le chapelet", 80, { textAlign: "center" }),
        this.titre("avec Salve", 80, { textAlign: "center", color: this.p.accent }),
        h("div", { marginTop: 22, fontSize: 30, color: TEXTE, textAlign: "center" }, "Mystères du jour, voix qui prie avec toi, saints et Évangile."),
        h("div", { marginTop: 18, fontSize: 30, fontWeight: 700, color: "#fff" }, "Gratuit, sans pub, sur iPhone et Android"),
        h("div", { marginTop: 40 }, this.badges(76))),
      h("div", { justifyContent: "center", textAlign: "center", fontSize: 22, color: DOUX, lineHeight: 1.45 },
        ia ? "Méditation générée par IA à partir de l'Évangile du jour. Textes liturgiques © AELF." : "Textes : la Bible et le Catéchisme de l'Église catholique."),
    ], { vitrail: { cx: 540, cy: 330, R: 640, n: 30, r0: 160, fondu: 0.9 } });
  }

  // ---------- Post 2 : une dizaine pour aujourd'hui ----------
  couvertureDizaine(z, jour) {
    const grains = h("div", { alignItems: "center" }, ...Array.from({ length: 10 }, (_, i) => h("div", { width: 34, height: 34, borderRadius: 999, background: VERRES[i % VERRES.length], border: "4px solid #fff", marginRight: 14 })));
    return this.cadre([
      h("div", { justifyContent: "space-between", alignItems: "center" }, this.marque(), h("div", { fontSize: 26, color: DOUX }, dateLongue(jour))),
      h("div", { marginTop: 80 }, this.surtitre("Une dizaine pour aujourd'hui")),
      h("div", { marginTop: 24, fontSize: 32, color: TEXTE }, `${z.serie} · ${z.rang === 1 ? "1er" : z.rang + "e"} mystère`),
      this.titre(z.titre, z.titre.length > 28 ? 82 : 98, { marginTop: 14 }),
      h("div", { marginTop: 40 }, grains),
      h("div", { marginTop: 40 }, this.pastille()),
      h("div", { marginTop: "auto" }, this.voile([
        h("div", { fontSize: 26, color: DOUX }, "À l'intention de"),
        h("div", { marginTop: 6, fontFamily: "Crimson", fontStyle: "italic", fontSize: 54, color: "#fff" }, z.intention)])),
    ], { vitrail: { cx: 1080 + 60, cy: 1350 + 60, R: 820, n: 34, r0: 0, fondu: 0.95, debut: 0 } });
  }
  meditationDizaine(z) {
    return this.cadre([
      this.surtitre("Méditer le mystère", 22),
      this.titre(z.titre, 60, { marginTop: 30, lineHeight: 1.08 }),
      h("div", { marginTop: 10, fontFamily: "Crimson", fontStyle: "italic", fontSize: 36, color: DOUX }, z.ref.startsWith("CEC") ? `Catéchisme de l'Église catholique, ${z.ref.slice(4)}` : z.ref),
      h("div", { marginTop: 46, fontFamily: "Crimson", fontSize: 46, lineHeight: 1.38, color: CREME }, z.med),
      h("div", { marginTop: 50, borderLeft: `6px solid ${this.p.accent}`, paddingLeft: 28, flexDirection: "column" },
        h("div", { fontSize: 26, color: DOUX }, "Fruit du mystère"),
        h("div", { marginTop: 6, fontFamily: "Crimson", fontWeight: 600, fontSize: 48, color: "#fff" }, z.fruit.replace(/^./, (c) => c.toUpperCase()))),
      this.pied(),
    ], { vitrail: this.coin() });
  }
  commentPrier(z) {
    const ligne = (n, texte, sous, c) => h("div", { alignItems: "center", marginBottom: 34 },
      h("div", { width: 92, height: 92, borderRadius: 999, background: c, border: "5px solid #fff", alignItems: "center", justifyContent: "center", fontFamily: "Inter", fontWeight: 700, fontSize: 36, color: "#fff" }, n),
      h("div", { marginLeft: 32, flexDirection: "column" }, h("div", { fontFamily: "Crimson", fontWeight: 600, fontSize: 48, color: "#fff" }, texte), sous ? h("div", { marginTop: 4, fontSize: 26, color: DOUX }, sous) : null));
    return this.cadre([
      this.surtitre("Comment prier la dizaine", 22),
      h("div", { marginTop: 30, fontSize: 32, lineHeight: 1.45, color: TEXTE, marginBottom: 54 }, `Annonce le mystère : « ${z.titre} », puis confie ton intention.`),
      ligne("1", "Notre Père", null, VERRES[0]),
      ligne("10", "Je vous salue Marie", "en méditant le mystère", VERRES[2]),
      ligne("1", "Gloire au Père", null, VERRES[3]),
      ligne("+", "Ô mon Jésus", "prière de Fatima, si tu le souhaites", VERRES[5]),
      this.pied("Prie-la avec Salve, l'appli gratuite"),
    ], { vitrail: this.coin() });
  }

  // ---------- Stories 1080×1920 ----------
  story(enfants, vitrail) { return this.cadre(enfants, { l: 1080, haut: 1920, pad: 96, vitrail }); }
  enTete(jour) { return h("div", { marginTop: 50, justifyContent: "space-between", alignItems: "center" }, this.marque(40), jour ? h("div", { fontSize: 30, color: DOUX }, dateLongue(jour)) : null); }
  storyParole(d) {
    return this.story([
      this.enTete(d.jour),
      h("div", { marginTop: 120 }, this.surtitre("La parole du jour", 30)),
      h("div", { marginTop: 40, fontFamily: "Crimson", fontWeight: 600, fontSize: d.evangile.titre.length > 90 ? 78 : 94, lineHeight: 1.1, color: "#fff" }, `« ${d.evangile.titre} »`),
      h("div", { marginTop: 36, fontFamily: "Crimson", fontStyle: "italic", fontSize: 42, color: TEXTE }, `${d.evangile.intro} · ${d.evangile.ref}`),
      h("div", { marginTop: 50 }, this.pastille()),
      h("div", { marginTop: 24, fontSize: 32, color: "#fff", fontWeight: 600 }, "L'Évangile et sa méditation sont sur notre fil."),
    ], { cx: 540, cy: 1920 + 200, R: 950, n: 34, r0: 300, fondu: 0.9 });
  }
  storySaint(d) {
    const s = d.saints;
    return this.story([
      this.enTete(d.jour),
      h("div", { marginTop: 120 }, this.surtitre(s.length > 1 ? "Les saints du jour" : "Le saint du jour", 30)),
      h("div", { marginTop: 30, fontSize: 36, color: TEXTE }, "Aujourd'hui, l'Église fête"),
      ...s.slice(0, 3).map((x, i) => h("div", { marginTop: i ? 44 : 24, flexDirection: "column" },
        this.titre(x.nom, s.length > 1 ? 74 : 96, { lineHeight: 1.05 }),
        x.degre ? h("div", { marginTop: 10, fontSize: 30, color: DOUX }, x.degre) : null)),
      h("div", { marginTop: "auto", marginBottom: 60, fontFamily: "Crimson", fontStyle: "italic", fontSize: 46, color: this.p.accent }, s.every((x) => /^(Saint|Sainte|Saints|Saintes|Bienheureu)/.test(x.nom)) ? (s.length === 1 && s[0].nom.length < 42 ? `${s[0].nom.replace(/,.*$/, "")}, priez pour nous.` : "Priez pour nous.") : "Prions avec toute l'Église."),
    ], { cx: 1080 + 80, cy: 1920 + 80, R: 1100, n: 34, r0: 0, fondu: 0.95 });
  }
  // Une story par saint, avec son histoire
  storyUnSaint(d, x, n, total) {
    const long = (x.histoire || "").length;
    return this.story([
      h("div", { marginTop: 50, justifyContent: "space-between", alignItems: "center" }, this.marque(40), h("div", { fontSize: 30, color: DOUX }, total > 1 ? `${dateLongue(d.jour)} · ${n}/${total}` : dateLongue(d.jour))),
      h("div", { marginTop: 90 }, this.surtitre(x.calendrier ? "Le saint du calendrier" : "Le saint du jour", 30)),
      this.titre(x.nom, x.nom.length > 34 ? 72 : 88, { marginTop: 26, lineHeight: 1.05 }),
      x.degre ? h("div", { marginTop: 14, fontSize: 30, color: DOUX }, x.degre) : null,
      x.histoire ? h("div", { marginTop: 50, fontSize: long > 560 ? 33 : 37, lineHeight: 1.5, color: TEXTE }, x.histoire) : null,
      h("div", { marginTop: "auto", marginBottom: 60, flexDirection: "column" },
        h("div", { fontFamily: "Crimson", fontStyle: "italic", fontSize: 46, color: this.p.accent }, /^(Saint|Sainte|Bienheureu)/.test(x.nom) ? `${x.nom.replace(/,.*$/, "")}, priez pour nous.` : "Prions avec toute l'Église."),
        x.histoire ? h("div", { marginTop: 18, fontSize: 22, color: DOUX }, "Histoire : Wikipédia (CC BY-SA)") : null),
    ], { cx: 1080 + 40, cy: 1920 + 40, R: 520, n: 20, r0: 0, fondu: 1, debut: 0 });
  }
  storyMysteres(m, jour) {
    const { nomJour } = laDate(jour);
    return this.story([
      this.enTete(jour),
      h("div", { marginTop: 110 }, this.surtitre(`Nous sommes ${nomJour}`, 30)),
      this.titre(m.nom, 104, { marginTop: 24, lineHeight: 1 }),
      h("div", { marginTop: 60, flexDirection: "column" }, ...m.liste.map((x, i) => h("div", { alignItems: "center", marginBottom: 30 },
        h("div", { width: 66, height: 66, borderRadius: 999, background: VERRES[i % VERRES.length], border: "4px solid #fff", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 30, color: "#fff" }, String(i + 1)),
        h("div", { marginLeft: 28, fontFamily: "Crimson", fontSize: 50, color: CREME }, x.titre)))),
      h("div", { marginTop: 30, fontSize: 32, color: "#fff", fontWeight: 600 }, "Une dizaine aujourd'hui ? On t'en propose une sur notre fil."),
    ], { cx: -60, cy: 1920 + 60, R: 1000, n: 30, r0: 0, fondu: 0.95, debut: 0, decale: 2 });
  }
  storyAppli() {
    return this.story([
      this.enTete(null),
      h("div", { marginTop: 1000, flexDirection: "column", alignItems: "center", textAlign: "center" },
        this.titre("Prie le chapelet", 96, { textAlign: "center" }),
        this.titre("avec Salve", 96, { textAlign: "center", color: this.p.accent }),
        h("div", { marginTop: 26, fontSize: 36, lineHeight: 1.4, color: TEXTE, textAlign: "center" }, "Mystères du jour, voix qui prie avec toi, saints, Évangile et catéchisme."),
        h("div", { marginTop: 20, fontSize: 34, fontWeight: 700, color: "#fff" }, "Gratuit sur iPhone et Android"),
        h("div", { marginTop: 8, fontSize: 28, color: DOUX }, "Téléphone, tablette et Android TV"),
        h("div", { marginTop: 44 }, this.badges(84))),
      h("div", { marginTop: "auto", marginBottom: 50, justifyContent: "center", fontSize: 30, color: DOUX }, "Lien en bio · salve-rosaire.fr"),
    ], { cx: 540, cy: 560, R: 900, n: 30, r0: 230, fondu: 0.92 });
  }

  // ---------- Annonce ponctuelle : Salve arrive sur Android ----------
  // Appareils dessinés (pas de photo de produit), avec l'écran d'ouverture de Salve.
  ecran(l, haut) {
    const r = Math.min(l, haut) * 0.26;
    return img(VITRAIL({ l: Math.round(l), haut: Math.round(haut), cx: l / 2, cy: haut / 2, R: Math.hypot(l, haut) / 2, n: 24, r0: r, fondu: 0.75 }), { width: l, height: haut, background: NUIT });
  }
  appareil(type, echelle = 1) {
    const c = "#05091A", bord = 3 * echelle;
    const cadre = (l, haut, b, rayon, rEcran) => h("div", { width: l, height: haut, background: c, borderRadius: rayon, padding: b, border: `${bord}px solid #ffffff` },
      h("div", { borderRadius: rEcran, overflow: "hidden" }, this.ecran(l - 2 * b - 2 * bord, haut - 2 * b - 2 * bord)));
    if (type === "telephone") return cadre(210 * echelle, 440 * echelle, 10 * echelle, 38 * echelle, 28 * echelle);
    if (type === "tablette") return cadre(420 * echelle, 560 * echelle, 16 * echelle, 34 * echelle, 18 * echelle);
    return h("div", { flexDirection: "column", alignItems: "center" },
      cadre(720 * echelle, 405 * echelle, 10 * echelle, 12 * echelle, 4 * echelle),
      h("div", { width: 26 * echelle, height: 40 * echelle, background: "#fff" }),
      h("div", { width: 260 * echelle, height: 12 * echelle, borderRadius: 6 * echelle, background: "#fff" }));
  }
  annonceCouverture() {
    return this.cadre([
      h("div", { justifyContent: "space-between", alignItems: "center" }, this.marque(), h("div", { background: "#fff", color: NUIT, borderRadius: 8, padding: "8px 16px", fontSize: 22, fontWeight: 700, letterSpacing: 2 }, "NOUVEAU")),
      this.titre("Salve arrive", 112, { marginTop: 60 }),
      this.titre("sur Android", 112, { color: this.p.accent }),
      h("div", { marginTop: 24, fontSize: 34, lineHeight: 1.4, color: TEXTE, maxWidth: 820 }, "Sur ton téléphone, ta tablette et ta télé Android TV. Toujours gratuit, sans pub."),
      h("div", { marginTop: "auto", alignItems: "flex-end", justifyContent: "center" }, this.appareil("tablette", 0.86), h("div", { width: 34 }), this.appareil("telephone", 1.08)),
      h("div", { height: 20 }),
    ], { vitrail: { cx: 540, cy: 1350 + 60, R: 820, n: 34, r0: 0, fondu: 0.95 } });
  }
  annoncePoche() {
    const point = (t, i) => h("div", { alignItems: "center", marginBottom: 24 }, h("div", { width: 22, height: 22, borderRadius: 999, background: VERRES[i], border: "3px solid #fff", marginRight: 24 }), h("div", { fontSize: 34, color: TEXTE }, t));
    return this.cadre([
      this.surtitre("Téléphone et tablette", 22),
      this.titre("Le chapelet partout avec toi", 74, { marginTop: 26, lineHeight: 1.06 }),
      h("div", { marginTop: 44, flexDirection: "column" },
        point("Les mystères du jour, grain après grain", 0), point("Une voix qui prie avec toi", 2),
        point("L'Évangile du jour et sa méditation", 3), point("Les saints, le catéchisme, tes médailles", 5)),
      h("div", { marginTop: "auto", justifyContent: "center", alignItems: "flex-end" }, this.appareil("tablette", 0.7), h("div", { width: 30 }), this.appareil("telephone", 0.95)),
      h("div", { height: 30 }),
      this.pied(),
    ], { vitrail: this.coin() });
  }
  annonceTele() {
    return this.cadre([
      this.surtitre("Android TV", 22),
      this.titre("Prier ensemble, sur grand écran", 74, { marginTop: 26, lineHeight: 1.06 }),
      h("div", { marginTop: 28, fontSize: 32, lineHeight: 1.45, color: TEXTE }, "Le chapelet en famille dans le salon, avec ton téléphone comme télécommande. Et des jeux de la foi à plusieurs, chacun sur son téléphone."),
      h("div", { marginTop: "auto", justifyContent: "center" }, this.appareil("tele", 1.1)),
      h("div", { height: 36 }),
      this.pied(),
    ], { vitrail: this.coin() });
  }
  annonceFin() {
    return this.cadre([
      h("div", { flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "flex-end", textAlign: "center", paddingBottom: 40 },
        this.titre("Télécharge Salve", 84, { textAlign: "center" }),
        h("div", { marginTop: 18, fontSize: 32, color: TEXTE, textAlign: "center" }, "Gratuit, sans pub, sur iPhone et Android."),
        h("div", { marginTop: 44 }, this.badges(84))),
      h("div", { justifyContent: "center", fontSize: 26, color: DOUX }, "Lien en bio · salve-rosaire.fr"),
    ], { vitrail: { cx: 540, cy: 420, R: 760, n: 30, r0: 200, fondu: 0.9 } });
  }
  storyAnnonce() {
    return this.story([
      h("div", { marginTop: 50, justifyContent: "space-between", alignItems: "center" }, this.marque(44), h("div", { background: "#fff", color: NUIT, borderRadius: 8, padding: "8px 18px", fontSize: 26, fontWeight: 700, letterSpacing: 2 }, "NOUVEAU")),
      this.titre("Salve arrive", 124, { marginTop: 100 }),
      this.titre("sur Android", 124, { color: this.p.accent }),
      h("div", { marginTop: 30, fontSize: 40, lineHeight: 1.4, color: TEXTE }, "Téléphone, tablette et Android TV. Gratuit, sans pub."),
      h("div", { marginTop: "auto", alignItems: "flex-end", justifyContent: "center" }, this.appareil("tablette", 0.95), h("div", { width: 36 }), this.appareil("telephone", 1.2)),
      h("div", { marginTop: 70, justifyContent: "center" }, this.badges(88)),
      h("div", { marginTop: 28, marginBottom: 50, justifyContent: "center", fontSize: 30, color: DOUX }, "Lien en bio · salve-rosaire.fr"),
    ], { cx: 540, cy: 1920 + 120, R: 1150, n: 36, r0: 0, fondu: 0.95 });
  }
}
