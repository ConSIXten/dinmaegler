import Image from "next/image";
import { homeImageUrl } from "../../lib/api/images";
import { ViewerTrigger } from "../viewer/HomeViewer";

export default function DetailsHero({ home }) {
    return (
        <section className="relative h-[780px] w-full">
            <Image
                src={homeImageUrl(home.images[0].path)}
                alt={home.address1}
                fill
                sizes="100vw"
                preload
                fetchPriority="high"
                className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#162A41]/80 via-transparent to-transparent" />
            <ViewerTrigger mode="images" label="Se billeder" className="absolute inset-0 cursor-zoom-in" />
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
