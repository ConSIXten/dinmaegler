import Link from "next/link";
import HomeCard from "../cards/HomeCard";
import { getHomes } from "../../lib/api/homes";

// [UDTRÆK-KOMPONENT] FeaturedHomes – sektion med de 4 første boliger + knap til alle (server-komponent: henter selv data)
// TRÆK SAMMEN MED: components/cards/HomeCard.jsx · lib/api/homes.js (getHomes) · bruges af app/page.js
export default async function FeaturedHomes() {
    const homes = await getHomes(4); // kun 4 boliger

    return (
        <section className="bg-slate-50 py-12 md:py-16">
            <div className="container mx-auto max-w-5xl px-4">
                <h2 className="text-center text-2xl font-bold text-[#162A41]">Udvalgte Boliger</h2>
                <p className="mx-auto mt-4 max-w-md text-center text-xs leading-relaxed text-gray-700">
                    There are many variations of passages of Lorem Ipsum available but the this in majority have suffered
                    alteration in some
                </p>
                {/* ét HomeCard pr. bolig; key hjælper React med at holde styr på listen */}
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
