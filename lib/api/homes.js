import { cacheLife } from "next/cache"; // styrer hvor længe data huskes (cache)

export const API_URL = "https://dinmaegler.up.railway.app"; // ét sted at skifte API-adresse (bruges også af auth.js)

// TRÆK SAMMEN MED (hele filen): next.config.ts (cacheComponents: true kræves for "use cache") · lib/api/auth.js (bruger API_URL)

// [UDTRÆK-FUNKTION] fetchData – henter JSON fra API'et og returnerer .data (null ved 404, fejl ved andre fejl)
// bruges af: getHomesCount, getHomes, getHome (denne fil) · lib/api/agents.js
export async function fetchData(path) {
    const res = await fetch(`${API_URL}${path}`); // kald API'et
    if (res.status === 404) return null; // findes ikke -> null
    if (!res.ok) throw new Error(`Fejl ved hentning af ${path}: ${res.status}`); // anden fejl -> stop
    return (await res.json()).data; // API'et pakker svaret ind i { data }
}

// [UDTRÆK-FUNKTION] getHomesCount – antal boliger til salg (cachet)
// bruges af: components/hero/Hero.jsx · components/about/About.jsx
export async function getHomesCount() {
    "use cache"; // Next gemmer resultatet
    cacheLife("minutes"); // ...i få minutter
    return (await fetchData("/homes/count")).count;
}

// [UDTRÆK-FUNKTION] getHomes – liste af boliger, evt. begrænset med limit (cachet)
// bruges af: app/boliger/page.js · components/featured/FeaturedHomes.jsx · app/boliger/[slug]/page.js (generateStaticParams)
export async function getHomes(limit) {
    "use cache";
    cacheLife("minutes");
    return fetchData(limit ? `/homes?limit=${limit}` : "/homes");
}

// [UDTRÆK-FUNKTION] getHome – én bolig ud fra slug, null hvis den ikke findes (cachet)
// bruges af: app/boliger/[slug]/page.js
export async function getHome(slug) {
    "use cache";
    cacheLife("minutes");
    return fetchData(`/homes/${slug}`);
}
