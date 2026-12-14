import { API_URL } from "./homes";

// TRÆK SAMMEN MED (hele filen): lib/api/homes.js (API_URL) · bruges af lib/api/auth.js (login/register) og lib/api/newsletter.js (subscribe)

// DATA: feltnavne fra API'et -> danske navne i fejlbeskeder
const fieldNames = { name: "Navn", email: "Email", password: "Password" };

// [UDTRÆK-FUNKTION] fieldError – oversætter API'ets engelske valideringsfejl: "Too small: ... >=6 characters" -> "Password skal være mindst 6 tegn"
// bruges af: post (denne fil)
const fieldError = (field, msg) => {
    const min = msg.match(/>=(\d+) characters/)?.[1]; // tallet i ">=6 characters"
    return `${fieldNames[field] ?? field} ${min ? `skal være mindst ${min} tegn` : "er ugyldig"}`;
};

// [UDTRÆK-FUNKTION] post – sender JSON til API'et; returnerer { data } ved succes ellers { error } med en læsbar dansk besked
// bruges af: lib/api/auth.js · lib/api/newsletter.js
export async function post(path, body) {
    const res = await fetch(`${API_URL}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({})); // svaret er ikke altid JSON
    if (res.ok) return { data: json };
    if (res.status === 401) return { error: "Forkert email eller adgangskode" };
    // API'et svarer 500 hvis emailen allerede er oprettet/tilmeldt
    if (res.status >= 500) return { error: "Noget gik galt – emailen er måske allerede i brug" };
    // valideringsfejl: { errors: { fieldErrors: { password: ["Too small ..."] } } } -> "Password skal være mindst 6 tegn"
    const fields = Object.entries(json.errors?.fieldErrors ?? {}).map(([f, m]) => fieldError(f, m[0]));
    return { error: fields.join(", ") || (res.status === 400 ? "Ugyldige oplysninger" : "Noget gik galt – prøv igen") }; // API'ets engelske tekst vises aldrig
}
