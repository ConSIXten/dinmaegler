import Link from "next/link";
import TeamGrid from "./TeamGrid";
import { getAgents } from "../../lib/api/agents";

// [UDTRÆK-KOMPONENT] Team – forside-sektion: overskrift, 3 mæglere (TeamGrid) og knap til /maeglere (server-komponent: henter selv data)
// TRÆK SAMMEN MED: components/team/TeamGrid.jsx · lib/api/agents.js (getAgents) · app/maeglere/page.js (målet for knappen) · bruges af app/page.js
export default async function Team() {
    const agents = await getAgents(3); // kun 3 mæglere

    return (
        <section className="container mx-auto max-w-5xl px-4 py-16 text-center">
            <h2 className="text-2xl font-bold text-[#162A41]">Mød vores engagerede medarbejdere</h2>
            <p className="mx-auto mt-4 max-w-sm text-xs leading-relaxed text-gray-700">
                Din Mægler er garant for altid veluddannet assistance i dit boligsalg. Kontakt en af vores medarbejdere.
            </p>
            <TeamGrid agents={agents} />
            <Link href="/maeglere" className="mt-10 inline-block bg-[#162A41] px-8 py-3 text-xs text-white">
                Se alle mæglere
            </Link>
        </section>
    );
}
