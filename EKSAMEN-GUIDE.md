# Eksamensguide: arbejdsproces, tech stack og kodeeksempler

Bygget ud fra Din Mægler-projektet. Alle eksempler er gjort generelle, så du kan rette dem til et nyt projekt og et nyt API.
Brug **Cmd+F** på `ÆNDR` for at finde alt, der skal tilpasses, og `UDTRÆK` for at finde det, der kan genbruges direkte.

---

## 1. Hurtigt overblik

1. Forstå opgaven og API'et (find endpoints og felter).
2. Opsæt projektet og config.
3. Byg **datalaget** først (`lib/`), derefter små komponenter, så sider.
4. Tilføj formularer med validering og evt. login.
5. Test med `npm run build` og tjek siderne i browseren.

Regel: **datalag → komponenter → sider → formularer → login → finpudsning.** Test efter hvert trin.

---

## 2. Tech stack

| Teknologi | Bruges til | Hvor |
|---|---|---|
| **Next.js 16** (App Router) | sider, routing, server-komponenter, server actions | `app/` |
| **React 19** | komponenter, `useState`, `useActionState` | `components/` |
| **Tailwind CSS 4** | styling med klasser | `className="…"`, `app/globals.css` |
| **react-icons** | ikoner | `import { FaX } from "react-icons/fa"` |
| **zod 4** | validering af formularer og API-svar | `lib/schemas.js` |
| **fetch** (indbygget) | kald til API'et | `lib/api.js` |
| **next/image** | hurtige, optimerede billeder | kort, hero |
| **httpOnly-cookies** | login-session | `lib/actions.js` |

Pakker:

```bash
npx create-next-app@latest mit-projekt   # JavaScript, App Router, Tailwind: ja
cd mit-projekt
npm i react-icons zod
```

---

## 3. Mappestruktur

```
app/
  layout.js            ← omslutter alle sider (header + footer)
  page.js              ← forsiden (samler sektioner)
  globals.css          ← Tailwind + farver (@theme)
  <ressource>/page.js  ← listeside, fx /boliger
  <ressource>/[slug]/page.js   ← detaljeside
  login/page.js, opret/page.js
components/
  cards/    ← ItemCard (ét kort)
  featured/ ← sektioner og klient-lister med filtre
  forms/    ← formularer
  header/ footer/ hero/
lib/
  api.js        ← fetchData, getList, getItem, post, imageUrl
  schemas.js    ← zod-regler
  actions.js    ← server actions (login, send, logout)
public/images/  ← logo og billeder
next.config.ts
```

**Princip:** én fil = én ting. Komponenter henter ikke selv fra API'et direkte – de kalder funktioner i `lib/`.

---

## 4. Tilpas til et nyt projekt

Ret disse steder først. Resten af koden virker uændret.

| Hvad | Hvor | Eksempel |
|---|---|---|
| API-adresse | `API_URL` i `lib/api.js` | `https://api.example.com` |
| Billed-server | `images.remotePatterns` i `next.config.ts` + `imageUrl` | `https://api.example.com/files/**` |
| Ressourcer (endpoints) | `getList("items")`, `getItem("items", slug)` | `"products"`, `"recipes"` |
| Feltnavne | `item.name`, `item.image.path`, `item.price` i kort/detaljer | søg efter `item.` |
| Farver | `@theme` i `globals.css` (`--color-brand`) | én ændring ændrer hele sitet |
| Tekster og titler | JSX + `metadata` i `layout.js` | |
| Menu | `links`-listen i Header | |
| Valideringsregler | `lib/schemas.js` | felter + danske fejlbeskeder |
| Endpoints til formularer | `post("/subscribers", …)`, `post("/messages", …)` | dine endpoints |
| Cookie-navne | `token`, `name` i `lib/actions.js` | |

---

## 5. Arbejdsprocessen trin for trin

### Trin 0 – Forstå opgaven og API'et
Mål: vide hvilke endpoints, felter og regler API'et har, **før** du skriver kode.

```bash
API=https://api.example.com
curl -s $API/ | head -c 600                 # evt. dokumentationsside
curl -s "$API/items?limit=2"                # list: hvilke felter findes?
curl -s "$API/items/<slug>"                 # enkelt element: flere felter?
curl -s "$API/items/count"                  # tæller
# Hvilke felter kræver en POST? Send tomt objekt – fejlsvaret fortæller det (der oprettes intet):
curl -s -X POST -H 'Content-Type: application/json' -d '{}' $API/messages
```

Skriv ned: endpoints · felter pr. type · om svar er pakket i `{ data }` · hvordan login svarer · hvordan fejl ser ud.

### Trin 1 – Opsæt projekt og config
Se afsnit 6A (config) og 6B (farver). Kør `npm run dev` og tjek at forsiden vises.

### Trin 2 – Datalaget (`lib/api.js`)
Se 6C. Test funktionerne først (fx vis `await getList("items")` på en side) før du bygger komponenter.

### Trin 3 – Layout, header, footer
Se 6H. Header og footer vises på alle sider via `app/layout.js`.

### Trin 4 – Komponenter
Start med det mindste: `ItemCard` (6D). Derefter sektioner og grid (6E).

### Trin 5 – Listeside med filtre
Server-side henter listen, klient-komponent filtrerer (6F).

### Trin 6 – Detaljeside
Dynamisk route `[slug]` (6G). Husk 404 og `generateStaticParams`.

### Trin 7 – Formularer og validering
Formular + server action + zod (6I). Danske fejlbeskeder.

### Trin 8 – Login (hvis opgaven kræver det)
Cookies + server actions (6J).

### Trin 9 – Finpudsning og test
- `npm run build` uden fejl
- Alle links virker, 404 vises ved forkert slug
- Mobil: skift browserens bredde ned til ~375px
- Billeder har `alt`, knapper har `aria-label`, formularer har `label`
- Fjern ubrugt kode og imports

---

## 6. Kodeeksempler (generelle)

### 6A. `next.config.ts`
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true, // kræves for "use cache"
  images: {
    // ÆNDR: din billed-server
    remotePatterns: [new URL("https://api.example.com/files/**")],
  },
};

export default nextConfig;
```

### 6B. `app/globals.css` (farver ét sted)
```css
@import "tailwindcss";

/* ÆNDR: dine farver – bruges som bg-brand, text-brand, border-brand */
@theme {
  --color-brand: #162a41;
  --color-accent: #1d4ed8;
}
```

### 6C. `lib/api.js` (datalag)
```js
import { cacheLife } from "next/cache"; // styrer hvor længe data huskes

// ÆNDR: ét sted at skifte API-adresse
export const API_URL = "https://api.example.com";

// ÆNDR: hvis billeder ligger et andet sted
export const imageUrl = (path) => `${API_URL}/files${path}`;

// [UDTRÆK-FUNKTION] fetchData – henter JSON; null ved 404, fejl ved andre fejlsvar
async function fetchData(path) {
  const res = await fetch(`${API_URL}${path}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Fejl ${res.status} ved ${path}`);
  return (await res.json()).data; // ÆNDR: fjern .data hvis API'et ikke pakker svaret ind
}

// [UDTRÆK-FUNKTION] getList – liste fra en ressource, evt. begrænset (cachet)
export async function getList(resource, limit) {
  "use cache";
  cacheLife("minutes");
  return fetchData(limit ? `/${resource}?limit=${limit}` : `/${resource}`);
}

// [UDTRÆK-FUNKTION] getItem – ét element via slug eller id, null hvis det ikke findes (cachet)
export async function getItem(resource, slug) {
  "use cache";
  cacheLife("minutes");
  return fetchData(`/${resource}/${slug}`);
}

// [UDTRÆK-FUNKTION] post – sender JSON; returnerer { data } eller { error } (danske beskeder)
export async function post(path, body) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({})); // svaret er ikke altid JSON
  if (res.ok) return { data: json };
  if (res.status === 401) return { error: "Forkert email eller adgangskode" };
  if (res.status >= 500) return { error: "Noget gik galt – prøv igen" };
  return { error: "Ugyldige oplysninger" };
}
```

Brug: `const items = await getList("products", 4);`

### 6D. `components/cards/ItemCard.jsx` (kort med link over hele kortet)
```jsx
import Image from "next/image";
import Link from "next/link";
import { imageUrl } from "../../lib/api";

// [UDTRÆK-KOMPONENT] ItemCard – hele kortet er et link til detaljesiden
export default function ItemCard({ item }) {
  return (
    <article className="relative overflow-hidden border border-gray-200 bg-white shadow-sm">
      {/* usynligt link over hele kortet; knapper i kortet får z-10 for at ligge over */}
      <Link href={`/items/${item.slug}`} aria-label={item.name} className="absolute inset-0 z-[1]" /> {/* ÆNDR: sti */}
      <div className="relative h-44">
        {/* fill: billedet fylder beholderen; sizes: hvor bredt det vises */}
        <Image
          src={imageUrl(item.image.path)} /* ÆNDR: feltnavn */
          alt={item.name}
          fill
          sizes="(min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="p-4">
        <h3 className="text-sm font-medium text-brand">{item.name}</h3>
      </div>
    </article>
  );
}
```

### 6E. Sektion med overskrift, kort og knap (server-komponent)
```jsx
import Link from "next/link";
import ItemCard from "../cards/ItemCard";
import { getList } from "../../lib/api";

// [UDTRÆK-KOMPONENT] FeaturedItems – henter selv data og viser de første
export default async function FeaturedItems() {
  const items = await getList("items", 4); // ÆNDR: ressource og antal

  return (
    <section className="py-12">
      <div className="container mx-auto max-w-5xl px-4 text-center">
        <h2 className="text-2xl font-bold text-brand">Udvalgte</h2> {/* ÆNDR */}
        {/* key hjælper React med at holde styr på listen */}
        <div className="mt-10 grid gap-4 text-left sm:grid-cols-2">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
        <Link href="/items" className="mt-10 inline-block bg-brand px-8 py-3 text-xs text-white">
          Se alle
        </Link>
      </div>
    </section>
  );
}
```

### 6F. Listeside + klient-komponent med filtre
`app/items/page.js`:
```jsx
import { Suspense } from "react"; // kræves fordi klient-komponenten bruger useSearchParams
import ItemsBrowser from "../../components/featured/ItemsBrowser";
import { getList } from "../../lib/api";

export default async function ItemsPage() {
  const items = await getList("items"); // kører på serveren
  return (
    <Suspense>
      <ItemsBrowser items={items} />
    </Suspense>
  );
}
```

`components/featured/ItemsBrowser.jsx`:
```jsx
"use client"; // bruger state og søge-parametre -> kører i browseren

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import ItemCard from "../cards/ItemCard";

// [UDTRÆK-KOMPONENT] ItemsBrowser – søgning (?q=) + dropdown-filter + liste
export default function ItemsBrowser({ items }) {
  const query = (useSearchParams().get("q") ?? "").trim().toLowerCase(); // fra forsidens søgefelt
  const [category, setCategory] = useState("");
  const categories = [...new Set(items.map((item) => item.category))]; // ÆNDR: feltnavn

  // behold kun det der opfylder ALLE filtre
  const visible = items.filter(
    (item) => (!category || item.category === category) && JSON.stringify(item).toLowerCase().includes(query),
  );

  return (
    <section className="container mx-auto max-w-5xl px-4 py-8">
      <select value={category} onChange={(e) => setCategory(e.target.value)} className="border px-2 py-1.5 text-xs">
        <option value="">Alle</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {visible.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
      {visible.length === 0 && <p className="mt-8 text-center text-sm">Ingen resultater.</p>}
    </section>
  );
}
```

Søgefelt der sender `?q=` (ingen JS nødvendig):
```jsx
<form action="/items" className="flex gap-3">
  <input name="q" type="search" aria-label="Søg" className="flex-1 border px-3 py-2 text-xs" />
  <button type="submit" className="bg-brand px-8 py-2 text-xs text-white">Søg</button>
</form>
```

### 6G. Detaljeside `app/items/[slug]/page.js`
```jsx
import { Suspense } from "react";
import { notFound } from "next/navigation"; // viser 404-siden
import { getItem, getList } from "../../../lib/api";

// bygger alle sider på forhånd (hurtigere) – én slug pr. element
export async function generateStaticParams() {
  return (await getList("items")).map((item) => ({ slug: item.slug }));
}

// fanetitel
export async function generateMetadata({ params }) {
  const item = await getItem("items", (await params).slug);
  return { title: item ? item.name : "Ikke fundet" };
}

async function Content({ params }) {
  const item = await getItem("items", (await params).slug); // params er et Promise i Next 16
  if (!item) notFound(); // ukendt slug -> 404
  return <h1 className="text-3xl font-bold text-brand">{item.name}</h1>;
}

export default function ItemPage({ params }) {
  return (
    <Suspense fallback={<div className="h-96" />}>
      <Content params={params} />
    </Suspense>
  );
}
```

### 6H. Layout og header
`app/layout.js`:
```jsx
import "./globals.css";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";

// ÆNDR: titel og beskrivelse
export const metadata = { title: "Mit projekt", description: "Beskrivelse" };

export default function RootLayout({ children }) {
  return (
    <html lang="da">
      <body>
        <Header />
        {children} {/* her indsættes den side man er på */}
        <Footer />
      </body>
    </html>
  );
}
```

`components/header/Header.jsx` (menu der kan åbnes på mobil):
```jsx
"use client"; // bruger state -> kører i browseren

import { useState } from "react";
import Link from "next/link";

// ÆNDR: menupunkter
const links = [
  { label: "Forside", href: "/" },
  { label: "Items", href: "/items" },
];

// [UDTRÆK-KOMPONENT] Header – logo + menu; på mobil skjules menuen bag en knap
export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="relative bg-white py-4">
      <nav className="container mx-auto flex items-center justify-between px-4">
        <Link href="/" className="font-bold text-brand">Logo</Link>
        <button type="button" aria-label="Åbn menu" aria-expanded={open} onClick={() => setOpen(!open)} className="md:hidden">
          ☰
        </button>
        <ul className={`${open ? "block" : "hidden"} absolute left-0 top-full w-full bg-white p-4 md:static md:flex md:w-auto md:gap-8 md:p-0`}>
          {links.map(({ label, href }) => (
            <li key={label}>
              <Link href={href}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
```

### 6I. Formular med validering (zod + server action)
`lib/schemas.js`:
```js
import { z } from "zod";

// ÆNDR: felter og danske fejlbeskeder
const email = z.email("Indtast en gyldig email");
const name = z.string().trim().min(2, "Navn skal være mindst 2 tegn");

export const contactSchema = z.object({
  name,
  email,
  message: z.string().trim().min(2, "Besked skal være mindst 2 tegn"),
});

// [UDTRÆK-FUNKTION] parseForm – { data } eller { error: første fejl, values: det brugeren skrev (uden adgangskoder) }
export function parseForm(schema, formData) {
  const result = schema.safeParse(Object.fromEntries(formData));
  if (result.success) return { data: result.data };
  const values = Object.fromEntries([...formData].filter(([key]) => !/password|confirm|^\$/.test(key)));
  return { error: result.error.issues[0].message, values };
}
```

`lib/actions.js`:
```js
"use server"; // alle exports er server actions: koden kører kun på serveren

import { post } from "./api";
import { contactSchema, parseForm } from "./schemas";

// [UDTRÆK-FUNKTION] sendMessage – zod tjekker felterne, derefter sendes de til API'et
export async function sendMessage(_, formData) {
  const { data, error: invalid, values } = parseForm(contactSchema, formData);
  if (invalid) return { error: invalid, ...values }; // tjek FØR API-kald
  const { error } = await post("/messages", data); // ÆNDR: endpoint
  return error ? { error, ...values } : { done: true };
}
```

`components/forms/ContactForm.jsx`:
```jsx
"use client"; // useActionState er en hook -> kører i browseren

import { useActionState } from "react";
import { sendMessage } from "../../lib/actions";

// [UDTRÆK-KOMPONENT] ContactForm – state = { done } eller { error + felter }; pending = true mens API'et svarer
export default function ContactForm() {
  const [state, formAction, pending] = useActionState(sendMessage, {});

  if (state.done) return <p role="status">Tak! Din besked er sendt.</p>;

  return (
    <form action={formAction} className="space-y-4">
      <label htmlFor="name" className="block text-xs">Navn</label>
      {/* defaultValue genbruger det brugeren skrev ved fejl */}
      <input id="name" name="name" required defaultValue={state.name} className="w-full border px-3 py-2 text-xs" />

      <label htmlFor="email" className="block text-xs">Email</label>
      <input id="email" name="email" type="email" required defaultValue={state.email} className="w-full border px-3 py-2 text-xs" />

      <label htmlFor="message" className="block text-xs">Besked</label>
      <textarea id="message" name="message" required rows={5} defaultValue={state.message} className="w-full border px-3 py-2 text-xs" />

      {/* role="alert": skærmlæsere oplyser fejlen med det samme */}
      {state.error && <p role="alert" className="text-xs text-red-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="bg-brand px-6 py-2 text-xs text-white disabled:opacity-50">
        {pending ? "Sender ..." : "Send besked"}
      </button>
    </form>
  );
}
```

### 6J. Login med httpOnly-cookies (tilføj til `lib/actions.js`)
```js
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

// tjekker at API'ets login-svar har den form vi forventer
const sessionSchema = z.object({ accessToken: z.string(), name: z.string(), validUntil: z.number() }); // ÆNDR: feltnavne

// [UDTRÆK-FUNKTION] startSession – httpOnly-cookies kan ikke læses af JavaScript i browseren
async function startSession(user) {
  const { accessToken, name, validUntil } = sessionSchema.parse(user);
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

// [UDTRÆK-FUNKTION] login – (forrige state, formData) -> { error } eller redirect
export async function login(_, formData) {
  const { data, error } = await post("/auth/login", { email: formData.get("email"), password: formData.get("password") }); // ÆNDR: endpoint
  if (error) return { error, email: formData.get("email") }; // email returneres så feltet ikke tømmes
  await startSession(data.user); // ÆNDR: hvor brugeren ligger i svaret
  redirect("/"); // redirect kaster internt – derfor ikke i try/catch
}

export async function logout() {
  const jar = await cookies();
  jar.delete("token");
  jar.delete("name");
  redirect("/");
}

// navnet på den loggede bruger (eller undefined)
export async function getUserName() {
  return (await cookies()).get("name")?.value;
}
```

Vis log ind / log ud i headeren (server-komponent i `Suspense`, fordi den læser cookies):
```jsx
import Link from "next/link";
import { getUserName, logout } from "../../lib/actions";

export default async function AuthLink() {
  const name = await getUserName();
  return name ? (
    <form action={logout}><button>{name} · Log ud</button></form>
  ) : (
    <Link href="/login">Log ind</Link>
  );
}
// i headeren: <Suspense fallback={<span>Log ind</span>}><AuthLink /></Suspense>
```

---

## 7. De tre mønstre (forstå disse, så er resten variationer)

| Mønster | Kendetegn | Eksempler |
|---|---|---|
| **Server-komponent der henter data** | `async function`, `await getList(...)`, ingen `"use client"` | `FeaturedItems`, listesider, detaljesider |
| **Klient-komponent med state** | `"use client"` øverst, `useState`, `onChange`/`onClick` | `ItemsBrowser`, `Header` |
| **Formular + server action** | `useActionState(action, {})`, `"use server"`-fil, `parseForm` | `ContactForm`, login |

Tommelfingerregel: **hent på serveren, interagér i browseren.**

---

## 8. Fejlfinding

| Symptom | Årsag / løsning |
|---|---|
| `"use cache"` giver fejl | sæt `cacheComponents: true` i `next.config.ts` |
| Eksternt billede vises ikke / fejl | tilføj hosten i `images.remotePatterns` og genstart `npm run dev` |
| `useState`/`onClick` fejler i en server-komponent | tilføj `"use client"` øverst |
| Server action fejler | filen skal starte med `"use server"` og kun eksportere async-funktioner |
| `params.slug` er undefined | brug `(await params).slug` (params er et Promise i Next 16) |
| Billed/logo findes på Mac men ikke online | filnavne er case-sensitive – ret stort/småt |
| Ekstra mellemrum i JSX | JSX-kommentarer `{/* … */}` skal stå på egen linje |
| `useSearchParams` giver build-fejl | omslut komponenten i `<Suspense>` |
| Data ser forkert ud | log `console.log(await getList("items"))` – tjek felt-navne mod API'et |

---

## 9. Kommentarstil (gør genbrug let)

```js
// [UDTRÆK-KOMPONENT] Navn – hvad den gør (props: a, b)
// [UDTRÆK-FUNKTION]  navn  – hvad den gør
// TRÆK SAMMEN MED: fil1 (hvad) · fil2 (hvad)     ← filer der skal med
// bruges af: fil1 · fil2
// ÆNDR: det der skal tilpasses til et nyt projekt
// DATA: lister/konfiguration øverst i filen
```

Kommentér **hvorfor** og hvad hver kodeblok gør kort – særligt ved server/klient-grænser, cache, validering og cookies.

---

## 10. Slut-tjekliste

- [ ] `npm run build` kører uden fejl
- [ ] Forsiden viser data fra API'et
- [ ] Liste → klik → detaljeside (slug i URL'en), forkert slug giver 404
- [ ] Filtre og søgning virker
- [ ] Formularer giver danske fejlbeskeder og sender til API'et
- [ ] Login/log ud virker (hvis krævet)
- [ ] Alle `ÆNDR`-punkter er rettet, ubrugt kode og imports er fjernet
- [ ] Mobilvisning er tjekket
