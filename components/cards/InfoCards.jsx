import { FaClipboardCheck, FaMapMarkerAlt, FaUserCheck } from "react-icons/fa";

const cards = [
    {
        icon: <FaClipboardCheck />,
        title: "Bestil et salgstjek",
        text: "Med et Din Mægler Salgstjek bliver du opdateret på værdien af din bolig.",
    },
    {
        icon: <FaMapMarkerAlt />,
        title: "74 butikker",
        text: "Hos Din Mægler er din bolig til salg i alle vores 74 butikker, som er fordelt rundt om i Danmark.",
    },
    {
        icon: <FaUserCheck />,
        title: "Tilmeld køberkartotek",
        text: "Når du er tilmeldt vores køberkartotek, bliver du kontaktet inden en ny bolig bliver annonceret.",
    },
];

function InfoCard({ icon, title, text }) {
    return (
        <article className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-blue-50 text-[#162A41]">{icon}</div>
            <div>
                <h3 className="text-base font-medium text-[#162A41]">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-gray-700">{text}</p>
            </div>
        </article>
    );
}

export default function InfoCards() {
    return (
        <section className="container mx-auto max-w-5xl px-4 pb-12">
            <div className="grid gap-8 border-t border-gray-200 pt-10 md:grid-cols-3">
                {cards.map((card) => (
                    <InfoCard key={card.title} {...card} />
                ))}
            </div>
        </section>
    );
}
