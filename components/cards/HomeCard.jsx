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
