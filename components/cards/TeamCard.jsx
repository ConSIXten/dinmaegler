import Image from "next/image";
import Link from "next/link";
import { FaEnvelope, FaLinkedinIn } from "react-icons/fa";
import { homeImageUrl } from "../../lib/api/images";

// [UDTRÆK-KOMPONENT] TeamCard – mæglerkort: foto, navn, titel og to ikoner; hele kortet linker til mæglerens side (props: agent)
// TRÆK SAMMEN MED: lib/api/images.js (homeImageUrl) · next.config.ts (images) · bruges af components/team/TeamGrid.jsx · linker til app/maeglere/[slug]/page.js
export default function TeamCard({ agent }) {
    return (
        // h-full + flex-col: alle kort i en række er lige høje, og ikonerne ligger altid nederst (mt-auto)
        <article className="relative flex h-full flex-col overflow-hidden border border-gray-200 bg-white text-center shadow-sm">
            {/* usynligt link over hele kortet (mail-ikonet ligger over med z-10) */}
            <Link href={`/maeglere/${agent.slug}`} aria-label={agent.name} className="absolute inset-0 z-[1]" />
            <div className="relative aspect-[7/6]">
                <Image src={homeImageUrl(agent.image.path)} alt={agent.name} fill sizes="(min-width: 768px) 25vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-1 flex-col p-4 pb-5">
                <h3 className="text-sm font-medium text-[#162A41]">{agent.name}</h3>
                <p className="mt-1 text-xs text-gray-500">{agent.title}</p>
                {/* mail-ikonet er et rigtigt link; LinkedIn er kun design */}
                <div className="mt-auto flex justify-center gap-4 pt-3 text-xs text-[#162A41]">
                    <a href={`mailto:${agent.email}`} aria-label={`Send mail til ${agent.name}`} className="relative z-10">
                        <FaEnvelope />
                    </a>
                    <FaLinkedinIn aria-hidden="true" />
                </div>
            </div>
        </article>
    );
}
