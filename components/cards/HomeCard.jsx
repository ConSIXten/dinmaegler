import Link from "next/link";
import { FaRegHeart } from "react-icons/fa";
import { homeImageUrl } from "../../lib/api/images";

const labelColors = {
    A: "bg-[#1fa97a]",
    B: "bg-[#f2c140]",
    C: "bg-[#f39c4f]",
    D: "bg-[#ec5a5a]",
};

const formatNumber = (value) => value.toLocaleString("da-DK");

export default function HomeCard({ home, showFavorite = false }) {
    const rooms = home.rooms.split("/")[0];

    return (
        <article className="overflow-hidden rounded bg-white shadow-md">
            <div className="relative">
                <Link href={`/boliger/${home.slug}`}>
                    <img
                        src={homeImageUrl(home.thumbnail.path)}
                        alt={home.address1}
                        loading="lazy"
                        className="h-40 w-full object-cover sm:h-44"
                    />
                </Link>
                {showFavorite && (
                    <button
                        type="button"
                        aria-label="Tilføj til favoritter"
                        className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs text-[#162A41]"
                    >
                        <FaRegHeart />
                    </button>
                )}
            </div>
            <div className="p-4">
                <h3 className="text-sm font-medium text-[#162A41]">
                    {home.address1}
                    {home.address2 && ` • ${home.address2}`}
                </h3>
                <p className="mt-1 text-xs text-gray-700">
                    {home.postalcode} {home.city}
                </p>
                <p className="mt-2 text-sm">
                    <span className="font-medium text-[#162A41]">{home.type}</span>
                    <span className="text-xs text-gray-600"> • Ejerudgift: {formatNumber(home.cost)} kr.</span>
                </p>
                <div className="mt-3 flex items-center gap-3 border-t border-gray-100 pt-3">
                    <span
                        className={`flex h-5 w-5 items-center justify-center text-xs font-medium text-white ${labelColors[home.energylabel] ?? "bg-gray-500"
                            }`}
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
