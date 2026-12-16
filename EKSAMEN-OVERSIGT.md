# Eksamens-oversigt: træk komponenter ud

Søg efter `UDTRÆK` i projektet for at se alle komponenter/funktioner. Under hver står `TRÆK SAMMEN MED` (filer der skal med) og `bruges af`.

## Fremgangsmåde
1. Vælg en pakke herunder.
2. Kopiér alle filerne i pakken til det nye projekt (samme mappestruktur, ellers ret imports).
3. Ret data: API-adressen (`API_URL` i `lib/api/homes.js`), felter, tekster, billedstier.
4. Tjek config og pakker (nederst).

## Pakker

| Pakke | Filer |
|---|---|
| **Kortliste + filtre** | `components/cards/HomeCard.jsx` · `components/featured/HomesBrowser.jsx` · `components/hero/PageHero.jsx` · `lib/api/homes.js` · `lib/api/images.js` · `lib/format.js` · `.dual-range` i `app/globals.css` · side: `app/boliger/page.js` |
| **Forside-sektioner** | `components/featured/FeaturedHomes.jsx` · `components/team/Team.jsx` + `TeamGrid.jsx` · `components/cards/TeamCard.jsx` · `components/cards/InfoCards.jsx` · `components/about/About.jsx` · `components/promo/AppPromo.jsx` · `lib/api/agents.js` |
| **Mæglerliste** | `app/maeglere/page.js` · `components/team/TeamGrid.jsx` · `components/cards/TeamCard.jsx` · `components/hero/PageHero.jsx` · `lib/api/agents.js` · `lib/api/images.js` |
| **Medarbejder-detalje + kontaktformular** (nyt) | `app/maeglere/[slug]/page.js` · `components/cards/AgentCard.jsx` · `components/forms/ContactForm.jsx` · `components/team/AgentSidebar.jsx` · `components/hero/PageHero.jsx` · `lib/api/agents.js` (getAgent) · `lib/api/messages.js` · `lib/api/post.js` · `lib/validity.js` · `lib/schemas.js` · `lib/api/images.js` |
| **Boligdetaljeside** | `app/boliger/[slug]/page.js` · `components/hero/DetailsHero.jsx` · `components/details/HomeDetails.jsx` · `components/cards/AgentCard.jsx` · `components/viewer/HomeViewer.jsx` (billed-overlay) · `lib/api/homes.js` · `lib/api/images.js` · `lib/format.js` |
| **Login / opret bruger** | `components/auth/AuthForm.jsx` · `components/auth/SocialLogin.jsx` · `components/header/AuthLink.jsx` · `lib/api/auth.js` · `lib/api/post.js` · `lib/session.js` · `lib/validity.js` · `lib/schemas.js` · sider: `app/login/page.js`, `app/opret/page.js` |
| **Nyhedsbrev** | `components/newsletter/Newsletter.jsx` · `lib/api/newsletter.js` · `lib/api/post.js` · `lib/validity.js` · `lib/schemas.js` |
| **Header / footer** | `components/header/Top-header.jsx` · `components/header/Header.jsx` · `components/footer/Footer.jsx` · `app/layout.js` |

## Tre mønstre (lær disse, så kan du skrive resten selv)
1. **Server-komponent der henter data** → `FeaturedHomes`, `Team`, `About`, `app/maeglere/[slug]/page.js`: `async function`, `await` på en funktion fra `lib/api`, send data til et kort.
2. **Klient-komponent med state** → `HomesBrowser`, `Header`, `HomeViewer`: `"use client"` øverst, `useState`, `onChange`/`onClick`.
3. **Formular + server action** → `AuthForm`, `Newsletter`, `ContactForm`: `"use client"`, `useActionState(action, {})`, `<form action={formAction}>`; action ligger i en `"use server"`-fil (`auth.js`, `newsletter.js`, `messages.js`) validerer med zod (`parseForm` i `lib/schemas.js`) og kalder API'et med `post`.

## Dynamiske sider (detaljesider)
Både `app/boliger/[slug]/page.js` og `app/maeglere/[slug]/page.js` følger samme opskrift – lær den én gang:
- `generateStaticParams` → henter listen og returnerer `[{ slug }, ...]` (siderne bygges på forhånd)
- `generateMetadata` → sætter fanetitlen
- `await params` → henter slug fra URL'en (params er et Promise i Next 16)
- `notFound()` → viser 404 hvis slug ikke findes
- `<Suspense fallback=...>` → holder pladsen mens data hentes

## Datafunktioner (lib/api)
- `fetchData(path)` – GET, returnerer `.data` (null ved 404)
- `getHomes(limit)`, `getHome(slug)`, `getHomesCount()`, `getAgents(limit)`, `getAgent(slug)` – cachede med `"use cache"`
- `post(path, body)` – POST, returnerer `{ data }` eller `{ error }` (danske beskeder)
- `lib/schemas.js` – zod-skemaer (`loginSchema`, `registerSchema`, `subscribeSchema`, `messageSchema`, `sessionSchema`) og `parseForm(skema, formData)`
- `homeImageUrl(path)` – fuld billed-URL
- Server actions: `login`, `register`, `logout` (`auth.js`) · `subscribe` (`newsletter.js`) · `sendMessage` (`messages.js`)

## API-endpoints brugt
`GET /homes`, `/homes/:slug`, `/homes/count`, `/agents`, `/agents/:slug` · `POST /auth/login`, `/auth/register`, `/subscribers`, `/messages`

## Config og pakker
- `next.config.ts`: `cacheComponents: true` (til `"use cache"`) og `images.remotePatterns` til billed-serveren
- `npm i react-icons zod` (ikoner og validering)
- Tailwind (klasserne i markup)
- Billeder i `public/images/` (logo, `family-front.png`, `phone1.png`, `phone2.png`, `hero.jpg`)
