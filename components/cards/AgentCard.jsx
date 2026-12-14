import Image from "next/image";
import { FaInstagram, FaLinkedinIn, FaPaperPlane, FaPhoneAlt, FaRegHeart, FaSkype } from "react-icons/fa";
import { homeImageUrl } from "../../lib/api/images";

// [UDTRÆK-KOMPONENT] AgentCard – mæglerprofil: foto med sociale ikoner + navn, titel, telefon, mail
// props: agent, className (ramme/padding – standard er et kort med kant), heart (viser hjerte-knap øverst til højre)
// TRÆK SAMMEN MED: lib/api/images.js (homeImageUrl) · next.config.ts (images) · bruges af components/details/HomeDetails.jsx og app/maeglere/[slug]/page.js
// min-w-0 lader teksten krympe i stedet for at løbe ud over kortet
export default function AgentCard({ agent, className = "mt-4 border border-gray-200 bg-white p-6", heart = false }) {
    return (
        <div className={`relative flex flex-col gap-5 sm:flex-row ${className}`}>
            <div className="relative h-[167px] w-[167px] shrink-0">
                <Image src={homeImageUrl(agent.image.path)} alt={agent.name} fill sizes="167px" className="object-cover" />
                {/* sociale ikoner ligger ovenpå billedet nederst til venstre */}
                <div className="absolute bottom-3 left-0 flex gap-4 bg-[#162A41] px-3 py-2 text-xs text-white">
                    <FaInstagram />
                    <FaLinkedinIn />
                    <FaSkype />
                </div>
            </div>
            <div className="min-w-0 self-center">
                <h3 className="text-sm font-medium text-[#162A41]">{agent.name}</h3>
                <p className="mt-1 text-xs text-gray-500">{agent.title}</p>
                <hr className="my-3 w-8 border-gray-300" />
                <p className="flex items-center gap-3 text-xs text-[#162A41]">
                    <FaPhoneAlt className="shrink-0" /> {agent.phone}
                </p>
                {/* whitespace-nowrap holder mailen på én linje */}
                <p className="mt-2 flex items-center gap-3 text-xs text-[#162A41]">
                    <FaPaperPlane className="shrink-0" />
                    <span className="min-w-0 whitespace-nowrap">{agent.email}</span>
                </p>
            </div>
            {heart && (
                <button
                    type="button"
                    aria-label="Tilføj til favoritter"
                    className="absolute right-0 top-0 flex h-6 w-6 items-center justify-center rounded-full border border-blue-100 bg-white text-xs text-[#162A41]"
                >
                    <FaRegHeart />
                </button>
            )}
        </div>
    );
}
