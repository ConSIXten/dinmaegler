import { Suspense } from "react";
import { FaPaperPlane, FaPhone } from 'react-icons/fa';
import AuthLink from "./AuthLink";

// [UDTRÆK-KOMPONENT] TopHeader – mørk bjælke øverst med mail, telefon og log ind
// TRÆK SAMMEN MED: components/header/AuthLink.jsx (log ind/ud) · vises af app/layout.js
export default function TopHeader() {
    return (
        <div className="bg-[#162A41] text-white text-sm py-2">
            <div className="container mx-auto px-4 flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-1">
                <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                    <li>
                        {/* mailto: / tel: åbner mail-program / ringer på mobil */}
                        <a href="mailto:4000@dinmaegler.com" className="flex items-center space-x-2">
                            <FaPaperPlane className="w-4 h-4" aria-hidden="true" />
                            <span>4000@dinmaegler.com</span>
                        </a>
                    </li>
                    <li>
                        <a href="tel:+4570704000" className="flex items-center space-x-2">
                            <FaPhone className="w-4 h-4" aria-hidden="true" />
                            <span>+45 7070 4000</span>
                        </a>
                    </li>
                </ul>
                {/* Suspense: AuthLink læser cookies (dynamisk) – resten af siden kan stadig forudbygges */}
                <Suspense fallback={<span>Log ind</span>}>
                    <AuthLink />
                </Suspense>
            </div>
        </div>
    );
}