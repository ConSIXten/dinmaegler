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
