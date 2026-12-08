import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("the generated French homepage has localized navigation, hero and download links without scripts", async () => {
  const [french, english, guide] = await Promise.all([
    read("fr/index.html"),
    read("index.html"),
    read("fr/docs/import-pdf/index.html"),
  ]);

  assert.match(french, /<html lang="fr">/);
  assert.match(french, /aria-label="Navigation principale"/);
  assert.match(french, /href="#guide">Mode d’emploi<\/a/);
  assert.match(french, /<h1 id="hero-heading">Trouvez le morceau\. Jouez\.<\/h1>/);
  assert.match(french, /href="#download">Télécharger TuneFinder<\/a/);
  assert.match(french, /href="\/fr\/docs\/import-pdf\/">Importer et partager un PDF<\/a>/);
  assert.match(guide, /<title>Importer et partager un PDF/);
  assert.match(french, /Disponible sur<strong>App Store<\/strong>/);
  assert.match(french, /Disponible sur<strong>Google Play<\/strong>/);
  assert.doesNotMatch(french, />Find the tune\. Play the music\.<\/h1>/);

  const storeLinks = (html) => html.match(/href="https:\/\/(?:apps\.apple\.com|play\.google\.com)\/[^"]+"/g);
  assert.equal(storeLinks(english).length, 2);
  assert.deepEqual(storeLinks(french), storeLinks(english));
  assert.match(french, /<link rel="canonical" href="https:\/\/tunefinder\.app\/fr\/" \/>/);
  assert.deepEqual(
    french.match(/<link rel="alternate" hreflang="[^"]+" href="[^"]+" \/>/g),
    english.match(/<link rel="alternate" hreflang="[^"]+" href="[^"]+" \/>/g),
  );
  assert.equal(
    french.match(/<meta name="application-version" content="[^"]+" \/>/)?.[0],
    english.match(/<meta name="application-version" content="[^"]+" \/>/)?.[0],
  );
});
