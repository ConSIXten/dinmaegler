"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Image from "next/image";
import { LuHeart, LuImage, LuLayers, LuMapPin, LuX } from "react-icons/lu";
import { homeImageUrl } from "../../lib/api/images";

const ViewerContext = createContext(null);

const useViewer = () => useContext(ViewerContext);

export function HomeViewerProvider({ address, images, floorplan, lat, long, children }) {
    const [mode, setMode] = useState(null);
    const [index, setIndex] = useState(0);
    const [favorite, setFavorite] = useState(false);

    const open = useCallback((nextMode) => setMode(nextMode), []);
    const close = useCallback(() => setMode(null), []);
    const step = useCallback((dir) => setIndex((i) => (i + dir + images.length) % images.length), [images.length]);

    useEffect(() => {
        if (!mode) return;
        const onKey = (e) => {
            if (e.key === "Escape") close();
            if (mode === "images" && e.key === "ArrowRight") step(1);
            if (mode === "images" && e.key === "ArrowLeft") step(-1);
        };
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", onKey);
        };
    }, [mode, close, step]);

    const value = {
        open,
        favorite,
        toggleFavorite: () => setFavorite((f) => !f),
        available: { images: images.length > 0, floorplan: !!floorplan, map: lat != null && long != null },
    };

    const delta = 0.005;
    const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${long - delta},${lat - delta},${long + delta},${lat + delta}&layer=mapnik&marker=${lat},${long}`;

    return (
        <ViewerContext.Provider value={value}>
            {children}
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

                    <div
                        className="relative h-[min(60vh,560px)] w-[min(92vw,960px)] bg-black"
                        onClick={(e) => e.stopPropagation()}
                    >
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
                        {mode === "floorplan" && (
                            <Image
                                src={homeImageUrl(floorplan.path)}
                                alt={`Plantegning ${address}`}
                                fill
                                sizes="(min-width: 960px) 960px, 92vw"
                                className="bg-white object-contain"
                            />
                        )}
                        {mode === "map" && (
                            <iframe title={`Kort ${address}`} src={mapSrc} className="h-full w-full border-0" />
                        )}
                    </div>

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
