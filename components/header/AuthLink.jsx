import Link from "next/link";
import { FaUser } from "react-icons/fa";
import { logout } from "../../lib/api/auth";
import { getUserName } from "../../lib/session";

// [UDTRÆK-KOMPONENT] AuthLink – "Log ind"-link, eller navn + "Log ud"-knap når man er logget ind
// TRÆK SAMMEN MED: lib/api/auth.js (logout) · lib/session.js (getUserName) · app/login/page.js (målet for linket) · components/header/Top-header.jsx (placeres i Suspense)
export default async function AuthLink() {
    const name = await getUserName();
    const content = (
        <>
            <FaUser className="w-4 h-4" aria-hidden="true" />
            <span>{name ? `${name} · Log ud` : "Log ind"}</span>
        </>
    );
    const className = "flex items-center space-x-2";

    // form + server action: logout kører på serveren uden egen API-route
    return name ? (
        <form action={logout}>
            <button className={className}>{content}</button>
        </form>
    ) : (
        <Link href="/login" className={className}>
            {content}
        </Link>
    );
}
