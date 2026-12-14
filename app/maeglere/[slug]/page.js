import { Suspense } from "react";
import { notFound } from "next/navigation"; // viser 404-siden
import PageHero from "../../../components/hero/PageHero";
import AgentCard from "../../../components/cards/AgentCard";
import ContactForm from "../../../components/forms/ContactForm";
import AgentSidebar from "../../../components/team/AgentSidebar";
import { getAgent, getAgents } from "../../../lib/api/agents";

// Medarbejder-detaljeside: /maeglere/[slug] – [slug] er mæglerens navn i URL'en, fx /maeglere/amalie-stoerup-jensen
// TRÆK SAMMEN MED: components/hero/PageHero.jsx · components/cards/AgentCard.jsx · components/forms/ContactForm.jsx · components/team/AgentSidebar.jsx · lib/api/agents.js (getAgent, getAgents)
// bygger alle sider på forhånd (hurtigere) – én slug pr. mægler
export async function generateStaticParams() {
    return (await getAgents()).map((agent) => ({ slug: agent.slug }));
}

// sætter fanetitlen til mæglerens navn
export async function generateMetadata({ params }) {
    const agent = await getAgent((await params).slug);
    return { title: agent ? agent.name : "Medarbejder ikke fundet" };
}

// henter mægleren og viser siden; ukendt slug -> 404
async function AgentContent({ params }) {
    const agent = await getAgent((await params).slug); // params er et Promise i Next 16
    if (!agent) notFound();

    return (
        <section className="container mx-auto max-w-3xl px-4 py-10">
            {/* venstre: profil + om + kontaktformular, højre: sidebar */}
            <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
                <div className="border border-gray-200 bg-white p-5">
                    <AgentCard agent={agent} className="" heart />
                    <h2 className="mt-8 text-sm font-medium text-[#162A41]">Om {agent.name}</h2>
                    <div className="mb-4 mt-2 h-0.5 w-8 bg-[#162A41]" />
                    {/* whitespace-pre-line viser linjeskift fra API'et */}
                    <p className="whitespace-pre-line text-xs leading-5 text-gray-700">{agent.description}</p>
                    <div className="mt-8">
                        <ContactForm agent={agent} />
                    </div>
                </div>
                <AgentSidebar />
            </div>
        </section>
    );
}

export default function MedarbejderPage({ params }) {
    return (
        <>
            <PageHero title="Kontakt en medarbejder" />
            {/* fallback holder pladsen mens mægleren hentes */}
            <Suspense fallback={<div className="h-96" />}>
                <AgentContent params={params} />
            </Suspense>
        </>
    );
}
