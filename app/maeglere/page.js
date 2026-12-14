import PageHero from "../../components/hero/PageHero";
import TeamGrid from "../../components/team/TeamGrid";
import { getAgents } from "../../lib/api/agents";

export const metadata = { title: "Medarbejdere" };

// Mæglere-siden: alle mæglere i samme TeamGrid/TeamCard som forsiden
// TRÆK SAMMEN MED: components/hero/PageHero.jsx · components/team/TeamGrid.jsx · lib/api/agents.js (getAgents uden limit = alle)
export default async function MaeglerePage() {
    const agents = await getAgents(); // alle mæglere

    return (
        <>
            <PageHero title="Medarbejdere i Roskilde" />
            <section className="container mx-auto max-w-5xl px-4 py-16">
                <TeamGrid agents={agents} />
            </section>
        </>
    );
}
