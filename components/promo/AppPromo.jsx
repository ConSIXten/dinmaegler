import Image from "next/image";
import { FaApple, FaGooglePlay } from "react-icons/fa";

// DATA: app-knapperne – kun design, de har ingen funktion
const stores = [
    { name: "Google Play", icon: <FaGooglePlay /> },
    { name: "Apple Store", icon: <FaApple /> },
];

// DATA: de to telefoner (filer i public/images) – position (left) og lag (z) gør at de overlapper
const phones = [
    { src: "/images/phone1.png", className: "left-0 z-10" }, // Browse-skærmen (foran)
    { src: "/images/phone2.png", className: "left-[138px]" }, // huset (bagved)
];

// [UDTRÆK-KOMPONENT] AppPromo – mørkt bånd med tekst, app-knapper (ingen funktion) og to telefoner der er beskåret i bunden
// TRÆK SAMMEN MED: stores + phones (denne fil) · public/images/phone1.png + phone2.png · bruges af app/page.js
export default function AppPromo() {
    return (
        // ingen bund-padding: telefonerne når helt ned til sektionens kant
        <section className="bg-[#162A41] px-4 pt-12 text-white">
            {/* smalt indhold (max-w-3xl): tekst til venstre, 294px telefon-kolonne til højre (138 + 156 = begge telefoner i fuld bredde) */}
            <div className="container mx-auto grid max-w-3xl gap-10 md:grid-cols-[1fr_294px]">
                <div className="pb-12 md:self-center">
                    <h2 className="text-2xl font-bold leading-snug">
                        Hold dig opdateret
                        <br />
                        på salgsprocessen
                    </h2>
                    <p className="mt-4 max-w-sm text-xs leading-relaxed">
                        Når du sælger din bolig hos Din Mægler, kommunikerer du nemt med den ansvarlige mægler eller butik med vores app.
                        Her kan du også se statistik på interessen for din bolig i alle vores salgskanaler.
                    </p>
                    {/* type="button": ingen funktion */}
                    <div className="mt-6 flex flex-wrap gap-3">
                        {stores.map(({ name, icon }) => (
                            <button key={name} type="button" className="flex items-center gap-2 border border-white px-4 py-2 text-xs font-medium first:bg-white first:text-[#162A41]">
                                {icon} {name}
                            </button>
                        ))}
                    </div>
                </div>
                {/* telefonerne: 156px brede, højde 245px; kolonnen er præcis så bred at ingen af dem beskæres; decorative (alt tom) */}
                <div className="relative mx-auto h-[245px] w-[294px] md:mr-0">
                    {phones.map(({ src, className }) => (
                        <Image key={src} src={src} alt="" width={270} height={425} sizes="156px" className={`absolute bottom-0 h-auto w-[156px] ${className}`} />
                    ))}
                </div>
            </div>
        </section>
    );
}
