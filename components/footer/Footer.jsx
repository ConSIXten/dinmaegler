import Link from "next/link";
import { FaMapMarkerAlt, FaPaperPlane, FaPhoneAlt } from "react-icons/fa";

// DATA: kontaktlinjer – href er valgfri (adressen er ikke et link)
const contacts = [
    { icon: <FaPhoneAlt />, label: "Ring til os", value: "+45 7070 4000", href: "tel:+4570704000" },
    { icon: <FaPaperPlane />, label: "Send en mail", value: "4000@dinmaegler.com", href: "mailto:4000@dinmaegler.com" },
    { icon: <FaMapMarkerAlt />, label: "Butik", value: "Stændertorvet 78, 4000 Roskilde" },
];

// DATA: hurtige links nederst
const quickLinks = [
    { label: "Boliger til salg", href: "/boliger" },
    { label: "Mæglere", href: "/maeglere" },
    { label: "Kontakt os", href: "/#" },
    { label: "Log ind / bliv bruger", href: "/#" },
];

// [UDTRÆK-KOMPONENT] ContactItem – rund ikon-cirkel + lille label + værdi; bliver et link hvis href er sat
// bruges af: Footer (denne fil) med listen contacts
function ContactItem({ icon, label, value, href }) {
    const content = <p className="text-xs font-medium text-[#162A41]">{value}</p>;

    return (
        <li className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#162A41] text-sm text-white">
                {icon}
            </div>
            <div>
                <p className="text-[9px] text-gray-500">{label}</p>
                {href ? <a href={href}>{content}</a> : content}
            </div>
        </li>
    );
}

// [UDTRÆK-KOMPONENT] Footer – logo, kontaktkort, quick links og copyright-bjælke
// TRÆK SAMMEN MED: contacts + quickLinks + ContactItem (denne fil) · public/images/Dinmaegler-logo.png · vises af app/layout.js
export default function Footer() {
    return (
        <footer>
            <div className="bg-slate-50 md:bg-[linear-gradient(to_bottom,#f8fafc_calc(100%_-_7rem),#ffffff_calc(100%_-_7rem))]">
                <div className="container mx-auto max-w-5xl px-4 pb-8 pt-10 md:pb-0">
                    <Link href="/">
                        <img src="/images/Dinmaegler-logo.png" alt="Din Mægler" className="h-auto w-40" />
                    </Link>
                    <p className="mt-4 max-w-lg text-xs leading-relaxed text-gray-700">
                        There are many variations of passages of Lorem Ipsum available, but the majority have suffered
                        alteration in some form, by injected humour, or randomised words.
                    </p>

                    <div className="mt-10 grid gap-8 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-16">
                        <div className="bg-white p-6 shadow-md md:mb-8">
                            {/* kontaktkortet: ContactItem pr. element i contacts */}
                            <ul className="flex flex-col gap-4">
                                {contacts.map((contact) => (
                                    <ContactItem key={contact.label} {...contact} />
                                ))}
                            </ul>
                            <p className="mt-6 text-xs leading-relaxed text-gray-700">
                                Din Mægler Roskilde, er din
                                <br />
                                boligbutik i lokalområdet.
                            </p>
                        </div>

                        <div className="flex flex-col justify-between gap-8 md:pb-8">
                            <div>
                                <h2 className="text-base text-[#162A41]">Quick Links</h2>
                                {/* ét link pr. element i quickLinks */}
                                <ul className="mt-4 flex flex-col gap-3">
                                    {quickLinks.map((link) => (
                                        <li key={link.label}>
                                            <Link href={link.href} className="text-xs text-gray-700">
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="text-gray-500">
                                <p className="text-[9px]">Medlem af</p>
                                <p className="text-2xl font-bold leading-none">DMS</p>
                                <p className="text-[10px]">Dansk Mægler Sammenslutning</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-[#162A41] py-4 text-center text-xs text-white">Layout By Jit Banik 2020</div>
        </footer>
    );
}
