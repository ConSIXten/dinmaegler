import { getHomesCount } from "../../lib/api/homes";

// [UDTRÆK-KOMPONENT] Hero – forsidebanner med baggrundsbillede og søgeformular
// TRÆK SAMMEN MED: lib/api/homes.js (getHomesCount) · public/images/hero.jpg · components/featured/HomesBrowser.jsx (læser ?q=) · bruges af app/page.js
export default async function Hero() {
    const homesCount = await getHomesCount(); // tal i overskriften

    return (
        <section
            className="relative flex flex-col items-center justify-center gap-8 px-4 py-16 md:py-28 bg-[#162A41] bg-cover bg-center"
            style={{ backgroundImage: "url('/images/hero.jpg')" }}
        >
            {/* mørk filter over billedet så hvid tekst kan læses */}
            <div className="absolute inset-0 bg-black/30" aria-hidden="true" />
            <h1 className="relative text-3xl md:text-4xl font-bold text-white text-center">
                Søg efter din drømmebolig
            </h1>
            {/* [UDTRÆK-KOMPONENT] SearchForm – GET-formular: sender ?q=søgetekst til /boliger (ingen JS nødvendig). TRÆK SAMMEN MED: components/featured/HomesBrowser.jsx (matchesQuery læser q) */}
            <form action="/boliger" className="relative w-full max-w-xl bg-white p-6 shadow-md">
                <h2 className="text-base font-medium text-[#162A41]">
                    Søg blandt {homesCount} boliger til salg i 74 butikker
                </h2>
                <div className="mt-2 mb-4 h-0.5 w-10 bg-[#162A41]" />
                <label htmlFor="search" className="block text-xs text-[#162A41] mb-1">
                    Hvad skal din næste bolig indeholde
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                    <input
                        id="search"
                        name="q"
                        type="text"
                        placeholder="Søg på fx. glaskeramisk komfur, bryggers, kælder eller lignende"
                        className="flex-1 border border-gray-200 px-3 py-2 text-xs"
                    />
                    <button type="submit" className="bg-[#162A41] text-white text-xs px-8 py-2">
                        Søg
                    </button>
                </div>
            </form>
        </section>
    );
}
