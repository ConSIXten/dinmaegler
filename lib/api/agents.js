import { cacheLife } from "next/cache";
import { fetchData } from "./homes";

// [UDTRÆK-FUNKTION] getAgents – liste af mæglere, evt. begrænset med limit (cachet)
// TRÆK SAMMEN MED: lib/api/homes.js (fetchData) · bruges af components/team/Team.jsx, app/maeglere/page.js og app/maeglere/[slug]/page.js
export async function getAgents(limit) {
    "use cache";
    cacheLife("minutes");
    return fetchData(limit ? `/agents?limit=${limit}` : "/agents");
}

// [UDTRÆK-FUNKTION] getAgent – én mægler ud fra slug, null hvis den ikke findes (cachet)
// bruges af: app/maeglere/[slug]/page.js
export async function getAgent(slug) {
    "use cache";
    cacheLife("minutes");
    return fetchData(`/agents/${slug}`);
}
