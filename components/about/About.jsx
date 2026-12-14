import { FaHome, FaHandHoldingUsd } from "react-icons/fa";
import { getHomesCount } from "../../lib/api/homes";

// [UDTRÆK-KOMPONENT] StatCard – ikon + tal + label, fx "4829 boliger solgt" (props: icon, value, label)
// bruges af: About (denne fil)
function StatCard({ icon, value, label }) {
    return (
        <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center bg-blue-50 text-2xl text-[#162A41]">
                {icon}
            </div>
            <div>
                <p className="text-base font-medium text-[#162A41]">{value}</p>
                <p className="text-xs text-gray-700">{label}</p>
            </div>
        </div>
    );
}

// [UDTRÆK-KOMPONENT] About – billede + tekst + to StatCards (server-komponent: henter antal boliger)
// TRÆK SAMMEN MED: StatCard (denne fil) · lib/api/homes.js (getHomesCount) · public/images/family-front.png · bruges af app/page.js
export default async function About() {
    const homesCount = await getHomesCount(); // live antal fra API'et

    return (
        <section className="container mx-auto max-w-5xl px-4 py-12 md:py-16">
            <div className="grid items-center gap-6 md:grid-cols-[minmax(0,24rem)_1fr] md:gap-8">
                <div className="w-full max-w-md mx-auto md:mx-0">
                    <img src="/images/family-front.png" alt="Familie under et hus af pap – 38+ års mæglererfaring" className="w-full h-auto" />
                </div>

                <div>
                    <h2 className="text-2xl font-bold text-[#162A41]">
                        Vi har fulgt danskerne hjem<br />i snart 4 årtier
                    </h2>
                    <h3 className="mt-6 text-base font-bold text-[#162A41]">Det synes vi siger noget om os!</h3>
                    <p className="mt-2 text-xs leading-relaxed text-gray-700">
                        It is a long established fact that a reader will be distracted by the readable content of a page when
                        looking at its layout. The point of using Lorem Ipsum is that it has normal distribution.
                    </p>
                    <p className="mt-4 text-xs leading-relaxed text-gray-700">
                        It is a long established fact that a reader will be distracted by the readable content of a page when
                        looking at its layout.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-8">
                        <StatCard icon={<FaHandHoldingUsd />} value="4829" label="boliger solgt" />
                        <StatCard icon={<FaHome />} value={homesCount} label="boliger til salg" />
                    </div>
                </div>
            </div>
        </section>
    );
}
