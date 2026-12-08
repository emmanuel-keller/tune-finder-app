import {ui} from './scripts/docs-ui.mjs';
import { mkdir, readFile, writeFile } from "node:fs/promises";

const origin = "https://tunefinder.app";
const locales = {
  de: {
    title: "TuneFinder — Jeden Titel sofort finden",
    description:
      "TuneFinder findet Jazz-Titel in deinen eigenen Leadsheet-Büchern und öffnet direkt die richtige PDF-Seite.",
    label: "Deutsch",
  },
  es: {
    title: "TuneFinder — Encuentra cualquier tema al instante",
    description:
      "TuneFinder encuentra temas de jazz en tus propios libros y abre directamente la página correcta del PDF.",
    label: "Español",
  },
  fr: {
    title: "TuneFinder — Trouvez chaque morceau instantanément",
    description:
      "TuneFinder retrouve les morceaux de jazz dans vos propres recueils et ouvre directement la bonne page du PDF.",
    label: "Français",
  },
  it: {
    title: "TuneFinder — Trova subito qualsiasi brano",
    description:
      "TuneFinder trova i brani jazz nei tuoi libri e apre direttamente la pagina corretta del PDF.",
    label: "Italiano",
  },
  pt: {
    title: "TuneFinder — Encontre qualquer tema de imediato",
    description:
      "O TuneFinder encontra temas de jazz nos seus próprios livros e abre diretamente a página certa do PDF.",
    label: "Português",
  },
};

const termsLabels = {de: "Nutzungsbedingungen (Englisch)", es: "Condiciones de uso (inglés)", fr: "Conditions d’utilisation (anglais)", it: "Termini di servizio (inglese)", pt: "Termos de utilização (inglês)"};

// Render the French landing and download copy in HTML, including without JavaScript.
const frenchLandingCopy = new Map([
  ["Features", "Fonctionnalités"],
  ["How to use", "Mode d’emploi"],
  ["Support", "Assistance"],
  ["Get the app", "Télécharger"],
  ["Your songbook, searchable", "Vos recueils, à portée de main"],
  ["Find the tune. Play the music.", "Trouvez le morceau. Jouez."],
  [
    "TuneFinder puts every tune in your own lead-sheet books at your fingertips, then takes you straight to the right PDF page.",
    "Recherchez un morceau dans vos propres recueils et ouvrez directement la bonne page du PDF.",
  ],
  ["Download TuneFinder", "Télécharger TuneFinder"],
  ["See how it works", "Voir comment ça marche"],
  ["· Available for iPhone, iPad and Android", "· Disponible sur iPhone, iPad et Android"],
  ["Songbook", "Recueil"],
  ["Find any tune across your imported books.", "Retrouvez un morceau dans vos recueils importés."],
  ["18 matches", "18 résultats"],
  ["Your next tune is already in the book.", "Votre prochain morceau est déjà dans le recueil."],
  [
    "Download TuneFinder and make your own songbook library easier to use.",
    "Téléchargez TuneFinder pour retrouver plus facilement vos morceaux dans vos recueils.",
  ],
  ["Download on the", "Disponible sur"],
  ["Get it on", "Disponible sur"],
]);

function localizeFrenchLanding(html) {
  const bodyStart = html.indexOf("<body>");
  const head = html.slice(0, bodyStart);
  const body = html.slice(bodyStart)
    .replace(/>([^<>]+)(?=<)/g, (match, text) => {
      const translated = frenchLandingCopy.get(text.trim().replace(/\s+/g, " "));
      return translated ? `>${text.replace(text.trim(), translated)}` : match;
    })
    .replace('aria-label="TuneFinder home"', 'aria-label="Accueil de TuneFinder"')
    .replace('aria-label="Main navigation"', 'aria-label="Navigation principale"')
    .replace('aria-label="Choose language"', 'aria-label="Choisir la langue"')
    .replace('aria-label="TuneFinder app search interface preview"', 'aria-label="Aperçu de la recherche dans TuneFinder"')
    .replace(
      /(<p class="guide-note">[^<]*<\/p>)/,
      '$1\n              <a href="/fr/docs/import-pdf/">Importer et partager un PDF</a>'
    );
  return head + body;
}

const source = await readFile(new URL("index.html", import.meta.url), "utf8");
for (const [locale, meta] of Object.entries(locales)) {
  const url = `${origin}/${locale}/`;
  let html = source
    .replace('<html lang="en">', `<html lang="${locale}">`)
    .replace(/<title>.*?<\/title>/, `<title>${meta.title}</title>`)
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]+("\s*\/?>)/,
      `$1${meta.description}$2`
    )
    .replace(
      '<link rel="canonical" href="https://tunefinder.app/" />',
      `<link rel="canonical" href="${url}" />`
    )
    .replace(
      '<meta property="og:url" content="https://tunefinder.app/" />',
      `<meta property="og:url" content="${url}" />`
    )
    .replace(
      '<summary aria-label="Choose language">English</summary>',
      `<summary aria-label="Choose language">${meta.label}</summary>`
    )
    .replaceAll("/screenshots/en/", `/screenshots/${locale}/`)
    .replaceAll('href="/docs/"', `href="/${locale}/docs/"`)
    .replaceAll('class="documentation-link">Documentation', `class="documentation-link">${ui[locale].docs}`);
  html = html.replace('class="terms-link" lang="en">Terms of Service', `class="terms-link" lang="en">${termsLabels[locale]}`);
  if (locale === "fr") html = localizeFrenchLanding(html);
  await mkdir(new URL(`${locale}/`, import.meta.url), { recursive: true });
  await writeFile(new URL(`${locale}/index.html`, import.meta.url), html);
}
