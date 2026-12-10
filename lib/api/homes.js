import { cacheLife } from "next/cache";

const API_URL = "https://dinmaegler.up.railway.app";

export async function getHomesCount() {
    const res = await fetch(`${API_URL}/homes/count`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error(`Failed to fetch homes count: ${res.status}`);
    const json = await res.json();
    return json.data.count;
}

async function fetchData(path) {
    const res = await fetch(`${API_URL}${path}`);
    if (!res.ok) throw new Error(`Failed to fetch ${path}: ${res.status}`);
    return (await res.json()).data;
}

// livingspace is only on the detail endpoint, so merge it into the list items.
export async function getHomes(limit) {
    "use cache";
    cacheLife("minutes");

    const homes = await fetchData(limit ? `/homes?limit=${limit}` : "/homes");
    const details = await Promise.all(homes.map((home) => fetchData(`/homes/${home.slug}`)));
    return homes.map((home, i) => ({ ...home, livingspace: details[i].livingspace }));
}
