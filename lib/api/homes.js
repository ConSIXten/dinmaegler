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

export async function getHomes(limit) {
    "use cache";
    cacheLife("minutes");

    return fetchData(limit ? `/homes?limit=${limit}` : "/homes");
}

export async function getHome(slug) {
    "use cache";
    cacheLife("minutes");

    const res = await fetch(`${API_URL}/homes/${slug}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Failed to fetch home ${slug}: ${res.status}`);
    return (await res.json()).data;
}
