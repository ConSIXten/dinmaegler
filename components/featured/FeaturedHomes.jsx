import Link from "next/link";
import HomeCard from "../cards/HomeCard";
import { getHomes } from "../../lib/api/homes";

export default async function FeaturedHomes() {
    const homes = await getHomes(4);

    return (
        <section className="bg-slate-50 py-12 md:py-16">
            <div className="container mx-auto max-w-5xl px-4">
                <h2 className="text-center text-2xl font-bold text-[#162A41]">Udvalgte Boliger</h2>
                <p className="mx-auto mt-4 max-w-md text-center text-xs leading-relaxed text-gray-700">
                    There are many variations of passages of Lorem Ipsum available but the this in majority have suffered
                    alteration in some
                </p>
                <div className="mt-10 grid gap-4 sm:grid-cols-2">
                    {homes.map((home) => (
                        <HomeCard key={home.id} home={home} />
                    ))}
                </div>
                <div className="mt-10 text-center">
                    <Link href="/boliger" className="inline-block bg-[#162A41] px-8 py-3 text-xs text-white">
                        Se alle boliger
                    </Link>
                </div>
            </div>
        </section>
    );
}
