import Link from "next/link";
import { FaPaperPlane, FaPhone, FaUser } from 'react-icons/fa';

export default function TopHeader() {
    return (
        <div className="bg-[#162A41] text-white text-sm py-2">
            <div className="container mx-auto px-4 flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-1">
                <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                    <li>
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
                <Link href="/#" className="flex items-center space-x-2">
                    <FaUser className="w-4 h-4" aria-hidden="true" />
                    <span>Log ind</span>
                </Link>
            </div>
        </div>
    );
}