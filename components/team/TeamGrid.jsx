import TeamCard from "../cards/TeamCard";

// [UDTRÆK-KOMPONENT] TeamGrid – 3 kolonner med et TeamCard pr. mægler (props: agents)
// TRÆK SAMMEN MED: components/cards/TeamCard.jsx · bruges af components/team/Team.jsx (forsiden) og app/maeglere/page.js
export default function TeamGrid({ agents }) {
    return (
        <div className="grid gap-6 md:grid-cols-3">
            {agents.map((agent) => (
                <TeamCard key={agent.id} agent={agent} />
            ))}
        </div>
    );
}
