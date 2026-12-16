# Snippets-reference (25 stk.)

Alle `sb-`-snippets samlet med den **færdige kode**, som de indsætter (felter som `${1:items}` er erstattet af standardværdien).
Hver snippet viser også, hvor motsvarigheden ligger i **Din Mægler-projektet** – så du kan sammenligne med en fungerende version.

Snippets-filen ligger i `~/Library/Application Support/Code/User/snippets/sandbox.code-snippets`. Brug **Cmd+F** på præfikset (fx `sb-fetch-get`) for at hoppe til en snippet.

Hver kodeblok starter med en lille guide: **HVAD** (hvad den gør) · **HVOR** (hvilken fil) · **BRUG** (hvordan den bruges) · **KRÆVER** (hvad skal være på plads først). Slet guide-linjerne, når du har forstået dem.

## Oversigt

| Præfiks | Hvad | I Din Mægler-projektet |
|---|---|---|
| `sb-fetch-get` | Hente data · GET-hjælper → lib/api.js | `lib/api/homes.js` (`API_URL`, `fetchData`) |
| `sb-fetch-post` | Hente data · POST JSON, returnerer { data } eller { error } → lib/api.js | `lib/api/post.js` (`post`) |
| `sb-fetch-request` | Hente data · PUT / PATCH / DELETE → lib/api.js | _ikke brugt_ |
| `sb-fetch-auth` | Hente data · kald med Bearer-token → lib/api.js | _ikke brugt_ |
| `sb-fetch-query` | Hente data · byg ?q=…&limit=… → lib/api.js | _ikke brugt_ |
| `sb-fetch-timeout` | Hente data · afbryd efter X sekunder → lib/api.js | _ikke brugt_ |
| `sb-fetch-parallel` | Hente data · flere kald samtidig (Promise.all) | _ikke brugt_ |
| `sb-fetch-cache` | Hente data · cachede getters ("use cache") → lib/api.js | `lib/api/homes.js` (`getHomes`, `getHome`, `getHomesCount`)<br>`lib/api/agents.js` (`getAgents`, `getAgent`) |
| `sb-fetch-revalidate` | Hente data · fetch med revalidate + revalidatePath | _ikke brugt_ |
| `sb-fetch-effect` | Hente data · klient-komponent med useEffect → components/ | _ikke brugt_ |
| `sb-fetch-hook` | Hente data · custom hook useFetch(url) → lib/useFetch.js | _ikke brugt_ |
| `sb-fetch-route` | Hente data · Route Handler → app/api/…/route.js | _ikke brugt_ |
| `sb-comp-page` | Komponent · server-side, henter data og viser en liste → app/…/page.js | `app/boliger/page.js`<br>`app/maeglere/page.js`<br>`components/featured/FeaturedHomes.jsx` |
| `sb-comp-card` | Komponent · kort med billede, hele kortet er et link → components/ | `components/cards/HomeCard.jsx`<br>`components/cards/TeamCard.jsx` |
| `sb-comp-list` | Komponent · gitter af kort med tom-besked → components/ | `components/team/TeamGrid.jsx` |
| `sb-comp-filter` | Komponent · søgning + dropdown-filter (klient) → components/ | `components/featured/HomesBrowser.jsx` |
| `sb-comp-context` | Komponent · context med provider og hook (fx kurv) → components/ | `components/viewer/HomeViewer.jsx` (`HomeViewerProvider`, `useViewer`) |
| `sb-comp-error` | Komponent · error.js med "prøv igen" → app/…/error.js | _ikke brugt_ |
| `sb-form-state` | Formular · kontrolleret med useState + fetch ved submit → components/ | _ikke brugt_ |
| `sb-form-action` | Formular · useActionState + server action (klientdelen) → components/ | `components/auth/AuthForm.jsx`<br>`components/newsletter/Newsletter.jsx`<br>`components/forms/ContactForm.jsx` |
| `sb-form-server` | Formular · server action med zod → API → { done } / { error } → lib/actions.js | `lib/api/auth.js` (`login`, `register`)<br>`lib/api/newsletter.js` (`subscribe`)<br>`lib/api/messages.js` (`sendMessage`) |
| `sb-form-schema` | Formular · zod-skema + parseForm → lib/schemas.js | `lib/schemas.js` (`loginSchema`, `registerSchema`, `subscribeSchema`, `messageSchema`, `parseForm`) |
| `sb-next-slug` | Next · dynamisk side → app/…/[slug]/page.js | `app/boliger/[slug]/page.js`<br>`app/maeglere/[slug]/page.js` |
| `sb-next-layout` | Next · app/layout.js med metadata | `app/layout.js` |
| `sb-next-cookies` | Next · httpOnly-cookies: sæt, læs og slet → lib/actions.js | `lib/api/auth.js` (`startSession`, `logout`)<br>`lib/session.js` (`getUserName`) |

## Typisk rækkefølge i et nyt projekt

1. `sb-fetch-get` + `sb-fetch-post` → `lib/api.js` (datalag)
2. `sb-fetch-cache` → `lib/api.js` (cachede getters)
3. `sb-comp-card` + `sb-comp-page` → kort og listeside
4. `sb-next-slug` → detaljeside
5. `sb-form-schema` + `sb-form-server` + `sb-form-action` → formular med validering
6. `sb-next-cookies` → login-session

---

## Hente data

### `sb-fetch-get`

**Hente data · GET-hjælper → lib/api.js**

I dette projekt: `lib/api/homes.js` (`API_URL`, `fetchData`)

```js
// HVAD:   grundfunktionen til at hente data (GET). Alle andre hente-funktioner bygger på den.
// HVOR:   lib/api.js (ny fil – øverst)
// BRUG:   const items = await fetchData("/items");   i en server-komponent eller side
// KRÆVER: intet

// 1) adressen til API'et – ret kun her når du skifter API
const API_URL = "https://api.example.com";

// 2) path er alt efter adressen, fx "/items" eller "/items/abc"
export async function fetchData(path) {
	// kald API'et; await venter på svaret
	const res = await fetch(`${API_URL}${path}`);
	// 404 = findes ikke → returnér null, så siden kan vise "ikke fundet"
	if (res.status === 404) return null;
	// andre fejl (fx 500) stopper med en fejlbesked som Next viser
	if (!res.ok) throw new Error(`Fejl ${res.status} ved ${path}`);
	// gør svaret til et JavaScript-objekt/array
	// ÆNDR: pakker API'et svaret i { data }, så brug (await res.json()).data
	return res.json();
}
```

### `sb-fetch-post`

**Hente data · POST JSON, returnerer { data } eller { error } → lib/api.js**

I dette projekt: `lib/api/post.js` (`post`)

```js
// HVAD:   sender data til API'et (POST) og returnerer enten { data } eller { error } – kaster ikke fejl.
// HVOR:   lib/api.js (under fetchData)
// BRUG:   const { data, error } = await post("/messages", { name, email });   typisk i en server action (sb-form-server)
// KRÆVER: API_URL fra sb-fetch-get

export async function post(path, body) {
	const res = await fetch(`${API_URL}${path}`, {
		method: "POST",
		// fortæl serveren at body er JSON
		headers: { "Content-Type": "application/json" },
		// objekt → tekst
		body: JSON.stringify(body),
	});
	// svaret er ikke altid JSON, så fang fejlen i stedet for at crashe
	const json = await res.json().catch(() => ({}));
	// ok → { data }, ellers { error } med serverens besked hvis den findes
	return res.ok ? { data: json } : { error: json.message ?? "Noget gik galt" };
}
```

### `sb-fetch-request`

**Hente data · PUT / PATCH / DELETE → lib/api.js**

I dette projekt: _ikke brugt_ – projektet ændrer/sletter ikke data.

```js
// HVAD:   ét kald til at ændre eller slette data (PUT, PATCH, DELETE).
// HVOR:   lib/api.js
// BRUG:   await request("DELETE", "/items/5");   await request("PUT", "/items/5", { name: "Nyt navn" });
// KRÆVER: API_URL fra sb-fetch-get

// method = "PUT" (erstat), "PATCH" (ret dele) eller "DELETE" (slet)
export async function request(method, path, body) {
	const res = await fetch(`${API_URL}${path}`, {
		method,
		headers: { "Content-Type": "application/json" },
		// DELETE har ofte ingen body
		body: body ? JSON.stringify(body) : undefined,
	});
	if (!res.ok) throw new Error(`${method} ${path} fejlede: ${res.status}`);
	// 204 = intet indhold i svaret (typisk ved DELETE)
	return res.status === 204 ? null : res.json();
}
```

### `sb-fetch-auth`

**Hente data · kald med Bearer-token → lib/api.js**

I dette projekt: _ikke brugt_ – projektet bruger kun cookien til at vise navnet.

```js
// HVAD:   henter data der kræver login – token sendes i Authorization-headeren.
// HVOR:   lib/api.js
// BRUG:   const token = (await cookies()).get("token")?.value;   const me = await authFetch("/users/me", token);
// KRÆVER: API_URL (sb-fetch-get) · token fra login (se sb-next-cookies)

export async function authFetch(path, token) {
	const res = await fetch(`${API_URL}${path}`, {
		// "Bearer" + mellemrum + token er standardformatet
		headers: { Authorization: `Bearer ${token}` },
	});
	// 401 = ikke logget ind / token udløbet
	if (res.status === 401) throw new Error("Ikke logget ind");
	if (!res.ok) throw new Error(`Fejl ${res.status}`);
	return res.json();
}
```

### `sb-fetch-query`

**Hente data · byg ?q=…&limit=… → lib/api.js**

I dette projekt: _ikke brugt_ – søgning sker med `?q=` i URL'en (`components/hero/Hero.jsx` → `HomesBrowser`).

```js
// HVAD:   bygger en query-streng (?q=…&limit=…) og springer tomme værdier over.
// HVOR:   lib/api.js
// BRUG:   const items = await fetchData(withQuery("/items", { q: "søg", limit: 10 }));
// KRÆVER: fetchData fra sb-fetch-get

export function withQuery(path, params) {
	// fjern parametre uden værdi, så vi ikke sender ?q=&limit=
	const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== "");
	// URLSearchParams koder specialtegn korrekt (æøå, mellemrum)
	const query = new URLSearchParams(entries);
	// ingen parametre → returnér stien uændret
	return query.size ? `${path}?${query}` : path;
}
```

### `sb-fetch-timeout`

**Hente data · afbryd efter X sekunder → lib/api.js**

I dette projekt: _ikke brugt_ – ikke nødvendigt for dette API.

```js
// HVAD:   afbryder kaldet hvis serveren ikke svarer til tiden, så siden ikke hænger.
// HVOR:   lib/api.js
// BRUG:   const items = await fetchWithTimeout("https://api.example.com/items", 3);   (3 sekunder)
// KRÆVER: intet

export async function fetchWithTimeout(url, seconds = 5) {
	// AbortSignal.timeout afbryder automatisk og kaster en TimeoutError
	const res = await fetch(url, { signal: AbortSignal.timeout(seconds * 1000) });
	if (!res.ok) throw new Error(`Fejl ${res.status}`);
	return res.json();
}
```

### `sb-fetch-parallel`

**Hente data · flere kald samtidig (Promise.all)**

I dette projekt: _ikke brugt_ – var brugt tidligere i `getHomes`, men er fjernet (listen indeholder allerede alt).

```js
// HVAD:   henter flere ting på samme tid i stedet for efter hinanden – hurtigere side.
// HVOR:   inde i en async server-komponent eller side (erstatter flere await-linjer efter hinanden)
// BRUG:   brug items og categories bagefter som almindelige variable
// KRÆVER: fetchData fra sb-fetch-get

// begge kald starter med det samme; Promise.all venter til begge er færdige
const [items, categories] = await Promise.all([
	fetchData("/items"),
	fetchData("/categories"),
]);
```

### `sb-fetch-cache`

**Hente data · cachede getters ("use cache") → lib/api.js**

I dette projekt: `lib/api/homes.js` (`getHomes`, `getHome`, `getHomesCount`) · `lib/api/agents.js` (`getAgents`, `getAgent`)

```js
// HVAD:   to færdige hente-funktioner (liste + ét element) hvor Next husker svaret i et par minutter.
// HVOR:   lib/api.js (efter fetchData)
// BRUG:   const items = await getItems(4);   const item = await getItem("min-slug");
// KRÆVER: fetchData (sb-fetch-get) · cacheComponents: true i next.config.ts

import { cacheLife } from "next/cache";

// liste, evt. begrænset med limit (fx 4 = de første fire)
export async function getItems(limit) {
	// "use cache" = Next gemmer resultatet; cacheLife bestemmer hvor længe
	"use cache";
	cacheLife("minutes");
	return fetchData(limit ? `/items?limit=${limit}` : "/items");
}

// ét element ud fra slug (bruges af detaljesiden, sb-next-slug)
export async function getItem(slug) {
	"use cache";
	cacheLife("minutes");
	return fetchData(`/items/${slug}`);
}
```

### `sb-fetch-revalidate`

**Hente data · fetch med revalidate + revalidatePath**

I dette projekt: _ikke brugt_ – projektet bruger `"use cache"` (se `sb-fetch-cache`).

```js
// HVAD:   alternativ til sb-fetch-cache: Next husker svaret i 60 sekunder og henter nyt bagefter.
// HVOR:   i en server-komponent eller en funktion i lib/api.js
// BRUG:   brug items bagefter som almindeligt array
// KRÆVER: API_URL fra sb-fetch-get

// revalidate: 60 = gem svaret i 60 sekunder
const res = await fetch(`${API_URL}/items`, { next: { revalidate: 60 } });
const items = await res.json();

// Efter en ændring (fx i en server action) kan siden ryddes med det samme:
// import { revalidatePath } from "next/cache";
// revalidatePath("/items");
```

### `sb-fetch-effect`

**Hente data · klient-komponent med useEffect → components/**

I dette projekt: _ikke brugt_ – data hentes på serveren, ikke i browseren.

```jsx
// HVAD:   henter data i BROWSEREN (ikke på serveren) og viser "henter", fejl og resultat.
// HVOR:   components/ItemsList.jsx
// BRUG:   <ItemsList />   i en side. Hent fra din egen endpoint (sb-fetch-route) eller et API der tillader browser-kald.
// KRÆVER: en endpoint at hente fra, fx /api/items (sb-fetch-route). Vælg hellere sb-comp-page hvis data kan hentes på serveren.

"use client"; // useEffect og useState findes kun i browseren

import { useEffect, useState } from "react";

export default function ItemsList() {
	// tre tilstande: data, "henter stadig?" og evt. fejl
	const [items, setItems] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		// controller gør at kaldet kan afbrydes hvis komponenten fjernes
		const controller = new AbortController();
		fetch("/api/items", { signal: controller.signal })
			.then((res) => {
				if (!res.ok) throw new Error(`Fejl ${res.status}`);
				return res.json();
			})
			.then(setItems)
			// AbortError er bevidst afbrydelse – ikke en rigtig fejl
			.catch((err) => err.name !== "AbortError" && setError(err.message))
			.finally(() => setLoading(false));
		// oprydning når komponenten fjernes
		return () => controller.abort();
	}, []); // [] = kun ved første visning

	if (loading) return <p>Henter ...</p>;
	if (error) return <p role="alert">{error}</p>;

	return (
		<ul>
			{/* key hjælper React med at holde styr på listen */}
			{items.map((item) => (
				<li key={item.id}>{item.name}</li>
			))}
		</ul>
	);
}
```

### `sb-fetch-hook`

**Hente data · custom hook useFetch(url) → lib/useFetch.js**

I dette projekt: _ikke brugt_ – data hentes på serveren, ikke i browseren.

```js
// HVAD:   genbrugelig hook der henter en url i browseren og giver { data, loading, error } – samme logik som sb-fetch-effect, men til alle komponenter.
// HVOR:   lib/useFetch.js
// BRUG:   i en klient-komponent: const { data, loading, error } = useFetch("/api/items");
// KRÆVER: en endpoint at hente fra (sb-fetch-route)

"use client";

import { useEffect, useState } from "react";

export function useFetch(url) {
	const [state, setState] = useState({ data: null, loading: true, error: null });

	useEffect(() => {
		const controller = new AbortController();
		// nulstil når url skifter, så gamle data ikke vises
		setState({ data: null, loading: true, error: null });
		fetch(url, { signal: controller.signal })
			.then((res) => {
				if (!res.ok) throw new Error(`Fejl ${res.status}`);
				return res.json();
			})
			.then((data) => setState({ data, loading: false, error: null }))
			.catch((error) => error.name !== "AbortError" && setState({ data: null, loading: false, error: error.message }));
		// afbryd hvis url skifter eller komponenten fjernes
		return () => controller.abort();
	}, [url]); // kør igen når url ændrer sig

	return state;
}
```

### `sb-fetch-route`

**Hente data · Route Handler → app/api/…/route.js**

I dette projekt: _ikke brugt_ – formularer bruger server actions i stedet for egne endpoints.

```js
// HVAD:   din egen API-endpoint i Next (GET og POST). Browseren kalder din endpoint, og den kalder det rigtige API (skjuler fx nøgler).
// HVOR:   app/api/items/route.js   (filen SKAL hedde route.js)
// BRUG:   fetch("/api/items?q=hej") fra sb-fetch-effect / sb-fetch-hook / sb-form-state
// KRÆVER: fetchData fra lib/api.js (sb-fetch-get)

import { NextResponse } from "next/server";
import { fetchData } from "../../../lib/api";

// GET /api/items?q=… – læs søgeordet og hent fra det rigtige API
export async function GET(request) {
	const q = new URL(request.url).searchParams.get("q") ?? "";
	// encodeURIComponent beskytter mod specialtegn i søgeordet
	const data = await fetchData(`/items?q=${encodeURIComponent(q)}`);
	return NextResponse.json(data);
}

// POST /api/items – modtag JSON fra en formular
export async function POST(request) {
	const body = await request.json();
	// 400 = ugyldigt input
	if (!body.name) return NextResponse.json({ error: "name mangler" }, { status: 400 });
	// 201 = oprettet
	return NextResponse.json({ ok: true }, { status: 201 });
}
```

---

## Komponenter

### `sb-comp-page`

**Komponent · server-side, henter data og viser en liste → app/…/page.js**

I dette projekt: `app/boliger/page.js` · `app/maeglere/page.js` · `components/featured/FeaturedHomes.jsx`

```jsx
// HVAD:   en hel side der henter data på serveren og viser det som en liste.
// HVOR:   app/items/page.js   →   siden vises på adressen /items
// BRUG:   udskift <li> med <ItemCard> (sb-comp-card) eller send items videre til en filter-komponent (sb-comp-filter)
// KRÆVER: fetchData fra lib/api.js (sb-fetch-get) – ret import-stien hvis mappen ligger dybere

import { fetchData } from "../../lib/api";

// async + await: siden venter på data, før den vises (kører kun på serveren)
export default async function ItemsPage() {
	const items = await fetchData("/items");

	return (
		<main>
			<h1>Overskrift</h1>
			<ul>
				{/* key hjælper React med at holde styr på listen */}
				{items.map((item) => (
					<li key={item.id}>{item.name}</li>
				))}
			</ul>
		</main>
	);
}
```

### `sb-comp-card`

**Komponent · kort med billede, hele kortet er et link → components/**

I dette projekt: `components/cards/HomeCard.jsx` · `components/cards/TeamCard.jsx`

```jsx
// HVAD:   ét kort med billede og titel. Hele kortet er et link til detaljesiden.
// HVOR:   components/ItemCard.jsx
// BRUG:   {items.map((item) => <ItemCard key={item.id} item={item} />)}   i sb-comp-page eller sb-comp-list
// KRÆVER: detaljeside på /items/[slug] (sb-next-slug) · eksterne billeder: images.remotePatterns i next.config.ts

import Image from "next/image"; // optimerer billeder automatisk
import Link from "next/link"; // navigation uden at hele siden genindlæses

export default function ItemCard({ item }) {
	return (
		<article style={{ position: "relative" }}>
			{/* usynligt link der ligger over hele kortet – derfor kan man klikke overalt */}
			<Link href={`/items/${item.slug}`} aria-label={item.name} style={{ position: "absolute", inset: 0 }} />
			{/* fill: billedet fylder beholderen (som skal have position: relative og en højde) */}
			<div style={{ position: "relative", height: 180 }}>
				<Image src={item.image} alt={item.name} fill sizes="(min-width: 640px) 50vw, 100vw" style={{ objectFit: "cover" }} />
			</div>
			<h3>{item.name}</h3>
		</article>
	);
}
```

### `sb-comp-list`

**Komponent · gitter af kort med tom-besked → components/**

I dette projekt: `components/team/TeamGrid.jsx`

```jsx
// HVAD:   viser en liste af kort i et gitter, eller en besked hvis listen er tom.
// HVOR:   components/ItemList.jsx
// BRUG:   <ItemList items={items} card={ItemCard} />   (card = kort-komponenten fra sb-comp-card)
// KRÆVER: en kort-komponent der tager prop'en item

// card: Card = giv komponenten et stort begyndelsesbogstav, så React kan bruge den
export default function ItemList({ items, card: Card }) {
	// tom-tilstand: vis besked i stedet for et tomt gitter
	if (items.length === 0) return <p>Ingen resultater.</p>;

	return (
		// auto-fill: så mange kolonner som der er plads til (mindst 240px brede)
		<div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
			{items.map((item) => (
				<Card key={item.id} item={item} />
			))}
		</div>
	);
}
```

### `sb-comp-filter`

**Komponent · søgning + dropdown-filter (klient) → components/**

I dette projekt: `components/featured/HomesBrowser.jsx`

```jsx
// HVAD:   filtrerer en liste med fritekstsøgning og en dropdown, uden at hente igen.
// HVOR:   components/ItemsBrowser.jsx
// BRUG:   i en server-side (sb-comp-page): const items = await fetchData("/items");   return <ItemsBrowser items={items} />;
// KRÆVER: items skal være et array hvor hvert element har id og feltet category. Tilføj <ItemCard> (sb-comp-card) i stedet for <li>.

"use client"; // state og onChange findes kun i browseren

import { useState } from "react";

export default function ItemsBrowser({ items }) {
	// state = værdier der ændrer sig når brugeren skriver/vælger
	const [search, setSearch] = useState("");
	const [selected, setSelected] = useState("");
	// unikke værdier til dropdown (Set fjerner dubletter)
	const categories = [...new Set(items.map((item) => item.category))];

	// behold kun det der opfylder ALLE filtre
	const visible = items.filter(
		(item) => (!selected || item.category === selected) && item.name.toLowerCase().includes(search.toLowerCase()),
	);

	return (
		<section>
			<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Søg ..." aria-label="Søg" />
			<select value={selected} onChange={(e) => setSelected(e.target.value)}>
				<option value="">Alle</option>
				{categories.map((c) => (
					<option key={c} value={c}>{c}</option>
				))}
			</select>
			<ul>
				{visible.map((item) => (
					<li key={item.id}>{item.name}</li>
				))}
			</ul>
			{/* tom-tilstand når ingen matcher */}
			{visible.length === 0 && <p>Ingen resultater.</p>}
		</section>
	);
}
```

### `sb-comp-context`

**Komponent · context med provider og hook (fx kurv) → components/**

I dette projekt: `components/viewer/HomeViewer.jsx` (`HomeViewerProvider`, `useViewer`)

```jsx
// HVAD:   delt tilstand (fx en kurv) som flere komponenter kan læse og ændre uden at sende props rundt.
// HVOR:   components/CartContext.jsx
// BRUG:   1) omslut i app/layout.js: <CartProvider>{children}</CartProvider>
//          2) i en klient-komponent: const { items, add, remove } = useCart();   add(item);
// KRÆVER: komponenter der bruger useCart() skal have "use client" og ligge inde i provideren

"use client";

import { createContext, useContext, useState } from "react";

// context = det delte "lager"
const CartContext = createContext(null);

// provideren ejer tilstanden og deler den med alle børn
export function CartProvider({ children }) {
	const [items, setItems] = useState([]);
	// tilføj: lav en ny liste med det nye element bagerst
	const add = (item) => setItems((prev) => [...prev, item]);
	// fjern: behold alle undtagen det med det id
	const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));

	return <CartContext.Provider value={{ items, add, remove }}>{children}</CartContext.Provider>;
}

// hook så komponenter nemt kan hente tilstanden
export const useCart = () => useContext(CartContext);
```

### `sb-comp-error`

**Komponent · error.js med "prøv igen" → app/…/error.js**

I dette projekt: _ikke brugt_ – ingen `error.js` i projektet endnu.

```jsx
// HVAD:   fejlside der vises automatisk hvis siden ved siden af kaster en fejl (fx API'et er nede).
// HVOR:   app/items/error.js   (ved siden af page.js; filen SKAL hedde error.js)
// BRUG:   ingen – Next bruger den af sig selv. reset() prøver at vise siden igen.
// KRÆVER: intet

"use client"; // error.js skal altid være en klient-komponent

export default function Error({ error, reset }) {
	return (
		<div role="alert">
			<h2>Noget gik galt</h2>
			<p>{error.message}</p>
			<button onClick={() => reset()}>Prøv igen</button>
		</div>
	);
}
```

---

## Formularer

### `sb-form-state`

**Formular · kontrolleret med useState + fetch ved submit → components/**

I dette projekt: _ikke brugt_ – formularerne bruger `useActionState` + server action (`sb-form-action`).

```jsx
// HVAD:   formular hvor React holder styr på hvert felt (useState) og sender med fetch. Enkleste formular – uden server action.
// HVOR:   components/ContactForm.jsx
// BRUG:   <ContactForm />   i en side. Sender til /api/items (sb-fetch-route POST).
// KRÆVER: en endpoint at sende til. Vil du have validering og server action, så brug sb-form-action + sb-form-server i stedet.

"use client"; // useState og onSubmit findes kun i browseren

import { useState } from "react";

export default function ContactForm() {
	// alle felter samlet i ét objekt
	const [values, setValues] = useState({ name: "", email: "" });
	// idle → sending → done / error
	const [status, setStatus] = useState("idle");

	// opdaterer kun det felt der ændres; e.target.name er feltets name-attribut
	const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

	async function onSubmit(e) {
		// undgå at browseren genindlæser siden
		e.preventDefault();
		setStatus("sending");
		const res = await fetch("/api/items", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(values),
		});
		setStatus(res.ok ? "done" : "error");
	}

	// efter succes erstattes formularen af en tak-besked
	if (status === "done") return <p role="status">Tak!</p>;

	return (
		<form onSubmit={onSubmit}>
			<label htmlFor="name">name</label>
			<input id="name" name="name" value={values.name} onChange={onChange} required />
			<label htmlFor="email">Email</label>
			<input id="email" name="email" type="email" value={values.email} onChange={onChange} required />
			{status === "error" && <p role="alert">Noget gik galt – prøv igen</p>}
			<button type="submit" disabled={status === "sending"}>{status === "sending" ? "Sender ..." : "Send"}</button>
		</form>
	);
}
```

### `sb-form-action`

**Formular · useActionState + server action (klientdelen) → components/**

I dette projekt: `components/auth/AuthForm.jsx` · `components/newsletter/Newsletter.jsx` · `components/forms/ContactForm.jsx`

```jsx
// HVAD:   formularens visning (klientdelen). Den kalder en server action og viser fejl, "sender" og tak-besked.
// HVOR:   components/ContactForm.jsx
// BRUG:   <ContactForm />   i en side. Felternes name-attributter skal matche skemaet i lib/schemas.js.
// KRÆVER: server action send i lib/actions.js (sb-form-server) · skema i lib/schemas.js (sb-form-schema)

"use client"; // useActionState er en hook → kører i browseren

import { useActionState } from "react";
import { send } from "../../lib/actions";

export default function ContactForm() {
	// state = det server action returnerer: { done } eller { error, de udfyldte felter }
	// formAction sættes på <form>; pending er true mens serveren arbejder
	const [state, formAction, pending] = useActionState(send, {});

	// efter succes erstattes formularen af en tak-besked
	if (state.done) return <p role="status">Tak!</p>;

	return (
		<form action={formAction}>
			<label htmlFor="email">Email</label>
			{/* defaultValue genbruger det brugeren skrev, hvis valideringen fejlede */}
			<input id="email" name="email" type="email" required defaultValue={state.email} />
			{/* role="alert": skærmlæsere oplyser fejlen med det samme */}
			{state.error && <p role="alert">{state.error}</p>}
			<button type="submit" disabled={pending}>{pending ? "Sender ..." : "Send"}</button>
		</form>
	);
}
```

### `sb-form-server`

**Formular · server action med zod → API → { done } / { error } → lib/actions.js**

I dette projekt: `lib/api/auth.js` (`login`, `register`) · `lib/api/newsletter.js` (`subscribe`) · `lib/api/messages.js` (`sendMessage`)

```js
// HVAD:   serversiden af formularen: tjekker felterne med zod, sender til API'et og svarer { done } eller { error }.
// HVOR:   lib/actions.js   (filen skal starte med "use server")
// BRUG:   importér send i formularen (sb-form-action) og send den ind i useActionState(send, {})
// KRÆVER: skema contactSchema + parseForm i lib/schemas.js (sb-form-schema) · post i lib/api.js (sb-fetch-post)

"use server"; // alle exports er server actions: koden kører kun på serveren

import { post } from "./api";
import { contactSchema, parseForm } from "./schemas";

// parametre: forrige state (bruges ikke → _) og formData fra <form>
export async function send(_, formData) {
	// 1) tjek input FØR API-kaldet; error = første fejlbesked, values = det brugeren skrev
	const { data, error: invalid, values } = parseForm(contactSchema, formData);
	if (invalid) return { error: invalid, ...values };

	// 2) send de rensede data til API'et
	const { error } = await post("/items", data);

	// 3) svar formularen: fejl (med felterne) eller færdig
	return error ? { error, ...values } : { done: true };
}
```

### `sb-form-schema`

**Formular · zod-skema + parseForm → lib/schemas.js**

I dette projekt: `lib/schemas.js` (`loginSchema`, `registerSchema`, `subscribeSchema`, `messageSchema`, `parseForm`)

```js
// HVAD:   reglerne for hvad der må skrives i formularen (zod) + en hjælper der tjekker formData mod dem.
// HVOR:   lib/schemas.js
// BRUG:   i en server action (sb-form-server): const { data, error, values } = parseForm(contactSchema, formData);
// KRÆVER: npm i zod · felternes name-attributter i formularen skal hedde det samme som nøglerne i skemaet

import { z } from "zod";

// genbrugte felt-regler med danske fejlbeskeder (ret teksterne efter behov)
const email = z.email("Indtast en gyldig email");

// ét skema pr. formular; .trim() fjerner mellemrum, .min() sætter mindste længde
// .refine(...) kan tilføjes til regler på tværs af felter (fx password = bekræft password)
export const contactSchema = z.object({
	email,
	name: z.string().trim().min(2, "Navn skal være mindst 2 tegn"),
});

// returnerer { data } ved succes, ellers { error: første fejl, values: det brugeren skrev (uden adgangskoder) }
export function parseForm(schema, formData) {
	// Object.fromEntries gør formData til et almindeligt objekt; safeParse kaster ikke fejl
	const result = schema.safeParse(Object.fromEntries(formData));
	if (result.success) return { data: result.data };
	// adgangskoder sendes aldrig tilbage til formularen
	const values = Object.fromEntries([...formData].filter(([key]) => !/password|confirm|^\$/.test(key)));
	return { error: result.error.issues[0].message, values };
}
```

---

## Next-opsætning

### `sb-next-slug`

**Next · dynamisk side → app/…/[slug]/page.js**

I dette projekt: `app/boliger/[slug]/page.js` · `app/maeglere/[slug]/page.js`

```jsx
// HVAD:   én side der virker for ALLE elementer: /items/abc, /items/def … (abc/def er slug).
// HVOR:   app/items/[slug]/page.js   (mappen skal hedde [slug] med firkantede parenteser)
// BRUG:   kortene linker hertil: href={`/items/${item.slug}`} (se sb-comp-card). Udvid <h1> til hele detaljesiden.
// KRÆVER: fetchData fra lib/api.js (sb-fetch-get) – ret import-stien efter mappedybde

import { Suspense } from "react";
import { notFound } from "next/navigation"; // viser Nexts 404-side
import { fetchData } from "../../../lib/api";

// bygger alle sider på forhånd (hurtigere): én slug pr. element
export async function generateStaticParams() {
	return (await fetchData("/items")).map((item) => ({ slug: item.slug }));
}

// sætter fanens titel til elementets navn
export async function generateMetadata({ params }) {
	const item = await fetchData(`/items/${(await params).slug}`);
	return { title: item ? item.name : "Ikke fundet" };
}

// henter elementet; ukendt slug → 404. params er et Promise i Next 16, derfor await.
async function Content({ params }) {
	const item = await fetchData(`/items/${(await params).slug}`);
	if (!item) notFound();
	return <h1>{item.name}</h1>;
}

export default function DetailPage({ params }) {
	// fallback vises mens data hentes
	return (
		<Suspense fallback={<p>Henter ...</p>}>
			<Content params={params} />
		</Suspense>
	);
}
```

### `sb-next-layout`

**Next · app/layout.js med metadata**

I dette projekt: `app/layout.js`

```jsx
// HVAD:   rammen om ALLE sider – her ligger det der skal vises overalt (header, footer) og fanens titel.
// HVOR:   app/layout.js   (erstat indholdet i den fil Next har lavet)
// BRUG:   {children} er den side man er på. Læg <Header /> over og <Footer /> under {children}.
// KRÆVER: app/globals.css findes (Next opretter den)

import "./globals.css"; // globale styles

// titel og beskrivelse i browserfanen og til søgemaskiner
export const metadata = {
	title: "Min app",
	description: "Beskrivelse",
};

export default function RootLayout({ children }) {
	return (
		<html lang="da">
			<body>
				{/* header vises på alle sider */}
				{children}
				{/* footer vises på alle sider */}
			</body>
		</html>
	);
}
```

### `sb-next-cookies`

**Next · httpOnly-cookies: sæt, læs og slet → lib/actions.js**

I dette projekt: `lib/api/auth.js` (`startSession`, `logout`) · `lib/session.js` (`getUserName`)

```js
// HVAD:   gemmer, læser og sletter en login-cookie. httpOnly = JavaScript i browseren kan ikke læse den (sikrere).
// HVOR:   lib/actions.js (eller lib/session.js; filen skal starte med "use server")
// BRUG:   efter login: await setSession(token, validUntil);   i en server-komponent: const token = await getSession();
//          logout-knap: <form action={logout}><button>Log ud</button></form>
// KRÆVER: et login-kald der giver et token og et udløbstidspunkt (fx via post fra sb-fetch-post)

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// gem token i en cookie der udløber samtidig med tokenet
export async function setSession(token, validUntil) {
	const jar = await cookies();
	jar.set("token", token, {
		httpOnly: true,
		// kun https i produktion
		secure: process.env.NODE_ENV === "production",
		// beskytter mod CSRF (angreb fra andre sider)
		sameSite: "lax",
		path: "/",
		expires: new Date(validUntil),
	});
}

// læs cookien (kun på serveren) – undefined hvis ikke logget ind
export async function getSession() {
	return (await cookies()).get("token")?.value;
}

// slet cookien og send brugeren til forsiden
export async function logout() {
	(await cookies()).delete("token");
	redirect("/");
}
```
