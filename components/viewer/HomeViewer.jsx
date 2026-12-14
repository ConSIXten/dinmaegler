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
