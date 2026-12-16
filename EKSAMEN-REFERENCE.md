# Reference: Din Mægler – genskab og tilpas modulerne

Alle filer herunder er kopieret **ordret** fra det fungerende projekt (Next.js 16, React 19, Tailwind 4, react-icons, zod 4).
Kommentarerne i koden forklarer hver kodeblok. `[UDTRÆK-KOMPONENT]` / `[UDTRÆK-FUNKTION]` markerer det, der kan trækkes ud, og `TRÆK SAMMEN MED` viser hvilke filer der skal med.

## Sådan bruger du filen
1. Opret projektet og installer pakkerne (afsnit 0).
2. Læg `next.config.ts` og CSS ind (afsnit 0) – ellers virker `"use cache"`, billeder og prisslideren ikke.
3. Genskab modulerne **i rækkefølge** (A → H). Hvert modul bygger på de forrige. Test efter hvert modul.
4. Ret alle punkter markeret **ÆNDR** i modulets note – det er kun dér, din opgave og dit API adskiller sig.

## Hvad er API-specifikt (det skal du ændre til din opgave)

| Hvad | Hvor | Ændr til |
|---|---|---|
| API-adresse | `API_URL` i `lib/api/homes.js` | din API-adresse |
| Billed-URL | `homeImageUrl` i `lib/api/images.js` + `images.remotePatterns` i `next.config.ts` | din billed-sti/-server |
| Endpoints | `/homes`, `/homes/:slug`, `/homes/count`, `/agents`, `/agents/:slug` | dine ressourcer (fx `/products`) |
| Svar-format | `fetchData` returnerer `(await res.json()).data` | ret hvis dit API ikke pakker svaret i `{ data }` |
| Felter på en bolig | `home.address1`, `.price`, `.rooms`, `.thumbnail.path`, `.images[]`, `.agent` ... i `HomeCard`, `HomeDetails`, `DetailsHero`, `HomesBrowser` | dine feltnavne (søg efter `home.`) |
| Felter på en mægler | `agent.name`, `.title`, `.phone`, `.email`, `.image.path` i `TeamCard`, `AgentCard` | dine feltnavne (søg efter `agent.`) |
| Valideringsregler | `lib/schemas.js` (zod): `loginSchema`, `registerSchema`, `subscribeSchema`, `messageSchema`, `sessionSchema` | dine felter, regler og danske fejlbeskeder |
| Login/opret | `/auth/login`, `/auth/register` i `lib/api/auth.js`; svar `{ user: { name, accessToken, validUntil } }` (tjekkes af `sessionSchema`) | dine endpoints og svar-felter |
| Cookies | `token` og `name` i `startSession`/`logout`/`getUserName` | dine navne |
| Nyhedsbrev / kontakt | `/subscribers`, `/messages` med `{ email }` / `{ name, email, subject, message }` | dine endpoints og felter |
| Fejlformat | `post()` i `lib/api/post.js` forstår `{ errors: { fieldErrors } }`, 401 og 5xx | tilpas til dit API's fejlformat |
| Tekster/farver | `#162A41` (mørkeblå) og danske tekster i JSX | dine |

## Tre mønstre (forstå disse, så er resten variationer)
1. **Server-komponent der henter data** – `async function`, `await getHomes()`, send data som props til et kort (`FeaturedHomes`, `Team`, `About`, siderne).
2. **Klient-komponent med state** – `"use client"` øverst, `useState`, `onChange`/`onClick` (`HomesBrowser`, `Header`, `HomeViewer`).
3. **Formular + server action + zod** – klient-komponent med `useActionState(action, {})` og `<form action={formAction}>`; action ligger i en `"use server"`-fil, validerer med `parseForm(skema, formData)` og kalder derefter API'et via `post()` (`AuthForm`, `Newsletter`, `ContactForm`).

## Validering med zod (kort)
- Reglerne står ét sted: `lib/schemas.js`. Et skema beskriver felterne (`z.object({ email: z.email("besked"), ... })`); `.refine` bruges til regler på tværs af felter (fx password = bekræft password).
- `parseForm(skema, formData)` returnerer `{ data }` eller `{ error, values }` (første fejl + det brugeren skrev, aldrig adgangskoder).
- Server action: `const { data, error, values } = parseForm(skema, formData); if (error) return { error, ...values };` → først derefter `post(...)`.
- HTML-attributter på inputfelter (`required`, `minLength`, `type="email"`) giver hurtigt svar i browseren; zod er det autoritative tjek på serveren.

## Typiske fejl
- `"use cache"` kræver `cacheComponents: true` i `next.config.ts`.
- `next/image` med eksterne billeder kræver `images.remotePatterns`.
- Filnavne er case-sensitive på serveren (`Dinmaegler-logo.png` ≠ `dinmaegler-logo.png`).
- JSX-kommentarer skal stå på egen linje som `{/* ... */}`, ellers kan de give et ekstra mellemrum.
- Server actions: filen skal starte med `"use server"` og må kun eksportere async-funktioner.
- I Next 16 er `params` et Promise: `const { slug } = await params`.
- zod 4: `z.email("besked")` (ikke `z.string().email()`), fejl ligger i `result.error.issues[0].message`.

---

## 0. Opsætning

**Pakker** (fra `package.json`):

```bash
npm i next@16 react react-dom react-icons zod
npm i -D tailwindcss @tailwindcss/turbopack
```

### `next.config.ts`

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      new URL("https://dinmaegler.up.railway.app/file-bucket/**"),
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
```

**ÆNDR:** hosten i `remotePatterns` til din billed-server. `cacheComponents: true` skal blive (bruges af `"use cache"`).

### `app/globals.css`

```css
@import "tailwindcss";

:root {
  --background: #ffffff;
  --foreground: #171717;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: Arial, Helvetica, sans-serif;
}

.dual-range input[type="range"] {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  background: transparent;
  appearance: none;
  pointer-events: none;
}

.dual-range input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 9999px;
  background: #c9ced6;
  cursor: pointer;
  pointer-events: auto;
}

.dual-range input[type="range"]::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border: 0;
  border-radius: 9999px;
  background: #c9ced6;
  cursor: pointer;
  pointer-events: auto;
}
```

`.dual-range` bruges kun af prisslideren i `HomesBrowser` – tag den kun med hvis du bruger den.

---

## A. Datalag og regler (lib/)

**Formål:** al kontakt til API'et, valideringsreglerne og små hjælpefunktioner. Alt andet bruger disse.

- `homes.js` – `fetchData` (GET), `getHomes`, `getHome`, `getHomesCount` (cachede med `"use cache"`).
- `agents.js` – `getAgents`, `getAgent` (samme mønster; kopiér og byt ressourcenavn).
- `images.js` – bygger billed-URL.
- `post.js` – POST med danske fejlbeskeder (bruges af alle formularer).
- `schemas.js` – **zod**-skemaer for alle formularer + `sessionSchema` + `parseForm`.
- `format.js` – `formatNumber` (dansk tal). `validity.js` – dansk valideringspop-up. `session.js` – læser navn fra cookie.

**ÆNDR:** `API_URL`, ressourcenavne (`/homes` → dit), billed-URL, `fieldNames` i `post.js`, felter og regler i `schemas.js`.

### `lib/api/homes.js`

```js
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
```

### `lib/api/agents.js`

```js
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
```

### `lib/api/images.js`

```js
// [UDTRÆK-FUNKTION] homeImageUrl – bygger den fulde billed-URL ud fra stien som API'et returnerer
// TRÆK SAMMEN MED: next.config.ts (images.remotePatterns skal tillade adressen) · bruges af HomeCard, HomeDetails, DetailsHero, HomeViewer
export const homeImageUrl = (path) => `https://dinmaegler.up.railway.app/file-bucket${path}`;
```

### `lib/api/post.js`

```js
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
```

### `lib/schemas.js`

```js
import { z } from "zod";

// ét sted for ALLE valideringsregler (zod) – bruges af server actions i lib/api/*.js
// TRÆK SAMMEN MED (hele filen): npm i zod · lib/api/auth.js · lib/api/newsletter.js · lib/api/messages.js

// DATA: genbrugte felt-regler med danske fejlbeskeder – ret teksterne her
const email = z.email("Indtast en gyldig email");
const name = z.string().trim().min(2, "Navn skal være mindst 2 tegn");
const password = z.string().min(6, "Password skal være mindst 6 tegn");

// [UDTRÆK-KOMPONENT] skemaer – ét pr. formular; z.object beskriver felterne, .refine tilføjer regler på tværs af felter
export const loginSchema = z.object({ email, password: z.string().min(1, "Udfyld password") }); // login tjekker ikke længden
export const registerSchema = z
    .object({ name, email, password, confirm: z.string() })
    .refine((d) => d.password === d.confirm, { message: "Adgangskoderne er ikke ens", path: ["confirm"] });
export const subscribeSchema = z.object({ email });
export const messageSchema = z.object({
    name,
    email,
    subject: z.string().trim().min(2, "Emne skal være mindst 2 tegn"),
    message: z.string().trim().min(2, "Besked skal være mindst 2 tegn"),
    agent: z.string(), // sendes med som skjult felt
});

// [UDTRÆK-KOMPONENT] sessionSchema – tjekker at API'ets login-svar har den form vi forventer, før cookies sættes (kaster fejl hvis ikke)
export const sessionSchema = z.object({ accessToken: z.string(), name: z.string(), validUntil: z.number() });

// [UDTRÆK-FUNKTION] parseForm – validerer formData mod et skema
// returnerer { data } (rensede værdier) eller { error: første fejlbesked, values: det brugeren skrev }
// values indeholder aldrig adgangskoder, så de ikke sendes tilbage til formularen
export function parseForm(schema, formData) {
    const result = schema.safeParse(Object.fromEntries(formData));
    if (result.success) return { data: result.data };
    const values = Object.fromEntries([...formData].filter(([key]) => !/password|confirm|^\$/.test(key)));
    return { error: result.error.issues[0].message, values };
}
```

### `lib/format.js`

```js
// [UDTRÆK-FUNKTION] formatNumber – gør et tal dansk læseligt (1234567 -> "1.234.567")
// bruges af: components/cards/HomeCard.jsx · components/details/HomeDetails.jsx · components/featured/HomesBrowser.jsx
export const formatNumber = (value) => value.toLocaleString("da-DK");
```

### `lib/validity.js`

```js
// [UDTRÆK-FUNKTION] validityProps – props til et <input> så browserens valideringspop-up er på dansk
// error = teksten når feltet er ugyldigt (for kort, forkert format); tomt felt får altid "Udfyld dette felt"
// bruges af: components/auth/AuthForm.jsx · components/newsletter/Newsletter.jsx
export const validityProps = (error) => ({
    onInvalid: (e) => e.target.setCustomValidity(e.target.validity.valueMissing ? "Udfyld dette felt" : (error ?? "Feltet er ugyldigt")),
    onInput: (e) => e.target.setCustomValidity(""), // nulstil, ellers kan formularen aldrig sendes
});
```

### `lib/session.js`

```js
import { cookies } from "next/headers";

// [UDTRÆK-FUNKTION] getUserName – navnet på den loggede bruger (fra cookie) eller undefined hvis ikke logget ind
// TRÆK SAMMEN MED: lib/api/auth.js (startSession sætter cookien "name") · components/header/AuthLink.jsx (bruger den)
export async function getUserName() {
    return (await cookies()).get("name")?.value;
}
```


---

## B. Skelet: layout, header, footer, sidebanner

**Formål:** det der vises på alle sider. `layout.js` omslutter alle sider; `PageHero` er det lille mørke sidebanner med en titel.

**Afhænger af:** modul A (`logout`/`getUserName` via `AuthLink` kræver modul G).

**ÆNDR:** logo-filnavn i `public/images`, menupunkter i `links` (Header), `contacts`/`quickLinks` (Footer), tekster, titel i `metadata`.
`TopHeader` bruger `AuthLink` (modul G) – udelad `Suspense`/`AuthLink` indtil du har login.

### `app/layout.js`

```js
// Layout: omslutter ALLE sider – header og footer vises overalt, {children} er den aktuelle side
import "./globals.css"; // globale styles (Tailwind)
import TopHeader from "../components/header/Top-header";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";

// titel/beskrivelse i browserfanen og til søgemaskiner
export const metadata = {
  title: "Din Mægler",
  description: "Din Mægler en platform for ejendomshandel",
};

export default function RootLayout({ children }) {
  return (
    <html lang="da">
      <body className="antialiased">
        {/* mørk bjælke med kontaktinfo */}
        <TopHeader />
        {/* logo + menu */}
        <Header />
        {/* her indsættes den side man er på */}
        {children}
        <Footer />
      </body>
    </html>
  );
}
```

### `components/header/Top-header.jsx`

```jsx
import { Suspense } from "react";
import { FaPaperPlane, FaPhone } from 'react-icons/fa';
import AuthLink from "./AuthLink";

// [UDTRÆK-KOMPONENT] TopHeader – mørk bjælke øverst med mail, telefon og log ind
// TRÆK SAMMEN MED: components/header/AuthLink.jsx (log ind/ud) · vises af app/layout.js
export default function TopHeader() {
    return (
        <div className="bg-[#162A41] text-white text-sm py-2">
            <div className="container mx-auto px-4 flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-1">
                <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                    <li>
                        {/* mailto: / tel: åbner mail-program / ringer på mobil */}
                        <a href="mailto:4000@dinmaegler.com" className="flex items-center space-x-2">
                            <FaPaperPlane className="w-4 h-4" aria-hidden="true" />
                            <span>4000@dinmaegler.com</span>
                        </a>
                    </li>
                    <li>
                        <a href="tel:+4570704000" className="flex items-center space-x-2">
                            <FaPhone className="w-4 h-4" aria-hidden="true" />
                            <span>+45 7070 4000</span>
                        </a>
                    </li>
                </ul>
                {/* Suspense: AuthLink læser cookies (dynamisk) – resten af siden kan stadig forudbygges */}
                <Suspense fallback={<span>Log ind</span>}>
                    <AuthLink />
                </Suspense>
            </div>
        </div>
    );
}
```

### `components/header/Header.jsx`

```jsx
"use client"; // bruger state (menu åben/lukket) -> kører i browseren

import { useState } from "react";
import Link from "next/link";
import { IoMenu } from "react-icons/io5";

// DATA: menupunkter – tilføj/ændr her
const links = [
    { label: "Boliger til salg", href: "/boliger" },
    { label: "Mæglere", href: "/maeglere" },
    { label: "Mine favoritter", href: "/#" },
    { label: "Kontakt os", href: "/#" },
];

// [UDTRÆK-KOMPONENT] Header – logo + menu; på mobil skjules menuen bag en burger-knap
// TRÆK SAMMEN MED: links-listen (denne fil) · public/images/Dinmaegler-logo.png · vises af app/layout.js
export default function Header() {
    const [open, setOpen] = useState(false); // er mobilmenuen åben?

    return (
        <header className="relative overflow-x-clip py-4 bg-white dark:bg-black">
            <nav className="container mx-auto px-4 flex flex-wrap items-center justify-between">
                <figure className="flex items-center space-x-2">
                    <Link href="/"><img src="/images/Dinmaegler-logo.png" alt="Logo" className="w-40 sm:w-60 h-auto" /></Link>
                </figure>
                {/* burger-knap: kun på mobil (md:hidden); skifter open true/false */}
                <button
                    type="button"
                    className="md:hidden p-2 text-black dark:text-gray-400"
                    aria-label="Åbn menu"
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                >
                    <IoMenu className="w-6 h-6" aria-hidden="true" />
                </button>
                {/* open styrer om listen glider ind (translate-x-0) eller er skjult; fra md og op er den altid synlig */}
                <ul className={`${open ? "translate-x-0 visible" : "translate-x-full invisible"} absolute top-full right-0 w-max z-10 flex flex-col items-end text-right gap-4 py-4 px-6 bg-white dark:bg-black shadow-md transition-transform duration-300 md:static md:w-auto md:flex-row md:items-center md:text-left md:gap-8 md:p-0 md:shadow-none md:translate-x-0 md:visible`}>
                    {/* ét menupunkt pr. element i links-listen */}
                    {links.map(({ label, href }) => (
                        <li key={label}>
                            <Link href={href} className="text-l text-black hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
                                {label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </header>
    );
}
```

### `components/header/AuthLink.jsx`

```jsx
import Link from "next/link";
import { FaUser } from "react-icons/fa";
import { logout } from "../../lib/api/auth";
import { getUserName } from "../../lib/session";

// [UDTRÆK-KOMPONENT] AuthLink – "Log ind"-link, eller navn + "Log ud"-knap når man er logget ind
// TRÆK SAMMEN MED: lib/api/auth.js (logout) · lib/session.js (getUserName) · app/login/page.js (målet for linket) · components/header/Top-header.jsx (placeres i Suspense)
export default async function AuthLink() {
    const name = await getUserName();
    const content = (
        <>
            <FaUser className="w-4 h-4" aria-hidden="true" />
            <span>{name ? `${name} · Log ud` : "Log ind"}</span>
        </>
    );
    const className = "flex items-center space-x-2";

    // form + server action: logout kører på serveren uden egen API-route
    return name ? (
        <form action={logout}>
            <button className={className}>{content}</button>
        </form>
    ) : (
        <Link href="/login" className={className}>
            {content}
        </Link>
    );
}
```

### `components/footer/Footer.jsx`

```jsx
import Link from "next/link";
import { FaMapMarkerAlt, FaPaperPlane, FaPhoneAlt } from "react-icons/fa";

// DATA: kontaktlinjer – href er valgfri (adressen er ikke et link)
const contacts = [
    { icon: <FaPhoneAlt />, label: "Ring til os", value: "+45 7070 4000", href: "tel:+4570704000" },
    { icon: <FaPaperPlane />, label: "Send en mail", value: "4000@dinmaegler.com", href: "mailto:4000@dinmaegler.com" },
    { icon: <FaMapMarkerAlt />, label: "Butik", value: "Stændertorvet 78, 4000 Roskilde" },
];

// DATA: hurtige links nederst
const quickLinks = [
    { label: "Boliger til salg", href: "/boliger" },
    { label: "Mæglere", href: "/maeglere" },
    { label: "Kontakt os", href: "/#" },
    { label: "Log ind / bliv bruger", href: "/#" },
];

// [UDTRÆK-KOMPONENT] ContactItem – rund ikon-cirkel + lille label + værdi; bliver et link hvis href er sat
// bruges af: Footer (denne fil) med listen contacts
function ContactItem({ icon, label, value, href }) {
    const content = <p className="text-xs font-medium text-[#162A41]">{value}</p>;

    return (
        <li className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#162A41] text-sm text-white">
                {icon}
            </div>
            <div>
                <p className="text-[9px] text-gray-500">{label}</p>
                {href ? <a href={href}>{content}</a> : content}
            </div>
        </li>
    );
}

// [UDTRÆK-KOMPONENT] Footer – logo, kontaktkort, quick links og copyright-bjælke
// TRÆK SAMMEN MED: contacts + quickLinks + ContactItem (denne fil) · public/images/Dinmaegler-logo.png · vises af app/layout.js
export default function Footer() {
    return (
        <footer>
            <div className="bg-slate-50 md:bg-[linear-gradient(to_bottom,#f8fafc_calc(100%_-_7rem),#ffffff_calc(100%_-_7rem))]">
                <div className="container mx-auto max-w-5xl px-4 pb-8 pt-10 md:pb-0">
                    <Link href="/">
                        <img src="/images/Dinmaegler-logo.png" alt="Din Mægler" className="h-auto w-40" />
                    </Link>
                    <p className="mt-4 max-w-lg text-xs leading-relaxed text-gray-700">
                        There are many variations of passages of Lorem Ipsum available, but the majority have suffered
                        alteration in some form, by injected humour, or randomised words.
                    </p>

                    <div className="mt-10 grid gap-8 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-16">
                        <div className="bg-white p-6 shadow-md md:mb-8">
                            {/* kontaktkortet: ContactItem pr. element i contacts */}
                            <ul className="flex flex-col gap-4">
                                {contacts.map((contact) => (
                                    <ContactItem key={contact.label} {...contact} />
                                ))}
                            </ul>
                            <p className="mt-6 text-xs leading-relaxed text-gray-700">
                                Din Mægler Roskilde, er din
                                <br />
                                boligbutik i lokalområdet.
                            </p>
                        </div>

                        <div className="flex flex-col justify-between gap-8 md:pb-8">
                            <div>
                                <h2 className="text-base text-[#162A41]">Quick Links</h2>
                                {/* ét link pr. element i quickLinks */}
                                <ul className="mt-4 flex flex-col gap-3">
                                    {quickLinks.map((link) => (
                                        <li key={link.label}>
                                            <Link href={link.href} className="text-xs text-gray-700">
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="text-gray-500">
                                <p className="text-[9px]">Medlem af</p>
                                <p className="text-2xl font-bold leading-none">DMS</p>
                                <p className="text-[10px]">Dansk Mægler Sammenslutning</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-[#162A41] py-4 text-center text-xs text-white">Layout By Jit Banik 2020</div>
        </footer>
    );
}
```

### `components/hero/PageHero.jsx`

```jsx
// [UDTRÆK-KOMPONENT] PageHero – simpelt mørkt sidebanner med en titel (props: title)
// bruges af: app/boliger/page.js · app/login/page.js · app/opret/page.js · app/maeglere/page.js
export default function PageHero({ title }) {
    return (
        <section className="bg-[#162A41] py-8 text-center">
            <h1 className="text-3xl font-bold text-white">{title}</h1>
        </section>
    );
}
```


---

## C. Forside

**Formål:** forsiden samlet af sektioner. Hver sektion er sin egen komponent; `HomeCard` genbruges på boliglisten.

**Afhænger af:** modul A. `Newsletter` hører til modul H, `TeamCard`/`Team` bruger mæglerdata.

**ÆNDR:** tekster, `public/images/hero.jpg`, `family-front.png`, `phone1.png`, `phone2.png`, feltnavne i `HomeCard`/`TeamCard`, `cards`-listen i `InfoCards`, `stores`/`phones` i `AppPromo` (app-knapperne har bevidst ingen funktion).
`Hero` sender søgetekst som `?q=` til `/boliger` (GET-formular) – `HomesBrowser` læser den.

### `app/page.js`

```js
// Forsiden: sætter sektioner sammen – hver sektion er sin egen komponent
import Hero from "../components/hero/Hero";
import About from "../components/about/About";
import InfoCards from "../components/cards/InfoCards";
import FeaturedHomes from "../components/featured/FeaturedHomes";
import Newsletter from "../components/newsletter/Newsletter";
import Team from "../components/team/Team";
import AppPromo from "../components/promo/AppPromo";

export default function Home() {
  return (
    <>
      {/* søgefelt øverst */}
      <Hero />
      {/* om os + tal */}
      <About />
      {/* tre infobokse */}
      <InfoCards />
      {/* 4 udvalgte boliger */}
      <FeaturedHomes />
      {/* nyhedsbrev (sender til API'et) */}
      <Newsletter />
      {/* tre mæglere */}
      <Team />
      {/* app-bånd (knapper uden funktion) */}
      <AppPromo />
    </>
  );
}
```

### `components/hero/Hero.jsx`

```jsx
import { getHomesCount } from "../../lib/api/homes";

// [UDTRÆK-KOMPONENT] Hero – forsidebanner med baggrundsbillede og søgeformular
// TRÆK SAMMEN MED: lib/api/homes.js (getHomesCount) · public/images/hero.jpg · components/featured/HomesBrowser.jsx (læser ?q=) · bruges af app/page.js
export default async function Hero() {
    const homesCount = await getHomesCount(); // tal i overskriften

    return (
        <section
            className="relative flex flex-col items-center justify-center gap-8 px-4 py-16 md:py-28 bg-[#162A41] bg-cover bg-center"
            style={{ backgroundImage: "url('/images/hero.jpg')" }}
        >
            {/* mørk filter over billedet så hvid tekst kan læses */}
            <div className="absolute inset-0 bg-black/30" aria-hidden="true" />
            <h1 className="relative text-3xl md:text-4xl font-bold text-white text-center">
                Søg efter din drømmebolig
            </h1>
            {/* [UDTRÆK-KOMPONENT] SearchForm – GET-formular: sender ?q=søgetekst til /boliger (ingen JS nødvendig). TRÆK SAMMEN MED: components/featured/HomesBrowser.jsx (matchesQuery læser q) */}
            <form action="/boliger" className="relative w-full max-w-xl bg-white p-6 shadow-md">
                <h2 className="text-base font-medium text-[#162A41]">
                    Søg blandt {homesCount} boliger til salg i 74 butikker
                </h2>
                <div className="mt-2 mb-4 h-0.5 w-10 bg-[#162A41]" />
                <label htmlFor="search" className="block text-xs text-[#162A41] mb-1">
                    Hvad skal din næste bolig indeholde
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                    <input
                        id="search"
                        name="q"
                        type="text"
                        placeholder="Søg på fx. glaskeramisk komfur, bryggers, kælder eller lignende"
                        className="flex-1 border border-gray-200 px-3 py-2 text-xs"
                    />
                    <button type="submit" className="bg-[#162A41] text-white text-xs px-8 py-2">
                        Søg
                    </button>
                </div>
            </form>
        </section>
    );
}
```

### `components/about/About.jsx`

```jsx
import { FaHome, FaHandHoldingUsd } from "react-icons/fa";
import { getHomesCount } from "../../lib/api/homes";

// [UDTRÆK-KOMPONENT] StatCard – ikon + tal + label, fx "4829 boliger solgt" (props: icon, value, label)
// bruges af: About (denne fil)
function StatCard({ icon, value, label }) {
    return (
        <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center bg-blue-50 text-2xl text-[#162A41]">
                {icon}
            </div>
            <div>
                <p className="text-base font-medium text-[#162A41]">{value}</p>
                <p className="text-xs text-gray-700">{label}</p>
            </div>
        </div>
    );
}

// [UDTRÆK-KOMPONENT] About – billede + tekst + to StatCards (server-komponent: henter antal boliger)
// TRÆK SAMMEN MED: StatCard (denne fil) · lib/api/homes.js (getHomesCount) · public/images/family-front.png · bruges af app/page.js
export default async function About() {
    const homesCount = await getHomesCount(); // live antal fra API'et

    return (
        <section className="container mx-auto max-w-5xl px-4 py-12 md:py-16">
            <div className="grid items-center gap-6 md:grid-cols-[minmax(0,24rem)_1fr] md:gap-8">
                <div className="w-full max-w-md mx-auto md:mx-0">
                    <img src="/images/family-front.png" alt="Familie under et hus af pap – 38+ års mæglererfaring" className="w-full h-auto" />
                </div>

                <div>
                    <h2 className="text-2xl font-bold text-[#162A41]">
                        Vi har fulgt danskerne hjem<br />i snart 4 årtier
                    </h2>
                    <h3 className="mt-6 text-base font-bold text-[#162A41]">Det synes vi siger noget om os!</h3>
                    <p className="mt-2 text-xs leading-relaxed text-gray-700">
                        It is a long established fact that a reader will be distracted by the readable content of a page when
                        looking at its layout. The point of using Lorem Ipsum is that it has normal distribution.
                    </p>
                    <p className="mt-4 text-xs leading-relaxed text-gray-700">
                        It is a long established fact that a reader will be distracted by the readable content of a page when
                        looking at its layout.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-8">
                        <StatCard icon={<FaHandHoldingUsd />} value="4829" label="boliger solgt" />
                        <StatCard icon={<FaHome />} value={homesCount} label="boliger til salg" />
                    </div>
                </div>
            </div>
        </section>
    );
}
```

### `components/cards/InfoCards.jsx`

```jsx
import { FaClipboardCheck, FaMapMarkerAlt, FaUserCheck } from "react-icons/fa";

// DATA: indholdet til de tre kort – ændr her i stedet for i markup
const cards = [
    {
        icon: <FaClipboardCheck />,
        title: "Bestil et salgstjek",
        text: "Med et Din Mægler Salgstjek bliver du opdateret på værdien af din bolig.",
    },
    {
        icon: <FaMapMarkerAlt />,
        title: "74 butikker",
        text: "Hos Din Mægler er din bolig til salg i alle vores 74 butikker, som er fordelt rundt om i Danmark.",
    },
    {
        icon: <FaUserCheck />,
        title: "Tilmeld køberkartotek",
        text: "Når du er tilmeldt vores køberkartotek, bliver du kontaktet inden en ny bolig bliver annonceret.",
    },
];

// [UDTRÆK-KOMPONENT] InfoCard – ikon i firkant + overskrift + tekst (props: icon, title, text)
// bruges af: InfoCards (denne fil)
function InfoCard({ icon, title, text }) {
    return (
        <article className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-blue-50 text-[#162A41]">{icon}</div>
            <div>
                <h3 className="text-base font-medium text-[#162A41]">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-gray-700">{text}</p>
            </div>
        </article>
    );
}

// [UDTRÆK-KOMPONENT] InfoCards – række med InfoCard lavet ud fra cards-listen
// TRÆK SAMMEN MED: cards-listen + InfoCard (begge i denne fil) · bruges af app/page.js
export default function InfoCards() {
    return (
        <section className="container mx-auto max-w-5xl px-4 pb-12">
            <div className="grid gap-8 border-t border-gray-200 pt-10 md:grid-cols-3">
                {/* {...card} sender icon, title og text videre som props */}
                {cards.map((card) => (
                    <InfoCard key={card.title} {...card} />
                ))}
            </div>
        </section>
    );
}
```

### `components/cards/HomeCard.jsx`

```jsx
import Image from "next/image"; // optimerer billeder automatisk
import Link from "next/link"; // navigation uden sideskift
import { FaRegHeart } from "react-icons/fa";
import { homeImageUrl } from "../../lib/api/images";
import { formatNumber } from "../../lib/format";

// farve pr. energimærke (A-D)
const labelColors = {
    A: "bg-[#1fa97a]",
    B: "bg-[#f2c140]",
    C: "bg-[#f39c4f]",
    D: "bg-[#ec5a5a]",
};

// [UDTRÆK-KOMPONENT] HomeCard – ét boligkort; hele kortet er et link til detaljesiden. showFavorite viser hjerte
// TRÆK SAMMEN MED: lib/format.js (formatNumber) · lib/api/images.js (homeImageUrl) · next.config.ts (images) · bruges af FeaturedHomes og HomesBrowser · linker til app/boliger/[slug]/page.js
export default function HomeCard({ home, showFavorite = false }) {
    const rooms = home.rooms.split("/")[0]; // "4/5" -> "4"

    return (
        <article className="relative overflow-hidden rounded bg-white shadow-md">
            {/* usynligt link over hele kortet (hjertet ligger over med z-10) */}
            <Link href={`/boliger/${home.slug}`} aria-label={home.address1} className="absolute inset-0 z-[1]" />
            <div className="relative h-40 sm:h-44">
                {/* fill = billedet fylder behælderen; sizes fortæller browseren hvor stort det vises */}
                <Image
                    src={homeImageUrl(home.thumbnail.path)}
                    alt={home.address1}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                />
                {showFavorite && (
                    <button
                        type="button"
                        aria-label="Tilføj til favoritter"
                        className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs text-[#162A41]"
                    >
                        <FaRegHeart />
                    </button>
                )}
            </div>
            <div className="p-4">
                <h3 className="text-sm font-medium text-[#162A41]">
                    {home.address1}
                    {home.address2 && ` • ${home.address2}`} {/* vises kun hvis den findes */}
                </h3>
                <p className="mt-1 text-xs text-gray-700">
                    {home.postalcode} {home.city}
                </p>
                <p className="mt-2 text-sm">
                    <span className="font-medium text-[#162A41]">{home.type}</span>
                    <span className="text-xs text-gray-600"> • Ejerudgift: {formatNumber(home.cost)} kr.</span>
                </p>
                <div className="mt-3 flex items-center gap-3 border-t border-gray-100 pt-3">
                    {/* energimærke-firkant; ukendt bogstav -> grå */}
                    <span
                        className={`flex h-5 w-5 items-center justify-center text-xs font-medium text-white ${labelColors[home.energylabel] ?? "bg-gray-500"}`}
                    >
                        {home.energylabel}
                    </span>
                    <span className="text-xs text-gray-600">
                        {rooms} værelser • {home.livingspace} m²
                    </span>
                    <span className="ml-auto text-sm font-medium text-[#162A41]">Kr. {formatNumber(home.price)}</span>
                </div>
            </div>
        </article>
    );
}
```

### `components/featured/FeaturedHomes.jsx`

```jsx
import Link from "next/link";
import HomeCard from "../cards/HomeCard";
import { getHomes } from "../../lib/api/homes";

// [UDTRÆK-KOMPONENT] FeaturedHomes – sektion med de 4 første boliger + knap til alle (server-komponent: henter selv data)
// TRÆK SAMMEN MED: components/cards/HomeCard.jsx · lib/api/homes.js (getHomes) · bruges af app/page.js
export default async function FeaturedHomes() {
    const homes = await getHomes(4); // kun 4 boliger

    return (
        <section className="bg-slate-50 py-12 md:py-16">
            <div className="container mx-auto max-w-5xl px-4">
                <h2 className="text-center text-2xl font-bold text-[#162A41]">Udvalgte Boliger</h2>
                <p className="mx-auto mt-4 max-w-md text-center text-xs leading-relaxed text-gray-700">
                    There are many variations of passages of Lorem Ipsum available but the this in majority have suffered
                    alteration in some
                </p>
                {/* ét HomeCard pr. bolig; key hjælper React med at holde styr på listen */}
                <div className="mt-10 grid gap-4 sm:grid-cols-2">
                    {homes.map((home) => (
                        <HomeCard key={home.id} home={home} />
                    ))}
                </div>
                <div className="mt-10 text-center">
                    <Link href="/boliger" className="inline-block bg-[#162A41] px-8 py-3 text-xs text-white">
                        Se alle boliger
                    </Link>
                </div>
            </div>
        </section>
    );
}
```

### `components/team/Team.jsx`

```jsx
import Link from "next/link";
import TeamGrid from "./TeamGrid";
import { getAgents } from "../../lib/api/agents";

// [UDTRÆK-KOMPONENT] Team – forside-sektion: overskrift, 3 mæglere (TeamGrid) og knap til /maeglere (server-komponent: henter selv data)
// TRÆK SAMMEN MED: components/team/TeamGrid.jsx · lib/api/agents.js (getAgents) · app/maeglere/page.js (målet for knappen) · bruges af app/page.js
export default async function Team() {
    const agents = await getAgents(3); // kun 3 mæglere

    return (
        <section className="container mx-auto max-w-5xl px-4 py-16 text-center">
            <h2 className="text-2xl font-bold text-[#162A41]">Mød vores engagerede medarbejdere</h2>
            <p className="mx-auto mt-4 max-w-sm text-xs leading-relaxed text-gray-700">
                Din Mægler er garant for altid veluddannet assistance i dit boligsalg. Kontakt en af vores medarbejdere.
            </p>
            <TeamGrid agents={agents} />
            <Link href="/maeglere" className="mt-10 inline-block bg-[#162A41] px-8 py-3 text-xs text-white">
                Se alle mæglere
            </Link>
        </section>
    );
}
```

### `components/team/TeamGrid.jsx`

```jsx
import TeamCard from "../cards/TeamCard";

// [UDTRÆK-KOMPONENT] TeamGrid – 3 kolonner med et TeamCard pr. mægler (props: agents)
// TRÆK SAMMEN MED: components/cards/TeamCard.jsx · bruges af components/team/Team.jsx (forsiden) og app/maeglere/page.js
export default function TeamGrid({ agents }) {
    return (
        <div className="grid gap-6 md:grid-cols-3">
            {agents.map((agent) => (
                <TeamCard key={agent.id} agent={agent} />
            ))}
        </div>
    );
}
```

### `components/cards/TeamCard.jsx`

```jsx
import Image from "next/image";
import Link from "next/link";
import { FaEnvelope, FaLinkedinIn } from "react-icons/fa";
import { homeImageUrl } from "../../lib/api/images";

// [UDTRÆK-KOMPONENT] TeamCard – mæglerkort: foto, navn, titel og to ikoner; hele kortet linker til mæglerens side (props: agent)
// TRÆK SAMMEN MED: lib/api/images.js (homeImageUrl) · next.config.ts (images) · bruges af components/team/TeamGrid.jsx · linker til app/maeglere/[slug]/page.js
export default function TeamCard({ agent }) {
    return (
        // h-full + flex-col: alle kort i en række er lige høje, og ikonerne ligger altid nederst (mt-auto)
        <article className="relative flex h-full flex-col overflow-hidden border border-gray-200 bg-white text-center shadow-sm">
            {/* usynligt link over hele kortet (mail-ikonet ligger over med z-10) */}
            <Link href={`/maeglere/${agent.slug}`} aria-label={agent.name} className="absolute inset-0 z-[1]" />
            <div className="relative aspect-[7/6]">
                <Image src={homeImageUrl(agent.image.path)} alt={agent.name} fill sizes="(min-width: 768px) 25vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-1 flex-col p-4 pb-5">
                <h3 className="text-sm font-medium text-[#162A41]">{agent.name}</h3>
                <p className="mt-1 text-xs text-gray-500">{agent.title}</p>
                {/* mail-ikonet er et rigtigt link; LinkedIn er kun design */}
                <div className="mt-auto flex justify-center gap-4 pt-3 text-xs text-[#162A41]">
                    <a href={`mailto:${agent.email}`} aria-label={`Send mail til ${agent.name}`} className="relative z-10">
                        <FaEnvelope />
                    </a>
                    <FaLinkedinIn aria-hidden="true" />
                </div>
            </div>
        </article>
    );
}
```

### `components/promo/AppPromo.jsx`

```jsx
import Image from "next/image";
import { FaApple, FaGooglePlay } from "react-icons/fa";

// DATA: app-knapperne – kun design, de har ingen funktion
const stores = [
    { name: "Google Play", icon: <FaGooglePlay /> },
    { name: "Apple Store", icon: <FaApple /> },
];

// DATA: de to telefoner (filer i public/images) – position (left) og lag (z) gør at de overlapper
const phones = [
    { src: "/images/phone1.png", className: "left-0 z-10" }, // Browse-skærmen (foran)
    { src: "/images/phone2.png", className: "left-[138px]" }, // huset (bagved)
];

// [UDTRÆK-KOMPONENT] AppPromo – mørkt bånd med tekst, app-knapper (ingen funktion) og to telefoner der er beskåret i bunden
// TRÆK SAMMEN MED: stores + phones (denne fil) · public/images/phone1.png + phone2.png · bruges af app/page.js
export default function AppPromo() {
    return (
        // ingen bund-padding: telefonerne når helt ned til sektionens kant
        <section className="bg-[#162A41] px-4 pt-12 text-white">
            {/* smalt indhold (max-w-3xl): tekst til venstre, 294px telefon-kolonne til højre (138 + 156 = begge telefoner i fuld bredde) */}
            <div className="container mx-auto grid max-w-3xl gap-10 md:grid-cols-[1fr_294px]">
                <div className="pb-12 md:self-center">
                    <h2 className="text-2xl font-bold leading-snug">
                        Hold dig opdateret
                        <br />
                        på salgsprocessen
                    </h2>
                    <p className="mt-4 max-w-sm text-xs leading-relaxed">
                        Når du sælger din bolig hos Din Mægler, kommunikerer du nemt med den ansvarlige mægler eller butik med vores app.
                        Her kan du også se statistik på interessen for din bolig i alle vores salgskanaler.
                    </p>
                    {/* type="button": ingen funktion */}
                    <div className="mt-6 flex flex-wrap gap-3">
                        {stores.map(({ name, icon }) => (
                            <button key={name} type="button" className="flex items-center gap-2 border border-white px-4 py-2 text-xs font-medium first:bg-white first:text-[#162A41]">
                                {icon} {name}
                            </button>
                        ))}
                    </div>
                </div>
                {/* telefonerne: 156px brede, højde 245px; kolonnen er præcis så bred at ingen af dem beskæres; decorative (alt tom) */}
                <div className="relative mx-auto h-[245px] w-[294px] md:mr-0">
                    {phones.map(({ src, className }) => (
                        <Image key={src} src={src} alt="" width={270} height={425} sizes="156px" className={`absolute bottom-0 h-auto w-[156px] ${className}`} />
                    ))}
                </div>
            </div>
        </section>
    );
}
```


---

## D. Boligliste med filtre

**Formål:** `/boliger` – henter alle boliger på serveren og sender dem til en klient-komponent med filtre (type, pris, søgning).

**Afhænger af:** A, `HomeCard` (C), `PageHero` (B), `.dual-range` i `globals.css` (0).

**ÆNDR:** hvilke felter der søges i (`matchesQuery`), filtrenes felter (`type`, `price`), trin på slideren (`step`).

### `app/boliger/page.js`

```js
// Boliger-siden: henter alle boliger på serveren og sender dem til HomesBrowser (filtre + kort)
import { Suspense } from "react"; // viser evt. fallback mens klient-delen loader
import PageHero from "../../components/hero/PageHero";
import HomesBrowser from "../../components/featured/HomesBrowser";
import { getHomes } from "../../lib/api/homes";

export default async function Boliger() {
    const homes = await getHomes(); // alle boliger fra API'et

    return (
        <>
            <PageHero title="Boliger til salg" />
            {/* Suspense kræves fordi HomesBrowser læser søge-parametre (useSearchParams) */}
            <Suspense>
                <HomesBrowser homes={homes} />
            </Suspense>
        </>
    );
}
```

### `components/featured/HomesBrowser.jsx`

```jsx
"use client"; // bruger state og søge-parametre -> kører i browseren

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation"; // læser ?q=... fra URL'en
import HomeCard from "../cards/HomeCard";
import { formatNumber } from "../../lib/format";

const formatPrice = (value) => `${formatNumber(value)} kr`;

// [UDTRÆK-FUNKTION] matchesQuery – sand hvis ALLE søgeord findes i boligens tekstfelter
// bruges af: HomesBrowser (denne fil)
function matchesQuery(home, words) {
    // saml felterne til én lille tekst
    const text = [home.type, home.address1, home.address2, home.postalcode, home.city, home.description]
        .join(" ")
        .toLowerCase();
    return words.every((word) => text.includes(word)); // hvert ord skal være med
}

// [UDTRÆK-KOMPONENT] HomesBrowser – filtre (type, pris, søgning) + liste af HomeCards
// TRÆK SAMMEN MED: matchesQuery (denne fil) · components/cards/HomeCard.jsx · lib/format.js · app/globals.css (.dual-range til sliderne) · app/boliger/page.js (henter homes + Suspense) · components/hero/Hero.jsx (sender ?q=)
export default function HomesBrowser({ homes }) {
    const query = (useSearchParams().get("q") ?? "").trim(); // søgetekst fra forsiden
    const words = query.toLowerCase().split(/\s+/).filter(Boolean); // "stor have" -> ["stor","have"]

    const types = [...new Set(homes.map((home) => home.type))]; // unikke ejendomstyper til dropdown
    const maxPrice = Math.ceil(Math.max(...homes.map((home) => home.price)) / 1000000) * 1000000; // højeste pris rundet op til hele mio.

    // state = værdier der ændrer sig når brugeren bruger filtrene
    const [type, setType] = useState("");
    const [minValue, setMinValue] = useState(0);
    const [maxValue, setMaxValue] = useState(maxPrice);

    // behold kun boliger der opfylder ALLE filtre
    const visibleHomes = homes.filter(
        (home) =>
            (!type || home.type === type) &&
            home.price >= minValue &&
            home.price <= maxValue &&
            matchesQuery(home, words),
    );

    return (
        <section className="container mx-auto max-w-5xl px-4 py-8">
            <h2 className="text-sm font-medium text-[#162A41]">Søg efter dit drømmehus</h2>
            <div className="mb-4 mt-1 h-0.5 w-6 bg-[#162A41]" />
            {/* viser aktiv søgning + link der rydder den */}
            {query && (
                <p className="mb-4 text-xs text-gray-700">
                    Viser boliger der matcher &quot;{query}&quot;.{" "}
                    <Link href="/boliger" className="underline">
                        Ryd søgning
                    </Link>
                </p>
            )}

            <div className="grid gap-4 sm:grid-cols-[12rem_1fr] sm:gap-8">
                {/* [UDTRÆK-KOMPONENT] TypeSelect – dropdown; value/onChange gør den "kontrolleret" af state. TRÆK SAMMEN MED: state type/setType + types ovenfor */}
                <div>
                    <label htmlFor="type" className="block text-xs text-gray-700">
                        Ejendomstype
                    </label>
                    <select
                        id="type"
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="mt-1 w-full border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700"
                    >
                        <option value="">Ejendomstype</option>
                        {types.map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                    </select>
                </div>
                {/* [UDTRÆK-KOMPONENT] PriceRange – to sliders (min/max) + udfyldt streg imellem; Math.min/max forhindrer at de krydser. TRÆK SAMMEN MED: app/globals.css (.dual-range) + state minValue/maxValue/maxPrice ovenfor */}
                <div className="max-w-md">
                    <p className="text-xs text-gray-700">Pris-interval</p>
                    <div className="dual-range relative mt-2 h-4">
                        <div className="absolute left-0 right-0 top-1/2 h-0.5 -translate-y-1/2 bg-gray-300" />
                        {/* udfyldt del: starter ved min og slutter ved max (i procent af maxPrice) */}
                        <div
                            className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-[#162A41]"
                            style={{
                                left: `${(minValue / maxPrice) * 100}%`,
                                right: `${100 - (maxValue / maxPrice) * 100}%`,
                            }}
                        />
                        <input
                            type="range"
                            min={0}
                            max={maxPrice}
                            step={100000}
                            value={minValue}
                            aria-label="Mindste pris"
                            onChange={(e) => setMinValue(Math.min(Number(e.target.value), maxValue))}
                        />
                        <input
                            type="range"
                            min={0}
                            max={maxPrice}
                            step={100000}
                            value={maxValue}
                            aria-label="Højeste pris"
                            onChange={(e) => setMaxValue(Math.max(Number(e.target.value), minValue))}
                        />
                    </div>
                    <div className="mt-1 flex justify-between text-[10px] text-gray-600">
                        <span>{formatPrice(minValue)}</span>
                        <span>{formatPrice(maxValue)}</span>
                    </div>
                </div>
            </div>

            {/* ét HomeCard pr. synlig bolig */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {visibleHomes.map((home) => (
                    <HomeCard key={home.id} home={home} showFavorite />
                ))}
            </div>
            {/* tom-tilstand når filtrene ikke matcher noget */}
            {visibleHomes.length === 0 && (
                <p className="mt-8 text-center text-sm text-gray-600">Ingen boliger matcher dine filtre.</p>
            )}
        </section>
    );
}
```


---

## E. Boligdetaljeside (slug + billed-overlay)

**Formål:** `/boliger/[slug]` – hero i fuld bredde, fakta, beskrivelse, mægler og et overlay med billeder/plantegning/kort.

**Opskrift på dynamisk side:** `generateStaticParams` (bygger alle sider), `generateMetadata` (fanetitel), `await params`, `notFound()`, `Suspense`.
**Afhænger af:** A, `PageHero`-stilen (B). `HomeViewerProvider` skal omslutte både `DetailsHero` og `HomeDetails`.

**ÆNDR:** alle feltnavne (`home.…`), `columns`-listen i `HomeDetails`, kortets koordinater (`lat`/`long`), hero-højde (`h-[780px]`).

### `app/boliger/[slug]/page.js`

```js
// Detaljeside: /boliger/[slug] – [slug] er adressen i URL'en, fx /boliger/haraldsborgvej-143
import { Suspense } from "react";
import { notFound } from "next/navigation"; // viser 404-siden
import DetailsHero from "../../../components/hero/DetailsHero";
import HomeDetails from "../../../components/details/HomeDetails";
import { HomeViewerProvider } from "../../../components/viewer/HomeViewer";
import { getHome, getHomes } from "../../../lib/api/homes";

// bygger alle detaljesider på forhånd (hurtigere) – én slug pr. bolig
export async function generateStaticParams() {
    return (await getHomes()).map((home) => ({ slug: home.slug }));
}

// sætter fanetitlen til boligens adresse
export async function generateMetadata({ params }) {
    const home = await getHome((await params).slug);
    return { title: home ? `${home.address1}, ${home.postalcode} ${home.city}` : "Bolig ikke fundet" };
}

// henter boligen og viser siden; ukendt slug -> 404
async function HomeContent({ params }) {
    const home = await getHome((await params).slug); // params er et Promise i Next 16
    if (!home) notFound();

    return (
        // Provider deler billed-overlayet mellem hero og detaljer
        <HomeViewerProvider
            address={home.address1}
            images={home.images}
            floorplan={home.floorplan}
            lat={home.lat}
            long={home.long}
        >
            <DetailsHero home={home} />
            <HomeDetails home={home} />
        </HomeViewerProvider>
    );
}

export default function BoligDetaljer({ params }) {
    // fallback (mørk blok i hero-højde) vises mens boligen hentes
    return (
        <Suspense fallback={<div className="h-[780px] w-full bg-[#162A41]" />}>
            <HomeContent params={params} />
        </Suspense>
    );
}
```

### `components/hero/DetailsHero.jsx`

```jsx
import Image from "next/image";
import { homeImageUrl } from "../../lib/api/images";
import { ViewerTrigger } from "../viewer/HomeViewer";

// [UDTRÆK-KOMPONENT] DetailsHero – helsides-billede (780px høj) med adresse; klik åbner billed-overlayet
// TRÆK SAMMEN MED: components/viewer/HomeViewer.jsx (ViewerTrigger; skal ligge inde i HomeViewerProvider) · lib/api/images.js · app/boliger/[slug]/page.js
export default function DetailsHero({ home }) {
    return (
        <section className="relative h-[780px] w-full">
            {/* preload + fetchPriority: hero-billedet er det første brugeren ser, så det hentes med det samme */}
            <Image
                src={homeImageUrl(home.images[0].path)}
                alt={home.address1}
                fill
                sizes="100vw"
                preload
                fetchPriority="high"
                className="object-cover"
            />
            {/* mørk gradient i bunden så teksten kan læses */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#162A41]/80 via-transparent to-transparent" />
            {/* usynlig knap over hele billedet – åbner overlay */}
            <ViewerTrigger mode="images" label="Se billeder" className="absolute inset-0 cursor-zoom-in" />
            {/* pointer-events-none: klik går igennem teksten til knappen under */}
            <div className="pointer-events-none absolute bottom-0 left-0 right-0 mx-auto max-w-6xl px-4 pb-10 text-white">
                <h1 className="text-3xl font-bold">
                    {home.address1}
                    {home.address2 && `, ${home.address2}`}
                </h1>
                <p className="mt-1 text-lg">
                    {home.postalcode} {home.city}
                </p>
            </div>
        </section>
    );
}
```

### `components/details/HomeDetails.jsx`

```jsx
import { LuImage, LuLayers, LuMapPin } from "react-icons/lu";
import AgentCard from "../cards/AgentCard";
import { FavoriteButton, ViewerTrigger } from "../viewer/HomeViewer";
import { formatNumber } from "../../lib/format";

// [UDTRÆK-FUNKTION] kr – "Kr. 1.000" eller "-" hvis værdien mangler
// bruges af: HomeDetails (denne fil) · bruger lib/format.js
const kr = (value) => (value ? `Kr. ${formatNumber(value)}` : "-");

// [UDTRÆK-KOMPONENT] FactColumn – kolonne med label/værdi-rækker (props: items = [[label, værdi], ...])
// bruges af: HomeDetails (denne fil)
function FactColumn({ items }) {
    return (
        <dl className="space-y-1.5 text-[11px]">
            {items.map(([label, value]) => (
                <div key={label} className="flex gap-4">
                    <dt className="w-24 shrink-0 text-[#162A41]">{label}:</dt>
                    <dd className="text-[#162A41]">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

// [UDTRÆK-KOMPONENT] HomeDetails – adresse/pris-række, fakta i 3 kolonner, beskrivelse og mægler
// TRÆK SAMMEN MED: FactColumn + kr (denne fil) · components/cards/AgentCard.jsx · components/viewer/HomeViewer.jsx (ViewerTrigger, FavoriteButton) · lib/format.js · app/boliger/[slug]/page.js
export default function HomeDetails({ home }) {
    // DATA: fakta grupperet i 3 kolonner – "-" hvis feltet mangler
    const columns = [
        [
            ["Boligareal", `${home.livingspace} m²`],
            ["Grundareal", home.lotsize ? `${formatNumber(home.lotsize)} m²` : "-"],
            ["Rum/værelser", home.rooms],
        ],
        [
            ["Kælder", home.basementsize ? `${home.basementsize} m²` : "-"],
            ["Byggeår", home.built ?? "-"],
            ["Ombygget", home.remodel ?? "-"],
            ["Energimærke", home.energylabel],
        ],
        [
            ["Udbetaling", kr(home.payment)],
            ["Brutto ex ejerudgift", kr(home.gross)],
            ["Netto ex ejerudgift", kr(home.netto)],
            ["Ejerudgifter", kr(home.cost)],
        ],
    ];

    return (
        <section className="mx-auto max-w-[812px] px-4 py-10">
            <div className="mx-auto max-w-[660px]">
                <div className="flex items-center justify-between gap-4 border-b border-gray-200 pb-4">
                    <div className="text-sm font-medium leading-6 text-[#162A41]">
                        <p>{home.address1}</p>
                        <p>
                            {home.postalcode} {home.city}
                        </p>
                    </div>
                    {/* ikoner åbner overlay i hver sin visning; hjertet gemmer favorit */}
                    <div className="hidden items-center gap-5 text-2xl text-[#162A41] sm:flex">
                        <ViewerTrigger mode="images" label="Billeder">
                            <LuImage strokeWidth={1.25} />
                        </ViewerTrigger>
                        <ViewerTrigger mode="floorplan" label="Plantegning">
                            <LuLayers strokeWidth={1.25} />
                        </ViewerTrigger>
                        <ViewerTrigger mode="map" label="Kort">
                            <LuMapPin strokeWidth={1.25} />
                        </ViewerTrigger>
                        <FavoriteButton />
                    </div>
                    <p className="text-xl font-medium text-[#162A41]">Kr. {formatNumber(home.price)}</p>
                </div>

                {/* én FactColumn pr. gruppe */}
                <div className="mt-5 grid gap-6 sm:grid-cols-3">
                    {columns.map((items, i) => (
                        <FactColumn key={i} items={items} />
                    ))}
                </div>
                <p className="mt-4 text-center text-xs text-gray-500">...</p>
            </div>

            {/* venstre: beskrivelse, højre: mægler (forholdet 1 : 1.37 matcher designet) */}
            <div className="mt-10 grid gap-10 md:grid-cols-[1fr_1.37fr] md:gap-[30px]">
                <div>
                    <h2 className="text-base font-medium text-[#162A41]">Beskrivelse</h2>
                    {/* API'et sender "\n" som tekst – gøres til rigtige linjeskift; whitespace-pre-line viser dem */}
                    <p className="mt-4 whitespace-pre-line text-xs leading-5 text-gray-700">
                        {home.description.replaceAll("\\n", "\n")}
                    </p>
                </div>

                {home.agent && (
                    <div className="min-w-0">
                        <h2 className="text-base font-medium text-[#162A41]">Ansvarlig mægler</h2>
                        <AgentCard agent={home.agent} />
                    </div>
                )}
            </div>
        </section>
    );
}
```

### `components/cards/AgentCard.jsx`

```jsx
import Image from "next/image";
import { FaInstagram, FaLinkedinIn, FaPaperPlane, FaPhoneAlt, FaRegHeart, FaSkype } from "react-icons/fa";
import { homeImageUrl } from "../../lib/api/images";

// [UDTRÆK-KOMPONENT] AgentCard – mæglerprofil: foto med sociale ikoner + navn, titel, telefon, mail
// props: agent, className (ramme/padding – standard er et kort med kant), heart (viser hjerte-knap øverst til højre)
// TRÆK SAMMEN MED: lib/api/images.js (homeImageUrl) · next.config.ts (images) · bruges af components/details/HomeDetails.jsx og app/maeglere/[slug]/page.js
// min-w-0 lader teksten krympe i stedet for at løbe ud over kortet
export default function AgentCard({ agent, className = "mt-4 border border-gray-200 bg-white p-6", heart = false }) {
    return (
        <div className={`relative flex flex-col gap-5 sm:flex-row ${className}`}>
            <div className="relative h-[167px] w-[167px] shrink-0">
                <Image src={homeImageUrl(agent.image.path)} alt={agent.name} fill sizes="167px" className="object-cover" />
                {/* sociale ikoner ligger ovenpå billedet nederst til venstre */}
                <div className="absolute bottom-3 left-0 flex gap-4 bg-[#162A41] px-3 py-2 text-xs text-white">
                    <FaInstagram />
                    <FaLinkedinIn />
                    <FaSkype />
                </div>
            </div>
            <div className="min-w-0 self-center">
                <h3 className="text-sm font-medium text-[#162A41]">{agent.name}</h3>
                <p className="mt-1 text-xs text-gray-500">{agent.title}</p>
                <hr className="my-3 w-8 border-gray-300" />
                <p className="flex items-center gap-3 text-xs text-[#162A41]">
                    <FaPhoneAlt className="shrink-0" /> {agent.phone}
                </p>
                {/* whitespace-nowrap holder mailen på én linje */}
                <p className="mt-2 flex items-center gap-3 text-xs text-[#162A41]">
                    <FaPaperPlane className="shrink-0" />
                    <span className="min-w-0 whitespace-nowrap">{agent.email}</span>
                </p>
            </div>
            {heart && (
                <button
                    type="button"
                    aria-label="Tilføj til favoritter"
                    className="absolute right-0 top-0 flex h-6 w-6 items-center justify-center rounded-full border border-blue-100 bg-white text-xs text-[#162A41]"
                >
                    <FaRegHeart />
                </button>
            )}
        </div>
    );
}
```

### `components/viewer/HomeViewer.jsx`

```jsx
"use client"; // overlay bruger state, tastatur og klik -> kører i browseren

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Image from "next/image";
import { LuHeart, LuImage, LuLayers, LuMapPin, LuX } from "react-icons/lu";
import { homeImageUrl } from "../../lib/api/images";

// Context = delt "lager": hero, detaljer og overlay kan styre samme overlay uden props hele vejen ned
const ViewerContext = createContext(null);

// [UDTRÆK-FUNKTION] useViewer – hook der giver adgang til overlayets funktioner (open, favorite ...)
// bruges af: ModeButton, ViewerTrigger, FavoriteButton (denne fil)
const useViewer = () => useContext(ViewerContext);

// [UDTRÆK-KOMPONENT] HomeViewerProvider – holder state for billed-overlay (lightbox) og viser det oven på siden
// TRÆK SAMMEN MED (hele filen): ViewerContext + useViewer + ModeButton + ViewerTrigger + FavoriteButton (denne fil) · lib/api/images.js
//   · skal omslutte DetailsHero + HomeDetails i app/boliger/[slug]/page.js
export function HomeViewerProvider({ address, images, floorplan, lat, long, children }) {
    const [mode, setMode] = useState(null); // null = lukket, ellers "images" | "floorplan" | "map"
    const [index, setIndex] = useState(0); // hvilket billede vises
    const [favorite, setFavorite] = useState(false); // hjertet

    // useCallback: samme funktion mellem renders, så useEffect nedenfor ikke kører om unødigt
    const open = useCallback((nextMode) => setMode(nextMode), []);
    const close = useCallback(() => setMode(null), []);
    // [UDTRÆK-FUNKTION] step – næste/forrige billede; modulo (%) går rundt i enderne
    const step = useCallback((dir) => setIndex((i) => (i + dir + images.length) % images.length), [images.length]);

    // tastatur + lås scroll mens overlay er åbent; ryddes op når det lukkes
    useEffect(() => {
        if (!mode) return; // intet overlay -> gør intet
        const onKey = (e) => {
            if (e.key === "Escape") close();
            if (mode === "images" && e.key === "ArrowRight") step(1);
            if (mode === "images" && e.key === "ArrowLeft") step(-1);
        };
        document.body.style.overflow = "hidden"; // siden bagved kan ikke scrolles
        window.addEventListener("keydown", onKey);
        return () => {
            // cleanup
            document.body.style.overflow = "";
            window.removeEventListener("keydown", onKey);
        };
    }, [mode, close, step]);

    // det der deles via context; available = hvilke visninger der har data (ellers gråes knappen ud)
    const value = {
        open,
        favorite,
        toggleFavorite: () => setFavorite((f) => !f),
        available: { images: images.length > 0, floorplan: !!floorplan, map: lat != null && long != null },
    };

    // kort-URL: en lille firkant (delta) omkring boligens koordinater + nål (marker)
    const delta = 0.005;
    const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${long - delta},${lat - delta},${long + delta},${lat + delta}&layer=mapnik&marker=${lat},${long}`;

    return (
        <ViewerContext.Provider value={value}>
            {children}
            {/* overlay vises kun når mode er sat; klik på mørk baggrund lukker */}
            {mode && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={address}
                    className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black/80 p-4"
                    onClick={close}
                >
                    <button
                        type="button"
                        aria-label="Luk"
                        onClick={close}
                        className="absolute right-4 top-4 text-3xl text-white"
                    >
                        <LuX />
                    </button>

                    {/* stopPropagation: klik på indholdet lukker ikke overlay (kun baggrunden gør) */}
                    <div
                        className="relative h-[min(60vh,560px)] w-[min(92vw,960px)] bg-black"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* billeder: klik på billedet = næste billede */}
                        {mode === "images" && (
                            <button
                                type="button"
                                aria-label={`Næste billede (${index + 1} af ${images.length})`}
                                onClick={() => step(1)}
                                className="absolute inset-0 cursor-pointer"
                            >
                                <Image
                                    src={homeImageUrl(images[index].path)}
                                    alt={`${address} – billede ${index + 1}`}
                                    fill
                                    sizes="(min-width: 960px) 960px, 92vw"
                                    className="object-cover"
                                />
                            </button>
                        )}
                        {/* plantegning: object-contain viser hele tegningen uden beskaering */}
                        {mode === "floorplan" && (
                            <Image
                                src={homeImageUrl(floorplan.path)}
                                alt={`Plantegning ${address}`}
                                fill
                                sizes="(min-width: 960px) 960px, 92vw"
                                className="bg-white object-contain"
                            />
                        )}
                        {/* kort: indlejret OpenStreetMap */}
                        {mode === "map" && (
                            <iframe title={`Kort ${address}`} src={mapSrc} className="h-full w-full border-0" />
                        )}
                    </div>

                    {/* ikon-rækken: skift visning eller tilføj favorit */}
                    <div className="flex items-center gap-8 text-3xl" onClick={(e) => e.stopPropagation()}>
                        <ModeButton mode="images" label="Billeder" current={mode} onSelect={setMode}>
                            <LuImage strokeWidth={1.25} />
                        </ModeButton>
                        <ModeButton mode="floorplan" label="Plantegning" current={mode} onSelect={setMode}>
                            <LuLayers strokeWidth={1.25} />
                        </ModeButton>
                        <ModeButton mode="map" label="Kort" current={mode} onSelect={setMode}>
                            <LuMapPin strokeWidth={1.25} />
                        </ModeButton>
                        <FavoriteButton className="text-white" />
                    </div>
                </div>
            )}
        </ViewerContext.Provider>
    );
}

// [UDTRÆK-KOMPONENT] ModeButton – ikonknap der skifter visning; fremhævet hvis den er aktiv, grået hvis ingen data
function ModeButton({ mode, label, current, onSelect, children }) {
    const { available } = useViewer();
    return (
        <button
            type="button"
            aria-label={label}
            aria-pressed={current === mode}
            disabled={!available[mode]}
            onClick={() => onSelect(mode)}
            className={`transition disabled:opacity-30 ${current === mode ? "text-white" : "text-white/50 hover:text-white"}`}
        >
            {children}
        </button>
    );
}

// [UDTRÆK-KOMPONENT] ViewerTrigger – knap der åbner overlay i en bestemt visning (props: mode, label, className)
// bruges af: components/hero/DetailsHero.jsx · components/details/HomeDetails.jsx
export function ViewerTrigger({ mode, label, className, children }) {
    const { open, available } = useViewer();
    return (
        <button
            type="button"
            aria-label={label}
            disabled={!available[mode]}
            onClick={() => open(mode)}
            className={`disabled:opacity-30 ${className ?? ""}`}
        >
            {children}
        </button>
    );
}

// [UDTRÆK-KOMPONENT] FavoriteButton – hjerte der skifter mellem tomt og fyldt (aria-pressed for skærmlæsere)
// bruges af: HomeViewerProvider (overlay) · components/details/HomeDetails.jsx
export function FavoriteButton({ className }) {
    const { favorite, toggleFavorite } = useViewer();
    return (
        <button
            type="button"
            aria-label="Tilføj til favoritter"
            aria-pressed={favorite}
            onClick={toggleFavorite}
            className={className}
        >
            <LuHeart strokeWidth={1.25} fill={favorite ? "currentColor" : "none"} />
        </button>
    );
}
```


---

## F. Mæglere: liste og detalje med kontaktformular

**Formål:** `/maeglere` (alle) og `/maeglere/[slug]` (profil + kontaktformular + sidebar). Formularen valideres med `messageSchema` (zod) og sendes til `POST /messages`.

**Afhænger af:** A (inkl. `schemas.js`), `AgentCard` (E), `TeamGrid`/`TeamCard` (C), `PageHero` (B).

**ÆNDR:** felter i formularen, `messageSchema` i `schemas.js` og `sendMessage` (API'et skal have `name`, `email`, `subject`, `message`), sidebarens tekster, hvordan modtager (`agent`) sendes med.

### `app/maeglere/page.js`

```js
import PageHero from "../../components/hero/PageHero";
import TeamGrid from "../../components/team/TeamGrid";
import { getAgents } from "../../lib/api/agents";

export const metadata = { title: "Medarbejdere" };

// Mæglere-siden: alle mæglere i samme TeamGrid/TeamCard som forsiden
// TRÆK SAMMEN MED: components/hero/PageHero.jsx · components/team/TeamGrid.jsx · lib/api/agents.js (getAgents uden limit = alle)
export default async function MaeglerePage() {
    const agents = await getAgents(); // alle mæglere

    return (
        <>
            <PageHero title="Medarbejdere i Roskilde" />
            <section className="container mx-auto max-w-5xl px-4 py-16">
                <TeamGrid agents={agents} />
            </section>
        </>
    );
}
```

### `app/maeglere/[slug]/page.js`

```js
import { Suspense } from "react";
import { notFound } from "next/navigation"; // viser 404-siden
import PageHero from "../../../components/hero/PageHero";
import AgentCard from "../../../components/cards/AgentCard";
import ContactForm from "../../../components/forms/ContactForm";
import AgentSidebar from "../../../components/team/AgentSidebar";
import { getAgent, getAgents } from "../../../lib/api/agents";

// Medarbejder-detaljeside: /maeglere/[slug] – [slug] er mæglerens navn i URL'en, fx /maeglere/amalie-stoerup-jensen
// TRÆK SAMMEN MED: components/hero/PageHero.jsx · components/cards/AgentCard.jsx · components/forms/ContactForm.jsx · components/team/AgentSidebar.jsx · lib/api/agents.js (getAgent, getAgents)
// bygger alle sider på forhånd (hurtigere) – én slug pr. mægler
export async function generateStaticParams() {
    return (await getAgents()).map((agent) => ({ slug: agent.slug }));
}

// sætter fanetitlen til mæglerens navn
export async function generateMetadata({ params }) {
    const agent = await getAgent((await params).slug);
    return { title: agent ? agent.name : "Medarbejder ikke fundet" };
}

// henter mægleren og viser siden; ukendt slug -> 404
async function AgentContent({ params }) {
    const agent = await getAgent((await params).slug); // params er et Promise i Next 16
    if (!agent) notFound();

    return (
        <section className="container mx-auto max-w-3xl px-4 py-10">
            {/* venstre: profil + om + kontaktformular, højre: sidebar */}
            <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
                <div className="border border-gray-200 bg-white p-5">
                    <AgentCard agent={agent} className="" heart />
                    <h2 className="mt-8 text-sm font-medium text-[#162A41]">Om {agent.name}</h2>
                    <div className="mb-4 mt-2 h-0.5 w-8 bg-[#162A41]" />
                    {/* whitespace-pre-line viser linjeskift fra API'et */}
                    <p className="whitespace-pre-line text-xs leading-5 text-gray-700">{agent.description}</p>
                    <div className="mt-8">
                        <ContactForm agent={agent} />
                    </div>
                </div>
                <AgentSidebar />
            </div>
        </section>
    );
}

export default function MedarbejderPage({ params }) {
    return (
        <>
            <PageHero title="Kontakt en medarbejder" />
            {/* fallback holder pladsen mens mægleren hentes */}
            <Suspense fallback={<div className="h-96" />}>
                <AgentContent params={params} />
            </Suspense>
        </>
    );
}
```

### `components/team/AgentSidebar.jsx`

```jsx
import { FaSearch } from "react-icons/fa";

// [UDTRÆK-KOMPONENT] AgentSidebar – højre kolonne: søgeboks (sender ?q= til /boliger) og mørk "ring til os"-boks
// teksterne er på engelsk som i designet; søgeformularen virker som SearchForm på forsiden
// TRÆK SAMMEN MED: components/featured/HomesBrowser.jsx (læser ?q=) · bruges af app/maeglere/[slug]/page.js
export default function AgentSidebar() {
    return (
        <aside className="space-y-4">
            {/* GET-formular: ingen JS nødvendig */}
            <form action="/boliger" className="bg-blue-50 p-5">
                <h2 className="border-b border-blue-100 pb-3 text-sm font-medium text-[#162A41]">Search Property</h2>
                <div className="relative mt-4">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-500" aria-hidden="true" />
                    <input name="q" type="search" aria-label="Search" placeholder="Search" className="w-full border border-gray-200 bg-white py-1.5 pl-8 pr-2 text-[11px]" />
                </div>
            </form>
            <div className="bg-[#162A41] px-6 py-12 text-center text-white">
                <p className="text-lg font-medium leading-snug">
                    Find The Best Property
                    <br />
                    For Rent Or Buy
                </p>
                <hr className="mx-auto my-4 w-10 border-white" />
                <p className="text-xs">Call Us Now</p>
                <a href="tel:+00123456789" className="mt-1 block text-lg font-medium">
                    +00 123 456 789
                </a>
            </div>
        </aside>
    );
}
```

### `components/forms/ContactForm.jsx`

```jsx
"use client"; // useActionState er en hook -> kører i browseren

import { useActionState } from "react";
import { sendMessage } from "../../lib/api/messages";
import { validityProps } from "../../lib/validity";

// [UDTRÆK-KOMPONENT] Field – label + input (eller textarea via as="textarea"); genbruger det brugeren skrev ved fejl (state)
// props: label, name, state (fra useActionState), as, + alle almindelige input-props
// bruges af: ContactForm (denne fil)
function Field({ label, name, state, as: Tag = "input", ...props }) {
    return (
        <div>
            <label htmlFor={name} className="block text-xs text-[#162A41]">
                {label}
            </label>
            <Tag
                id={name}
                name={name}
                required
                defaultValue={state[name]}
                className="mt-1 w-full border border-gray-200 px-3 py-2 text-xs"
                {...validityProps()}
                {...props}
            />
        </div>
    );
}

// [UDTRÆK-KOMPONENT] ContactForm – "Kontakt {navn}": navn, email, emne og besked sendes til API'et; efter succes vises en tak-besked
// props: agent (bruges til overskrift og som modtager)
// TRÆK SAMMEN MED: Field (denne fil) · lib/api/messages.js (sendMessage) · lib/api/post.js · lib/validity.js (dansk pop-up) · bruges af app/maeglere/[slug]/page.js
export default function ContactForm({ agent }) {
    // state = { done } eller { error + felter } fra sendMessage; pending = true mens API'et svarer
    const [state, formAction, pending] = useActionState(sendMessage, {});

    // efter succes erstattes formularen af en tak-besked
    if (state.done)
        return (
            <p role="status" className="border border-gray-200 p-6 text-xs text-[#162A41]">
                Tak! Din besked er sendt til {agent.name}.
            </p>
        );

    return (
        <form action={formAction} className="border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-[#162A41]">Kontakt {agent.name}</h3>
            <div className="mb-5 mt-2 h-0.5 w-8 bg-[#162A41]" />
            {/* mægleren sendes med som skjult felt */}
            <input type="hidden" name="agent" value={agent.name} />
            <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Navn" name="name" state={state} placeholder="Indtast navn" />
                    <Field label="Email" name="email" type="email" state={state} placeholder="Indtast email" {...validityProps("Indtast en gyldig email")} />
                </div>
                <Field label="Emne" name="subject" state={state} placeholder="Hvad drejer din henvendelse sig om?" />
                <Field label="Besked" name="message" as="textarea" rows={5} state={state} placeholder="Skriv din besked her..." />
            </div>
            {/* role="alert": skærmlæsere oplyser fejlen med det samme */}
            {state.error && (
                <p role="alert" className="mt-4 text-xs text-red-600">
                    {state.error}
                </p>
            )}
            <button type="submit" disabled={pending} className="mt-5 bg-[#162A41] px-6 py-2.5 text-xs text-white disabled:opacity-50">
                {pending ? "Sender ..." : "Send besked"}
            </button>
        </form>
    );
}
```

### `lib/api/messages.js`

```js
"use server"; // koden kører kun på serveren

import { post } from "./post";
import { messageSchema, parseForm } from "../schemas";

// [UDTRÆK-FUNKTION] sendMessage – server action til kontaktformularen: zod tjekker felterne, derefter sendes beskeden til API'et (POST /messages)
// returnerer { done: true } eller { error + de udfyldte felter, så teksten ikke går tabt }
// API'et har ikke noget felt til modtageren, derfor sættes mægleren bag på emnet
// TRÆK SAMMEN MED: lib/schemas.js (messageSchema + parseForm) · lib/api/post.js (post + danske fejlbeskeder) · components/forms/ContactForm.jsx (bruger den som action)
export async function sendMessage(_, formData) {
    const { data, error: invalid, values } = parseForm(messageSchema, formData);
    if (invalid) return { error: invalid, ...values };
    const { name, email, subject, message, agent } = data;
    const { error } = await post("/messages", { name, email, subject: `${subject} (til ${agent})`, message });
    return error ? { error, name, email, subject, message } : { done: true };
}
```


---

## G. Login og opret bruger

**Formål:** formular → server action (zod-validering) → API → httpOnly-cookies. `AuthForm` er generisk (felter som data) og bruges af begge sider.

**Afhænger af:** `post`, `schemas` og `validity` (A), `PageHero` (B). Header viser navn/log ud via `AuthLink` (B).

**ÆNDR:** endpoints (`/auth/login`, `/auth/register`), `loginSchema`/`registerSchema`/`sessionSchema` i `schemas.js`, felterne i `fields` på siderne, cookie-navne, redirect-mål (`redirect("/")`).
Social-knapperne er kun design (ingen funktion).

### `lib/api/auth.js`

```js
"use server"; // alle exports er server actions: koden kører kun på serveren (token når aldrig browserens JS)

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { post } from "./post";
import { loginSchema, parseForm, registerSchema, sessionSchema } from "../schemas";

// TRÆK SAMMEN MED (hele filen): lib/schemas.js (zod-regler + parseForm) · lib/api/post.js (post + danske fejlbeskeder) · lib/session.js (læser cookien "name") · components/auth/AuthForm.jsx (bruger login/register)
//   · components/header/AuthLink.jsx (bruger logout) · app/login/page.js + app/opret/page.js

// [UDTRÆK-FUNKTION] startSession – tjekker API-svaret (zod) og gemmer token + navn i httpOnly-cookies (JS i browseren kan ikke læse dem)
// bruges af: login (denne fil) · cookien "name" læses af lib/session.js
async function startSession(user) {
    const { accessToken, name, validUntil } = sessionSchema.parse(user); // kaster fejl hvis API'ets svar har en anden form
    const jar = await cookies();
    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // kun https i produktion
        sameSite: "lax", // beskytter mod CSRF
        path: "/",
        expires: new Date(validUntil), // cookien udløber sammen med tokenet
    };
    jar.set("token", accessToken, options);
    jar.set("name", name, options);
}

// [UDTRÆK-FUNKTION] login – server action til AuthForm: (forrige state, formData) -> { error } eller redirect
// bruger: post + startSession (denne fil) · bruges af app/login/page.js og register
export async function login(_, formData) {
    const { data: input, error: invalid, values } = parseForm(loginSchema, formData); // zod tjekker før API-kaldet
    if (invalid) return { error: invalid, ...values };
    const { data, error } = await post("/auth/login", input);
    if (error) return { error, email: input.email }; // email returneres så feltet ikke tømmes
    await startSession(data.user);
    redirect("/"); // redirect kaster internt – derfor ikke i try/catch
}

// [UDTRÆK-FUNKTION] register – zod tjekker felterne (inkl. at passwords er ens), opretter brugeren og logger straks ind
// bruger: post + login (denne fil) · bruges af app/opret/page.js
export async function register(_, formData) {
    const { data: input, error: invalid, values } = parseForm(registerSchema, formData);
    if (invalid) return { error: invalid, ...values }; // tjek FØR API-kald
    const { name, email, password } = input; // confirm sendes ikke til API'et
    const { error } = await post("/auth/register", { name, email, password });
    if (error) return { error, name, email };
    return login(_, formData);
}

// [UDTRÆK-FUNKTION] logout – sletter cookies og går til forsiden
// bruges af: components/header/AuthLink.jsx
export async function logout() {
    const jar = await cookies();
    jar.delete("token");
    jar.delete("name");
    redirect("/");
}
```

### `components/auth/AuthForm.jsx`

```jsx
"use client"; // useActionState er en hook -> kører i browseren

import { useActionState } from "react";
import { validityProps } from "../../lib/validity";

// [UDTRÆK-KOMPONENT] AuthForm – generisk formular-kort til login og opret bruger
// props: title, action (server action), fields [{ name, label, type, autoComplete, error }], submitLabel, extra (valgfrit, under knappen), footer (valgfrit link)
// error = dansk tekst i browserens pop-up når feltet er ugyldigt (fx for kort password)
// TRÆK SAMMEN MED: lib/api/auth.js (login/register sendes ind som action) · lib/validity.js (dansk pop-up) · app/login/page.js + app/opret/page.js (bruger den) · components/auth/SocialLogin.jsx (valgfri extra)
export default function AuthForm({ title, action, fields, submitLabel, extra, footer }) {
    // state = det action returnerer ({ error, email ... }); pending = true mens API'et svarer
    const [state, formAction, pending] = useActionState(action, {});

    return (
        <div className="mx-auto w-full max-w-md bg-white p-8 shadow-md">
            <h2 className="text-center text-lg font-medium text-[#162A41]">{title}</h2>
            <form action={formAction} className="mt-6 space-y-4">
                {/* ét label + input pr. felt; defaultValue genbruger det brugeren skrev ved fejl */}
                {fields.map(({ name, label, error, ...input }) => (
                    <div key={name}>
                        <label htmlFor={name} className="block text-xs text-[#162A41]">
                            {label}
                        </label>
                        <input
                            id={name}
                            name={name}
                            required
                            defaultValue={state[name]}
                            {...validityProps(error)} // dansk pop-up i stedet for browserens sprog
                            className="mt-1 w-full border border-gray-200 px-3 py-2 text-xs"
                            {...input}
                        />
                    </div>
                ))}
                {/* role="alert": skærmlæsere oplyser fejlen med det samme */}
                {state.error && (
                    <p role="alert" className="text-xs text-red-600">
                        {state.error}
                    </p>
                )}
                <button
                    type="submit"
                    disabled={pending}
                    className="w-full bg-[#162A41] py-2 text-xs text-white disabled:opacity-50"
                >
                    {pending ? "Vent ..." : submitLabel}
                </button>
            </form>
            {extra}
            <p className="mt-6 text-center text-xs text-gray-700">{footer}</p>
        </div>
    );
}
```

### `components/auth/SocialLogin.jsx`

```jsx
// [UDTRÆK-KOMPONENT] SocialLogin – "Log ind med"-knapper (Google/Facebook/Twitter). Kun design: knapperne har ingen funktion
// TRÆK SAMMEN MED: components/auth/AuthForm.jsx (vises via extra-prop) · app/login/page.js (sender <SocialLogin /> ind som extra)

// DATA: udbydere og deres farver – tilføj/ændr her
const providers = [
    { name: "Google", color: "bg-[#dd4b39]" },
    { name: "Facebook", color: "bg-[#3b5998]" },
    { name: "Twitter", color: "bg-[#162A41]" },
];

export default function SocialLogin() {
    return (
        <div className="mt-6">
            <p className="text-xs text-[#162A41]">Log ind med</p>
            {/* type="button": må aldrig sende formularen */}
            <div className="mt-2 grid grid-cols-3 gap-3">
                {providers.map(({ name, color }) => (
                    <button key={name} type="button" className={`${color} py-2 text-xs font-medium text-white`}>
                        {name}
                    </button>
                ))}
            </div>
        </div>
    );
}
```

### `app/login/page.js`

```js
import Link from "next/link";
import PageHero from "../../components/hero/PageHero";
import AuthForm from "../../components/auth/AuthForm";
import SocialLogin from "../../components/auth/SocialLogin";
import { login } from "../../lib/api/auth";

export const metadata = { title: "Log ind" };

// Login-siden – TRÆK SAMMEN MED: components/auth/AuthForm.jsx · components/auth/SocialLogin.jsx · components/hero/PageHero.jsx · lib/api/auth.js (login)
// DATA: felterne i login-formularen
const fields = [
    { name: "email", label: "Email", type: "email", autoComplete: "email", error: "Indtast en gyldig email", placeholder: "Email" },
    { name: "password", label: "Password", type: "password", autoComplete: "current-password", placeholder: "Password" },
];

export default function LoginPage() {
    return (
        <>
            <PageHero title="Log ind" />
            <section className="px-4 py-16">
                <AuthForm
                    title="Log ind på din konto"
                    action={login}
                    fields={fields}
                    submitLabel="Log ind"
                    extra={<SocialLogin />}
                    footer={
                        <>
                            Har du ikke en konto?{" "}
                            <Link href="/opret" className="text-blue-500">
                                Opret bruger.
                            </Link>
                        </>
                    }
                />
            </section>
        </>
    );
}
```

### `app/opret/page.js`

```js
import Link from "next/link";
import PageHero from "../../components/hero/PageHero";
import AuthForm from "../../components/auth/AuthForm";
import { register } from "../../lib/api/auth";

export const metadata = { title: "Opret bruger" };

// Opret-siden – TRÆK SAMMEN MED: components/auth/AuthForm.jsx · components/hero/PageHero.jsx · lib/api/auth.js (register)
// DATA: felterne i opret-formularen ("confirm" tjekkes mod "password" i register og sendes ikke til API'et)
const fields = [
    { name: "name", label: "Navn", type: "text", autoComplete: "name", minLength: 2, error: "Navn skal være mindst 2 tegn", placeholder: "Navn" },
    { name: "email", label: "Email", type: "email", autoComplete: "email", error: "Indtast en gyldig email", placeholder: "Email" },
    { name: "password", label: "Password", type: "password", autoComplete: "new-password", minLength: 6, error: "Password skal være mindst 6 tegn", placeholder: "Password" },
    { name: "confirm", label: "Bekræft password", type: "password", autoComplete: "new-password", placeholder: "Bekræft password" },
];

export default function OpretPage() {
    return (
        <>
            <PageHero title="Opret bruger" />
            <section className="px-4 py-16">
                <AuthForm
                    title="Opret din konto"
                    action={register}
                    fields={fields}
                    submitLabel="Opret bruger"
                    footer={
                        <>
                            Har du allerede en konto?{" "}
                            <Link href="/login" className="text-blue-500">
                                Log ind.
                            </Link>
                        </>
                    }
                />
            </section>
        </>
    );
}
```


---

## H. Nyhedsbrev

**Formål:** blåt bånd med emailfelt der valideres (`subscribeSchema`), tilmelder i API'et og viser en tak-besked.

**Afhænger af:** `post`, `schemas` og `validity` (A). Placeres på forsiden (`app/page.js`, modul C).

**ÆNDR:** endpoint (`/subscribers`), `subscribeSchema`, tekster, farve.

### `lib/api/newsletter.js`

```js
"use server"; // koden kører kun på serveren

import { post } from "./post";
import { parseForm, subscribeSchema } from "../schemas";

// [UDTRÆK-FUNKTION] subscribe – server action til nyhedsbrevet: zod tjekker emailen, derefter tilmeldes den i API'et (POST /subscribers)
// returnerer { done: true } eller { error } – bruges som action i components/newsletter/Newsletter.jsx
// TRÆK SAMMEN MED: lib/schemas.js (subscribeSchema + parseForm) · lib/api/post.js (post + danske fejlbeskeder)
export async function subscribe(_, formData) {
    const { data: input, error: invalid } = parseForm(subscribeSchema, formData);
    if (invalid) return { error: invalid };
    const { error } = await post("/subscribers", input);
    return error ? { error } : { done: true };
}
```

### `components/newsletter/Newsletter.jsx`

```jsx
"use client"; // useActionState er en hook -> kører i browseren

import { useActionState } from "react";
import { FaArrowRight } from "react-icons/fa";
import { subscribe } from "../../lib/api/newsletter";
import { validityProps } from "../../lib/validity";

// [UDTRÆK-KOMPONENT] Newsletter – blåt bånd med tilmelding til nyhedsbrev (sender emailen til API'et)
// TRÆK SAMMEN MED: lib/api/newsletter.js (subscribe) · lib/api/post.js · lib/validity.js (dansk pop-up) · bruges af app/page.js
export default function Newsletter() {
    // state = { done } eller { error } fra subscribe; pending = true mens API'et svarer
    const [state, formAction, pending] = useActionState(subscribe, {});

    return (
        <section className="bg-slate-600 px-4 py-12 text-white">
            <div className="container mx-auto flex max-w-5xl flex-col items-center gap-6 md:flex-row md:justify-between">
                <h2 className="text-lg font-bold leading-snug md:max-w-xs">
                    Tilmeld dig vores nyhedsbrev og hold dig opdateret på boligmarkedet
                </h2>
                <div className="w-full md:max-w-sm">
                    {/* efter succes erstattes formularen af en tak-besked */}
                    {state.done ? (
                        <p role="status" className="bg-white px-4 py-3 text-xs text-[#162A41]">
                            Tak for din tilmelding!
                        </p>
                    ) : (
                        <form action={formAction} className="flex bg-white">
                            <input
                                name="email"
                                type="email"
                                required
                                aria-label="Email"
                                placeholder="Indtast din email adresse"
                                className="min-w-0 flex-1 px-4 py-3 text-xs text-[#162A41]"
                                {...validityProps("Indtast en gyldig email")}
                            />
                            <button type="submit" disabled={pending} aria-label="Tilmeld" className="px-4 text-[#162A41] disabled:opacity-50">
                                <FaArrowRight />
                            </button>
                        </form>
                    )}
                    {/* role="alert": skærmlæsere oplyser fejlen med det samme */}
                    {state.error && (
                        <p role="alert" className="mt-2 text-xs text-red-200">
                            {state.error}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}
```


---

## Tjekliste efter genskabelse

- [ ] `npm run build` kører uden fejl
- [ ] Forside viser data fra dit API
- [ ] Liste → klik på kort → detaljeside (slug i URL'en)
- [ ] Login/opret/nyhedsbrev/kontakt giver danske fejlbeskeder (zod) og virker mod dit API
- [ ] Alle `ÆNDR`-punkter er rettet, og ubrugte moduler er fjernet (inkl. imports)
