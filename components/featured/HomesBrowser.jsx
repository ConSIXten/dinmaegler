"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import HomeCard from "../cards/HomeCard";

const formatPrice = (value) => `${value.toLocaleString("da-DK")} kr`;

function matchesQuery(home, words) {
    const text = [home.type, home.address1, home.address2, home.postalcode, home.city, home.description]
        .join(" ")
        .toLowerCase();
    return words.every((word) => text.includes(word));
}

export default function HomesBrowser({ homes }) {
    const query = (useSearchParams().get("q") ?? "").trim();
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);

    const types = [...new Set(homes.map((home) => home.type))];
    const maxPrice = Math.ceil(Math.max(...homes.map((home) => home.price)) / 1000000) * 1000000;

    const [type, setType] = useState("");
    const [minValue, setMinValue] = useState(0);
    const [maxValue, setMaxValue] = useState(maxPrice);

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
            {query && (
                <p className="mb-4 text-xs text-gray-700">
                    Viser boliger der matcher &quot;{query}&quot;.{" "}
                    <Link href="/boliger" className="underline">
                        Ryd søgning
                    </Link>
                </p>
            )}

            <div className="grid gap-4 sm:grid-cols-[12rem_1fr] sm:gap-8">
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
                <div className="max-w-md">
                    <p className="text-xs text-gray-700">Pris-interval</p>
                    <div className="dual-range relative mt-2 h-4">
                        <div className="absolute left-0 right-0 top-1/2 h-0.5 -translate-y-1/2 bg-gray-300" />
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

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {visibleHomes.map((home) => (
                    <HomeCard key={home.id} home={home} showFavorite />
                ))}
            </div>
            {visibleHomes.length === 0 && (
                <p className="mt-8 text-center text-sm text-gray-600">Ingen boliger matcher dine filtre.</p>
            )}
        </section>
    );
}
